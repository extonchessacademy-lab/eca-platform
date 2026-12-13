import { describe, expect, it } from "vitest";
import type Stripe from "stripe";
import {
  checkoutSessionParams, invoiceSubscriptionId, lookupKeyFor, planFromLookupKey, recurringFor, subscriptionSnapshot,
} from "@/lib/billing";
import { PLANS } from "@/lib/plans";

const now = new Date("2027-01-15T12:00:00Z");
const ts = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);

function sub(over: Partial<Stripe.Subscription> = {}, lookupKey = "eca_monthly"): Stripe.Subscription {
  return {
    id: "sub_1", customer: "cus_1", status: "active", cancel_at_period_end: false, created: ts("2027-01-01"),
    ended_at: null, canceled_at: null, metadata: { userId: "u1", planCode: "monthly" },
    items: { data: [{ current_period_end: ts("2027-02-01"), price: { lookup_key: lookupKey } }] },
    ...over,
  } as unknown as Stripe.Subscription;
}

describe("plan lookup keys", () => {
  it("round-trips every plan", () => {
    for (const p of Object.values(PLANS)) expect(planFromLookupKey(lookupKeyFor(p.code))?.code).toBe(p.code);
  });
  it("ignores foreign keys", () => {
    expect(planFromLookupKey("other_monthly")).toBeNull();
    expect(planFromLookupKey("eca_bogus")).toBeNull();
    expect(planFromLookupKey(null)).toBeNull();
  });
  it("half-yearly bills every 6 months; terms are one-time", () => {
    expect(recurringFor(PLANS.half_yearly)).toEqual({ interval: "month", interval_count: 6 });
    expect(recurringFor(PLANS.group_term)).toBeNull();
  });
});

describe("checkoutSessionParams", () => {
  const opts = { priceId: "price_1", customerId: "cus_1", userId: "u1", origin: "https://x.test", policyVersion: "v1" };
  it("uses subscription mode with metadata on the subscription", () => {
    const p = checkoutSessionParams(PLANS.annual, opts);
    expect(p.mode).toBe("subscription");
    expect(p.subscription_data?.metadata).toMatchObject({ userId: "u1", planCode: "annual", policyVersion: "v1" });
    expect(p.success_url).toContain("{CHECKOUT_SESSION_ID}");
  });
  it("uses payment mode for 8-class terms", () => {
    const p = checkoutSessionParams(PLANS.one_on_one_term, opts);
    expect(p.mode).toBe("payment");
    expect(p.payment_intent_data?.metadata).toMatchObject({ planCode: "one_on_one_term" });
  });
});

describe("subscriptionSnapshot", () => {
  it("active: access until period end", () => {
    const s = subscriptionSnapshot(sub(), now);
    expect(s.planCode).toBe("monthly");
    expect(s.accessUntil.toISOString()).toBe("2027-02-01T00:00:00.000Z");
  });
  it("cancelled at period end keeps access until the paid period ends", () => {
    const s = subscriptionSnapshot(sub({ cancel_at_period_end: true }), now);
    expect(s.cancelAtPeriodEnd).toBe(true);
    expect(s.accessUntil.toISOString()).toBe("2027-02-01T00:00:00.000Z");
  });
  it("deleted subscription: access ends when it ended", () => {
    const s = subscriptionSnapshot(sub({ status: "canceled", ended_at: ts("2027-01-10") }), now);
    expect(s.accessUntil.toISOString()).toBe("2027-01-10T00:00:00.000Z");
  });
  it("unpaid/incomplete: no access", () => {
    expect(subscriptionSnapshot(sub({ status: "incomplete" }), now).accessUntil).toEqual(now);
    expect(subscriptionSnapshot(sub({ status: "unpaid" }), now).accessUntil).toEqual(now);
  });
  it("falls back to metadata plan when price has no lookup key", () => {
    expect(subscriptionSnapshot(sub({}, ""), now).planCode).toBe("monthly");
  });
});

describe("invoiceSubscriptionId", () => {
  it("reads the subscription from parent details", () => {
    const inv = { parent: { subscription_details: { subscription: "sub_9" } } } as unknown as Stripe.Invoice;
    expect(invoiceSubscriptionId(inv)).toBe("sub_9");
    expect(invoiceSubscriptionId({ parent: null } as unknown as Stripe.Invoice)).toBeNull();
  });
});
