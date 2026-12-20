import { XP_PER_LEVEL } from "./xp";

/** Kid-friendly rank titles shown next to the level (sidebar card, quest map). Two levels per rank. */
export const RANKS = ["Pawn Pioneer", "Knight Rider", "Bishop Strategist", "Rook Commander", "Queen's Guard", "King's Champion"] as const;

export function rankForLevel(level: number): string {
  const i = Math.min(RANKS.length - 1, Math.max(0, Math.floor((level - 1) / 2)));
  return RANKS[i];
}

/** Next rank title, or null at the top rank. */
export function nextRank(level: number): string | null {
  const i = Math.max(0, Math.floor((level - 1) / 2));
  return i + 1 < RANKS.length ? RANKS[i + 1] : null;
}

/** XP earned inside the current level, for "240 / 500 XP" labels. */
export function xpInLevel(xp: number): { have: number; need: number } {
  return { have: Math.max(0, xp) % XP_PER_LEVEL, need: XP_PER_LEVEL };
}
