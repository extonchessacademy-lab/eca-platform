import { Suspense } from "react";
import Link from "next/link";
import { getAppUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasAccess } from "@/lib/entitlements";

export const metadata = { title: "Learn" };

async function Welcome() {
  const user = await getAppUser();
  if (!user) return <p>Please sign in.</p>;
  const entitlements = await db().entitlement.findMany({ where: { userId: user.id } });
  const active = hasAccess(entitlements, { kind: "platform" });
  const sub = await db().subscription.findFirst({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, include: { plan: true } });
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-3xl font-extrabold">Welcome, {user.displayName}</h1>
      {active && sub ? (
        <p>
          {sub.plan.name} plan · {sub.cancelAtPeriodEnd ? "ends" : "renews"} {sub.currentPeriodEnd.toLocaleDateString("en-US")}
        </p>
      ) : (
        <p>
          No active plan yet. <Link className="underline" href="/plans">See plans</Link>
        </p>
      )}
      {user.stripeCustomerId && (
        <form action="/api/billing/portal" method="post">
          <button type="submit" className="rounded-full border border-current px-4 py-2 text-sm font-semibold">Manage billing</button>
        </form>
      )}
      <p className="text-sm opacity-75">Quest map arrives in week 3.</p>
    </div>
  );
}

export default function LearnPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12">
      <Suspense fallback={<p>Loading…</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}
