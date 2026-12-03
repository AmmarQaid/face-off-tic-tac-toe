"use client";

import { motion } from "framer-motion";
import QRCode from "qrcode";
import { useMemo, useState, type ReactNode } from "react";
import type { Names } from "../lib/game";
import { normalizeCode } from "../lib/net";
import type { OnlineStatus, Role } from "../lib/useOnline";

type Props = {
  mode: "local" | "online";
  roomParam: string;
  origin: string;
  status: OnlineStatus;
  role: Role | null;
  code: string;
  error: string;
  onLocalStart: (names: Names) => void;
  onHost: (name: string) => void;
  onJoin: (code: string, name: string) => void;
  onLeave: () => void;
};

const input =
  "w-full rounded-xl border border-violet-300/30 bg-[#1b1046]/80 px-4 py-3 text-base font-semibold text-white outline-none placeholder:text-violet-200/40 focus:border-violet-300 focus:ring-2 focus:ring-violet-400/40";
const gold =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 px-5 py-2 font-[family-name:var(--font-display)] text-lg font-extrabold text-indigo-950 shadow-[0_0_22px_rgba(251,191,36,0.45)] transition active:scale-95 disabled:opacity-50";
const violet =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-violet-400/40 bg-indigo-950/70 px-5 py-2 text-base font-bold transition hover:bg-indigo-900/80 active:scale-95 disabled:opacity-50";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="w-full rounded-[28px] border-2 border-violet-400/50 bg-gradient-to-b from-violet-800/40 to-indigo-950/70 p-5 shadow-[0_0_50px_rgba(139,92,246,0.45),inset_0_0_30px_rgba(167,139,250,0.2)] backdrop-blur-md sm:p-6"
    >
      <h2 className="mb-4 text-center font-[family-name:var(--font-display)] text-2xl font-extrabold">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </motion.div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-bold text-violet-100/90">
      {label}
      {children}
    </label>
  );
}

function Qr({ text }: { text: string }) {
  const { size, path } = useMemo(() => {
    const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
    const n = qr.modules.size;
    let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.data[y * n + x]) d += `M${x} ${y}h1v1h-1z`;
    return { size: n, path: d };
  }, [text]);
  return (
    <svg viewBox={`-2 -2 ${size + 4} ${size + 4}`} shapeRendering="crispEdges" role="img" aria-label="QR code to join the game" className="mx-auto size-48 rounded-2xl bg-white shadow-[0_0_30px_rgba(139,92,246,0.6)] sm:size-52">
      <path d={path} fill="#1b1046" />
    </svg>
  );
}

function LocalForm({ onStart }: { onStart: (n: Names) => void }) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  return (
    <Card title="Same device">
      <p className="text-center text-sm text-violet-100/70">Play together on this laptop or phone. Pass it back and forth.</p>
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onStart({ X: p1.trim() || "Player 1", O: p2.trim() || "Player 2" });
        }}
      >
        <Field label="Player 1 (monster)">
          <input className={input} value={p1} onChange={(e) => setP1(e.target.value)} maxLength={14} placeholder="Player 1" autoComplete="off" />
        </Field>
        <Field label="Player 2 (ghost)">
          <input className={input} value={p2} onChange={(e) => setP2(e.target.value)} maxLength={14} placeholder="Player 2" autoComplete="off" />
        </Field>
        <button type="submit" className={gold}>
          Start playing
        </button>
      </form>
    </Card>
  );
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={violet}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {
          window.prompt("Copy this link:", text);
        }
      }}
    >
      {done ? "Copied!" : "Copy invite link"}
    </button>
  );
}

function OnlineForm({ roomParam, onHost, onJoin }: Pick<Props, "roomParam" | "onHost" | "onJoin">) {
  const [name, setName] = useState("");
  const [code, setCode] = useState(normalizeCode(roomParam));
  const invited = normalizeCode(roomParam).length === 6;
  const canJoin = code.length === 6;

  const create = (
    <button type="button" className={invited ? violet : gold} onClick={() => onHost(name)}>
      Create a game
    </button>
  );
  const joinBtn = (
    <button type="button" className={invited ? gold : violet} disabled={!canJoin} onClick={() => onJoin(code, name)}>
      Join game
    </button>
  );

  return (
    <Card title={invited ? "You're invited!" : "Play online"}>
      <Field label="Your name">
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder="Type your name" autoComplete="off" />
      </Field>
      {invited && joinBtn}
      {!invited && create}
      <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-violet-200/50">
        <span className="h-px flex-1 bg-violet-300/20" />
        {invited ? "or" : "or join a friend"}
        <span className="h-px flex-1 bg-violet-300/20" />
      </div>
      {!invited && (
        <>
          <input
            className={`${input} text-center font-[family-name:var(--font-display)] text-xl uppercase tracking-[0.3em]`}
            value={code}
            onChange={(e) => setCode(normalizeCode(e.target.value))}
            placeholder="CODE"
            aria-label="Game code"
            autoComplete="off"
            autoCapitalize="characters"
          />
          {joinBtn}
        </>
      )}
      {invited && create}
    </Card>
  );
}

function HostWaiting({ origin, code, status, onLeave }: Pick<Props, "origin" | "code" | "status" | "onLeave">) {
  const link = `${origin}/?room=${code}`;
  const onLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)/.test(origin);
  return (
    <Card title="Invite your friend">
      {status === "starting" ? (
        <p className="py-10 text-center font-semibold text-violet-100/80">Creating your game…</p>
      ) : (
        <>
          <Qr text={link} />
          <p className="text-center text-sm text-violet-100/80">Scan the code, or share the link</p>
          <div className="text-center font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-[0.3em] text-amber-200" aria-label={`Game code ${code}`}>
            {code}
          </div>
          <CopyButton text={link} />
          <p className="text-center text-xs text-violet-100/70">Send the link to your friend. Don&apos;t open it in this tab, and keep this page open.</p>
          {onLocalhost && (
            <p className="rounded-xl bg-amber-300/10 p-3 text-center text-xs text-amber-100/90">
              This link only works on this computer. After you deploy the game (for example on Vercel), the QR code works for any friend.
            </p>
          )}
          <p className="animate-pulse text-center text-sm font-semibold text-violet-200">Waiting for your friend to join…</p>
        </>
      )}
      <button type="button" className={violet} onClick={onLeave}>
        Cancel
      </button>
    </Card>
  );
}

export default function Lobby(props: Props) {
  const { mode, status, role, error, onLeave } = props;

  if (mode === "local") return <LocalForm onStart={props.onLocalStart} />;

  if (role === "host" && (status === "starting" || status === "waiting")) {
    return <HostWaiting origin={props.origin} code={props.code} status={status} onLeave={onLeave} />;
  }

  if (status === "connecting") {
    return (
      <Card title="Joining…">
        <p className="py-6 text-center font-semibold text-violet-100/80">Connecting to {props.code}</p>
        <button type="button" className={violet} onClick={onLeave}>
          Cancel
        </button>
      </Card>
    );
  }

  if (status === "closed" || status === "error") {
    const left = role === "host" ? "Your friend left the game." : "The host left the game.";
    return (
      <Card title={status === "closed" ? "Game ended" : "Oops"}>
        <p className="py-4 text-center font-semibold text-violet-100/85">{status === "closed" ? left : error}</p>
        <button type="button" className={gold} onClick={onLeave}>
          Back
        </button>
      </Card>
    );
  }

  return <OnlineForm roomParam={props.roomParam} onHost={props.onHost} onJoin={props.onJoin} />;
}
