/**
 * Demo lessons so the quest map and lesson player work end to end before ECA authors real content.
 * Every position is checked in tests/unit/demo-lessons.test.ts (legal FEN, answer is legal).
 * Replace or archive these from the authoring tool (week 6).
 */
import { hlsKeyFor } from "../src/lib/video";

type Step = {
  type: "INFO" | "FIND_MOVE";
  fen?: string;
  expectedMoves?: string[];
  prompt: string;
  hint?: string;
  explanation?: string;
};
export interface DemoCourse {
  track: "beginner" | "intermediate" | "advanced";
  level: "pawn" | "knight" | "bishop" | "rook" | "queen" | "king";
  module: string;
  lessons: { title: string; videoS3Key?: string; durationSec?: number; steps: Step[] }[];
}

export const DEMO_LESSONS: DemoCourse[] = [
  {
    track: "beginner",
    level: "pawn",
    module: "Pawn basics (demo)",
    lessons: [
      {
        title: "Meet the pawn",
        videoS3Key: "hls/beginner/pawn/demo-pawn-level/",
        steps: [
          { type: "INFO", prompt: "Pawns move straight ahead, one square at a time, and never move backward." },
          {
            type: "FIND_MOVE",
            fen: "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1",
            expectedMoves: ["e2e4"],
            prompt: "On its first move a pawn may jump two squares. Move the e-pawn two squares.",
            hint: "Count two squares straight up.",
            explanation: "From its starting square a pawn can move one or two squares.",
          },
        ],
      },
      {
        title: "Pawns capture diagonally",
        steps: [
          {
            type: "FIND_MOVE",
            fen: "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1",
            expectedMoves: ["exd5"],
            prompt: "Capture the black pawn.",
            hint: "Pawns capture one square diagonally forward.",
            explanation: "Pawns move straight but capture on the diagonal.",
          },
          {
            type: "FIND_MOVE",
            fen: "4k3/8/8/8/3p4/4P3/8/4K3 b - - 0 1",
            expectedMoves: ["dxe3"],
            prompt: "Now you are Black. Capture the white pawn.",
            hint: "Black pawns move down the board.",
            explanation: "Black's pawns capture diagonally toward White's side.",
          },
        ],
      },
      {
        title: "Promotion race",
        steps: [
          {
            type: "FIND_MOVE",
            fen: "8/P6k/8/8/8/8/8/4K3 w - - 0 1",
            expectedMoves: ["a7a8q"],
            prompt: "Promote your pawn to a queen!",
            hint: "Push the pawn to the last row.",
            explanation: "A pawn that reaches the last row becomes a queen (or rook, bishop or knight).",
          },
        ],
      },
    ],
  },
  {
    track: "beginner",
    level: "knight",
    module: "Knight moves (demo)",
    lessons: [
      {
        title: "The knight's L-jump",
        steps: [
          {
            type: "FIND_MOVE",
            fen: "4k3/8/8/8/8/8/8/1N2K3 w - - 0 1",
            expectedMoves: ["Nc3"],
            prompt: "Jump the knight to c3.",
            hint: "Two squares up, one square to the side.",
            explanation: "Knights move in an L and can jump over pieces.",
          },
        ],
      },
      {
        title: "Fork!",
        steps: [
          {
            type: "FIND_MOVE",
            fen: "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1",
            expectedMoves: ["Nc7"],
            prompt: "Find the knight move that attacks the king and the rook at the same time.",
            hint: "Look for a square that touches both e8 and a8 with a knight jump.",
            explanation: "Nc7+ is a fork: the king must move, then the knight takes the rook.",
          },
        ],
      },
    ],
  },
  {
    track: "beginner",
    level: "bishop",
    module: "Chess traps (demo)",
    lessons: [
      video("bishop", "chess_traps_1_g001", "Chess Traps · Game 1", 264),
      video("bishop", "chess_traps_1_g002", "Chess Traps · Game 2", 370),
      video("bishop", "chess_traps_1_g003", "Chess Traps · Game 3", 347),
      video("bishop", "chess_traps_1_g004", "Chess Traps · Game 4", 232),
      video("bishop", "chess_traps_1_g005", "Chess Traps · Game 5", 400),
      video("bishop", "chess_traps_1_g006", "Chess Traps · Game 6", 328),
      video("bishop", "chess_traps_1_g007", "Chess Traps · Game 7", 416),
      video("bishop", "the_chess_traps_by_eca", "The Chess Traps by ECA", 408),
    ],
  },
  {
    track: "beginner",
    level: "rook",
    module: "Classical attacking games (demo)",
    lessons: [
      video("rook", "classical_attacking_games_by_eca_g001", "Classical Attacking Game 1", 879),
      video("rook", "classical_attacking_games_by_eca_g002", "Classical Attacking Game 2", 832),
      video("rook", "classical_attacking_games_by_eca_g003", "Classical Attacking Game 3", 782),
      video("rook", "classical_attacking_games_Prophylaxis_In_Attack", "Prophylaxis in Attack", 917),
    ],
  },
];

/**
 * A video-only lesson. `file` is the original file name without .mp4; its HLS folder is
 * hls/{track}/{level}/{slug}/, which is where `npm run video:local -- --course {track}/{level}` uploads it.
 * See docs/runbooks/add-video.md.
 */
function video(level: DemoCourse["level"], file: string, title: string, durationSec: number, track: DemoCourse["track"] = "beginner") {
  return { title, videoS3Key: hlsKeyFor(`chess/${track}/${level}/${file}.mp4`), durationSec, steps: [] as Step[] };
}
