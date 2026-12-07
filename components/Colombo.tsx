// Colombo night decorations: the waterfront skyline with the Lotus Tower, strings of
// fairy lights with swinging lanterns, fireflies, and petals drifting down.
// Every "random" value comes from a fixed seed so the server and browser draw the same thing.

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/* ---------- skyline: towers with lit windows, the Lotus Tower, the lake ---------- */

const BUILDINGS: [number, number, number][] = [
  // x, width, height (ground line at y 100)
  [0, 22, 34], [20, 16, 48], [34, 26, 30], [58, 14, 56], [70, 24, 40], [92, 18, 26],
  [140, 20, 44], [158, 30, 62], [186, 14, 38], [198, 24, 74], [220, 18, 50], [236, 32, 84],
  [266, 20, 46], [284, 26, 92], [308, 16, 58], [322, 28, 70], [348, 18, 42], [364, 22, 60], [384, 16, 36],
];

const WINDOWS = (() => {
  const r = seeded(11);
  const out: { x: number; y: number; d: number }[] = [];
  for (const [x, w, h] of BUILDINGS) {
    for (let wy = 100 - h + 4; wy < 96; wy += 5) {
      for (let wx = x + 3; wx < x + w - 3; wx += 4) {
        if (r() < 0.32) out.push({ x: wx, y: wy, d: Math.round(r() * 60) / 10 });
      }
    }
  }
  return out;
})();

export function Skyline({ className = "" }: { className?: string }) {
  return (
    <div className={`sky ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d1850" />
            <stop offset="1" stopColor="#0b0a22" />
          </linearGradient>
          <linearGradient id="skyW" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a1748" />
            <stop offset="1" stopColor="#07061a" />
          </linearGradient>
          <radialGradient id="skyL">
            <stop offset="0" stopColor="#e879f9" stopOpacity=".75" />
            <stop offset="1" stopColor="#e879f9" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle className="sky__halo" cx="118" cy="34" r="24" fill="url(#skyL)" />
        {BUILDINGS.map(([x, w, h], i) => (
          <rect key={i} x={x} y={100 - h} width={w} height={h} fill="url(#skyB)" />
        ))}
        {[0, 1, 2].map((g) => (
          <g key={g} className={`sky__win sky__win--${g}`}>
            {WINDOWS.filter((_, i) => i % 3 === g).map((w, i) => (
              <rect key={i} x={w.x} y={w.y} width="1.6" height="2" />
            ))}
          </g>
        ))}
        {/* Lotus Tower (Nelum Kuluna), lit up for the night */}
        <image className="sky__lotus" href="/media/lotus-tower.webp" x="101" y="0" width="35" height="101" preserveAspectRatio="xMidYMax meet" />
        {/* the lake with the city reflected in it */}
        <rect x="0" y="100" width="400" height="30" fill="url(#skyW)" />
        <g className="sky__ripple">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={20 + i * 64} y={104 + (i % 3) * 7} width={30 + (i % 2) * 18} height=".8" rx=".4" fill="#f3dcae" opacity=".45" />
          ))}
          <rect x="114" y="102" width="8" height="1" fill="#e879f9" opacity=".7" />
          <rect x="115" y="107" width="6" height=".8" fill="#34d399" opacity=".55" />
          <rect x="116" y="112" width="4" height=".8" fill="#e879f9" opacity=".4" />
        </g>
      </svg>
    </div>
  );
}

/* ---------- fairy lights and lanterns strung across the top of a section ---------- */

const BULBS = (() => {
  const pts: { x: number; y: number; d: number }[] = [];
  const r = seeded(7);
  // two sagging spans: (0,6) → (200,10) dipping to 46, and (200,10) → (400,6)
  const span = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number) => {
    for (let t = 0.04; t < 1; t += 0.072) {
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      pts.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, d: Math.round(r() * 30) / 10 });
    }
  };
  span(0, 6, 100, 60, 200, 10);
  span(200, 10, 300, 60, 400, 6);
  return pts;
})();

function Lantern({ x, len, delay }: { x: number; len: number; delay: number }) {
  return (
    <g className="lamp" style={{ transformOrigin: `${x}px 10px`, animationDelay: `${delay}s` }}>
      <line x1={x} y1="10" x2={x} y2={10 + len} stroke="#c9a06a" strokeWidth=".6" />
      <circle cx={x} cy={10 + len + 11} r="13" fill="url(#lampGlow)" />
      <path d={`M${x - 4} ${10 + len + 2} h8 l2 3 h-12 Z`} fill="#d9b47c" />
      <rect x={x - 5} y={10 + len + 5} width="10" height="13" rx="2" fill="#ffcf7a" fillOpacity=".55" stroke="#d9b47c" strokeWidth=".9" />
      <line x1={x} y1={10 + len + 5} x2={x} y2={10 + len + 18} stroke="#d9b47c" strokeWidth=".5" />
      <ellipse className="lamp__flame" cx={x} cy={10 + len + 12} rx="1.6" ry="2.6" fill="#fff4d6" />
      <path d={`M${x - 6} ${10 + len + 18} h12 l-2 3 h-8 Z`} fill="#d9b47c" />
    </g>
  );
}

export function FairyLights({ lanterns = true }: { lanterns?: boolean }) {
  return (
    <div className="lights" aria-hidden="true">
      <svg viewBox="0 0 400 80" preserveAspectRatio="xMidYMin slice">
        <defs>
          <radialGradient id="lampGlow">
            <stop offset="0" stopColor="#ffd58a" stopOpacity=".55" />
            <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M0 6 Q100 60 200 10 Q300 60 400 6" fill="none" stroke="#8a7350" strokeWidth=".6" opacity=".8" />
        {[0, 1].map((g) => (
          <g key={g} className={`bulb bulb--${g}`}>
            {BULBS.filter((_, i) => i % 2 === g).map((b, i) => (
              <g key={i}>
                <circle cx={b.x} cy={b.y + 2} r="4.5" fill="#ffd58a" opacity=".22" />
                <circle cx={b.x} cy={b.y + 2} r="1.5" fill="#fff1c9" />
              </g>
            ))}
          </g>
        ))}
        {lanterns && (
          <>
            <Lantern x={62} len={22} delay={0} />
            <Lantern x={200} len={6} delay={-1.3} />
            <Lantern x={338} len={22} delay={-2.1} />
          </>
        )}
      </svg>
    </div>
  );
}

/* ---------- fireflies drifting in the dark ---------- */

const FLIES = (() => {
  const r = seeded(23);
  return Array.from({ length: 9 }, () => ({
    l: Math.round(r() * 96 + 2), t: Math.round(r() * 90 + 4),
    s: Math.round(r() * 3 + 2), d: Math.round(r() * 80) / 10, u: Math.round(r() * 60 + 70) / 10,
  }));
})();

export function Fireflies() {
  return (
    <div className="flies" aria-hidden="true">
      {FLIES.map((f, i) => (
        <i key={i} style={{ left: `${f.l}%`, top: `${f.t}%`, width: f.s, height: f.s, animationDelay: `-${f.d}s`, animationDuration: `${f.u}s` }} />
      ))}
    </div>
  );
}

/* ---------- ivory petals falling, as in the drive film ---------- */

const PETALS = (() => {
  const r = seeded(41);
  return Array.from({ length: 18 }, () => ({
    l: Math.round(r() * 100), s: Math.round(r() * 8 + 8), d: Math.round(r() * 120) / 10,
    u: Math.round(r() * 60 + 90) / 10, x: Math.round(r() * 120 - 60), rot: Math.round(r() * 360),
  }));
})();

export function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((p, i) => (
        <i key={i} style={{
          left: `${p.l}%`, width: p.s, height: p.s * 0.8, animationDelay: `-${p.d}s`, animationDuration: `${p.u}s`,
          "--x": `${p.x}px`, "--r": `${p.rot}deg`,
        } as React.CSSProperties} />
      ))}
    </div>
  );
}


/* ---------- a string of glowing bulbs along the edge between two sections ---------- */

const STRING = (() => {
  const r = seeded(59);
  const pts: { x: number; y: number; d: number }[] = [];
  for (let x = 13; x < 1600; x += 26) pts.push({ x, y: x % 52 === 13 ? 19 : 11, d: Math.round(r() * 30) / 10 });
  return pts;
})();
const WIRE = "M0 15 " + Array.from({ length: 62 }, (_, i) => `Q${i * 26 + 13} ${i % 2 ? 7 : 23} ${(i + 1) * 26} 15`).join(" ");

export function LightString({ edge }: { edge: "top" | "bot" }) {
  return (
    <div className={`lstr lstr--${edge}`} aria-hidden="true">
      <svg viewBox="0 0 1600 30" preserveAspectRatio="xMidYMid slice">
        <path d={WIRE} fill="none" stroke="#8a6a36" strokeWidth="1" />
        {[0, 1].map((g) => (
          <g key={g} className={`bulb bulb--${g}`}>
            {STRING.filter((_, i) => i % 2 === g).map((b, i) => (
              <g key={i}>
                <circle cx={b.x} cy={b.y} r="9" fill="#ffc46b" opacity=".28" />
                <circle cx={b.x} cy={b.y} r="3.4" fill="#ffd98f" />
                <circle cx={b.x} cy={b.y} r="1.6" fill="#fffaf0" />
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
