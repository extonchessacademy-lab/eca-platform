/** Plan catalogue. Prices in cents. AI caps are hard monthly limits (never unlimited). */
export type PlanCode = "monthly" | "half_yearly" | "annual" | "group_term" | "one_on_one_term";

export interface PlanDef {
  code: PlanCode;
  name: string;
  interval: "MONTH" | "HALF_YEAR" | "YEAR" | "TERM";
  priceCents: number;
  aiReviewsPerMonth: number;
}

export const PLANS: Record<PlanCode, PlanDef> = {
  monthly: { code: "monthly", name: "Monthly", interval: "MONTH", priceCents: 1900, aiReviewsPerMonth: 8 },
  half_yearly: { code: "half_yearly", name: "Half-Yearly", interval: "HALF_YEAR", priceCents: 9900, aiReviewsPerMonth: 20 },
  annual: { code: "annual", name: "Annual", interval: "YEAR", priceCents: 17900, aiReviewsPerMonth: 30 },
  group_term: { code: "group_term", name: "Group term (8 classes)", interval: "TERM", priceCents: 20000, aiReviewsPerMonth: 0 },
  one_on_one_term: { code: "one_on_one_term", name: "1-on-1 term (8 classes)", interval: "TERM", priceCents: 36000, aiReviewsPerMonth: 0 },
};
