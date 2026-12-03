"use client";

import Image from "next/image";
import { motion, type TargetAndTransition } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

export type Who = "monster" | "ghost";
export type Mood = "idle" | "win" | "lose" | "draw";

const SIZE: Record<Who, { w: number; h: number }> = {
  monster: { w: 356, h: 451 },
  ghost: { w: 339, h: 416 },
};

const GLOW: Record<Who, string> = {
  monster: "rgba(190, 90, 255, 0.55)",
  ghost: "rgba(90, 210, 255, 0.55)",
};

const SPARK_COLORS: Record<Who, string[]> = {
  monster: ["#ffd166", "#ff7be5", "#c084fc", "#fff3c4"],
  ghost: ["#7dd3fc", "#ffffff", "#ffd166", "#a5f3fc"],
};

const FRAMES = ["idle", "blink", "win", "lose", "draw"] as const;
type Frame = (typeof FRAMES)[number];

function useBlink(enabled: boolean) {
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout>;
    const close = (double: boolean) => {
      setBlink(true);
      timer = setTimeout(() => {
        setBlink(false);
        if (double) timer = setTimeout(() => close(false), 110);
        else timer = setTimeout(() => close(Math.random() < 0.2), 2200 + Math.random() * 3200);
      }, 130);
    };
    timer = setTimeout(() => close(false), 1500 + Math.random() * 2000);
    return () => {
      clearTimeout(timer);
      setBlink(false);
    };
  }, [enabled]);
  return blink;
}

function bodyMotion(who: Who, mood: Mood): { animate: TargetAndTransition; origin: string } {
  const loop = { repeat: Infinity, ease: "easeInOut" as const };
  const lean = who === "monster" ? 1 : -1;
  switch (mood) {
    case "win":
      return {
        origin: "50% 100%",
        animate: {
          y: [0, -52, 0, -34, 0],
          scaleY: [1, 1.07, 0.92, 1.04, 1],
          scaleX: [1, 0.96, 1.06, 0.98, 1],
          rotate: [0, -5, 4, -3, 0],
          transition: { duration: 1.15, ...loop },
        },
      };
    case "lose":
      return {
        origin: "50% 100%",
        animate: {
          x: [0, -4, 4, -3, 3, -2, 0],
          y: 12,
          scaleY: 0.96,
          rotate: [0, -1.5, 1.5, 0],
          transition: {
            x: { duration: 0.36, ...loop },
            rotate: { duration: 1.6, ...loop },
            y: { duration: 0.5 },
            scaleY: { duration: 0.5 },
          },
        },
      };
    case "draw":
      return {
        origin: "50% 100%",
        animate: {
          rotate: [0, 7 * lean, 7 * lean, -3 * lean, 0],
          y: [0, -8, -2, -8, 0],
          scaleX: [1, 1.02, 1.02, 0.99, 1],
          transition: { duration: 3.4, times: [0, 0.25, 0.55, 0.8, 1], ...loop },
        },
      };
    default:
      return {
        origin: who === "monster" ? "50% 100%" : "50% 60%",
        animate: {
          y: who === "monster" ? [0, -8, 0] : [0, -18, 0],
          scaleY: [1, 1.02, 1],
          scaleX: [1, 0.992, 1],
          rotate: [-0.8, 0.8, -0.8],
          transition: {
            y: { duration: who === "monster" ? 2.8 : 3.6, ...loop },
            scaleY: { duration: 3.2, ...loop },
            scaleX: { duration: 3.2, ...loop },
            rotate: { duration: 5.4, ...loop },
          },
        },
      };
  }
}

function Sparks({ who }: { who: Who }) {
  const sparks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        angle: i * 2.39996,
        dist: 90 + ((i * 37) % 11) * 11,
        size: 8 + ((i * 7) % 13),
        delay: ((i * 53) % 11) / 10,
        color: SPARK_COLORS[who][i % 4],
        spin: (i * 67) % 360,
      })),
    [who],
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-[30%] size-0">
      {sparks.map((s, i) => (
        <motion.span
          key={i}
          className="absolute block"
          style={{
            width: s.size,
            height: s.size,
            background: s.color,
            clipPath: "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)",
            filter: `drop-shadow(0 0 6px ${s.color})`,
          }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
          animate={{
            x: Math.cos(s.angle) * s.dist,
            y: Math.sin(s.angle) * s.dist - 30,
            scale: [0, 1, 0.6, 0],
            opacity: [0, 1, 1, 0],
            rotate: s.spin,
          }}
          transition={{ duration: 1.7, delay: s.delay, repeat: Infinity, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

function Tears() {
  return (
    <>
      {[
        { left: "30%", delay: 0 },
        { left: "70%", delay: 0.45 },
        { left: "27%", delay: 0.9 },
        { left: "73%", delay: 1.25 },
      ].map((t, i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute top-[48%] block h-4 w-2.5 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-sky-200 shadow-[0_0_8px_2px_rgba(125,211,252,0.7)]"
          style={{ left: t.left }}
          initial={{ y: 0, opacity: 0, scaleY: 0.6 }}
          animate={{ y: [0, 90, 130], opacity: [0, 1, 0], scaleY: [0.6, 1.2, 1] }}
          transition={{ duration: 1.5, delay: t.delay, repeat: Infinity, ease: "easeIn" }}
        />
      ))}
    </>
  );
}

type Props = { who: Who; mood: Mood; active?: boolean; className?: string };

export default function Character({ who, mood, active = false, className = "" }: Props) {
  const blink = useBlink(mood === "idle");
  const { w, h } = SIZE[who];
  const { animate, origin } = bodyMotion(who, mood);
  const shown: Frame = mood === "idle" && blink ? "blink" : mood;

  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${w} / ${h}` }}>
      <motion.div
        className="absolute inset-0"
        style={{
          transformOrigin: origin,
          filter: `drop-shadow(0 0 ${active ? 26 : 14}px ${GLOW[who]})`,
        }}
        animate={animate}
      >
        {FRAMES.map((f) => {
          const quick = f === "idle" || f === "blink";
          return (
            <Image
              key={f}
              src={`/characters/${who}-${f}.webp`}
              alt={f === "idle" ? `${who} character` : ""}
              fill
              sizes="(min-width: 1024px) 340px, 44vw"
              unoptimized
              priority={f === "idle"}
              draggable={false}
              className="select-none object-contain"
              style={{
                opacity: shown === f ? 1 : 0,
                transition: `opacity ${quick ? 45 : 220}ms ease-out`,
              }}
            />
          );
        })}
        {mood === "lose" && <Tears />}
      </motion.div>
      {mood === "win" && <Sparks who={who} />}
    </div>
  );
}
