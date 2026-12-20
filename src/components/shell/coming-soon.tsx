import Link from "next/link";

/** Placeholder for prototype screens that are not built yet, so the nav matches the approved design. */
export function ComingSoon({ icon, title, when, points }: { icon: string; title: string; when: string; points: string[] }) {
  return (
    <main className="flex flex-col gap-4">
      <section className="card flex flex-col gap-3 md:p-7">
        <span aria-hidden className="text-4xl">{icon}</span>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-[1.7rem] font-bold">{title}</h1>
          <span className="rounded-md bg-gold px-2 py-0.5 text-xs font-extrabold text-on-gold">Coming soon</span>
        </div>
        <p className="m-0 text-muted">{when}</p>
        <ul className="m-0 list-disc space-y-1 pl-5">
          {points.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Link href="/learn" className="btn">Go to Quest Map</Link>
          <Link href="/" className="btn btn-ghost">Home</Link>
        </div>
      </section>
    </main>
  );
}
