import { describe, expect, it } from "vitest";
import { checkMove } from "@/lib/chess/validate-move";
import { pickCriticalMoments, type PlyEval } from "@/lib/chess/critical-moments";

// Scholar's mate set-up: White to play Qxf7#
const FEN = "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3";

describe("checkMove", () => {
  it("accepts the right move in SAN", () => {
    expect(checkMove(FEN, { from: "h5", to: "f7" }, ["Qxf7#"])).toMatchObject({ legal: true, correct: true, san: "Qxf7#" });
  });
  it("accepts the right move in UCI", () => {
    expect(checkMove(FEN, { from: "h5", to: "f7" }, ["h5f7"]).correct).toBe(true);
  });
  it("supports multiple correct answers", () => {
    expect(checkMove(FEN, { from: "c4", to: "f7" }, ["Qxf7#", "Bxf7+"]).correct).toBe(true);
  });
  it("rejects a legal but wrong move", () => {
    expect(checkMove(FEN, { from: "b1", to: "c3" }, ["Qxf7#"])).toMatchObject({ legal: true, correct: false });
  });
  it("flags an illegal move", () => {
    expect(checkMove(FEN, { from: "h5", to: "h8" }, ["Qxf7#"]).legal).toBe(false);
  });
});

describe("pickCriticalMoments", () => {
  const ply = (n: number, before: number, after: number, extra: Partial<PlyEval> = {}): PlyEval => ({
    ply: n, san: `m${n}`, fenBefore: "", bestSan: "b", evalBefore: before, evalAfter: after, ...extra,
  });
  it("keeps only the player's own errors, largest first, returned in game order", () => {
    const evals = [ply(1, 20, 10), ply(2, 10, 300), ply(3, 300, 50), ply(5, 50, -200), ply(7, -200, -290)];
    const picked = pickCriticalMoments(evals, "w");
    expect(picked.map((p) => p.ply)).toEqual([3, 5, 7]);
    expect(picked[0].kind).toBe("blunder");
    expect(picked[2].kind).toBe("mistake");
  });
  it("caps the number of moments sent to the AI", () => {
    const evals = Array.from({ length: 20 }, (_, i) => ply(2 * i + 1, 0, -200));
    expect(pickCriticalMoments(evals, "w", 5)).toHaveLength(5);
  });
  it("always includes a missed mate", () => {
    expect(pickCriticalMoments([ply(2, 0, 0, { mateMissed: true })], "b")[0].kind).toBe("missed_mate");
  });
});
