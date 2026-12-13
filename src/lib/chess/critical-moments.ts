/** One evaluated ply, from the in-browser Stockfish pass. Scores are centipawns from White's view. */
export interface PlyEval {
  ply: number; // 1-based
  san: string;
  fenBefore: string;
  bestSan: string;
  evalBefore: number; // cp, White's perspective
  evalAfter: number;
  mateMissed?: boolean;
}

export interface CriticalMoment extends PlyEval {
  swing: number; // cp lost by the side to move
  kind: "blunder" | "mistake" | "missed_mate";
}

const BLUNDER_CP = 150;
const MISTAKE_CP = 80;

/** Picks the 3–5 most instructive moments for the player; only these go to the LLM. */
export function pickCriticalMoments(evals: PlyEval[], playerColor: "w" | "b", max = 5): CriticalMoment[] {
  const sign = playerColor === "w" ? 1 : -1;
  const candidates: CriticalMoment[] = [];
  for (const e of evals) {
    const whiteMoved = e.ply % 2 === 1;
    if ((playerColor === "w") !== whiteMoved) continue;
    const swing = Math.round((e.evalBefore - e.evalAfter) * sign);
    if (e.mateMissed) candidates.push({ ...e, swing: Math.max(swing, 1000), kind: "missed_mate" });
    else if (swing >= BLUNDER_CP) candidates.push({ ...e, swing, kind: "blunder" });
    else if (swing >= MISTAKE_CP) candidates.push({ ...e, swing, kind: "mistake" });
  }
  return candidates
    .sort((a, b) => b.swing - a.swing)
    .slice(0, max)
    .sort((a, b) => a.ply - b.ply);
}
