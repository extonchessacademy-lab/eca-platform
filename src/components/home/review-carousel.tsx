"use client";

import { useRef, useState } from "react";
import type { PublicReview } from "@/content/reviews";
import { ReviewForm } from "./review-form";

function ReviewCard({ r }: { r: PublicReview }) {
  const [open, setOpen] = useState(false);
  const long = r.text.length > 420;
  return (
    <figure className="card m-0 flex snap-start flex-col gap-2.5">
      {r.kind === "recommends" ? (
        <div className="text-sm text-gold-ink">👍 Recommends ECA</div>
      ) : (
        <div className="text-lg tracking-[2px] text-gold" role="img" aria-label="5 out of 5 stars">★★★★★</div>
      )}
      <blockquote className={`m-0 flex-1 text-[0.92rem] leading-relaxed ${long && !open ? "line-clamp-9" : ""}`}>{r.text}</blockquote>
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="self-start text-sm font-bold underline">
          {open ? "Show less" : "Read more"}
        </button>
      )}
      <figcaption className="flex items-center gap-2.5 border-t border-line pt-2.5">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-gold font-extrabold text-on-gold">
          {r.name.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <b className="block text-sm">{r.name}</b>
          <span className="text-xs text-muted">
            Parent · {r.source} · {r.when}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}

/** "What parents say": swipeable row of review cards, prev/next buttons and a write-a-review dialog. */
export function ReviewCarousel({ reviews }: { reviews: PublicReview[] }) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth, behavior: "smooth" });

  return (
    <section aria-labelledby="reviews-h" id="reviews" className="mt-9 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="reviews-h" className="font-display text-2xl font-extrabold">What parents say</h2>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg tracking-[2px] text-gold" aria-hidden>★★★★★</span>
            <b className="font-display text-xl">5.0</b>
            <span className="text-sm text-muted">from {reviews.length} parent reviews</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-gold px-3.5 py-2" onClick={() => dialog.current?.showModal()}>
            ✍️ Write a review
          </button>
          <button type="button" aria-label="Previous reviews" onClick={() => scroll(-1)} className="grid size-9 place-items-center rounded-[10px] border border-line bg-surface">‹</button>
          <button type="button" aria-label="Next reviews" onClick={() => scroll(1)} className="grid size-9 place-items-center rounded-[10px] border border-line bg-surface">›</button>
        </div>
      </div>
      <div
        ref={track}
        tabIndex={0}
        aria-label="Parent reviews"
        role="region"
        className="mt-3.5 grid snap-x snap-mandatory auto-cols-[88%] grid-flow-col items-stretch gap-4 overflow-x-auto px-0.5 pt-1 pb-2 [scrollbar-width:none] md:auto-cols-[calc((100%-32px)/3)]"
      >
        {reviews.map((r) => <ReviewCard key={r.name + r.when} r={r} />)}
      </div>
      <p className="mt-1.5 text-center text-xs text-muted">Facebook recommendations are counted as 5 stars.</p>

      <dialog ref={dialog} aria-labelledby="write-review-h" className="m-auto w-[min(560px,calc(100%-32px))] rounded-[14px] border border-line bg-surface p-0 text-ink backdrop:bg-black/55">
        <ReviewForm onClose={() => dialog.current?.close()} />
      </dialog>
    </section>
  );
}
