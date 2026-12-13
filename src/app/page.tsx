import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-8 px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-widest text-gold">Exton Chess Academy · Since 2018</p>
      <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-6xl">
        Start your <span className="text-gold">chess journey</span>
      </h1>
      <p className="max-w-2xl text-lg opacity-80">
        Live classes with 1600–2000+ USCF / FIDE-rated coaches, interactive lessons, daily puzzles and AI game review
        for students 6–16 years.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/learn" className="rounded-full bg-foreground px-6 py-3 font-semibold text-background">
          Start learning
        </Link>
        <Link href="#plans" className="rounded-full border border-current px-6 py-3 font-semibold">
          See plans
        </Link>
      </div>
      <p className="text-xs opacity-75">Platform build in progress. The full home page is ported from the approved prototype in week 3.</p>
    </main>
  );
}
