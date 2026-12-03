"use client";

import { AnimatePresence, motion } from "framer-motion";
import Character, { type Mood, type Who } from "./Character";

const THEME = {
  monster: {
    ring: "border-fuchsia-400/70 shadow-[0_0_26px_rgba(217,70,239,0.45)]",
    ringIdle: "border-violet-400/40 shadow-[0_0_14px_rgba(139,92,246,0.3)]",
    pill: "border-violet-300/60 bg-violet-950/80 text-violet-100",
    rim: "#c084fc",
    rock: ["#4c2a9a", "#1f0f4d"],
  },
  ghost: {
    ring: "border-cyan-300/80 shadow-[0_0_26px_rgba(34,211,238,0.45)]",
    ringIdle: "border-cyan-300/40 shadow-[0_0_14px_rgba(34,211,238,0.28)]",
    pill: "border-cyan-300/60 bg-indigo-950/80 text-cyan-50",
    rim: "#67e8f9",
    rock: ["#2d4aa8", "#16124a"],
  },
} as const;

function Crown() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 drop-shadow-[0_0_6px_rgba(255,200,80,0.8)]" aria-hidden>
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#ffd166" stroke="#ff9f43" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function GhostIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 drop-shadow-[0_0_6px_rgba(103,232,249,0.8)]" aria-hidden>
      <path d="M12 3C7.6 3 5 6.4 5 10.5V20l2.4-2 2.3 2 2.3-2 2.3 2 2.3-2 2.4 2V10.5C19 6.4 16.4 3 12 3z" fill="#bae6fd" />
      <circle cx="9.4" cy="10.5" r="1.4" fill="#312e81" />
      <circle cx="14.6" cy="10.5" r="1.4" fill="#312e81" />
    </svg>
  );
}

function Platform({ who }: { who: Who }) {
  const t = THEME[who];
  return (
    <svg viewBox="0 0 300 120" className="absolute -bottom-7 left-1/2 w-[118%] overflow-visible -translate-x-1/2 sm:-bottom-10" aria-hidden>
      <defs>
        <linearGradient id={`rock-${who}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.rock[0]} />
          <stop offset="1" stopColor={t.rock[1]} />
        </linearGradient>
      </defs>
      <ellipse cx="150" cy="40" rx="140" ry="26" fill={t.rim} fillOpacity="0.25" className="anim-glow" />
      <path d="M12 42 C40 66 70 100 130 114 C150 118 160 116 175 112 C236 96 268 64 288 42 C250 54 200 62 150 62 C100 62 50 54 12 42 Z" fill={`url(#rock-${who})`} />
      <ellipse cx="150" cy="42" rx="138" ry="22" fill={`url(#rock-${who})`} stroke={t.rim} strokeOpacity="0.8" strokeWidth="2.5" />
      <ellipse cx="150" cy="40" rx="104" ry="14" fill={t.rim} fillOpacity="0.18" />
    </svg>
  );
}

type Props = {
  who: Who;
  name: string;
  score: number;
  mood: Mood;
  active: boolean;
  leading: boolean;
};

export default function PlayerStage({ who, name, score, mood, active, leading }: Props) {
  const t = THEME[who];
  return (
    <section className="flex min-w-0 flex-col items-center gap-2 sm:gap-3" aria-label={name}>
      <div
        className={`flex w-[min(100%,170px)] flex-col items-center rounded-2xl border-2 bg-gradient-to-b from-indigo-900/70 to-indigo-950/80 px-3 py-1.5 backdrop-blur-sm transition-all duration-300 sm:py-2 lg:w-[190px] ${active ? t.ring : t.ringIdle}`}
      >
        <div className="flex w-full min-w-0 items-center justify-center gap-1.5 text-sm font-bold sm:text-base">
          {who === "monster" ? <Crown /> : <GhostIcon />}
          <span className="truncate">{name}</span>
        </div>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={score}
            className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-none sm:text-5xl"
            initial={{ y: -14, opacity: 0, scale: 1.5 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 14, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
            aria-live="polite"
          >
            {score}
          </motion.div>
        </AnimatePresence>
        {leading && <span className="sr-only">Leading</span>}
      </div>

      <div className="relative w-[min(88%,300px)] lg:w-[clamp(220px,22vw,330px)]">
        <Platform who={who} />
        <Character who={who} mood={mood} active={active} className="relative z-10 w-full" />
      </div>

      <div className={`z-10 mt-5 max-w-full truncate rounded-full border-2 px-6 py-1.5 text-sm font-bold sm:mt-8 sm:text-base ${t.pill}`}>{name}</div>
    </section>
  );
}
