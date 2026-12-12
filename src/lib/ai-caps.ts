import { PLANS, type PlanCode } from "./plans";

export interface CapCheck {
  allowed: boolean;
  limit: number;
  used: number;
  remaining: number;
}

/** Highest cap across the user's active plans wins. No plan with AI = 0 reviews. */
export function checkAiCap(activePlans: PlanCode[], usedThisMonth: number): CapCheck {
  const limit = activePlans.reduce((max, code) => Math.max(max, PLANS[code]?.aiReviewsPerMonth ?? 0), 0);
  const used = Math.max(0, usedThisMonth);
  const remaining = Math.max(0, limit - used);
  return { allowed: remaining > 0, limit, used, remaining };
}

/** Usage bucket key, in the academy's time zone (America/New_York). */
export function usageMonth(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit" }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  return `${y}-${m}`;
}
