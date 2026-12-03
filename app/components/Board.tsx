"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { Cell, Mark } from "../lib/game";

const MARK_SRC: Record<Mark, { src: string; w: number; h: number; label: string }> = {
  X: { src: "/marks/monster.webp", w: 320, h: 250, label: "monster" },
  O: { src: "/marks/ghost.webp", w: 297, h: 286, label: "ghost" },
};

type Props = {
  board: Cell[];
  turn: Mark;
  winLine: number[] | null;
  over: boolean;
  onPlay: (i: number) => void;
};

export default function Board({ board, turn, winLine, over, onPlay }: Props) {
  return (
    <div className="rounded-[28px] border-2 border-violet-400/50 bg-gradient-to-b from-violet-800/40 to-indigo-950/70 p-2.5 shadow-[0_0_50px_rgba(139,92,246,0.45),inset_0_0_30px_rgba(167,139,250,0.2)] backdrop-blur-md sm:p-3.5">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {board.map((cell, i) => {
          const winning = winLine?.includes(i);
          const dim = winLine && !winning;
          const open = !cell && !over;
          const ghostMark = MARK_SRC[turn];
          return (
            <button
              key={i}
              onClick={() => onPlay(i)}
              disabled={!open}
              aria-label={`Cell ${i + 1}, ${cell ? MARK_SRC[cell].label : "empty"}`}
              className={`group relative aspect-square overflow-hidden rounded-2xl border transition-colors ${
                winning
                  ? "anim-win-cell border-amber-300 bg-amber-300/20"
                  : "border-violet-300/25 bg-[#1b1046]/80 shadow-[inset_0_0_22px_rgba(124,77,255,0.25)]"
              } ${open ? "cursor-pointer hover:border-violet-300/70 hover:bg-[#2a1a66]/80 focus-visible:outline-2 focus-visible:outline-violet-300" : "cursor-default"}`}
            >
              <AnimatePresence>
                {cell && (
                  <motion.div
                    key={cell}
                    className="absolute inset-[9%]"
                    initial={{ scale: 0, rotate: -25, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: dim ? 0.45 : 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 16 }}
                  >
                    <motion.div
                      className="relative size-full"
                      animate={winning ? { scale: [1, 1.12, 1], y: [0, -6, 0] } : { scale: 1, y: 0 }}
                      transition={winning ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
                    >
                      <Image
                        src={MARK_SRC[cell].src}
                        alt=""
                        fill
                        sizes="160px"
                        unoptimized
                        draggable={false}
                        className="select-none object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
                      />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
              {open && (
                <Image
                  src={ghostMark.src}
                  alt=""
                  width={ghostMark.w}
                  height={ghostMark.h}
                  unoptimized
                  draggable={false}
                  className="pointer-events-none absolute inset-[9%] size-[82%] select-none object-contain opacity-0 transition-opacity group-hover:opacity-25 group-focus-visible:opacity-25"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
