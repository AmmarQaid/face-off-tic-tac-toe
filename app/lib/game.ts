export type Mark = "X" | "O";
export type Cell = Mark | null;
export type Status = "playing" | "p1win" | "p2win" | "draw";
export type Score = { X: number; O: number; draws: number };
export type Names = { X: string; O: string };
export type Session = { moves: number[]; score: Score; names: Names };

export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const DEFAULT_NAMES: Names = { X: "Player 1", O: "Player 2" };

export function getWinner(board: Cell[]): { mark: Mark; line: number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { mark: board[a] as Mark, line };
    }
  }
  return null;
}

export function boardFromMoves(moves: number[]): Cell[] {
  const board: Cell[] = Array(9).fill(null);
  moves.forEach((cell, i) => {
    board[cell] = i % 2 === 0 ? "X" : "O";
  });
  return board;
}

export function evaluate(moves: number[]) {
  const board = boardFromMoves(moves);
  const winner = getWinner(board);
  const draw = !winner && moves.length === 9;
  const status: Status = winner ? (winner.mark === "X" ? "p1win" : "p2win") : draw ? "draw" : "playing";
  const turn: Mark = moves.length % 2 === 0 ? "X" : "O";
  return { board, winner, status, turn, over: status !== "playing" };
}

export function cleanName(raw: unknown, fallback: string) {
  const name = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, 14) : "";
  return name || fallback;
}

export function initialSession(): Session {
  return { moves: [], score: { X: 0, O: 0, draws: 0 }, names: { ...DEFAULT_NAMES } };
}

function bump(score: Score, status: Status, delta: 1 | -1): Score {
  return {
    X: score.X + (status === "p1win" ? delta : 0),
    O: score.O + (status === "p2win" ? delta : 0),
    draws: score.draws + (status === "draw" ? delta : 0),
  };
}

export function applyMove(s: Session, cell: number): Session | null {
  const cur = evaluate(s.moves);
  if (cur.over || !Number.isInteger(cell) || cell < 0 || cell > 8 || cur.board[cell]) return null;
  const moves = [...s.moves, cell];
  const next = evaluate(moves);
  return { ...s, moves, score: next.over ? bump(s.score, next.status, 1) : s.score };
}

export function undoMove(s: Session): Session {
  if (!s.moves.length) return s;
  const cur = evaluate(s.moves);
  return { ...s, moves: s.moves.slice(0, -1), score: cur.over ? bump(s.score, cur.status, -1) : s.score };
}

export const newGame = (s: Session): Session => ({ ...s, moves: [] });
export const resetScores = (s: Session): Session => ({ ...s, moves: [], score: { X: 0, O: 0, draws: 0 } });

export function parseSession(x: unknown): Session | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const moves = o.moves;
  if (!Array.isArray(moves) || moves.length > 9) return null;
  if (!moves.every((m) => Number.isInteger(m) && m >= 0 && m <= 8) || new Set(moves).size !== moves.length) return null;
  const sc = o.score as Record<string, unknown> | undefined;
  const names = o.names as Record<string, unknown> | undefined;
  if (!sc || !names) return null;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 10000 ? v : null);
  const [X, O, draws] = [num(sc.X), num(sc.O), num(sc.draws)];
  if (X === null || O === null || draws === null) return null;
  return {
    moves: moves as number[],
    score: { X, O, draws },
    names: { X: cleanName(names.X, DEFAULT_NAMES.X), O: cleanName(names.O, DEFAULT_NAMES.O) },
  };
}
