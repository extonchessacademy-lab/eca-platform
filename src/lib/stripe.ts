import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export const stripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY);

/** Lazy client so builds and tests don't need keys. Refuses live keys outside production. */
export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  if (key.startsWith("sk_live_") && process.env.VERCEL_ENV !== "production") {
    throw new Error("Live Stripe key outside production");
  }
  client ??= new Stripe(key, { appInfo: { name: "eca-platform" } });
  return client;
}
