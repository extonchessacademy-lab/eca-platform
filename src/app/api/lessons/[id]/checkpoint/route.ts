import { authConfigured, getAppUser } from "@/lib/auth";
import { checkMove } from "@/lib/chess/validate-move";
import { db } from "@/lib/db";
import { awardXp, completeIfDone, findLesson, lessonForUser, loadQuestMap, recordActivity, refreshBadges } from "@/lib/learning";
import { isGradedStep } from "@/lib/quest";
import { checkpointAnswerSchema } from "@/lib/validation";
import { XP_RULES } from "@/lib/xp";

/**
 * Grades one checkpoint move server-side (chess.js replay, so answers never ship to the browser).
 * POST /api/lessons/:id/checkpoint  { stepId, from, to, promotion? }
 * Steps are answered in order. A correct answer with no earlier miss earns first-try XP.
 */
export async function POST(req: Request, ctx: RouteContext<"/api/lessons/[id]/checkpoint">) {
  const { id } = await ctx.params;
  const parsed = checkpointAnswerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid_answer" }, { status: 422 });
  if (!authConfigured() || !process.env.DATABASE_URL) return Response.json({ error: "unavailable" }, { status: 503 });
  const user = await getAppUser();
  if (!user) return Response.json({ error: "sign_in_required" }, { status: 401 });
  const lesson = await lessonForUser(user.id, id);
  if (!lesson) return Response.json({ error: "lesson_not_found" }, { status: 404 });
  const node = findLesson(await loadQuestMap(user.id), id);
  if (!node || node.lesson.state === "locked") return Response.json({ error: "lesson_locked" }, { status: 403 });

  const graded = lesson.steps.filter((s) => isGradedStep(s.type));
  const index = graded.findIndex((s) => s.id === parsed.data.stepId);
  const step = graded[index];
  if (!step?.fen) return Response.json({ error: "step_not_found" }, { status: 404 });

  const progress = await db().lessonProgress.findUnique({ where: { userId_lessonId: { userId: user.id, lessonId: id } } });
  const passed = progress?.stepsPassed ?? 0;
  if (index > passed) return Response.json({ error: "step_out_of_order" }, { status: 409 });

  const { from, to, promotion } = parsed.data;
  const result = checkMove(step.fen, { from, to, promotion }, step.expectedMoves);
  if (!result.legal) return Response.json({ legal: false, correct: false }, { status: 200 });

  const replay = index < passed; // already solved: practice only, no XP or attempt log
  let xp = 0;
  if (!replay) {
    const earlierMiss = await db().checkpointAttempt.count({ where: { userId: user.id, stepId: step.id, correct: false } });
    await db().checkpointAttempt.create({ data: { userId: user.id, stepId: step.id, move: `${from}${to}${promotion ?? ""}`, correct: result.correct } });
    if (result.correct) {
      await db().lessonProgress.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId: id } },
        update: { stepsPassed: index + 1 },
        create: { userId: user.id, lessonId: id, stepsPassed: index + 1 },
      });
      if (earlierMiss === 0 && (await awardXp(user.id, "CHECKPOINT_FIRST_TRY", step.id))) xp += XP_RULES.CHECKPOINT_FIRST_TRY;
    }
    await recordActivity(user.id);
  }

  const completed = result.correct && !replay ? await completeIfDone(user.id, lesson) : false;
  if (completed) xp += XP_RULES.LESSON_COMPLETE;
  const badges = result.correct && !replay ? await refreshBadges(user.id) : [];
  return Response.json({
    legal: true,
    correct: result.correct,
    san: result.san,
    explanation: result.correct ? step.explanation : null,
    hint: result.correct ? null : step.hint,
    xp,
    completed,
    badges,
  });
}
