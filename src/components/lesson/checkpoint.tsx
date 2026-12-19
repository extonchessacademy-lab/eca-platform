"use client";

import { useState } from "react";
import { Chess, type Square } from "chess.js";
import { Chessboard } from "react-chessboard";

export interface StepView {
  id: string;
  type: string;
  fen: string | null;
  prompt: string | null;
  graded: boolean;
}

export interface CheckResult {
  legal: boolean;
  correct: boolean;
  san?: string;
  explanation?: string | null;
  hint?: string | null;
  xp?: number;
  completed?: boolean;
  badges?: string[];
}

type Feedback = { tone: "good" | "bad" | "info"; text: string } | null;

/**
 * One board checkpoint. Drag or tap a piece, then tap a square. The server grades the move,
 * so the answer never reaches the browser.
 */
export function Checkpoint({ lessonId, step, number, total, onPassed }: {
  lessonId: string;
  step: StepView & { fen: string };
  number: number;
  total: number;
  onPassed: (r: CheckResult) => void;
}) {
  const [fen, setFen] = useState(step.fen);
  const [selected, setSelected] = useState<Square | null>(null);
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const turn = new Chess(step.fen).turn();
  const orientation = turn === "w" ? "white" : "black";

  async function submit(from: Square, to: Square): Promise<boolean> {
    if (busy || solved) return false;
    const game = new Chess(step.fen);
    const piece = game.get(from);
    if (!piece || piece.color !== turn) return false;
    const promotion = piece.type === "p" && (to[1] === "8" || to[1] === "1") ? "q" : undefined;
    let after: string;
    try {
      game.move({ from, to, promotion });
      after = game.fen();
    } catch {
      setFeedback({ tone: "info", text: "That move isn't legal here. Try another." });
      return false;
    }
    setBusy(true);
    setFen(after);
    const res = await fetch(`/api/lessons/${lessonId}/checkpoint`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepId: step.id, from, to, promotion }),
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok) {
      setFen(step.fen);
      setFeedback({ tone: "info", text: "Couldn't check that move. Please try again." });
      return false;
    }
    const r = (await res.json()) as CheckResult;
    if (r.correct) {
      setSolved(true);
      const xp = r.xp ? ` +${r.xp} XP` : "";
      setFeedback({ tone: "good", text: `${r.san} is right!${xp}${r.explanation ? ` ${r.explanation}` : ""}` });
      onPassed(r);
      return true;
    }
    setFen(step.fen);
    setFeedback({ tone: "bad", text: `Not quite.${r.hint ? ` Hint: ${r.hint}` : " Look again and try another move."}` });
    return false;
  }

  function onSquareClick({ square }: { square: string }) {
    const sq = square as Square;
    const piece = new Chess(step.fen).get(sq);
    if (piece && piece.color === turn) {
      setSelected(sq);
      return;
    }
    if (selected) {
      void submit(selected, sq);
      setSelected(null);
    }
  }

  return (
    <section aria-label={`Checkpoint ${number} of ${total}`} className="flex flex-col gap-3 rounded-2xl border border-current/15 p-4">
      <p className="text-sm font-semibold">Checkpoint {number} of {total} · {orientation === "white" ? "White" : "Black"} to move</p>
      {step.prompt && <p className="font-display text-lg font-bold">{step.prompt}</p>}
      <div className="w-full max-w-md self-center">
        <Chessboard
          options={{
            id: `step-${step.id}`,
            position: fen,
            boardOrientation: orientation,
            allowDragging: !solved && !busy,
            squareStyles: selected ? { [selected]: { boxShadow: "inset 0 0 0 4px #c9a227" } } : {},
            onPieceDrop: ({ sourceSquare, targetSquare }) => {
              if (!targetSquare) return false;
              void submit(sourceSquare as Square, targetSquare as Square);
              return false; // position follows our state, not the drag
            },
            onSquareClick,
          }}
        />
      </div>
      <p aria-live="polite" className={`min-h-6 text-sm ${feedback?.tone === "good" ? "font-semibold" : ""}`}>
        {feedback?.text}
      </p>
    </section>
  );
}
