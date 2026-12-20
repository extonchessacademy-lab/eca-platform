"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Hls from "hls.js";

export interface VideoProps {
  lessonId: string;
  src: string; // https://media.../hls/{track}/{level}/{name}/index.m3u8
  track: string;
  level: string;
  startAt: number;
  chapters: { title: string; startSec: number }[];
}

const SAVE_EVERY_MS = 10_000;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * HLS player for the private CloudFront host. Gets signed cookies first, then plays with hls.js
 * (native HLS only where hls.js can't run, e.g. older iPhones). Saves the resume point every 10s, on pause/end and when the tab hides.
 */
export function VideoPlayer({ lessonId, src, track, level, startAt, chapters, onSaved }: VideoProps & { onSaved: (r: SaveResult) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const lastSave = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const [resumedAt, setResumedAt] = useState<number | null>(null);
  const url = `/api/lessons/${lessonId}/progress`;

  const payload = useCallback(() => {
    const v = ref.current;
    if (!v) return null;
    return JSON.stringify({ positionSec: v.currentTime, ...(Number.isFinite(v.duration) ? { durationSec: v.duration } : {}) });
  }, []);

  const save = useCallback(async () => {
    const body = payload();
    if (!body) return;
    lastSave.current = Date.now();
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => null);
    if (res?.ok) onSaved((await res.json()) as SaveResult);
  }, [payload, url, onSaved]);

  useEffect(() => {
    let hls: Hls | null = null;
    let cancelled = false;
    (async () => {
      const session = await fetch("/api/video/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track, level }),
      }).catch(() => null);
      if (cancelled) return;
      if (!session?.ok) {
        setError(session?.status === 403 ? "This video needs an active plan." : "The video could not load. Please try again.");
        return;
      }
      const video = ref.current;
      if (!video) return;
      // Prefer hls.js wherever Media Source Extensions exist. Chrome now reports native HLS support, but its
      // built-in player stalls on audio gaps that hls.js handles. Native HLS is the fallback (older iPhones).
      const { default: HlsCtor } = await import("hls.js");
      if (cancelled) return;
      if (!HlsCtor.isSupported()) {
        if (video.canPlayType("application/vnd.apple.mpegurl")) video.src = src;
        else setError("This browser cannot play the lesson video.");
        return;
      }
      hls = new HlsCtor({ xhrSetup: (xhr) => { xhr.withCredentials = true; } });
      hls.on(HlsCtor.Events.ERROR, (_e, data) => {
        if (data.fatal) setError("The video stopped loading. Refresh the page to try again.");
      });
      hls.loadSource(src);
      hls.attachMedia(video);
    })();
    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [src, track, level]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState !== "hidden") return;
      const body = payload();
      if (body) navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [payload, url]);

  const onLoaded = () => {
    const v = ref.current;
    if (!v || startAt < 5 || startAt > v.duration - 5) return;
    v.currentTime = startAt;
    setResumedAt(startAt);
  };

  return (
    <section aria-label="Lesson video" className="flex flex-col gap-2">
      {error ? (
        <p role="alert" className="rounded-xl border border-current/20 p-4">{error}</p>
      ) : (
        <video
          ref={ref}
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full rounded-2xl bg-black"
          onLoadedMetadata={onLoaded}
          onTimeUpdate={() => {
            if (Date.now() - lastSave.current > SAVE_EVERY_MS) void save();
          }}
          onPause={() => void save()}
          onEnded={() => void save()}
        />
      )}
      {resumedAt !== null && (
        <p className="text-sm">
          Picked up where you left off at {fmt(resumedAt)}.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              if (ref.current) ref.current.currentTime = 0;
              setResumedAt(null);
            }}
          >
            Start over
          </button>
        </p>
      )}
      {chapters.length > 0 && (
        <ol aria-label="Chapters" className="flex flex-wrap gap-2 text-sm">
          {chapters.map((c) => (
            <li key={c.startSec}>
              <button
                type="button"
                className="rounded-full border border-current/30 px-3 py-1"
                onClick={() => {
                  if (ref.current) ref.current.currentTime = c.startSec;
                }}
              >
                {fmt(c.startSec)} {c.title}
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export interface SaveResult {
  percentWatched: number;
  completed: boolean;
  badges: string[];
}
