import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { HANDLED_EVENTS } from "@/lib/billing";
import { handleStripeEvent } from "@/lib/stripe-sync";

/**
 * Stripe webhook. Verifies the signature on the raw body, skips events already processed
 * (WebhookEvent table), and records an event only after it was applied, so failures are retried.
 */
export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "missing_signature" }, { status: 400 });
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY || !process.env.DATABASE_URL) {
    return Response.json({ error: "webhook_unavailable" }, { status: 503 });
  }

  const payload = await req.text();
  let event;
  try {
    event = await stripe().webhooks.constructEventAsync(payload, signature, secret);
  } catch {
    return Response.json({ error: "invalid_signature" }, { status: 400 });
  }
  if (!HANDLED_EVENTS.has(event.type)) return Response.json({ received: true, ignored: true });

  const seen = await db().webhookEvent.findUnique({ where: { stripeEventId: event.id } });
  if (seen) return Response.json({ received: true, duplicate: true });

  await handleStripeEvent(event);
  try {
    await db().webhookEvent.create({ data: { stripeEventId: event.id, type: event.type } });
  } catch (e) {
    // A parallel delivery finished first; the handlers are idempotent, so this is fine.
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
  }
  return Response.json({ received: true });
}
