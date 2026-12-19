import { Suspense } from "react";
import Link from "next/link";
import { getAppUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasAccess } from "@/lib/entitlements";
import { learnerStats, loadQuestMap } from "@/lib/learning";
import { isTrack } from "@/lib/video";
import { StatsBar } from "@/components/quest/stats-bar";
import { QuestMap } from "@/components/quest/quest-map";

export const metadata = { title: "Learn" };

async function Learn({ searchParams }: { searchParams: PageProps<"/learn">["searchParams"] }) {
  const user = await getAppUser();
  if (!user) return <p>Please sign in.</p>;
  const sp = await searchParams;
  const [entitlements, sub, stats, tracks] = await Promise.all([
    db().entitlement.findMany({ where: { userId: user.id } }),
    db().subscription.findFirst({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, include: { plan: true } }),
    learnerStats(user.id),
    loadQuestMap(user.id),
  ]);
  const active = hasAccess(entitlements, { kind: "platform" });
  const requested = isTrack(sp.track) ? sp.track : null;
  const track =
    tracks.find((t) => t.slug === requested) ?? [...tracks].reverse().find((t) => t.unlocked) ?? tracks[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Welcome, {user.displayName}</h1>
          {active && sub ? (
            <p className="text-sm">
              {sub.plan.name} plan · {sub.cancelAtPeriodEnd ? "ends" : "renews"} {sub.currentPeriodEnd.toLocaleDateString("en-US")}
            </p>
          ) : (
            <p className="text-sm">
              No active plan yet. <Link className="underline" href="/plans">See plans</Link> to unlock lessons.
            </p>
          )}
        </div>
        {user.stripeCustomerId && (
          <form action="/api/billing/portal" method="post">
            <button type="submit" className="rounded-full border border-current px-4 py-2 text-sm font-semibold">Manage billing</button>
          </form>
        )}
      </div>

      <StatsBar {...stats} />

      {tracks.length === 0 ? (
        <p>The curriculum is being set up. Check back soon.</p>
      ) : (
        <>
          <nav aria-label="Tracks" className="flex flex-wrap gap-2">
            {tracks.map((t) => (
              <Link
                key={t.slug}
                href={`/learn?track=${t.slug}`}
                aria-current={t.slug === track.slug ? "page" : undefined}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                  t.slug === track.slug ? "border-foreground bg-foreground text-background" : "border-current/30"
                }`}
              >
                {t.title}
                {!t.unlocked && <span className="sr-only"> (locked)</span>}
                {!t.unlocked && <span aria-hidden> 🔒</span>}
              </Link>
            ))}
          </nav>
          {!track.unlocked && (
            <p className="rounded-xl border border-current/20 p-3 text-sm">
              Pass the boss check of the track before this one to unlock {track.title}.
            </p>
          )}
          <QuestMap track={track} />
        </>
      )}
    </div>
  );
}

export default function LearnPage(props: PageProps<"/learn">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12">
      <Suspense fallback={<p>Loading your quest map…</p>}>
        <Learn searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
