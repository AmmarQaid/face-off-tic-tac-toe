"use client";

import { useEffect, useRef, useState } from "react";
import Background from "./components/Background";
import Board from "./components/Board";
import type { Mood } from "./components/Character";
import { Controls, ModeTabs, TopBar, type Mode } from "./components/Hud";
import Lobby from "./components/Lobby";
import PlayerStage from "./components/PlayerStage";
import {
  applyMove,
  evaluate,
  initialSession,
  newGame,
  resetScores,
  undoMove,
  type Mark,
  type Names,
  type Session,
  type Status,
} from "./lib/game";
import type { Msg } from "./lib/net";
import { play as playSound, type Sfx } from "./lib/sound";
import { useOrigin, useRoomParam } from "./lib/useLocation";
import { useOnline } from "./lib/useOnline";

const MOODS: Record<Status, { monster: Mood; ghost: Mood }> = {
  playing: { monster: "idle", ghost: "idle" },
  p1win: { monster: "win", ghost: "lose" },
  p2win: { monster: "lose", ghost: "win" },
  draw: { monster: "draw", ghost: "draw" },
};

const OUTCOME_SFX: Record<Exclude<Status, "playing">, Sfx> = {
  p1win: "win",
  p2win: "win",
  draw: "draw",
};

export default function Game() {
  const roomParam = useRoomParam();
  const origin = useOrigin();
  const [modeChoice, setModeChoice] = useState<Mode | null>(null);
  const mode: Mode = modeChoice ?? (roomParam ? "online" : "local");
  const [session, setSession] = useState<Session>(initialSession);
  const [localStarted, setLocalStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const online = useOnline(session, setSession);

  const playing = mode === "local" ? localStarted : online.status === "connected";
  const myMark: Mark | null = mode === "online" ? (online.role === "host" ? "X" : online.role === "guest" ? "O" : null) : null;
  const { board, winner, status, turn, over } = evaluate(session.moves);
  const moods = MOODS[status];
  const { names, score } = session;

  const mutedRef = useRef(muted);
  const prevLen = useRef(0);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);
  useEffect(() => {
    const prev = prevLen.current;
    prevLen.current = session.moves.length;
    if (mutedRef.current) return;
    if (session.moves.length > prev) playSound(status === "playing" ? "move" : OUTCOME_SFX[status]);
    else if (session.moves.length < prev) playSound("click");
  }, [session.moves.length, status]);

  function run(local: (s: Session) => Session, msg: Msg) {
    if (online.role === "guest") online.send(msg);
    else setSession(local);
  }

  function play(i: number) {
    if (!playing || over || board[i]) return;
    if (myMark && turn !== myMark) return;
    run((s) => applyMove(s, i) ?? s, { t: "move", cell: i });
  }

  function changeMode(next: Mode) {
    if (next === mode) return;
    online.leave();
    setLocalStarted(false);
    setSession(initialSession());
    setModeChoice(next);
  }

  function leaveGame() {
    online.leave();
    setLocalStarted(false);
    setSession(initialSession());
  }

  function startLocal(n: Names) {
    setSession({ ...initialSession(), names: n });
    setLocalStarted(true);
  }

  const label = (m: Mark) => names[m] + (myMark === m ? " (You)" : "");
  const winnerName = winner ? names[winner.mark] : "";
  const bannerTone = status === "p1win" ? "text-fuchsia-300" : status === "p2win" ? "text-cyan-300" : "text-amber-200";
  const turnTone = turn === "X" ? "text-fuchsia-300" : "text-cyan-300";

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden">
      <Background />
      <TopBar muted={muted} onToggleSound={() => setMuted((m) => !m)} />

      <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col items-center px-3 pb-6 pt-3 sm:px-6 lg:pt-14">
        <div className="mt-1 sm:mt-24 lg:mt-1">
          <ModeTabs mode={mode} onChange={changeMode} />
        </div>

        <div className="mt-4 grid w-full flex-1 grid-cols-2 items-end gap-x-3 gap-y-4 lg:grid-cols-[1fr_minmax(0,480px)_1fr] lg:items-center lg:gap-x-6">
          <div className="col-span-2 flex flex-col items-center gap-3 lg:order-2 lg:col-span-1">
            {playing ? (
              <>
                <div role="status" aria-live="polite" className="flex h-9 items-center justify-center font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">
                  {over ? (
                    <span className={bannerTone}>{winner ? `${winnerName} wins!` : "It's a draw!"}</span>
                  ) : (
                    <span className={turnTone}>{myMark === turn ? "Your turn" : `${names[turn]}'s turn`}</span>
                  )}
                </div>
                <div className="w-full max-w-[min(92vw,440px)] lg:max-w-none">
                  <Board board={board} turn={turn} winLine={winner?.line ?? null} over={over || (!!myMark && turn !== myMark)} onPlay={play} />
                </div>
                <Controls
                  canUndo={session.moves.length > 0}
                  showUndo={mode === "local"}
                  onUndo={() => setSession(undoMove)}
                  onNew={() => run(newGame, { t: "new" })}
                  onReset={() => run(resetScores, { t: "reset" })}
                />
                <div className="flex items-center gap-4 text-sm font-semibold text-violet-200/80">
                  <span>
                    Draws: <span className="text-amber-200">{score.draws}</span>
                  </span>
                  <button onClick={leaveGame} className="min-h-9 rounded-full px-3 underline-offset-4 hover:text-white hover:underline">
                    Leave game
                  </button>
                </div>
              </>
            ) : (
              <div className="w-full max-w-[min(92vw,440px)] lg:max-w-none">
                <Lobby
                  mode={mode}
                  roomParam={roomParam}
                  origin={origin}
                  status={online.status}
                  role={online.role}
                  code={online.code}
                  error={online.error}
                  onLocalStart={startLocal}
                  onHost={online.host}
                  onJoin={online.join}
                  onLeave={leaveGame}
                />
              </div>
            )}
          </div>

          <div className="lg:order-1">
            <PlayerStage who="monster" name={label("X")} score={score.X} mood={moods.monster} active={playing && !over && turn === "X"} leading={score.X > score.O} />
          </div>
          <div className="lg:order-3">
            <PlayerStage who="ghost" name={label("O")} score={score.O} mood={moods.ghost} active={playing && !over && turn === "O"} leading={score.O > score.X} />
          </div>
        </div>
      </main>
    </div>
  );
}
