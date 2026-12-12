import { describe, expect, it } from "vitest";
import { hasAccess, type EntitlementLike } from "@/lib/entitlements";

const now = new Date("2027-01-15T12:00:00Z");
const e = (over: Partial<EntitlementLike>): EntitlementLike => ({
  source: "SUBSCRIPTION", scope: "ALL", courseId: null, validFrom: new Date("2027-01-01"), validTo: new Date("2027-02-01"), ...over,
});

describe("hasAccess", () => {
  it("grants access during the paid period", () => {
    expect(hasAccess([e({})], { kind: "course", courseId: "c1" }, now)).toBe(true);
  });
  it("denies after the period ends (cancelled subs keep access until then)", () => {
    expect(hasAccess([e({ validTo: new Date("2027-01-10") })], { kind: "platform" }, now)).toBe(false);
  });
  it("denies before validFrom", () => {
    expect(hasAccess([e({ validFrom: new Date("2027-01-20") })], { kind: "platform" }, now)).toBe(false);
  });
  it("course purchases cover only that course", () => {
    const purchase = e({ source: "PURCHASE", scope: "COURSE", courseId: "c1", validTo: null });
    expect(hasAccess([purchase], { kind: "course", courseId: "c1" }, now)).toBe(true);
    expect(hasAccess([purchase], { kind: "course", courseId: "c2" }, now)).toBe(false);
    expect(hasAccess([purchase], { kind: "platform" }, now)).toBe(false);
  });
  it("no entitlements means no access", () => {
    expect(hasAccess([], { kind: "platform" }, now)).toBe(false);
  });
});
