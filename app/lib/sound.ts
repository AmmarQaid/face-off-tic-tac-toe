export type Sfx = "move" | "win" | "lose" | "draw" | "click";

let ctx: AudioContext | null = null;

function context() {
  if (typeof window === "undefined") return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(c: AudioContext, freq: number, at: number, dur: number, type: OscillatorType, vol: number) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(vol, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

const NOTES: Record<Sfx, { f: number; t: number; d: number; type: OscillatorType; v: number }[]> = {
  move: [{ f: 520, t: 0, d: 0.12, type: "triangle", v: 0.18 }],
  click: [{ f: 380, t: 0, d: 0.08, type: "square", v: 0.06 }],
  win: [523, 659, 784, 1047].map((f, i) => ({ f, t: i * 0.11, d: 0.28, type: "triangle" as const, v: 0.2 })),
  lose: [392, 349, 311, 262].map((f, i) => ({ f, t: i * 0.16, d: 0.3, type: "sine" as const, v: 0.2 })),
  draw: [440, 466, 440].map((f, i) => ({ f, t: i * 0.14, d: 0.2, type: "sine" as const, v: 0.16 })),
};

export function play(kind: Sfx) {
  const c = context();
  if (!c) return;
  const now = c.currentTime;
  for (const n of NOTES[kind]) tone(c, n.f, now + n.t, n.d, n.type, n.v);
}
