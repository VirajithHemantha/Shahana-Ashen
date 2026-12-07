// Petals drifting down over a section, as in the drive film.
// Every "random" value comes from a fixed seed so the server and browser draw the same thing.

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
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
