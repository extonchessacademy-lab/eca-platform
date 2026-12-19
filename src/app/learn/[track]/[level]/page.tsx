import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAppUser } from "@/lib/auth";
import { loadQuestMap } from "@/lib/learning";
import type { NodeState } from "@/lib/quest";

export const metadata = { title: "Level" };

const LABEL: Record<NodeState, string> = { done: "Completed", active: "Up next", locked: "Locked", soon: "Coming soon" };

async function Level({ params }: { params: PageProps<"/learn/[track]/[level]">["params"] }) {
  const { track: trackSlug, level: levelSlug } = await params;
  const user = await getAppUser();
  if (!user) return <p>Please sign in.</p>;
  const track = (await loadQuestMap(user.id)).find((t) => t.slug === trackSlug);
  const level = track?.levels.find((l) => l.slug === levelSlug);
  if (!track || !level) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link href={`/learn?track=${track.slug}`} className="text-sm underline">
        ← {track.title} quest map
      </Link>
      <h1 className="font-display text-3xl font-extrabold">
        {level.title}
        {level.boss && <span className="ml-3 rounded-full border border-current px-2 py-0.5 align-middle text-sm">Boss check</span>}
      </h1>
      {!level.access && (
        <p className="rounded-xl border border-current/20 p-4">
          Lessons in this level need an active plan. <Link className="font-semibold underline" href="/plans">See plans</Link>
        </p>
      )}
      {level.state === "locked" ? (
        <p>Finish the levels before this one to unlock it.</p>
      ) : level.lessons.length === 0 ? (
        <p>Lessons for this level are coming soon.</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {level.lessons.map((lesson, i) => {
            const open = level.access && lesson.state !== "locked";
            const inner = (
              <>
                <span className="font-display text-lg font-bold">
                  {i + 1}. {lesson.title}
                </span>
                <span className="text-sm opacity-80">
                  {LABEL[lesson.state]}
                  {lesson.hasVideo && " · video"}
                  {lesson.gradedSteps > 0 && ` · ${lesson.gradedSteps} checkpoint${lesson.gradedSteps > 1 ? "s" : ""}`}
                </span>
              </>
            );
            return (
              <li key={lesson.id}>
                {open ? (
                  <Link
                    href={`/learn/lesson/${lesson.id}`}
                    className={`flex flex-col rounded-2xl border p-4 hover:bg-current/5 ${
                      lesson.state === "active" ? "border-foreground" : lesson.state === "done" ? "border-[#c9a227]" : "border-current/20"
                    }`}
                  >
                    {inner}
                  </Link>
                ) : (
                  <div className="flex flex-col rounded-2xl border border-current/15 p-4 opacity-60" aria-disabled="true">
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

export default function LevelPage(props: PageProps<"/learn/[track]/[level]">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <Suspense fallback={<p>Loading lessons…</p>}>
        <Level params={props.params} />
      </Suspense>
    </main>
  );
}
