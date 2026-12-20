import { Suspense } from "react";
import Link from "next/link";
import { getAppUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasAccess } from "@/lib/entitlements";
import { learnerStats, loadQuestMap } from "@/lib/learning";
import { isTrack } from "@/lib/video";
import { BadgeGrid, StatsBar } from "@/components/quest/stats-bar";
import { QuestLegend, QuestMap } from "@/components/quest/quest-map";

export const metadata = { title: "Learn" };

const TRACK_ICON: Record<string, string> = { beginner: "🌱", intermediate: "⚔️", advanced: "👑" };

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
    <div className="flex flex-col gap-4">
      <StatsBar name={user.displayName} trackTitle={track?.title ?? null} {...stats} />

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
                className={`rounded-full border px-3.5 py-1.5 font-semibold ${
                  t.slug === track.slug ? "border-brand bg-brand text-on-brand" : "border-line bg-surface text-ink"
                }`}
              >
                <span aria-hidden>{TRACK_ICON[t.slug] ?? ""} </span>
                {t.title.replace(/ Track$/, "")}
                {!t.unlocked && <span className="sr-only"> (locked)</span>}
                {!t.unlocked && <span aria-hidden> 🔒</span>}
              </Link>
            ))}
          </nav>
          <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
            <section aria-labelledby="track-h" className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="track-h" className="font-display text-xl font-bold">{track.title}</h2>
                <QuestLegend />
              </div>
              {!track.unlocked && (
                <p className="mt-3 rounded-xl bg-surface-2 p-3 text-sm">
                  Pass the boss check of the track before this one to unlock {track.title}.
                </p>
              )}
              <QuestMap track={track} />
            </section>
            <div className="flex flex-col gap-4">
              <section aria-labelledby="plan-h" className="card">
                <h2 id="plan-h" className="mb-1 font-display text-[1.05rem] font-bold">Your plan</h2>
                {active && sub ? (
                  <p className="m-0 text-sm text-muted">
                    {sub.plan.name} · {sub.cancelAtPeriodEnd ? "ends" : "renews"} {sub.currentPeriodEnd.toLocaleDateString("en-US")}
                  </p>
                ) : (
                  <p className="m-0 text-sm text-muted">No active plan yet. Pick one to unlock lessons.</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {!(active && sub) && <Link className="btn btn-gold py-2 text-sm" href="/plans">See plans</Link>}
                  {user.stripeCustomerId && (
                    <form action="/api/billing/portal" method="post">
                      <button type="submit" className="btn btn-ghost py-2 text-sm">Manage billing</button>
                    </form>
                  )}
                </div>
              </section>
              <BadgeGrid earned={stats.badges.map((b) => b.code)} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function LearnPage(props: PageProps<"/learn">) {
  return (
    <main>
      <Suspense fallback={<p>Loading your quest map…</p>}>
        <Learn searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
