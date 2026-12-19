/**
 * Skill badges (pure rules). Rows in the Achievement table are seeded from BADGES by code;
 * awarding happens in lib/progress.ts after lesson, checkpoint and streak events.
 * Opening Prep and Tournament Poise arrive with puzzles and AI game review (weeks 4-5).
 */

export interface BadgeStats {
  lessonsCompleted: number;
  firstTryCheckpoints: number;
  streakDays: number;
  /** Track slugs whose boss level is done. */
  tracksCleared: string[];
}

export interface BadgeDef {
  code: string;
  title: string;
  description: string;
  earned: (s: BadgeStats) => boolean;
}

export const BADGES: BadgeDef[] = [
  { code: "FIRST_STEPS", title: "First Steps", description: "Finish your first lesson.", earned: (s) => s.lessonsCompleted >= 1 },
  {
    code: "TACTICAL_SPOTTER",
    title: "Tactical Spotter",
    description: "Solve 10 lesson checkpoints on the first try.",
    earned: (s) => s.firstTryCheckpoints >= 10,
  },
  { code: "ON_A_ROLL", title: "On a Roll", description: "Study 7 days in a row.", earned: (s) => s.streakDays >= 7 },
  {
    code: "BEGINNER_CHAMPION",
    title: "Beginner Champion",
    description: "Pass the Beginner boss check.",
    earned: (s) => s.tracksCleared.includes("beginner"),
  },
  {
    code: "ENDGAME_TECHNICIAN",
    title: "Endgame Technician",
    description: "Pass the Advanced boss check (opposition, triangulation, zugzwang).",
    earned: (s) => s.tracksCleared.includes("advanced"),
  },
];

export function earnedBadgeCodes(stats: BadgeStats): string[] {
  return BADGES.filter((b) => b.earned(stats)).map((b) => b.code);
}
