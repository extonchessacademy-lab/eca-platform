import { levelProgress } from "@/lib/quest";
import { XP_PER_LEVEL } from "@/lib/xp";

export interface StatsBarProps {
  xp: number;
  level: number;
  streakDays: number;
  badges: { code: string; title: string; description: string }[];
}

/** XP, level, streak and badges. Gold is for rewards only. */
export function StatsBar({ xp, level, streakDays, badges }: StatsBarProps) {
  const pct = levelProgress(xp, XP_PER_LEVEL);
  return (
    <section aria-label="Your progress" className="grid gap-4 rounded-2xl border border-current/15 p-5 sm:grid-cols-[2fr_1fr_2fr]">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">
          Level {level} · <span className="text-gold">{xp} XP</span>
        </p>
        <div
          role="progressbar"
          aria-label={`Level ${level} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-3 w-full overflow-hidden rounded-full bg-current/10"
        >
          <div className="h-full rounded-full bg-[#c9a227]" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs opacity-75">{XP_PER_LEVEL - (xp % XP_PER_LEVEL)} XP to level {level + 1}</p>
      </div>
      <div className="flex flex-col">
        <p className="text-sm font-semibold">Study streak</p>
        <p className="font-display text-2xl font-extrabold">
          {streakDays} <span className="text-base font-semibold">{streakDays === 1 ? "day" : "days"}</span>
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">Badges</p>
        {badges.length === 0 ? (
          <p className="text-xs opacity-75">Finish your first lesson to earn a badge.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <li key={b.code} title={b.description} className="rounded-full border border-[#c9a227] px-3 py-1 text-xs font-semibold">
                {b.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
