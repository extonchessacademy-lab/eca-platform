import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { lessonComplete, levelProgress, levelStates, sequentialStates, trackUnlocked } from "@/lib/quest";
import { earnedBadgeCodes } from "@/lib/badges";
import { checkMove } from "@/lib/chess/validate-move";
import { DEMO_LESSONS } from "../../prisma/demo-lessons";

describe("quest map", () => {
  it("unlocks one item at a time", () => {
    expect(sequentialStates([true, true, false, false])).toEqual(["done", "done", "active", "locked"]);
    expect(sequentialStates([false, false])).toEqual(["active", "locked"]);
    expect(sequentialStates([true, true])).toEqual(["done", "done"]);
    expect(sequentialStates([false, false], false)).toEqual(["locked", "locked"]);
  });
  it("shows empty levels as coming soon and blocks the ones after", () => {
    const s = levelStates(
      [
        { lessonCount: 2, completedCount: 2 },
        { lessonCount: 0, completedCount: 0 },
        { lessonCount: 3, completedCount: 0 },
      ],
      true,
    );
    expect(s).toEqual(["done", "soon", "locked"]);
  });
  it("opens a track only after the previous boss", () => {
    expect(trackUnlocked(0, false)).toBe(true);
    expect(trackUnlocked(1, false)).toBe(false);
    expect(trackUnlocked(1, true)).toBe(true);
  });
  it("needs 90% of the video and every checkpoint", () => {
    const lesson = { hasVideo: true, gradedSteps: 2 };
    expect(lessonComplete(lesson, undefined)).toBe(false);
    expect(lessonComplete(lesson, { percentWatched: 95, stepsPassed: 1, completedAt: null })).toBe(false);
    expect(lessonComplete(lesson, { percentWatched: 80, stepsPassed: 2, completedAt: null })).toBe(false);
    expect(lessonComplete(lesson, { percentWatched: 90, stepsPassed: 2, completedAt: null })).toBe(true);
    expect(lessonComplete({ hasVideo: false, gradedSteps: 1 }, { percentWatched: 0, stepsPassed: 1, completedAt: null })).toBe(true);
  });
  it("fills the XP bar within a level", () => {
    expect(levelProgress(0, 500)).toBe(0);
    expect(levelProgress(250, 500)).toBe(50);
    expect(levelProgress(750, 500)).toBe(50);
  });
});

describe("badges", () => {
  it("awards by rule", () => {
    expect(earnedBadgeCodes({ lessonsCompleted: 0, firstTryCheckpoints: 0, streakDays: 0, tracksCleared: [] })).toEqual([]);
    expect(earnedBadgeCodes({ lessonsCompleted: 1, firstTryCheckpoints: 10, streakDays: 7, tracksCleared: ["beginner"] })).toEqual([
      "FIRST_STEPS",
      "TACTICAL_SPOTTER",
      "ON_A_ROLL",
      "BEGINNER_CHAMPION",
    ]);
  });
});

describe("demo lessons", () => {
  const steps = DEMO_LESSONS.flatMap((c) => c.lessons.flatMap((l) => l.steps.filter((s) => s.type === "FIND_MOVE")));
  it.each(steps.map((s) => [s.prompt, s] as const))("%s has a legal position and a legal answer", (_p, s) => {
    const game = new Chess(s.fen!);
    expect(s.expectedMoves!.length).toBeGreaterThan(0);
    for (const m of s.expectedMoves!) {
      const g = new Chess(s.fen!);
      const uci = /^[a-h][1-8][a-h][1-8][qrbn]?$/.exec(m);
      const played = uci ? g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }) : g.move(m);
      expect(played).toBeTruthy();
      expect(checkMove(s.fen!, { from: played.from, to: played.to, promotion: played.promotion }, s.expectedMoves!).correct).toBe(true);
    }
    expect(game.isCheckmate() || game.isStalemate()).toBe(false);
  });
});
