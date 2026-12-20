import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAppUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { findLesson, lessonForUser, loadQuestMap } from "@/lib/learning";
import { isGradedStep } from "@/lib/quest";
import { isLevel, isTrack, videoConfig } from "@/lib/video";
import { LessonClient } from "@/components/lesson/lesson-client";

export const metadata = { title: "Lesson" };

async function Lesson({ params }: { params: PageProps<"/learn/lesson/[id]">["params"] }) {
  const { id } = await params;
  const user = await getAppUser();
  if (!user) return <p>Please sign in.</p>;
  const [lesson, tracks] = await Promise.all([lessonForUser(user.id, id), loadQuestMap(user.id)]);
  const node = findLesson(tracks, id);
  if (!node) notFound();
  const back = `/learn/${node.track.slug}/${node.level.slug}`;
  if (!lesson) {
    return (
      <p>
        This lesson needs an active plan. <Link className="font-semibold text-gold-ink underline" href="/plans">See plans</Link>
      </p>
    );
  }
  if (node.lesson.state === "locked") {
    return (
      <p>
        Finish the earlier lessons first. <Link className="underline" href={back}>Back to {node.level.title}</Link>
      </p>
    );
  }

  const progress = await db().lessonProgress.findUnique({ where: { userId_lessonId: { userId: user.id, lessonId: id } } });
  const trackSlug = node.track.slug;
  const levelSlug = node.level.slug;
  const cfg = videoConfig();
  const video =
    lesson.video && cfg && isTrack(trackSlug) && isLevel(levelSlug)
      ? {
          src: `https://${cfg.domain}/${lesson.video.s3Key.replace(/^\/+/, "").replace(/\/?$/, "/")}index.m3u8`,
          track: trackSlug,
          level: levelSlug,
          startAt: progress?.completedAt ? 0 : (progress?.videoPositionSec ?? 0),
          chapters: (lesson.video.chapters as { title: string; startSec: number }[] | null) ?? [],
        }
      : null;
  const idx = node.level.lessons.findIndex((l) => l.id === id);
  const next = node.level.lessons[idx + 1];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={back} className="text-sm text-muted hover:text-ink">
          {node.track.title.replace(/ Track$/, "")} › {node.level.title} › Lesson {idx + 1} of {node.level.lessons.length}
        </Link>
        <h1 className="mt-1 font-display text-[1.7rem] font-bold">{lesson.title}</h1>
      </div>
      {lesson.video && !video && <p className="card m-0 text-sm">Video is not available right now.</p>}
      <LessonClient
        lessonId={lesson.id}
        video={video}
        steps={lesson.steps.map((s) => ({ id: s.id, type: s.type, fen: s.fen, prompt: s.prompt, graded: isGradedStep(s.type) }))}
        stepsPassed={progress?.stepsPassed ?? 0}
        completed={Boolean(progress?.completedAt)}
        backHref={back}
        nextHref={next ? `/learn/lesson/${next.id}` : null}
      />
    </div>
  );
}

export default function LessonPage(props: PageProps<"/learn/lesson/[id]">) {
  return (
    <main className="w-full max-w-4xl">
      <Suspense fallback={<p>Loading lesson…</p>}>
        <Lesson params={props.params} />
      </Suspense>
    </main>
  );
}
