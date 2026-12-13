import { describe, expect, it } from "vitest";
import { can, requiresMfa } from "@/lib/roles";
import { levelForXp, nextStreak } from "@/lib/xp";

describe("roles", () => {
  it("only admins moderate reviews", () => {
    expect(can("ADMIN", "moderate_reviews")).toBe(true);
    expect(can("CONTENT_MANAGER", "moderate_reviews")).toBe(false);
    expect(can("STUDENT", "moderate_reviews")).toBe(false);
  });
  it("coaches draft but cannot publish", () => {
    expect(can("COACH", "author_content")).toBe(true);
    expect(can("COACH", "publish_content")).toBe(false);
  });
  it("students cannot reach billing", () => {
    expect(can("STUDENT", "billing")).toBe(false);
  });
  it("staff require MFA", () => {
    expect(requiresMfa("ADMIN")).toBe(true);
    expect(requiresMfa("STUDENT")).toBe(false);
  });
});

describe("xp", () => {
  it("levels every 500 XP", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(499)).toBe(1);
    expect(levelForXp(500)).toBe(2);
  });
  it("keeps a streak within the 48h grace and resets after", () => {
    const now = new Date("2027-01-10T18:00:00");
    expect(nextStreak(4, new Date("2027-01-09T18:00:00"), now)).toBe(5);
    expect(nextStreak(4, new Date("2027-01-08T19:00:00"), now)).toBe(5);
    expect(nextStreak(4, new Date("2027-01-07T10:00:00"), now)).toBe(1);
    expect(nextStreak(4, new Date("2027-01-10T08:00:00"), now)).toBe(4);
  });
});
