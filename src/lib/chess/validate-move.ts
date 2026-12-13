import { Chess } from "chess.js";

export interface MoveInput {
  from: string;
  to: string;
  promotion?: string;
}

/**
 * Checks a student's move against the accepted answers of a lesson step or puzzle.
 * expectedMoves may be SAN ("Nf3", "Qxf7#") or UCI ("g1f3", "e7e8q"); any match passes.
 * Returns null for an illegal move.
 */
export function checkMove(fen: string, move: MoveInput, expectedMoves: string[]): { legal: boolean; correct: boolean; san?: string } {
  const game = new Chess(fen);
  let played;
  try {
    played = game.move({ from: move.from, to: move.to, promotion: move.promotion ?? "q" });
  } catch {
    return { legal: false, correct: false };
  }
  const uci = `${played.from}${played.to}${played.promotion ?? ""}`;
  const strip = (s: string) => s.replace(/[+#!?]/g, "");
  const correct = expectedMoves.some((m) => m === uci || strip(m) === strip(played.san));
  return { legal: true, correct, san: played.san };
}
