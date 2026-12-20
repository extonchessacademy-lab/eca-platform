import Image from "next/image";
import Link from "next/link";
import { REVIEWS } from "@/content/reviews";
import { SUBSCRIPTION_POLICY } from "@/lib/policies";
import { ReviewCarousel } from "@/components/home/review-carousel";
import { RegistrationForm } from "@/components/home/registration-form";
import { MobileCta } from "@/components/home/mobile-cta";

const TITLE = [
  { w: "Your", grad: false },
  { w: "chess", grad: true },
  { w: "journey", grad: true },
  { w: "begins", grad: false },
  { w: "here!", grad: false },
];

const STATS = [
  { big: "6–16 years", small: "Age group we coach" },
  { big: "3 × 6", small: "Tracks × piece levels" },
  { big: "8-class", small: "Live coaching terms" },
  { big: "★ 5.0", small: `From ${REVIEWS.length} parent reviews`, href: "#reviews" },
  { big: "1600–2000+", small: "USCF / FIDE-rated coaches" },
];

const PROGRAMS = [
  { icon: "👤", title: "1-on-1 coaching", body: "Personal lessons shaped to your child's level, goals and tournament schedule.", note: "Based on coach's availability only.", cta: "Enroll →", href: "#register" },
  { icon: "👥", title: "Group classes", body: "Small online groups (4–6 students) that learn together through 8-class terms.", cta: "Enroll →", href: "#register" },
  { icon: "📺", title: "Self-paced video library", body: "Monthly, half-yearly or annual access to every track, with XP, badges and AI game reviews.", cta: "See plans →", href: "/plans" },
];

const TRACKS = [
  { slug: "beginner", icon: "🌱", title: "Beginner Track", tag: "Start here", body: "Welcome Kit · Pre-Req · Crash Course, then six levels." },
  { slug: "intermediate", icon: "⚔️", title: "Intermediate Track", tag: "L1–L6", body: "Tactics, pawn structures, open files and gambits." },
  { slug: "advanced", icon: "👑", title: "Advanced Track", tag: "L1–L6", body: "Repertoire, prophylaxis and endgames: opposition, triangulation, zugzwang." },
];

const WHY = [
  { icon: "🗺️", title: "Quest map & XP", body: "Levels, streaks and badges turn practice into an adventure.", href: "/learn" },
  { icon: "🤖", title: "AI game coach", body: "Upload tournament games and get kid-friendly feedback and drills.", href: "/analyzer" },
  { icon: "🎬", title: "Video lessons + checkpoints", body: "Coach videos pause for quick puzzles so concepts stick.", href: "/lessons" },
  { icon: "📊", title: "Parent & coach dashboard", body: "See progress, time spent, game reviews and coach notes.", href: "/progress" },
];

const CREDENTIALS = [
  "🌍 World Youth Championship participant (1998)",
  "🏅 ARENA FIDE Master (2019)",
  "📊 ELO rating 2078 & FIDE rating 2005 (1997)",
  "♟️ Learned chess at 4, nearly three decades of play",
  "🏆 10 years of State, National and FIDE-rated tournaments",
  "🎓 More than a decade teaching students aged 6–16 years",
];

function SectionHead({ id, title, sub }: { id: string; title: string; sub?: string }) {
  return (
    <>
      <h2 id={id} className="mb-1 font-display text-2xl font-extrabold">{title}</h2>
      {sub && <p className="mt-0 mb-3.5 text-muted">{sub}</p>}
    </>
  );
}

export default function Home() {
  return (
    <main className="flex flex-col">
      {/* Hero */}
      <section
        id="hero"
        aria-labelledby="hero-h"
        className="relative isolate grid items-center gap-7 overflow-hidden rounded-[22px] bg-[#0b0b0b] px-5 py-7 text-[#f5f5f5] md:grid-cols-[1.3fr_1fr] md:px-9 md:py-10"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(420px_circle_at_30%_40%,rgba(242,183,5,.16),transparent_60%)]" />
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#ffc83d]">Online chess lessons · Ages 6–16 years</span>
          <h1 id="hero-h" className="h-title mt-2 mb-3 font-display text-[clamp(2rem,4.6vw,3.2rem)] leading-[1.15] font-extrabold tracking-[-0.02em]" aria-label="Your chess journey begins here!">
            {TITLE.map((t, i) => (
              <span key={t.w}>
                <span aria-hidden className={`w ${t.grad ? "grad" : ""}`} style={{ "--i": i } as React.CSSProperties}>
                  {t.w}
                </span>{" "}
              </span>
            ))}
          </h1>
          <p className="m-0 max-w-[560px] text-[1.05rem] text-[#cfcfcf]">
            Exton Chess Academy offers online chess lessons for children aged 6–16 years. Our curriculum is built for progressive learning, taking students from absolute beginner to advanced tournament player.
          </p>
          <div className="mt-[18px] flex flex-col items-start gap-2.5">
            <a href="#register" className="btn btn-gold">Register for a term</a>
            <Link href="/plans" className="btn btn-outline">Explore self-paced plans</Link>
            <Link href="/learn" className="btn btn-outline">See the curriculum ▶</Link>
          </div>
          <blockquote className="mt-[26px] mb-0 border-l-[3px] border-[#ffc83d] pl-3.5 font-display text-[1.05rem] font-medium text-[#e6e6e6]">
            “Chess is everything: art, science, and sport.”
            <cite className="mt-1 block font-sans text-xs not-italic text-[#9a9a9a]">Anatoly Karpov</cite>
          </blockquote>
        </div>
        <div className="relative -my-10 -mr-9 hidden self-stretch md:block">
          <Image
            src="/brand/hero.jpg"
            alt="A chessboard and clock ready for a game, lit by a single spotlight"
            fill
            priority
            sizes="(min-width: 768px) 40vw, 0px"
            className="object-cover [mask-image:linear-gradient(90deg,transparent_0,#000_28%)]"
          />
        </div>
      </section>

      {/* Quick stats */}
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-5">
        {STATS.map((s, i) => {
          const inner = (
            <>
              <b className="font-display text-[1.4rem]">{s.big}</b>
              <span className="text-[0.85rem] text-muted">{s.small}</span>
            </>
          );
          const cls = `card flex flex-col items-center gap-0.5 text-center ${i === STATS.length - 1 ? "col-span-2 md:col-span-1" : ""}`;
          return s.href ? (
            <a key={s.big} href={s.href} className={`${cls} transition-transform hover:-translate-y-0.5 [&_b]:text-gold-ink`}>{inner}</a>
          ) : (
            <div key={s.big} className={cls}>{inner}</div>
          );
        })}
      </div>

      {/* Programs */}
      <section aria-labelledby="programs-h" className="mt-9">
        <SectionHead id="programs-h" title="Programs" sub="Learn live with a coach, at your own pace, or both." />
        <div className="grid gap-4 md:grid-cols-3">
          {PROGRAMS.map((p) => (
            <div key={p.title} className="card flex flex-col gap-1">
              <span aria-hidden className="text-3xl">{p.icon}</span>
              <h3 className="font-display text-[1.05rem] font-bold">{p.title}</h3>
              <p className="m-0 flex-1 text-muted">
                {p.body} {p.note && <b className="text-ink">{p.note}</b>}
              </p>
              {p.href.startsWith("#") ? (
                <a href={p.href} className="mt-2 font-bold">{p.cta}</a>
              ) : (
                <Link href={p.href} className="mt-2 font-bold">{p.cta}</Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Curriculum */}
      <section aria-labelledby="curriculum-h" className="mt-9">
        <SectionHead id="curriculum-h" title="Chess curriculum" sub="Three tracks, each with six levels named after the pieces, from Pawn to King." />
        <div className="grid gap-4 md:grid-cols-3">
          {TRACKS.map((t) => (
            <div key={t.slug} className="card flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-[1.05rem] font-bold">
                  <span aria-hidden>{t.icon}</span> {t.title}
                </h3>
                <span className="pill">{t.tag}</span>
              </div>
              <p className="m-0 text-sm text-muted">{t.body}</p>
              <div aria-hidden className="text-2xl tracking-[0.25em] text-muted">♟ ♞ ♝ ♜ ♛ ♚</div>
              <Link href={`/learn?track=${t.slug}`} className="btn btn-ghost">Open track</Link>
            </div>
          ))}
        </div>
      </section>

      {/* Why ECA */}
      <section aria-labelledby="why-h" className="mt-9">
        <SectionHead id="why-h" title="Why ECA online" sub="Coaching, plus a platform that keeps kids practicing between classes." />
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {WHY.map((w) => (
            <Link key={w.title} href={w.href} className="card flex flex-col gap-1 transition hover:-translate-y-[3px] hover:border-gold">
              <span aria-hidden className="text-3xl">{w.icon}</span>
              <h3 className="mt-1 font-display text-[1.05rem] font-bold">{w.title}</h3>
              <p className="m-0 text-sm text-muted">{w.body}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Founder and coaches */}
      <section aria-labelledby="founder-h" className="mt-9">
        <SectionHead id="founder-h" title="Meet our Founder and Head Coach" />
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <div className="card grid items-start gap-5 sm:grid-cols-[200px_1fr]">
            <Image src="/brand/founder.jpg" alt="ECA Founder and Head Coach at a tournament board" width={200} height={250} className="h-[300px] w-full rounded-[14px] object-cover object-[50%_15%] sm:h-[250px] sm:w-[200px]" />
            <div>
              <span className="eyebrow">Credentials</span>
              <h3 className="mt-1 font-display text-[1.05rem] font-bold">Former FIDE-rated national player</h3>
              <ul className="mt-2 grid list-none gap-1.5 p-0 text-[0.92rem]">
                {CREDENTIALS.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          </div>
          <div className="card">
            <span className="eyebrow">Coaching staff</span>
            <h3 className="mt-1 font-display text-[1.05rem] font-bold">Strong players who love teaching kids</h3>
            <p className="text-muted">
              Our faculty are USCF / FIDE-rated players (1600–2000+) who are great with children of all ages. Every coach has passed PA clearances. They teach because they enjoy it, mentoring kids who play for fun as well as those aiming for a serious chess career.
            </p>
          </div>
        </div>
      </section>

      <ReviewCarousel reviews={REVIEWS} />

      {/* Academy showcase */}
      <section aria-labelledby="academy-h" className="relative mt-9 flex flex-col overflow-hidden rounded-[22px] bg-[#0b0b0b] shadow-[0_20px_50px_rgba(0,0,0,.18)] sm:block sm:min-h-[440px]">
        <div className="relative h-[220px] sm:absolute sm:inset-0 sm:h-auto">
          <Image src="/brand/academy.jpg" alt="Exton Chess Academy storefront with the ECA crest above the entrance" fill sizes="(min-width: 768px) 80vw, 100vw" className="object-cover object-[50%_20%]" />
          <div aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(270deg,rgba(0,0,0,.82)_0%,rgba(0,0,0,.45)_40%,rgba(0,0,0,0)_65%),linear-gradient(0deg,rgba(0,0,0,.35),transparent_40%)] sm:block" />
          <span className="absolute top-[18px] left-[18px] rounded-full border border-white/25 bg-black/40 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">📍 Our Academy · Est. 2018</span>
        </div>
        <div className="relative mx-3 -mt-10 mb-3 rounded-[18px] border border-white/15 bg-[rgba(15,15,15,.9)] p-6 text-[#f3f3f3] backdrop-blur-xl sm:my-7 sm:mr-7 sm:ml-auto sm:max-w-[440px] sm:bg-[rgba(15,15,15,.55)]">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#ffc83d]">Where it all began · 2018</span>
          <h2 id="academy-h" className="mt-1.5 mb-2 font-display text-[clamp(1.4rem,3vw,2rem)] font-extrabold text-white">From our academy in Exton to students everywhere</h2>
          <p className="m-0 text-[#d6d6d6]">
            Founded in 2018, Exton Chess Academy grew from a local classroom where kids came to learn, compete and fall in love with the game. Before COVID, ECA went online with the same structured curriculum and personal coaching, reaching students across 8 states in the USA and in Canada.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold">
            {["♟ Structured levels", "🏆 Club quads & tournaments", "💻 Live online classes", "🌎 8 US states + Canada"].map((c) => (
              <span key={c} className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1">{c}</span>
            ))}
          </div>
          <div className="mt-3.5 flex flex-wrap gap-2.5">
            <a href="#register" className="btn btn-gold">Register now</a>
            <a href="mailto:extonchessacademy@gmail.com" className="btn btn-outline">Get in touch</a>
          </div>
        </div>
      </section>

      {/* Registration + policies */}
      <div className="mt-9 grid gap-4 md:grid-cols-[2fr_1fr]">
        <section id="register" aria-labelledby="register-h" className="card scroll-mt-24">
          <h2 id="register-h" className="mb-1 font-display text-xl font-extrabold">Registration</h2>
          <p className="mt-0 text-sm text-muted">Tell us about your child and we&apos;ll recommend a track and class.</p>
          <RegistrationForm />
        </section>
        <section aria-labelledby="policies-h" className="self-start rounded-[12px] border border-[color-mix(in_srgb,var(--warn)_50%,var(--line))] bg-[color-mix(in_srgb,var(--warn)_8%,var(--surface))] p-3.5">
          <h3 id="policies-h" className="font-display text-[1.05rem] font-bold">📋 ECA policies</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.92rem]">
            <li>Course fee covers one full <b>term of 8 classes</b>.</li>
            <li><b>No make-up classes</b> for absences. Recordings of concepts taught are available for the term.</li>
            <li><b>No refunds.</b> Credit toward future ECA classes only if discussed and agreed in advance.</li>
            <li>
              <b>Self-paced subscriptions</b> (monthly, half-yearly, annual): {SUBSCRIPTION_POLICY.join(" ")}
            </li>
          </ul>
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-9 border-t border-line pt-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <b>EXTON CHESS ACADEMY</b>
            <div className="text-sm text-muted">Online chess coaching for ages 6–16 years · Since 2018</div>
          </div>
          <div className="flex flex-col items-start text-sm [&_a]:py-1 [&_a]:underline">
            <a href="mailto:extonchessacademy@gmail.com">extonchessacademy@gmail.com</a>
            <a href="tel:+16107197525">(610) 719-7525</a>
            <a href="https://facebook.com/extonchessacademy" target="_blank" rel="noopener noreferrer">Facebook</a>
          </div>
          <div className="text-sm text-muted">
            <Link href="/plans" className="underline">Plans</Link> · <Link href="/learn" className="underline">Curriculum</Link> ·{" "}
            <a href="https://www.extonchessacademy.com" className="underline">extonchessacademy.com</a>
          </div>
        </div>
        <div className="mt-3.5 text-sm text-muted">© 2026 Exton Chess Academy · All rights reserved</div>
      </footer>

      <MobileCta heroId="hero" />
    </main>
  );
}
