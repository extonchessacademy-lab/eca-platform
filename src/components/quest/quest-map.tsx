import Link from "next/link";
import type { QuestTrack } from "@/lib/learning";
import type { NodeState } from "@/lib/quest";

const LABEL: Record<NodeState, string> = { done: "Completed", active: "Up next", locked: "Locked", soon: "Coming soon" };
const PIECE: Record<string, string> = { pawn: "♟", knight: "♞", bishop: "♝", rook: "♜", queen: "♛", king: "♚" };

function dotClass(state: NodeState, boss: boolean) {
  const base = "flex size-16 shrink-0 items-center justify-center rounded-full border-4 text-3xl";
  const ring = boss ? " border-dashed" : "";
  if (state === "done") return `${base}${ring} border-[#c9a227] bg-foreground text-background`;
  if (state === "active") return `${base}${ring} border-foreground bg-background shadow-[0_0_0_6px_rgba(201,162,39,0.35)]`;
  return `${base}${ring} border-current/30 opacity-60 grayscale`;
}

/** One track's level nodes, pawn → king, as a winding path. */
export function QuestMap({ track }: { track: QuestTrack }) {
  return (
    <ol aria-label={`${track.title} quest map`} className="relative flex flex-col gap-6">
      {track.levels.map((level, i) => {
        const open = level.state === "done" || level.state === "active";
        const body = (
          <>
            <span aria-hidden className={dotClass(level.state, level.boss)}>
              {PIECE[level.slug] ?? "•"}
            </span>
            <span className="flex flex-col">
              <span className="font-display text-lg font-bold">
                {level.title}
                {level.boss && <span className="ml-2 rounded-full border border-current px-2 py-0.5 text-xs">Boss check</span>}
              </span>
              <span className="text-sm opacity-80">
                {LABEL[level.state]}
                {level.lessons.length > 0 && ` · ${level.completed}/${level.lessons.length} lessons`}
              </span>
            </span>
          </>
        );
        return (
          <li key={level.id} className={i % 2 ? "sm:ml-24" : "sm:ml-0"}>
            {open ? (
              <Link href={`/learn/${track.slug}/${level.slug}`} className="flex items-center gap-4 rounded-2xl p-2 hover:bg-current/5">
                {body}
              </Link>
            ) : (
              <div className="flex items-center gap-4 p-2" aria-disabled="true">
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
