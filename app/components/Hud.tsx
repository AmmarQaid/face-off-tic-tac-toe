"use client";

import { motion } from "framer-motion";

const icon = "size-5";

export function TopBar({ muted, onToggleSound }: { muted: boolean; onToggleSound: () => void }) {
  return (
    <header className="relative flex w-full items-start justify-between px-3 pt-3 sm:px-6 sm:pt-5">
      <div className="hidden items-center gap-2 rounded-2xl border border-violet-400/30 bg-indigo-950/60 px-4 py-2.5 text-sm font-bold backdrop-blur-sm sm:flex">
        <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden>
          <path d="M7 8h10a5 5 0 014.9 4l.8 4.3a2.7 2.7 0 01-4.6 2.4L16 16H8l-2.1 2.7a2.7 2.7 0 01-4.6-2.4L2.1 12A5 5 0 017 8zm.5 2.5v1.2H6.3v1.6h1.2v1.2h1.6v-1.2h1.2v-1.6H9.1v-1.2zm8.7.4a1 1 0 100 2 1 1 0 000-2zm2 1.6a1 1 0 100 2 1 1 0 000-2z" />
        </svg>
        Face Off
      </div>

      <div className="mx-auto flex flex-col items-center sm:absolute sm:inset-x-0 sm:top-3">
        <h1 className="relative font-[family-name:var(--font-display)] text-5xl font-extrabold leading-none tracking-tight sm:text-6xl lg:text-7xl">
          <svg viewBox="0 0 24 24" className="absolute -right-3 -top-3 size-7 rotate-12 drop-shadow-[0_0_8px_rgba(255,200,80,0.9)] sm:-top-4 sm:size-9" aria-hidden>
            <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#ffd166" stroke="#ff9f43" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
          <span className="bg-gradient-to-b from-fuchsia-300 to-violet-500 bg-clip-text text-transparent [filter:drop-shadow(0_3px_0_#3b1a8a)_drop-shadow(0_0_16px_rgba(192,132,252,0.7))]">
            Face{" "}
          </span>
          <span className="bg-gradient-to-b from-cyan-200 to-sky-500 bg-clip-text text-transparent [filter:drop-shadow(0_3px_0_#0b3a8a)_drop-shadow(0_0_16px_rgba(56,189,248,0.7))]">
            Off
          </span>
        </h1>
        <div className="-mt-0.5 rounded-lg border border-violet-300/50 bg-gradient-to-b from-violet-600 to-violet-800 px-5 py-0.5 font-[family-name:var(--font-display)] text-base font-bold shadow-[0_0_18px_rgba(139,92,246,0.6)] sm:text-lg">
          Tic-Tac-Toe
        </div>
      </div>

      <div className="flex items-center gap-2 sm:ml-auto">
        <button
          onClick={onToggleSound}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          aria-pressed={!muted}
          className="grid size-11 place-items-center rounded-full border border-violet-400/30 bg-indigo-950/60 backdrop-blur-sm transition hover:bg-indigo-900/70 active:scale-95"
        >
          <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor" />
            {muted ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M15.5 8.5a5 5 0 010 7M18.5 6a9 9 0 010 12" />}
          </svg>
        </button>
      </div>
    </header>
  );
}

export type Mode = "local" | "online";

export function ModeTabs({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const base = "flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition sm:px-5 sm:text-base";
  const on = "bg-gradient-to-b from-violet-500 to-violet-700 shadow-[0_0_18px_rgba(139,92,246,0.7)]";
  return (
    <nav className="flex rounded-full border border-violet-400/30 bg-indigo-950/70 p-1 backdrop-blur-sm" aria-label="Game mode">
      <button onClick={() => onChange("local")} aria-pressed={mode === "local"} className={`${base} ${mode === "local" ? on : "text-violet-100/70 hover:text-white"}`}>
        <svg viewBox="0 0 24 24" className={icon} fill="currentColor" aria-hidden>
          <circle cx="8" cy="8" r="3.2" />
          <circle cx="17" cy="9" r="2.6" />
          <path d="M2 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5zM14.5 14c3 0 6.5 1.5 6.5 5h-5.2c0-2-.6-3.8-1.3-5z" />
        </svg>
        Same device
      </button>
      <button onClick={() => onChange("online")} aria-pressed={mode === "online"} className={`${base} ${mode === "online" ? on : "text-violet-100/70 hover:text-white"}`}>
        <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
        </svg>
        Online
      </button>
    </nav>
  );
}

export function Controls({
  canUndo,
  showUndo = true,
  onUndo,
  onNew,
  onReset,
}: {
  canUndo: boolean;
  showUndo?: boolean;
  onUndo: () => void;
  onNew: () => void;
  onReset: () => void;
}) {
  const sec =
    "flex min-h-12 items-center gap-2 rounded-2xl border border-violet-400/30 bg-indigo-950/70 px-4 py-2 text-sm font-bold backdrop-blur-sm transition hover:bg-indigo-900/80 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5 sm:text-base";
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {showUndo && (
        <button onClick={onUndo} disabled={!canUndo} className={sec}>
          <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 14L4 9l5-5" />
            <path d="M4 9h10a6 6 0 010 12h-3" />
          </svg>
          Undo
        </button>
      )}
      <motion.button
        onClick={onNew}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        className="flex min-h-14 items-center gap-2 whitespace-nowrap rounded-2xl border-b-4 border-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 px-5 py-2 font-[family-name:var(--font-display)] text-lg font-extrabold text-indigo-950 shadow-[0_0_26px_rgba(251,191,36,0.55)] sm:px-8 sm:text-xl"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
          <path d="M7 4l13 8-13 8z" />
        </svg>
        New Game
      </motion.button>
      <button onClick={onReset} className={sec}>
        <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 12a8 8 0 11-2.6-5.9" />
          <path d="M20 4v5h-5" />
        </svg>
        Reset
      </button>
    </div>
  );
}
