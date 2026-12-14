import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAppUser, authConfigured } from "@/lib/auth";
import { stripe, stripeConfigured } from "@/lib/stripe";
import { checkoutSessionParams, isPlanCode, lookupKeyFor } from "@/lib/billing";
import { PLANS } from "@/lib/plans";
import { POLICY_VERSION } from "@/lib/policies";

/** Starts Stripe Checkout for a plan. Form post from /plans; the policy box must be ticked. */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const code = form?.get("plan");
  if (!isPlanCode(code)) return Response.json({ error: "invalid_plan" }, { status: 422 });
  if (form?.get("policyAck") !== "on") return Response.json({ error: "policy_not_accepted" }, { status: 422 });
  if (!authConfigured() || !stripeConfigured() || !process.env.DATABASE_URL) {
    return Response.json({ error: "checkout_unavailable" }, { status: 503 });
  }

  const origin = new URL(req.url).origin;
  const user = await getAppUser();
  if (!user) return NextResponse.redirect(`${origin}/sign-in?redirect_url=${encodeURIComponent("/plans")}`, 303);

  const plan = PLANS[code];
  const prices = await stripe().prices.list({ lookup_keys: [lookupKeyFor(code)], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price) return Response.json({ error: "price_not_configured" }, { status: 503 });

  let customerId = user.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe().customers.create(
      { email: user.email ?? undefined, name: user.displayName, metadata: { userId: user.id } },
      { idempotencyKey: `customer-${user.id}` },
    );
    customerId = customer.id;
    await db().user.update({ where: { id: user.id }, data: { stripeCustomerId: customerId } });
  }

  await db().policyAck.create({ data: { userId: user.id, policyVersion: POLICY_VERSION } });
  const session = await stripe().checkout.sessions.create(
    checkoutSessionParams(plan, { priceId: price.id, customerId, userId: user.id, origin, policyVersion: POLICY_VERSION }),
  );
  return NextResponse.redirect(session.url!, 303);
}
