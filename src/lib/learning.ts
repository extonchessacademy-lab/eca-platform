import "server-only";
import { cache } from "react";
import { db } from "./db";
import { hasAccess } from "./entitlements";
import { BADGES, earnedBadgeCodes } from "./badges";
import { isBossLevel, isGradedStep, lessonComplete, levelStates, sequentialStates, trackUnlocked, type NodeState } from "./quest";
import { XP_RULES, levelForXp, nextStreak } from "./xp";

export interface QuestLesson {
  id: string;
  title: string;
  hasVideo: boolean;
  gradedSteps: number;
  state: NodeState;
}
export interface QuestLevel {
  id: string;
  slug: string;
  title: string;
  state: NodeState;
  boss: boolean;
  access: boolean;
  completed: number;
  lessons: QuestLesson[];
}
export interface QuestTrack {
  slug: string;
  title: string;
  unlocked: boolean;
  levels: QuestLevel[];
}

const published = { status: "PUBLISHED" as const, deletedAt: null };

/** Whole curriculum with this student's node states. Small (3 tracks × 6 levels), so one pass is fine. */
export async function loadQuestMap(userId: string, now: Date = new Date()): Promise<QuestTrack[]> {
  const [paths, progress, entitlements] = await Promise.all([
    db().learningPath.findMany({
      orderBy: { order: "asc" },
      include: {
        courses: {
          where: { deletedAt: null },
          orderBy: { order: "asc" },
          include: {
            modules: {
              orderBy: { order: "asc" },
              include: {
                lessons: {
                  where: published,
                  orderBy: { order: "asc" },
                  select: { id: true, title: true, videoId: true, steps: { select: { type: true } } },
                },
              },
            },
          },
        },
      },
    }),
    db().lessonProgress.findMany({ where: { userId } }),
    db().entitlement.findMany({ where: { userId } }),
  ]);
  const byLesson = new Map(progress.map((p) => [p.lessonId, p]));

  const tracks: QuestTrack[] = [];
  let prevBossDone = false;
  for (const [ti, path] of paths.entries()) {
    const unlocked = trackUnlocked(ti, prevBossDone);
    const levels = path.courses.map((course) => {
      const lessons = course.modules.flatMap((m) => m.lessons);
      const facts = lessons.map((l) => ({ hasVideo: Boolean(l.videoId), gradedSteps: l.steps.filter((s) => isGradedStep(s.type)).length }));
      const done = lessons.map((l, i) => lessonComplete(facts[i], byLesson.get(l.id)));
      return { course, lessons, facts, done };
    });
    const states = levelStates(
      levels.map((l) => ({ lessonCount: l.lessons.length, completedCount: l.done.filter(Boolean).length })),
      unlocked,
    );
    const questLevels = levels.map(({ course, lessons, facts, done }, li): QuestLevel => {
      const lessonStates = sequentialStates(done, states[li] === "active" || states[li] === "done");
      return {
        id: course.id,
        slug: course.slug,
        title: course.title,
        state: states[li],
        boss: isBossLevel(li, levels.length),
        access: hasAccess(entitlements, { kind: "course", courseId: course.id }, now),
        completed: done.filter(Boolean).length,
        lessons: lessons.map((l, i) => ({ id: l.id, title: l.title, ...facts[i], state: lessonStates[i] })),
      };
    });
    tracks.push({ slug: path.slug, title: path.title, unlocked, levels: questLevels });
    prevBossDone = questLevels.at(-1)?.state === "done";
  }
  return tracks;
}

export function findLesson(tracks: QuestTrack[], lessonId: string) {
  for (const track of tracks) {
    for (const level of track.levels) {
      const lesson = level.lessons.find((l) => l.id === lessonId);
      if (lesson) return { track, level, lesson };
    }
  }
  return null;
}

/** Published lesson the user is entitled to, with ordered steps. null when missing or not allowed. */
export async function lessonForUser(userId: string, lessonId: string) {
  const lesson = await db().lesson.findFirst({
    where: { id: lessonId, ...published },
    include: {
      video: true,
      steps: { orderBy: { order: "asc" } },
      module: { include: { course: { include: { path: true } } } },
    },
  });
  if (!lesson) return null;
  const entitlements = await db().entitlement.findMany({ where: { userId } });
  if (!hasAccess(entitlements, { kind: "course", courseId: lesson.module.courseId })) return null;
  return lesson;
}

export type LoadedLesson = NonNullable<Awaited<ReturnType<typeof lessonForUser>>>;

/** One XP award per (user, reason, refId). Returns true when this call awarded it. */
export async function awardXp(userId: string, reason: keyof typeof XP_RULES, refId: string): Promise<boolean> {
  const amount = XP_RULES[reason];
  const created = await db().xpEvent.createMany({ data: [{ userId, reason, amount, refId }], skipDuplicates: true });
  if (created.count === 0) return false;
  const profile = await db().studentProfile.upsert({
    where: { userId },
    update: { xp: { increment: amount } },
    create: { userId, xp: amount },
  });
  const level = levelForXp(profile.xp);
  if (level !== profile.level) await db().studentProfile.update({ where: { userId }, data: { level } });
  return true;
}

/** Updates the study streak on any learning activity. A new 7-day multiple earns streak XP. */
export async function recordActivity(userId: string, now: Date = new Date()): Promise<void> {
  const profile = await db().studentProfile.upsert({ where: { userId }, update: {}, create: { userId } });
  const streak = nextStreak(profile.streakDays, profile.lastActiveAt, now);
  await db().studentProfile.update({ where: { userId }, data: { streakDays: streak, lastActiveAt: now } });
  if (streak !== profile.streakDays && streak % 7 === 0) {
    await awardXp(userId, "STREAK_7", `streak:${now.toISOString().slice(0, 10)}`);
  }
}

/** Marks the lesson complete once its video and checkpoints are done. Returns true the first time only. */
export async function completeIfDone(userId: string, lesson: LoadedLesson): Promise<boolean> {
  const progress = await db().lessonProgress.findUnique({ where: { userId_lessonId: { userId, lessonId: lesson.id } } });
  const facts = { hasVideo: Boolean(lesson.videoId), gradedSteps: lesson.steps.filter((s) => isGradedStep(s.type)).length };
  if (!progress || progress.completedAt || !lessonComplete(facts, progress)) return false;
  const { count } = await db().lessonProgress.updateMany({
    where: { userId, lessonId: lesson.id, completedAt: null },
    data: { completedAt: new Date() },
  });
  if (count === 0) return false;
  await awardXp(userId, "LESSON_COMPLETE", lesson.id);
  return true;
}

/** Awards any badges now earned. Returns the newly awarded badge titles. */
export async function refreshBadges(userId: string): Promise<string[]> {
  const [lessonsCompleted, firstTryCheckpoints, profile, owned, tracks] = await Promise.all([
    db().lessonProgress.count({ where: { userId, completedAt: { not: null } } }),
    db().xpEvent.count({ where: { userId, reason: "CHECKPOINT_FIRST_TRY" } }),
    db().studentProfile.findUnique({ where: { userId } }),
    db().userAchievement.findMany({ where: { userId }, include: { achievement: true } }),
    loadQuestMap(userId),
  ]);
  const tracksCleared = tracks.filter((t) => t.levels.at(-1)?.state === "done").map((t) => t.slug);
  const earned = earnedBadgeCodes({ lessonsCompleted, firstTryCheckpoints, streakDays: profile?.streakDays ?? 0, tracksCleared });
  const have = new Set(owned.map((o) => o.achievement.code));
  const fresh = BADGES.filter((b) => earned.includes(b.code) && !have.has(b.code));
  for (const b of fresh) {
    const a = await db().achievement.upsert({
      where: { code: b.code },
      update: {},
      create: { code: b.code, title: b.title, description: b.description, rule: { code: b.code } },
    });
    await db().userAchievement.createMany({ data: [{ userId, achievementId: a.id }], skipDuplicates: true });
  }
  return fresh.map((b) => b.title);
}

/** XP, level, streak and badges. Cached per request (shell + quest map). */
export const learnerStats = cache(async (userId: string) => {
  const [profile, owned] = await Promise.all([
    db().studentProfile.findUnique({ where: { userId } }),
    db().userAchievement.findMany({ where: { userId }, include: { achievement: true }, orderBy: { awardedAt: "asc" } }),
  ]);
  return {
    xp: profile?.xp ?? 0,
    level: profile?.level ?? 1,
    streakDays: profile?.streakDays ?? 0,
    badges: owned.map((o) => ({ code: o.achievement.code, title: o.achievement.title, description: o.achievement.description })),
  };
});
