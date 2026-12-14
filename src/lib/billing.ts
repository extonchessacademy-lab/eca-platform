import type Stripe from "stripe";
import { PLANS, type PlanCode, type PlanDef } from "./plans";

/** Stripe Price lookup key for a plan. Prices are created by scripts/stripe-sync.ts. */
export const lookupKeyFor = (code: PlanCode) => `eca_${code}`;

export function planFromLookupKey(key: string | null | undefined): PlanDef | null {
  if (!key?.startsWith("eca_")) return null;
  return PLANS[key.slice(4) as PlanCode] ?? null;
}

export function isPlanCode(v: unknown): v is PlanCode {
  return typeof v === "string" && v in PLANS;
}

export const isRecurring = (p: PlanDef) => p.interval !== "TERM";

/** Recurring settings for Stripe Prices. Half-yearly = every 6 months. */
export function recurringFor(p: PlanDef): { interval: "month" | "year"; interval_count: number } | null {
  switch (p.interval) {
    case "MONTH": return { interval: "month", interval_count: 1 };
    case "HALF_YEAR": return { interval: "month", interval_count: 6 };
    case "YEAR": return { interval: "year", interval_count: 1 };
    default: return null;
  }
}

export function checkoutSessionParams(
  plan: PlanDef,
  opts: { priceId: string; customerId: string; userId: string; origin: string; policyVersion: string },
): Stripe.Checkout.SessionCreateParams {
  const metadata = { userId: opts.userId, planCode: plan.code, policyVersion: opts.policyVersion };
  return {
    mode: isRecurring(plan) ? "subscription" : "payment",
    customer: opts.customerId,
    client_reference_id: opts.userId,
    line_items: [{ price: opts.priceId, quantity: 1 }],
    metadata,
    ...(isRecurring(plan) ? { subscription_data: { metadata } } : { payment_intent_data: { metadata } }),
    success_url: `${opts.origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${opts.origin}/plans?cancelled=1`,
  };
}

/** Statuses that keep library access until the current period ends. */
const ACCESS_STATUSES = new Set<Stripe.Subscription.Status>(["active", "trialing", "past_due"]);

export interface SubscriptionSnapshot {
  stripeSubId: string;
  stripeCustomerId: string;
  status: Stripe.Subscription.Status;
  planCode: PlanCode | null;
  userId: string | null;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  /** When library access ends. Cancelled-at-period-end keeps access until currentPeriodEnd. */
  accessUntil: Date;
}

export function subscriptionSnapshot(sub: Stripe.Subscription, now: Date = new Date()): SubscriptionSnapshot {
  const item = sub.items.data[0];
  const currentPeriodEnd = new Date((item?.current_period_end ?? sub.created) * 1000);
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  let accessUntil: Date;
  if (ACCESS_STATUSES.has(sub.status)) accessUntil = currentPeriodEnd;
  else if (sub.status === "canceled") accessUntil = new Date(((sub.ended_at ?? sub.canceled_at) ?? now.getTime() / 1000) * 1000);
  else accessUntil = now; // incomplete, incomplete_expired, unpaid, paused
  return {
    stripeSubId: sub.id,
    stripeCustomerId: customer,
    status: sub.status,
    planCode: planFromLookupKey(item?.price.lookup_key)?.code ?? (isPlanCode(sub.metadata?.planCode) ? sub.metadata.planCode : null),
    userId: sub.metadata?.userId || null,
    currentPeriodEnd,
    cancelAtPeriodEnd: sub.cancel_at_period_end,
    accessUntil,
  };
}

/** Subscription id an invoice belongs to (API 2025+ moved it under parent.subscription_details). */
export function invoiceSubscriptionId(inv: Stripe.Invoice): string | null {
  const s = inv.parent?.subscription_details?.subscription;
  if (!s) return null;
  return typeof s === "string" ? s : s.id;
}

export const HANDLED_EVENTS = new Set([
  "checkout.session.completed",
  "invoice.paid",
  "customer.subscription.updated",
  "customer.subscription.deleted",
]);
