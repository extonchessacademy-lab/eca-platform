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
      <div>
        <Link href={`/learn?track=${track.slug}`} className="text-sm text-muted hover:text-ink">
          {track.title} › {level.title}
        </Link>
        <h1 className="mt-1 font-display text-[1.7rem] font-bold">
          {level.title}
          {level.boss && <span className="ml-3 rounded-md bg-[#b3261e] px-2 py-0.5 align-middle text-xs font-extrabold text-white">BOSS CHECK</span>}
        </h1>
      </div>
      {!level.access && (
        <p className="card m-0">
          Lessons in this level need an active plan. <Link className="font-semibold text-gold-ink underline" href="/plans">See plans</Link>
        </p>
      )}
      {level.state === "locked" ? (
        <p>Finish the levels before this one to unlock it.</p>
      ) : level.lessons.length === 0 ? (
        <p>Lessons for this level are coming soon.</p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {level.lessons.map((lesson, i) => {
            const open = level.access && lesson.state !== "locked";
            const inner = (
              <>
                <span className="font-display text-lg font-bold">
                  {lesson.state === "done" ? "✓ " : lesson.state === "active" ? "▶ " : ""}
                  {i + 1}. {lesson.title}
                </span>
                <span className="text-sm text-muted">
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
                    className={`card flex flex-col border-2 transition hover:-translate-y-0.5 ${
                      lesson.state === "active" ? "border-gold" : lesson.state === "done" ? "border-good" : "border-line"
                    }`}
                  >
                    {inner}
                  </Link>
                ) : (
                  <div className="card flex flex-col opacity-60" aria-disabled="true">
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
    <main className="w-full max-w-3xl">
      <Suspense fallback={<p>Loading lessons…</p>}>
        <Level params={props.params} />
      </Suspense>
    </main>
  );
}
