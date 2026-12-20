import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { SignInButton, UserButton } from "@clerk/nextjs";
import { authConfigured, getAppUser } from "@/lib/auth";
import { learnerStats } from "@/lib/learning";
import { rankForLevel, xpInLevel } from "@/lib/rank";
import { ActiveNav, PageHeading } from "./active-nav";
import { NavList } from "./nav-list";
import { ThemeToggle } from "./theme-toggle";

const nf = new Intl.NumberFormat("en-US");

async function SideNav() {
  const user = await getAppUser();
  return (
    <Suspense fallback={<NavList active={null} isAdmin={user?.role === "ADMIN"} />}>
      <ActiveNav isAdmin={user?.role === "ADMIN"} />
    </Suspense>
  );
}

/** Sidebar card: name, rank, level and XP bar (desktop only). */
async function UserCard() {
  const user = await getAppUser();
  if (!user) {
    return (
      <div className="rounded-[14px] border border-[#222] bg-[#151515] p-3 text-sm text-[#cfcfcf]">
        <b className="block text-white">Track your progress</b>
        <span className="text-xs text-[#9a9a9a]">Sign in to earn XP, streaks and badges.</span>
        {authConfigured() && (
          <SignInButton mode="redirect">
            <button type="button" className="btn btn-gold mt-2.5 w-full py-2 text-sm">Sign in</button>
          </SignInButton>
        )}
      </div>
    );
  }
  const stats = await learnerStats(user.id);
  const { have, need } = xpInLevel(stats.xp);
  return (
    <div className="rounded-[14px] border border-[#222] bg-[#151515] p-3">
      <div className="flex items-center gap-2.5">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-gold font-extrabold text-on-gold">
          {user.displayName.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <b className="block truncate text-sm text-white">{user.displayName}</b>
          <span className="text-xs text-[#9a9a9a]">
            {rankForLevel(stats.level)} · Lv {stats.level}
          </span>
        </div>
      </div>
      <div className="xp-bar mt-2.5 h-1.5 bg-[#262626]" role="progressbar" aria-label="XP to next level" aria-valuemin={0} aria-valuemax={need} aria-valuenow={have}>
        <i style={{ width: `${Math.round((have / need) * 100)}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-[#9a9a9a]">
        <span>
          {nf.format(have)} / {nf.format(need)} XP
        </span>
        <span>🔥 {stats.streakDays}</span>
      </div>
    </div>
  );
}

/** Streak and XP pills plus account button in the top bar. */
async function TopStats() {
  const user = await getAppUser();
  if (!user) {
    return authConfigured() ? (
      <SignInButton mode="redirect">
        <button type="button" className="btn btn-gold py-2 text-sm">Sign in</button>
      </SignInButton>
    ) : null;
  }
  const stats = await learnerStats(user.id);
  return (
    <>
      <span className="pill hidden sm:inline-flex" title="Study streak">
        <span aria-hidden>🔥</span> {stats.streakDays}
        <span className="sr-only">day streak</span>
      </span>
      <span className="pill" title="Total XP">
        <span aria-hidden>⭐</span> {nf.format(stats.xp)}
        <span className="sr-only">XP</span>
      </span>
      <UserButton />
    </>
  );
}

/**
 * The approved prototype's app shell: black sidebar with grouped nav (bottom tab bar on phones),
 * a sticky top bar with page title, streak/XP and theme toggle, and the user card.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-cols-1 md:grid-cols-[252px_minmax(0,1fr)]">
      <aside className="fixed inset-x-0 bottom-0 z-20 flex border-t border-[#222] bg-[#0b0b0b] px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] text-[#e8e8e8] md:sticky md:top-0 md:h-dvh md:flex-col md:gap-2.5 md:border-t-0 md:border-r md:border-[#1d1d1d] md:px-3.5 md:py-[18px]">
        <Link href="/" className="hidden items-center gap-2.5 border-b border-[#1f1f1f] px-1.5 pt-1 pb-3 md:flex">
          <Image src="/brand/eca-logo.png" alt="" width={42} height={42} className="rounded-[10px] ring-1 ring-[#2a2a2a]" priority />
          <span>
            <b className="block font-display text-[0.95rem] font-bold tracking-[0.04em] text-white">Exton Chess</b>
            <span className="text-[0.72rem] uppercase tracking-[0.22em] text-[#8a8a8a]">Academy</span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex flex-1 md:flex-col md:overflow-hidden">
          <Suspense fallback={<NavList active={null} isAdmin={false} />}>
            <SideNav />
          </Suspense>
        </nav>
        <div className="hidden md:block">
          <Suspense fallback={null}>
            <UserCard />
          </Suspense>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 border-b border-line bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1180px] items-center gap-3.5 px-4 py-3">
            <Link href="/" className="md:hidden" aria-label="Exton Chess Academy home">
              <Image src="/brand/eca-logo.png" alt="" width={34} height={34} className="rounded-lg" />
            </Link>
            <div className="min-w-0 flex-1">
              <Suspense fallback={<div className="h-11" />}>
                <PageHeading />
              </Suspense>
            </div>
            <div className="flex items-center gap-2">
              <Suspense fallback={null}>
                <TopStats />
              </Suspense>
              <ThemeToggle />
            </div>
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 pt-5 pb-24 md:pb-16">{children}</div>
      </div>
    </div>
  );
}
