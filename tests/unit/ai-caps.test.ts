import { describe, expect, it } from "vitest";
import { checkAiCap, usageMonth } from "@/lib/ai-caps";

describe("checkAiCap", () => {
  it("uses the plan caps 8 / 20 / 30", () => {
    expect(checkAiCap(["monthly"], 0).limit).toBe(8);
    expect(checkAiCap(["half_yearly"], 0).limit).toBe(20);
    expect(checkAiCap(["annual"], 0).limit).toBe(30);
  });
  it("blocks at the cap and never goes unlimited", () => {
    expect(checkAiCap(["monthly"], 8)).toMatchObject({ allowed: false, remaining: 0 });
    expect(checkAiCap([], 0)).toMatchObject({ allowed: false, limit: 0 });
  });
  it("term-only students get no AI reviews", () => {
    expect(checkAiCap(["group_term"], 0).allowed).toBe(false);
  });
  it("takes the highest cap when plans overlap", () => {
    expect(checkAiCap(["monthly", "annual"], 10)).toMatchObject({ allowed: true, limit: 30, remaining: 20 });
  });
  it("buckets usage by New York month", () => {
    expect(usageMonth(new Date("2027-02-01T03:00:00Z"))).toBe("2027-01");
  });
});
