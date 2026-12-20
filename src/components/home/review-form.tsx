"use client";

import { useState } from "react";

/** Posts to /api/reviews. Reviews are saved as pending and appear only after an admin approves them. */
export function ReviewForm({ onClose }: { onClose: () => void }) {
  const [rating, setRating] = useState(5);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        rating,
        name: f.get("name"),
        role: f.get("role"),
        email: f.get("email"),
        text: f.get("text"),
        consent: f.get("consent") === "on",
        website: f.get("website") ?? "",
      }),
    }).catch(() => null);
    setStatus(res?.ok ? "sent" : "error");
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col gap-3 p-5">
        <h2 id="write-review-h" className="font-display text-xl font-bold">Thank you!</h2>
        <p className="m-0 text-muted">Your review was sent. It will appear after our team checks it.</p>
        <button type="button" className="btn self-start" onClick={onClose}>Close</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 p-5">
      <h2 id="write-review-h" className="font-display text-xl font-bold">Write a review</h2>
      <fieldset className="m-0 border-0 p-0">
        <legend className="text-sm font-semibold">Rating</legend>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              aria-pressed={n <= rating}
              onClick={() => setRating(n)}
              className={`px-0.5 text-3xl leading-none ${n <= rating ? "text-gold" : "text-line"}`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Name<input name="name" required minLength={2} maxLength={60} className="field font-normal" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          I am a
          <select name="role" className="field font-normal" defaultValue="Parent">
            <option>Parent</option>
            <option>Student</option>
            <option>Adult learner</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Email (not shown)<input name="email" type="email" required maxLength={120} className="field font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Your review<textarea name="text" required minLength={20} maxLength={1500} rows={5} className="field font-normal" />
      </label>
      <label className="hidden" aria-hidden>
        Website<input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="flex items-start gap-2.5 text-sm">
        <input name="consent" type="checkbox" required className="mt-0.5 size-4.5" />
        <span>ECA may show my first name and review on this website.</span>
      </label>
      {status === "error" && <p role="alert" className="m-0 text-sm text-bad">Sorry, that didn&apos;t send. Please try again.</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn btn-gold" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send review"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
