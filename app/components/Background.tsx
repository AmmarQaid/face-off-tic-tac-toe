function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const rand = rng(42);
const STARS = Array.from({ length: 90 }, () => ({
  x: r2(rand() * 100),
  y: r2(rand() * 70),
  r: r2(0.5 + rand() * 1.5),
  d: r2(rand() * 4),
}));
const BIG_STARS = [
  { x: 18, y: 9, s: 16, d: 0 },
  { x: 36, y: 5, s: 12, d: 1.2 },
  { x: 62, y: 14, s: 18, d: 0.6 },
  { x: 78, y: 7, s: 12, d: 2 },
  { x: 90, y: 30, s: 14, d: 1.6 },
  { x: 8, y: 36, s: 12, d: 0.9 },
];
const FIREFLIES = Array.from({ length: 22 }, (_, i) => ({
  x: r2(3 + rand() * 94),
  y: r2(50 + rand() * 46),
  d: r2(rand() * 10),
  c: i % 3 === 0 ? "#8be9ff" : i % 3 === 1 ? "#ffb3f0" : "#ffe9a8",
}));

const SPARK = "M0 -1 L0.22 -0.22 L1 0 L0.22 0.22 L0 1 L-0.22 0.22 L-1 0 L-0.22 -0.22 Z";

function Battlement({ x, y, w }: { x: number; y: number; w: number }) {
  const n = Math.floor(w / 11);
  const gap = (w - n * 7) / Math.max(n - 1, 1);
  return (
    <g fill="#2b1f78">
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + i * (7 + gap)} y={y - 8} width="7" height="9" />
      ))}
    </g>
  );
}

function Window({ x, y, i }: { x: number; y: number; i: number }) {
  return (
    <g className="anim-flicker" style={{ animationDelay: `${(i * 0.37) % 3}s` }}>
      <circle cx={x} cy={y + 5} r="12" fill="#ff9a3c" opacity="0.28" />
      <path d={`M${x - 4} ${y + 12} V${y + 2} A4 4 0 0 1 ${x + 4} ${y + 2} V${y + 12} Z`} fill="#ffc15a" />
      <rect x={x - 0.6} y={y - 1} width="1.2" height="13" fill="#7a3f10" opacity="0.6" />
    </g>
  );
}

function Tower({ x, base, w, h, roof, hue = "a", flag = true, win = 2, seed = 0 }: { x: number; base: number; w: number; h: number; roof: number; hue?: "a" | "b"; flag?: boolean; win?: number; seed?: number }) {
  const top = base - h;
  const cx = x + w / 2;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill="url(#tw)" />
      <rect x={x} y={top} width={w} height={h} fill="url(#brick)" />
      <rect x={x + w * 0.74} y={top} width={w * 0.26} height={h} fill="#c9b6ff" opacity="0.14" />
      <rect x={x - 4} y={top - 3} width={w + 8} height="6" fill="#2b1f78" />
      <rect x={x - 4} y={top - 3} width={w + 8} height="1.4" fill="#9d86f0" opacity="0.6" />
      <polygon points={`${x - 6},${top - 3} ${cx},${top - roof} ${x + w + 6},${top - 3}`} fill={hue === "a" ? "url(#roofA)" : "url(#roofB)"} />
      <polygon points={`${cx},${top - roof} ${x + w + 6},${top - 3} ${cx + 2},${top - 3}`} fill="#fff" opacity="0.12" />
      {Array.from({ length: win }, (_, k) => (
        <Window key={k} x={cx} y={top + 14 + k * ((h - 34) / Math.max(win, 1))} i={seed + k} />
      ))}
      {flag && (
        <g>
          <line x1={cx} y1={top - roof} x2={cx} y2={top - roof - 26} stroke="#d9c8ff" strokeWidth="1.6" />
          <g transform={`translate(${cx} ${top - roof - 26})`}>
            <path d="M0 0 L26 5 L0 11 Z" fill={hue === "a" ? "#a855f7" : "#22d3ee"} className="anim-wave" />
          </g>
        </g>
      )}
    </g>
  );
}

function Tree({ x, base, s = 1 }: { x: number; base: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`}>
      <rect x="-3" y="-26" width="6" height="28" fill="#150a3c" />
      <g fill="url(#tree)">
        <circle cx="0" cy="-48" r="22" />
        <circle cx="-17" cy="-34" r="16" />
        <circle cx="17" cy="-34" r="16" />
        <circle cx="0" cy="-30" r="18" />
      </g>
      <path d="M-14 -58 C-4 -68 12 -66 18 -56" fill="none" stroke="#7fe8ff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function Castle() {
  return (
    <svg
      viewBox="0 -60 520 780"
      className="absolute left-0 top-0 h-[100vh] max-h-[860px] w-auto [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)] max-lg:-left-24 max-lg:h-[72vh] max-lg:opacity-60"
      aria-hidden
    >
      <defs>
        <linearGradient id="cliff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3cb4" />
          <stop offset="0.45" stopColor="#2a1670" />
          <stop offset="1" stopColor="#120a34" />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3f5fd0" />
          <stop offset="0.5" stopColor="#7a5af0" />
          <stop offset="1" stopColor="#4a8fe0" />
        </linearGradient>
        <linearGradient id="tw" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#35277f" />
          <stop offset="1" stopColor="#6a55c4" />
        </linearGradient>
        <linearGradient id="roofA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7357e0" />
          <stop offset="1" stopColor="#25166e" />
        </linearGradient>
        <linearGradient id="roofB" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f86e8" />
          <stop offset="1" stopColor="#1c1d6a" />
        </linearGradient>
        <radialGradient id="tree" cx="0.5" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#4a44b8" />
          <stop offset="1" stopColor="#1a1058" />
        </radialGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d4faff" />
          <stop offset="0.2" stopColor="#6fe0ff" />
          <stop offset="1" stopColor="#2f8dff" />
        </linearGradient>
        <linearGradient id="fadeY" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.78" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="fallFade" maskUnits="userSpaceOnUse" x="0" y="220" width="200" height="470">
          <rect x="0" y="220" width="200" height="470" fill="url(#fadeY)" />
        </mask>
        <radialGradient id="gate" cx="0.5" cy="0.8" r="0.7">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="1" stopColor="#ff9a3c" />
        </radialGradient>
        <pattern id="brick" width="14" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 9H14M0 0V4.5M7 4.5V9" stroke="#140a48" strokeOpacity="0.4" strokeWidth="0.8" fill="none" />
        </pattern>
        <filter id="soft" x="-50%" y="-20%" width="200%" height="140%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
        <filter id="soft2" x="-50%" y="-5%" width="200%" height="110%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <filter id="halo" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      <path d="M0 238 C34 228 74 234 112 242 C176 240 252 238 332 246 C376 258 396 304 374 344 C398 396 368 444 386 504 C368 574 300 614 310 720 L0 720 Z" fill="url(#cliff)" />
      <g opacity="0.55">
        <polygon points="110,270 188,262 196,336 120,352" fill="#7a5cf0" opacity="0.3" />
        <polygon points="204,276 276,268 270,350 208,362" fill="#8a6cff" opacity="0.22" />
        <polygon points="130,380 210,372 224,460 140,476" fill="#4a2aa8" opacity="0.5" />
        <polygon points="260,390 340,380 332,470 270,486" fill="#5a3cc0" opacity="0.4" />
      </g>
      <path d="M0 238 C34 228 74 234 112 242 C176 240 252 238 332 246 C376 258 396 304 374 344 L360 336 C378 302 362 270 326 262 C250 254 176 256 112 258 C74 250 34 244 0 254 Z" fill="url(#grass)" />
      <path d="M0 238 C34 228 74 234 112 242 C176 240 252 238 332 246 C376 258 396 304 374 344" fill="none" stroke="#8be9ff" strokeOpacity="0.7" strokeWidth="2" />
      <Tree x={20} base={246} s={1.15} />
      <Tree x={348} base={256} s={0.95} />
      <Tree x={318} base={248} s={0.7} />

      <g transform="translate(35 48) scale(0.8)">
        <Tower x={52} base={240} w={34} h={108} roof={48} hue="b" win={2} seed={1} />
        <Tower x={262} base={242} w={34} h={100} roof={46} hue="b" win={2} seed={4} />
        <rect x="76" y="188" width="196" height="52" fill="url(#tw)" />
        <rect x="76" y="188" width="196" height="52" fill="url(#brick)" />
        <rect x="76" y="188" width="196" height="3" fill="#9d86f0" opacity="0.6" />
        <Battlement x={76} y={188} w={196} />
        <rect x="116" y="124" width="116" height="116" fill="url(#tw)" />
        <rect x="116" y="124" width="116" height="116" fill="url(#brick)" />
        <rect x="116" y="124" width="116" height="3" fill="#9d86f0" opacity="0.6" />
        <Battlement x={116} y={124} w={116} />
        {[[134, 146], [174, 144], [214, 146], [150, 184], [198, 184]].map(([x, y], i) => (
          <Window key={i} x={x} y={y} i={i + 8} />
        ))}
        <Tower x={92} base={240} w={38} h={148} roof={58} win={3} seed={12} />
        <Tower x={218} base={240} w={38} h={140} roof={56} win={3} seed={16} />
        <Tower x={150} base={240} w={46} h={206} roof={76} win={4} seed={20} />
        <circle cx="174" cy="218" r="20" fill="#ff9a3c" opacity="0.4" filter="url(#halo)" />
        <path d="M158 240 V218 A16 16 0 0 1 190 218 V240 Z" fill="url(#gate)" />
        <path d="M174 202 V240 M158 222 H190" stroke="#7a3f10" strokeWidth="1.4" opacity="0.6" />
      </g>

      <g mask="url(#fallFade)">
        <path d="M30 236 C44 248 78 248 92 236 C102 300 84 380 94 470 C100 560 108 620 102 720 L28 720 C22 620 34 540 28 470 C22 380 40 300 30 236 Z" fill="#6fe0ff" opacity="0.4" filter="url(#soft)" />
        <path d="M34 238 C46 248 76 248 88 238 C98 300 80 380 90 470 C96 560 104 620 98 720 L32 720 C26 620 38 540 32 470 C26 380 42 300 34 238 Z" fill="url(#water)" />
        <g stroke="#f4feff" strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" fill="none" filter="url(#soft2)">
          <path d="M44 250 C42 340 52 430 46 560" className="anim-flow" />
          <path d="M58 254 C60 340 52 440 60 580" className="anim-flow" style={{ animationDelay: "-0.5s" }} />
          <path d="M72 252 C74 340 66 430 74 570" className="anim-flow" style={{ animationDelay: "-1s" }} />
          <path d="M84 250 C86 340 78 440 84 560" className="anim-flow" style={{ animationDelay: "-0.25s" }} />
        </g>
        <ellipse cx="62" cy="240" rx="34" ry="7" fill="#fff" opacity="0.8" filter="url(#soft2)" />
      </g>
      <ellipse cx="64" cy="640" rx="76" ry="18" fill="#9deaff" fillOpacity="0.4" filter="url(#soft)" className="anim-glow" />

      <g className="anim-glow">
        <polygon points="150,520 162,486 174,520" fill="#ff7be5" />
        <polygon points="168,524 180,498 190,524" fill="#c084fc" />
        <polygon points="260,470 270,444 282,470" fill="#59e0ff" />
        <polygon points="276,474 286,456 294,474" fill="#a5f3fc" />
        <circle cx="162" cy="508" r="26" fill="#ff7be5" opacity="0.18" filter="url(#soft)" />
        <circle cx="270" cy="462" r="22" fill="#59e0ff" opacity="0.2" filter="url(#soft)" />
      </g>
    </svg>
  );
}

function Island({ className, tone = "violet", delay = "0s", dur = "8s", tower = false }: { className: string; tone?: "violet" | "teal"; delay?: string; dur?: string; tower?: boolean }) {
  const id = `${tone}${tower ? "t" : ""}`;
  const top = tone === "violet" ? ["#9a6cff", "#6a3fe0"] : ["#52e0d0", "#2a8fc8"];
  return (
    <svg viewBox="0 0 220 280" className={`absolute anim-bob ${className}`} style={{ animationDelay: delay, animationDuration: dur }} aria-hidden>
      <defs>
        <linearGradient id={`isl-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a32b8" />
          <stop offset="1" stopColor="#1c0d48" />
        </linearGradient>
        <linearGradient id={`top-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={top[0]} />
          <stop offset="1" stopColor={top[1]} />
        </linearGradient>
      </defs>
      <path d="M8 96 C30 80 190 80 212 96 C204 148 164 176 134 238 C124 262 106 262 96 238 C64 176 20 148 8 96 Z" fill={`url(#isl-${id})`} />
      <path d="M40 112 L70 96 L62 150 Z M150 106 L182 100 L164 150 Z" fill="#7a4cf0" opacity="0.3" />
      <ellipse cx="110" cy="92" rx="102" ry="18" fill={`url(#top-${id})`} />
      <ellipse cx="110" cy="88" rx="84" ry="10" fill="#fff" opacity="0.1" />
      <g stroke="#e6fbff" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round">
        <line x1="104" y1="170" x2="104" y2="280" className="anim-flow" />
        <line x1="114" y1="176" x2="114" y2="280" className="anim-flow" style={{ animationDelay: "-0.8s" }} />
      </g>
      {tower ? (
        <g>
          <rect x="92" y="34" width="30" height="56" fill="url(#tw)" />
          <polygon points="86,36 107,-6 128,36" fill="url(#roofB)" />
          <rect x="104" y="48" width="6" height="12" rx="3" fill="#ffd77a" className="anim-flicker" />
          <circle cx="107" cy="54" r="12" fill="#ffc857" opacity="0.25" className="anim-flicker" />
        </g>
      ) : (
        <g>
          <polygon points="58,92 70,40 84,92" fill="#59e0ff" opacity="0.9" />
          <polygon points="88,92 106,18 126,92" fill="#c9a6ff" />
          <polygon points="130,92 142,44 156,92" fill="#59e0ff" opacity="0.85" />
          <circle cx="106" cy="52" r="26" fill="#b388ff" opacity="0.28" className="anim-glow" />
        </g>
      )}
    </svg>
  );
}

function Cloud({ className, dur, delay = "0s", tint = "violet" }: { className: string; dur: string; delay?: string; tint?: "violet" | "pink" | "blue" }) {
  const c = tint === "violet" ? ["#8b5cf6", "#2a1470"] : tint === "pink" ? ["#d46bff", "#3a1670"] : ["#6aa0ff", "#1f1a66"];
  return (
    <svg viewBox="0 0 400 120" className={`anim-drift absolute ${className}`} style={{ animationDuration: dur, animationDelay: delay }} aria-hidden>
      <defs>
        <linearGradient id={`cl-${tint}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c[0]} stopOpacity="0.75" />
          <stop offset="1" stopColor={c[1]} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <g fill={`url(#cl-${tint})`}>
        <ellipse cx="90" cy="84" rx="82" ry="26" />
        <ellipse cx="170" cy="62" rx="62" ry="40" />
        <ellipse cx="240" cy="70" rx="70" ry="36" />
        <ellipse cx="320" cy="86" rx="76" ry="24" />
        <ellipse cx="200" cy="96" rx="170" ry="20" />
      </g>
      <path d="M110 40 C150 14 200 18 220 40 C250 28 290 40 296 56" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function Mountains() {
  return (
    <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[34vh] w-full" aria-hidden>
      <defs>
        <linearGradient id="mtnA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a34c0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#1a0c46" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="mtnB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f1a80" />
          <stop offset="1" stopColor="#0c0426" />
        </linearGradient>
      </defs>
      <path d="M0 160 L90 90 L170 150 L260 70 L360 150 L450 100 L560 170 L660 84 L770 156 L860 96 L960 160 L1060 80 L1200 150 V300 H0 Z" fill="url(#mtnA)" />
      <path d="M0 220 C120 170 220 200 330 186 C450 170 520 214 640 200 C780 182 860 160 980 190 C1080 214 1140 190 1200 180 V300 H0 Z" fill="url(#mtnB)" />
      <path d="M0 220 C120 170 220 200 330 186 C450 170 520 214 640 200 C780 182 860 160 980 190 C1080 214 1140 190 1200 180" fill="none" stroke="#a98bff" strokeOpacity="0.3" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Foliage({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 340 320" className={`absolute bottom-0 h-[38vh] max-h-[360px] w-auto ${flip ? "right-0 -scale-x-100" : "left-0"}`} aria-hidden>
      <defs>
        <linearGradient id={`leaf${flip ? "R" : "L"}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#07021a" />
          <stop offset="1" stopColor="#1d0f52" />
        </linearGradient>
      </defs>
      <g className="anim-sway" style={{ transformOrigin: "20px 320px" }}>
        <path d="M0 320 C10 210 60 120 150 70 C128 150 142 236 108 320 Z" fill={`url(#leaf${flip ? "R" : "L"})`} />
        <path d="M150 70 C128 150 142 236 108 320" fill="none" stroke="#9a7bff" strokeOpacity="0.22" strokeWidth="1.5" />
      </g>
      <g className="anim-sway" style={{ transformOrigin: "40px 320px", animationDelay: "-2s" }}>
        <path d="M30 320 C70 224 150 170 250 166 C186 206 164 254 150 320 Z" fill={`url(#leaf${flip ? "R" : "L"})`} />
        <path d="M250 166 C186 206 164 254 150 320" fill="none" stroke="#6ee7ff" strokeOpacity="0.18" strokeWidth="1.5" />
      </g>
      <path d="M0 320 C6 250 4 190 0 130 C70 164 92 240 80 320 Z" fill={`url(#leaf${flip ? "R" : "L"})`} />
      <g>
        <line x1="186" y1="320" x2="196" y2="242" stroke="#0e0630" strokeWidth="4" />
        <g className="anim-glow">
          <circle cx="198" cy="236" r="26" fill="#ff7be5" opacity="0.22" />
          <circle cx="198" cy="236" r="10" fill="#ff9be9" />
          <circle cx="198" cy="236" r="4" fill="#fff" opacity="0.9" />
        </g>
        <line x1="236" y1="320" x2="226" y2="270" stroke="#0e0630" strokeWidth="3" />
        <g className="anim-glow" style={{ animationDelay: "-1.5s" }}>
          <circle cx="224" cy="264" r="20" fill="#59e0ff" opacity="0.22" />
          <circle cx="224" cy="264" r="8" fill="#8be9ff" />
          <circle cx="224" cy="264" r="3" fill="#fff" opacity="0.9" />
        </g>
      </g>
      <g className="anim-glow" style={{ animationDelay: "-3s" }}>
        <path d="M262 320 C262 296 296 296 296 320 Z" fill="#2a1470" />
        <circle cx="272" cy="308" r="2.4" fill="#ffe9a8" />
        <circle cx="284" cy="312" r="2" fill="#ffe9a8" />
        <ellipse cx="279" cy="304" rx="26" ry="14" fill="#ffd77a" opacity="0.18" />
      </g>
    </svg>
  );
}

export default function Background() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#0e0626]" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(130%_80%_at_50%_0%,#4a2399_0%,#2a1366_40%,#150a38_75%,#0e0626_100%)]" />

      <div className="anim-aurora absolute -left-[10%] top-[2%] h-[38vh] w-[75vw] -rotate-6 rounded-[50%] bg-[linear-gradient(90deg,transparent,rgba(64,224,208,0.38),rgba(139,92,246,0.45),transparent)] blur-3xl mix-blend-screen" />
      <div className="anim-aurora absolute -right-[10%] top-[10%] h-[30vh] w-[65vw] rotate-6 rounded-[50%] bg-[linear-gradient(90deg,transparent,rgba(236,100,255,0.32),rgba(80,160,255,0.38),transparent)] blur-3xl mix-blend-screen [animation-delay:-6s]" />

      <svg className="absolute inset-0 h-full w-full">
        {STARS.map((s, i) => (
          <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#fff" className="anim-twinkle" style={{ animationDelay: `${s.d}s`, transformOrigin: `${s.x}% ${s.y}%` }} />
        ))}
        {BIG_STARS.map((s, i) => (
          <svg key={i} x={`${s.x}%`} y={`${s.y}%`} overflow="visible">
            <path d={SPARK} transform={`scale(${s.s})`} fill="#fff6d6" className="anim-twinkle" style={{ animationDelay: `${s.d}s` }} />
          </svg>
        ))}
      </svg>

      <span className="anim-shoot absolute left-[55%] top-[8%] h-px w-40 origin-left -rotate-[28deg] bg-gradient-to-r from-white to-transparent" />
      <span className="anim-shoot absolute left-[22%] top-[22%] h-px w-28 origin-left -rotate-[24deg] bg-gradient-to-r from-cyan-200 to-transparent [animation-delay:-5s] [animation-duration:13s]" />

      <div className="absolute right-[7%] top-[5%] size-24 sm:size-32 lg:size-36">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fffaf0,#e4d9ff_55%,#b09cf0)]" />
        <div className="absolute left-[26%] top-[32%] size-[17%] rounded-full bg-[#a896dd]/55 shadow-[inset_2px_2px_4px_rgba(80,50,140,0.4)]" />
        <div className="absolute left-[56%] top-[50%] size-[23%] rounded-full bg-[#a896dd]/45 shadow-[inset_2px_2px_5px_rgba(80,50,140,0.4)]" />
        <div className="absolute left-[40%] top-[70%] size-[11%] rounded-full bg-[#a896dd]/50" />
        <div className="absolute left-[64%] top-[22%] size-[9%] rounded-full bg-[#a896dd]/40" />
      </div>

      <Cloud className="left-[24%] top-[12%] w-[34vw] max-w-[460px] opacity-80" dur="70s" tint="pink" />
      <Cloud className="right-[18%] top-[28%] w-[30vw] max-w-[400px] opacity-70" dur="90s" delay="-20s" tint="blue" />
      <Cloud className="left-[4%] top-[46%] w-[40vw] max-w-[520px] opacity-60" dur="110s" delay="-40s" />
      <Cloud className="bottom-[22%] right-[2%] w-[44vw] max-w-[560px] opacity-70" dur="100s" delay="-10s" tint="pink" />

      <Mountains />
      <Castle />

      <Island className="right-[27%] top-[-1%] hidden w-24 sm:block lg:w-32" tone="teal" tower dur="9s" />
      <Island className="left-[29%] top-[18%] hidden w-16 sm:block lg:w-24" dur="7s" delay="-3s" />
      <Island className="right-[1%] top-[27%] hidden w-20 lg:block xl:w-28" tone="teal" dur="10s" delay="-5s" />

      <Foliage />
      <Foliage flip />

      {FIREFLIES.map((f, i) => (
        <span
          key={i}
          className="anim-firefly absolute size-1.5 rounded-full"
          style={{ left: `${f.x}%`, top: `${f.y}%`, animationDelay: `${f.d}s`, background: f.c, boxShadow: `0 0 10px 3px ${f.c}` }}
        />
      ))}

      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(5,0,20,0.6))]" />
    </div>
  );
}
