export const XP_RULES = {
  LESSON_COMPLETE: 50,
  CHECKPOINT_FIRST_TRY: 20,
  AI_REVIEW: 30,
  STREAK_7: 100,
  PUZZLE_SOLVED: 10,
} as const;

export const XP_PER_LEVEL = 500;

export function levelForXp(xp: number): number {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}

/** Streak survives up to 48h of inactivity (kid-friendly grace). */
export function nextStreak(current: number, lastActive: Date | null, now: Date = new Date()): number {
  if (!lastActive) return 1;
  const hours = (now.getTime() - lastActive.getTime()) / 36e5;
  if (hours < 0) return current;
  const sameDay = lastActive.toDateString() === now.toDateString();
  if (sameDay) return Math.max(1, current);
  return hours <= 48 ? current + 1 : 1;
}
