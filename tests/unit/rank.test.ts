import { describe, expect, it } from "vitest";
import { nextRank, rankForLevel, xpInLevel } from "@/lib/rank";

describe("rankForLevel", () => {
  it("gives two levels per rank and caps at the top", () => {
    expect(rankForLevel(1)).toBe("Pawn Pioneer");
    expect(rankForLevel(2)).toBe("Pawn Pioneer");
    expect(rankForLevel(3)).toBe("Knight Rider");
    expect(rankForLevel(11)).toBe("King's Champion");
    expect(rankForLevel(99)).toBe("King's Champion");
    expect(rankForLevel(0)).toBe("Pawn Pioneer");
  });
  it("names the next rank until the top", () => {
    expect(nextRank(1)).toBe("Knight Rider");
    expect(nextRank(12)).toBeNull();
  });
});

describe("xpInLevel", () => {
  it("counts XP inside the current level", () => {
    expect(xpInLevel(1240)).toEqual({ have: 240, need: 500 });
    expect(xpInLevel(-5)).toEqual({ have: 0, need: 500 });
  });
});
