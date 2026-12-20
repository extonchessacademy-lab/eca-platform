import { BADGES } from "@/lib/badges";
import { nextRank, rankForLevel, xpInLevel } from "@/lib/rank";

export interface StatsBarProps {
  name: string;
  trackTitle: string | null;
  xp: number;
  level: number;
  streakDays: number;
  badges: { code: string; title: string; description: string }[];
}

const nf = new Intl.NumberFormat("en-US");

/** Quest map hero card (prototype): welcome, rank, XP bar to the next rank, streak and badge count. Gold is for rewards only. */
export function StatsBar({ name, trackTitle, xp, level, streakDays, badges }: StatsBarProps) {
  const { have, need } = xpInLevel(xp);
  const next = nextRank(level);
  return (
    <section aria-label="Your progress" className="card grid items-center gap-4 md:grid-cols-[1fr_auto]">
      <div>
        <h1 className="font-display text-[1.7rem] font-bold">Welcome back, {name}! ♟️</h1>
        <div className="text-muted">
          {trackTitle && <>{trackTitle} · </>}Level <b className="text-ink">{level}</b> · Rank: <b className="text-ink">{rankForLevel(level)}</b>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          <div
            className="xp-bar min-w-[200px] flex-1"
            role="progressbar"
            aria-label={`Level ${level} progress`}
            aria-valuemin={0}
            aria-valuemax={need}
            aria-valuenow={have}
          >
            <i style={{ width: `${Math.round((have / need) * 100)}%` }} />
          </div>
          <span className="text-sm text-muted">
            {nf.format(have)} / {nf.format(need)} XP to level {level + 1}
            {next && rankForLevel(level + 1) !== rankForLevel(level) && <> · <b className="text-ink">{next}</b></>}
          </span>
        </div>
      </div>
      <div className="flex gap-2.5">
        <div className="card flex flex-col px-3.5 py-2.5">
          <span className="text-sm text-muted">Streak</span>
          <b className="font-display text-xl">🔥 {streakDays} {streakDays === 1 ? "day" : "days"}</b>
        </div>
        <div className="card flex flex-col px-3.5 py-2.5">
          <span className="text-sm text-muted">Badges</span>
          <b className="font-display text-xl">🏅 {badges.length} / {BADGES.length}</b>
        </div>
      </div>
    </section>
  );
}

const BADGE_ICON: Record<string, string> = {
  FIRST_STEPS: "👣",
  TACTICAL_SPOTTER: "🎯",
  ON_A_ROLL: "🔥",
  BEGINNER_CHAMPION: "🌱",
  ENDGAME_TECHNICIAN: "🏰",
};

/** All skill badges; ones not yet earned are greyed out with how to earn them. */
export function BadgeGrid({ earned }: { earned: string[] }) {
  return (
    <section aria-labelledby="badges-h" className="card">
      <h2 id="badges-h" className="mb-2 font-display text-[1.05rem] font-bold">Skill badges</h2>
      <ul className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-2 md:grid-cols-1">
        {BADGES.map((b) => {
          const on = earned.includes(b.code);
          return (
            <li key={b.code} className={`flex items-center gap-2 rounded-xl bg-surface-2 p-2 ${on ? "" : "opacity-60 grayscale"}`}>
              <span aria-hidden className="text-2xl">{BADGE_ICON[b.code] ?? "🏅"}</span>
              <div className="min-w-0">
                <b className="block text-sm">{b.title}</b>
                <span className="block text-xs text-muted">{on ? "Earned" : b.description}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
