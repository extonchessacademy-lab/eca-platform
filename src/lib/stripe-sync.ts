import "server-only";
import type Stripe from "stripe";
import { db } from "./db";
import { stripe } from "./stripe";
import { invoiceSubscriptionId, isPlanCode, subscriptionSnapshot, type SubscriptionSnapshot } from "./billing";

/** Apply a Stripe subscription to Subscription + Entitlement rows. Safe to repeat. */
export async function syncSubscription(sub: Stripe.Subscription) {
  const snap = subscriptionSnapshot(sub);
  const user = await resolveUser(snap);
  if (!user) throw new Error(`No user for subscription ${snap.stripeSubId}`);
  if (!snap.planCode) throw new Error(`No plan for subscription ${snap.stripeSubId}`);
  const plan = await db().plan.findUniqueOrThrow({ where: { code: snap.planCode } });

  await db().$transaction(async (tx) => {
    await tx.subscription.upsert({
      where: { stripeSubId: snap.stripeSubId },
      create: {
        userId: user.id, planId: plan.id, stripeCustomerId: snap.stripeCustomerId, stripeSubId: snap.stripeSubId,
        status: snap.status, currentPeriodEnd: snap.currentPeriodEnd, cancelAtPeriodEnd: snap.cancelAtPeriodEnd,
      },
      update: { planId: plan.id, status: snap.status, currentPeriodEnd: snap.currentPeriodEnd, cancelAtPeriodEnd: snap.cancelAtPeriodEnd },
    });
    const existing = await tx.entitlement.findFirst({ where: { source: "SUBSCRIPTION", sourceRef: snap.stripeSubId } });
    if (existing) {
      await tx.entitlement.update({ where: { id: existing.id }, data: { validTo: snap.accessUntil } });
    } else {
      await tx.entitlement.create({
        data: { userId: user.id, source: "SUBSCRIPTION", sourceRef: snap.stripeSubId, scope: "ALL", validTo: snap.accessUntil },
      });
    }
  });
}

async function resolveUser(snap: SubscriptionSnapshot) {
  if (snap.userId) {
    const u = await db().user.findUnique({ where: { id: snap.userId } });
    if (u) return u;
  }
  return db().user.findUnique({ where: { stripeCustomerId: snap.stripeCustomerId } });
}

/** Route one verified event. Only the four events in HANDLED_EVENTS reach here. */
export async function handleStripeEvent(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object;
      if (s.mode === "subscription" && s.subscription) {
        const id = typeof s.subscription === "string" ? s.subscription : s.subscription.id;
        await syncSubscription(await stripe().subscriptions.retrieve(id));
      } else if (s.mode === "payment" && s.payment_status === "paid" && s.payment_intent) {
        const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent.id;
        const userId = s.metadata?.userId ?? s.client_reference_id;
        if (!userId) throw new Error(`No user on checkout session ${s.id}`);
        const planCode = isPlanCode(s.metadata?.planCode) ? s.metadata.planCode : null;
        await db().payment.upsert({
          where: { stripePaymentId: pi },
          create: { stripePaymentId: pi, userId, planCode, amountCents: s.amount_total ?? 0, currency: s.currency ?? "usd", status: "paid" },
          update: { status: "paid" },
        });
      }
      return;
    }
    case "invoice.paid": {
      const subId = invoiceSubscriptionId(event.data.object);
      if (subId) await syncSubscription(await stripe().subscriptions.retrieve(subId));
      return;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      // Re-fetch so out-of-order deliveries always apply the latest state.
      await syncSubscription(await stripe().subscriptions.retrieve(event.data.object.id));
      return;
  }
}
