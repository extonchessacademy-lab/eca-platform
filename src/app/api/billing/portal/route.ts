import { NextResponse } from "next/server";
import { getAppUser, authConfigured } from "@/lib/auth";
import { stripe, stripeConfigured } from "@/lib/stripe";

/** Stripe Customer Portal: manage card, cancel (access continues to period end). */
export async function POST(req: Request) {
  if (!authConfigured() || !stripeConfigured() || !process.env.DATABASE_URL) {
    return Response.json({ error: "billing_unavailable" }, { status: 503 });
  }
  const origin = new URL(req.url).origin;
  const user = await getAppUser();
  if (!user) return NextResponse.redirect(`${origin}/sign-in`, 303);
  if (!user.stripeCustomerId) return NextResponse.redirect(`${origin}/plans`, 303);
  const session = await stripe().billingPortal.sessions.create({ customer: user.stripeCustomerId, return_url: `${origin}/learn` });
  return NextResponse.redirect(session.url, 303);
}
