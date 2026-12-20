"use client";

import { useState } from "react";
import Link from "next/link";
import type { PlanCode, PlanDef } from "@/lib/plans";

type Kind = "library" | "term";

const usd = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
const PER: Record<PlanDef["interval"], string> = { MONTH: "/mo", HALF_YEAR: "/6 mo", YEAR: "/yr", TERM: "/term" };
const MONTHS: Record<PlanDef["interval"], number> = { MONTH: 1, HALF_YEAR: 6, YEAR: 12, TERM: 1 };

function features(plan: PlanDef, monthlyCents: number, prev: PlanDef | null): string[] {
  if (plan.interval === "TERM") {
    const perClass = usd(plan.priceCents / 8);
    return [
      `8 live classes · ${perClass} per class`,
      plan.code === "one_on_one_term" ? "Based on coach's availability only" : "Small online group (4–6 students)",
      "Self-paced library access during the term",
    ];
  }
  const list = [prev ? `Everything in ${prev.name}` : "All 3 tracks (18 levels)"];
  if (!prev) list.push("Checkpoints, XP & badges");
  list.push(`${plan.aiReviewsPerMonth} AI game reviews / month`);
  const months = MONTHS[plan.interval];
  if (months > 1) {
    const perMonth = plan.priceCents / months;
    const save = Math.round((1 - perMonth / monthlyCents) * 100);
    list.push(`${usd(Math.round(perMonth))}/mo · save ${save}%`);
  }
  return list;
}

/**
 * Prototype "Plans & Enrollment": pick library or term, pick a plan, tick both policy boxes, then Stripe Checkout.
 * Posts plan + policyAck to /api/checkout (unchanged contract).
 */
export function PlanPicker({ library, terms, subscriptionPolicy, termPolicy }: { library: PlanDef[]; terms: PlanDef[]; subscriptionPolicy: string[]; termPolicy: string[] }) {
  const [kind, setKind] = useState<Kind>("library");
  const [selected, setSelected] = useState<PlanCode>("half_yearly");
  const [acks, setAcks] = useState([false, false]);
  const plans = kind === "library" ? library : terms;
  const plan = plans.find((p) => p.code === selected) ?? plans[0];
  const ready = acks.every(Boolean);

  function switchKind(k: Kind) {
    setKind(k);
    setSelected(k === "library" ? "half_yearly" : "group_term");
    setAcks([false, false]);
  }

  const ackText =
    kind === "library"
      ? ["I understand the subscription auto-renews and keeps access until the end of the paid period.", "I understand there are no refunds for digital products."]
      : ["I understand there are no make-up classes, and recordings are provided instead.", "I understand there are no refunds, only pre-agreed ECA credit."];

  return (
    <form action="/api/checkout" method="post" className="flex flex-col gap-4">
      <ol aria-label="Checkout steps" className="m-0 flex list-none flex-wrap gap-2 p-0 text-xs font-semibold">
        {["1 Choose plan", "2 Review policies", "3 Secure checkout"].map((s, i) => {
          const on = i === 0 || i === 1 || (i === 2 && ready);
          return (
            <li key={s} className={`rounded-full px-2.5 py-1 ${on ? "bg-brand text-on-brand" : "bg-surface-2 text-muted"}`}>{s}</li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[1.7rem] font-bold">Plans &amp; Enrollment</h1>
        <div role="group" aria-label="Plan type" className="inline-flex gap-1 rounded-xl bg-surface-2 p-1">
          {([["library", "📺 Self-paced library"], ["term", "👩‍🏫 Live coaching term"]] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => switchKind(k)}
              className={`rounded-[9px] px-3.5 py-2 text-sm font-bold ${kind === k ? "bg-surface text-brand shadow-card" : "text-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <fieldset className={`m-0 grid gap-4 border-0 p-0 ${kind === "library" ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        <legend className="sr-only">{kind === "library" ? "Self-paced library plans" : "Live coaching terms"}</legend>
        {plans.map((p, i) => {
          const on = p.code === plan.code;
          return (
            <label key={p.code} className={`card relative flex cursor-pointer flex-col gap-2 border-2 ${on ? "border-brand" : "border-line"}`}>
              <input type="radio" name="plan" value={p.code} checked={on} onChange={() => setSelected(p.code)} className="sr-only" />
              {p.code === "half_yearly" && (
                <span className="absolute -top-[11px] right-3 rounded-full bg-gold px-2.5 py-0.5 text-xs font-extrabold text-on-gold">Most popular</span>
              )}
              <h3 className="font-display text-[1.05rem] font-bold">{p.name}</h3>
              <div className="font-display text-[2rem] font-extrabold">
                {usd(p.priceCents)}
                <span className="font-sans text-sm font-normal text-muted">{PER[p.interval]}</span>
              </div>
              <ul className="m-0 list-disc pl-[18px] text-[0.9rem] text-muted">
                {features(p, library[0].priceCents, kind === "library" && i > 0 ? plans[i - 1] : null).map((f) => <li key={f}>{f}</li>)}
              </ul>
              <span className={`mt-auto text-sm font-bold ${on ? "text-gold-ink" : "text-muted"}`}>{on ? "✓ Selected" : "Select"}</span>
            </label>
          );
        })}
      </fieldset>

      <section aria-labelledby="policy-h" className="rounded-xl border border-[color-mix(in_srgb,var(--warn)_50%,var(--line))] bg-[color-mix(in_srgb,var(--warn)_8%,var(--surface))] p-3.5">
        <h3 id="policy-h" className="font-display text-[1.05rem] font-bold">📋 Before you continue: ECA policies</h3>
        <ul className="mt-2 mb-2 list-disc space-y-1.5 pl-5">
          {(kind === "library" ? subscriptionPolicy : termPolicy).map((p) => <li key={p}>{p}</li>)}
        </ul>
        {ackText.map((t, i) => (
          <label key={t} className="my-2 flex items-start gap-2.5 text-[0.9rem]">
            <input
              type="checkbox"
              name={i === 0 ? "policyAck" : undefined}
              required
              checked={acks[i]}
              onChange={(e) => setAcks((a) => a.map((v, j) => (j === i ? e.target.checked : v)))}
              className="mt-0.5 size-[18px] shrink-0"
            />
            <span>{t}</span>
          </label>
        ))}
      </section>

      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm text-muted">Selected</div>
          <b>
            {plan.name} · {usd(plan.priceCents)} {PER[plan.interval]}
          </b>
        </div>
        <div className="flex flex-wrap gap-2">
          {kind === "term" && <Link href="/#register" className="btn btn-ghost">Send an inquiry instead</Link>}
          <button type="submit" className="btn">🔒 Continue to secure checkout</button>
        </div>
      </div>
      <p className="m-0 text-sm text-muted">
        Payments by Stripe Checkout. Manage or cancel any time from the billing portal. Test mode: card 4242 4242 4242 4242, any future date and CVC.
      </p>
    </form>
  );
}
