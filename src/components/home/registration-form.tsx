"use client";

import { useState } from "react";

const AGES = Array.from({ length: 11 }, (_, i) => i + 6);

/** Registration inquiry, emailed to ECA by /api/register. Falls back to plain email if sending fails. */
export function RegistrationForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    }).catch(() => null);
    if (res?.ok) {
      form.reset();
      setStatus("sent");
    } else setStatus("error");
  }

  const label = "flex flex-col gap-1 text-[0.85rem] font-semibold";
  return (
    <form onSubmit={submit} className="grid gap-2.5 sm:grid-cols-2">
      <label className={label}>Parent name<input name="parentName" required minLength={2} maxLength={80} autoComplete="name" className="field font-normal" /></label>
      <label className={label}>Email<input name="email" type="email" required maxLength={120} autoComplete="email" className="field font-normal" /></label>
      <label className={label}>Child&apos;s name<input name="childName" required maxLength={80} className="field font-normal" /></label>
      <label className={label}>
        Child&apos;s age
        <select name="childAge" defaultValue="10" className="field font-normal">
          {AGES.map((a) => <option key={a}>{a}</option>)}
        </select>
      </label>
      <label className={label}>
        Experience
        <select name="experience" className="field font-normal">
          <option>New to chess</option>
          <option>Knows how pieces move</option>
          <option>Plays in tournaments</option>
        </select>
      </label>
      <label className={label}>
        Interested in
        <select name="interest" className="field font-normal">
          <option>Group classes</option>
          <option value="1-on-1 coaching">1-on-1 coaching (based on coach&apos;s availability)</option>
          <option>Self-paced library</option>
        </select>
      </label>
      <label className={label}>Your City / Country<input name="location" maxLength={120} placeholder="e.g. Exton, PA, USA" className="field font-normal" /></label>
      <label className={label}>USCF or FIDE rating (if any)<input name="rating" maxLength={40} placeholder="e.g. USCF 950" className="field font-normal" /></label>
      <label className={`${label} sm:col-span-2`}>
        Goals and weekly time available
        <textarea name="goals" rows={3} maxLength={1500} placeholder="e.g. Wants to play first tournament this spring; about 2 hours a week." className="field font-normal" />
      </label>
      <label className="hidden" aria-hidden>
        Website<input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" className="btn" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send registration"}
        </button>
        <p aria-live="polite" className="m-0 text-sm">
          {status === "sent" && "Thanks! We will be in touch within 1 business day."}
          {status === "error" && (
            <>
              Sorry, that didn&apos;t send. Email us at{" "}
              <a className="underline" href="mailto:extonchessacademy@gmail.com">extonchessacademy@gmail.com</a>.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
