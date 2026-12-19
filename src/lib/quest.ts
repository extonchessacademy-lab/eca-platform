/**
 * Quest map rules (pure, unit-tested). A track has six level nodes, pawn → king; king is the boss check.
 * Lessons unlock one at a time inside a level, levels unlock in order, and a track unlocks
 * once the previous track's boss level is done.
 */

export type NodeState = "done" | "active" | "locked" | "soon";

/** Video must be ~fully watched; the last few seconds are often credits. */
export const WATCHED_PERCENT = 90;

/** Step types a student answers on the board. INFO is read-only; QUIZ arrives with the authoring tool. */
export const GRADED_STEP_TYPES = ["FIND_MOVE", "DRILL"] as const;
export const isGradedStep = (type: string) => (GRADED_STEP_TYPES as readonly string[]).includes(type);

export interface LessonFacts {
  hasVideo: boolean;
  gradedSteps: number;
}

export interface LessonProgressFacts {
  percentWatched: number;
  stepsPassed: number;
  completedAt: Date | null;
}

export function lessonComplete(lesson: LessonFacts, p: LessonProgressFacts | undefined): boolean {
  if (!p) return false;
  if (p.completedAt) return true;
  const videoOk = !lesson.hasVideo || p.percentWatched >= WATCHED_PERCENT;
  return videoOk && p.stepsPassed >= lesson.gradedSteps;
}

/** Sequential unlock: everything before the first unfinished item is done, it is active, the rest are locked. */
export function sequentialStates(done: boolean[], unlocked = true): NodeState[] {
  let activeGiven = !unlocked;
  return done.map((d) => {
    if (!unlocked) return "locked";
    if (d && !activeGiven) return "done";
    if (!activeGiven) {
      activeGiven = true;
      return "active";
    }
    return d ? "done" : "locked";
  });
}

export interface LevelSummary {
  lessonCount: number;
  completedCount: number;
}

/** Level node states for one track. A level with no published lessons shows as "coming soon" and blocks the ones after it. */
export function levelStates(levels: LevelSummary[], trackUnlocked: boolean): NodeState[] {
  const states = sequentialStates(
    levels.map((l) => l.lessonCount > 0 && l.completedCount >= l.lessonCount),
    trackUnlocked,
  );
  return states.map((s, i) => (levels[i].lessonCount === 0 ? "soon" : s));
}

/** Track i is open when i === 0 or the previous track's boss (last level) is done. */
export function trackUnlocked(index: number, previousBossDone: boolean): boolean {
  return index === 0 || previousBossDone;
}

export const isBossLevel = (levelIndex: number, levelCount: number) => levelIndex === levelCount - 1;

/** Percentage of the current level toward the next one, for the XP bar. */
export function levelProgress(xp: number, perLevel: number): number {
  return Math.round(((Math.max(0, xp) % perLevel) / perLevel) * 100);
}
