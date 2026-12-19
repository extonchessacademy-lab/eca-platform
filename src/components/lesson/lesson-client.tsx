"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { XP_RULES } from "@/lib/xp";
import { VideoPlayer, type SaveResult, type VideoProps } from "./video-player";
import { Checkpoint, type CheckResult, type StepView } from "./checkpoint";

interface Props {
  lessonId: string;
  video: Omit<VideoProps, "lessonId"> | null;
  steps: StepView[];
  stepsPassed: number;
  completed: boolean;
  backHref: string;
  nextHref: string | null;
}

/** Video, then checkpoints in order, then a celebration with XP and any new badges. */
export function LessonClient({ lessonId, video, steps, stepsPassed, completed, backHref, nextHref }: Props) {
  const graded = steps.filter((s): s is StepView & { fen: string } => s.graded && Boolean(s.fen));
  const notes = steps.filter((s) => !s.graded && s.prompt);
  const [passed, setPassed] = useState(Math.min(stepsPassed, graded.length));
  const [done, setDone] = useState(completed);
  const [earned, setEarned] = useState<{ xp: number; badges: string[] }>({ xp: 0, badges: [] });

  const onVideoSaved = useCallback((r: SaveResult) => {
    if (r.completed) {
      setDone(true);
      setEarned((e) => ({ xp: e.xp + XP_RULES.LESSON_COMPLETE, badges: [...e.badges, ...r.badges] }));
    }
  }, []);

  function onPassed(r: CheckResult) {
    setEarned((e) => ({ xp: e.xp + (r.xp ?? 0), badges: [...e.badges, ...(r.badges ?? [])] }));
    if (r.completed) setDone(true);
    setTimeout(() => setPassed((p) => p + 1), 1200);
  }

  const current = graded[passed];

  return (
    <div className="flex flex-col gap-6">
      {video && <VideoPlayer lessonId={lessonId} {...video} onSaved={onVideoSaved} />}

      {notes.length > 0 && (
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
          {notes.map((n) => <li key={n.id}>{n.prompt}</li>)}
        </ul>
      )}

      {graded.length > 0 && (
        current ? (
          <Checkpoint key={current.id} lessonId={lessonId} step={current} number={passed + 1} total={graded.length} onPassed={onPassed} />
        ) : (
          <p className="text-sm font-semibold">All {graded.length} checkpoints solved ✓</p>
        )
      )}

      {done ? (
        <section aria-live="polite" className="flex flex-col gap-3 rounded-2xl border-2 border-[#c9a227] p-5">
          <p className="font-display text-2xl font-extrabold">Lesson complete!</p>
          {earned.xp > 0 && <p className="text-gold font-semibold">+{earned.xp} XP</p>}
          {earned.badges.length > 0 && <p>New badge: {earned.badges.join(", ")} 🏅</p>}
          <div className="flex flex-wrap gap-3">
            {nextHref && (
              <Link href={nextHref} className="rounded-full bg-foreground px-5 py-2 font-semibold text-background">Next lesson</Link>
            )}
            <Link href={backHref} className="rounded-full border border-current px-5 py-2 font-semibold">Back to level</Link>
          </div>
        </section>
      ) : (
        video && passed >= graded.length && <p className="text-sm opacity-80">Watch the video to the end to finish this lesson.</p>
      )}
    </div>
  );
}
