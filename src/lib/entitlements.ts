export type EntitlementSource = "SUBSCRIPTION" | "PURCHASE" | "GRANT" | "TERM";

export interface EntitlementLike {
  source: EntitlementSource;
  scope: "ALL" | "COURSE";
  courseId: string | null;
  validFrom: Date;
  validTo: Date | null;
}

export type Resource = { kind: "course"; courseId: string } | { kind: "platform" };

/** Pure access rule: any entitlement that is currently valid and covers the resource. */
export function hasAccess(entitlements: EntitlementLike[], resource: Resource, now: Date = new Date()): boolean {
  return entitlements.some((e) => {
    if (e.validFrom > now) return false;
    if (e.validTo && e.validTo <= now) return false;
    if (e.scope === "ALL") return true;
    return resource.kind === "course" && e.courseId === resource.courseId;
  });
}
