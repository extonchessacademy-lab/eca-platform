import Link from "next/link";
import type { QuestTrack } from "@/lib/learning";
import type { NodeState } from "@/lib/quest";

const LABEL: Record<NodeState, string> = { done: "Completed", active: "Up next", locked: "Locked", soon: "Coming soon" };
const PIECE: Record<string, string> = { pawn: "♟", knight: "♞", bishop: "♝", rook: "♜", queen: "♛", king: "♚" };

function dotClass(state: NodeState, boss: boolean) {
  const base = "grid size-[62px] shrink-0 place-items-center rounded-full border-4 bg-surface text-[1.9rem] shadow-card";
  if (state === "done") return `${base} border-good bg-[color-mix(in_srgb,var(--good)_14%,var(--surface))]`;
  if (state === "active") return `${base} node-active border-gold bg-[color-mix(in_srgb,var(--gold)_22%,var(--surface))]`;
  if (boss) return `${base} border-dashed border-bad opacity-70`;
  return `${base} border-locked opacity-60 grayscale`;
}

export function QuestLegend() {
  const item = "inline-block size-3 rounded-full border-[3px] align-[-1px] mr-1";
  return (
    <div className="flex flex-wrap gap-3.5 text-xs text-muted">
      <span><i className={`${item} border-good`} />Completed</span>
      <span><i className={`${item} border-gold`} />Active</span>
      <span><i className={`${item} border-dashed border-bad`} />Boss check</span>
      <span><i className={`${item} border-locked`} />Locked</span>
    </div>
  );
}

/** One track's level nodes, pawn → king, as a winding path. */
export function QuestMap({ track }: { track: QuestTrack }) {
  return (
    <ol aria-label={`${track.title} quest map`} className="m-0 flex list-none flex-col items-center gap-1.5 p-0 py-2">
      {track.levels.map((level, i) => {
        const open = level.state === "done" || level.state === "active";
        const body = (
          <>
            <span aria-hidden className={`${dotClass(level.state, level.boss)} ${level.boss && open ? "border-dashed" : ""}`}>
              {PIECE[level.slug] ?? "•"}
            </span>
            <span className="flex flex-col">
              <b>
                {level.title}
                {level.boss && <span className="ml-2 rounded-md bg-[#b3261e] px-1.5 py-px text-[0.7rem] font-extrabold text-white">BOSS</span>}
              </b>
              <span className="text-sm text-muted">
                {LABEL[level.state]}
                {level.lessons.length > 0 && ` · ${level.completed}/${level.lessons.length} lessons`}
              </span>
            </span>
          </>
        );
        const offset = ["justify-start", "justify-center", "justify-end", "justify-center"][i % 4];
        return (
          <li key={level.id} className={`flex w-full max-w-[560px] ${offset}`}>
            {open ? (
              <Link href={`/learn/${track.slug}/${level.slug}`} className="flex items-center gap-3 rounded-[14px] p-1.5 text-left hover:bg-surface-2">
                {body}
              </Link>
            ) : (
              <div className="flex items-center gap-3 p-1.5" aria-disabled="true">
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
