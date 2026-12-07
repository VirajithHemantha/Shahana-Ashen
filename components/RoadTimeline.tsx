"use client";

// The order of the day along the moonlit garden promenade. The couple's vintage wedding
// car drives the painted road as the guest scrolls, keeping pace with the reader, and
// each stop lights up as the car arrives.

import { useEffect, useRef } from "react";
import { wedding } from "@/lib/wedding";

// The picture is 841 x 1870; everything below is in its pixels
const W = 841;
const H = 1870;

// Centre line of the painted road, top to bottom
const PTS: [number, number][] = [
  [130, 225], [250, 262], [400, 288], [530, 315], [605, 365], [628, 430], [600, 490], [520, 522],
  [400, 540], [250, 560], [130, 600], [88, 660], [98, 730], [165, 782], [300, 808], [450, 824],
  [600, 850], [678, 900], [688, 960], [640, 1020], [530, 1050], [380, 1070], [200, 1100], [95, 1150],
  [58, 1230], [82, 1300], [180, 1340], [330, 1370], [440, 1410], [500, 1455], [522, 1505], [485, 1560],
  [385, 1610], [265, 1652], [195, 1705], [165, 1780], [155, 1880],
];

// Catmull-Rom through the points, written as cubic Béziers
const ROAD = (() => {
  let d = `M${PTS[0][0]} ${PTS[0][1]}`;
  for (let i = 0; i < PTS.length - 1; i++) {
    const p0 = PTS[Math.max(0, i - 1)], p1 = PTS[i], p2 = PTS[i + 1], p3 = PTS[Math.min(PTS.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
})();

// Empty night sky between the bends where the stops are written (centre x, centre y, width)
const SLOTS = [
  { x: 330, y: 405, w: 440 },
  { x: 345, y: 688, w: 420 },
  { x: 365, y: 1220, w: 450 },
  { x: 265, y: 1510, w: 360 },
];
const events = wedding.events.slice(0, SLOTS.length);

// The couple's car seen from above, bonnet up (the way it drives): 64 x 115 road pixels
const CAR_W = 64, CAR_H = 115;

function Car() {
  return (
    <g className="car">
      <path className="car__beam" d={`M10 6 L-14 -70 L${CAR_W + 14} -70 L${CAR_W - 10} 6 Z`} fill="url(#beam)" />
      <ellipse cx={CAR_W / 2} cy={CAR_H / 2} rx={CAR_W * .75} ry={CAR_H * .62} fill="url(#carGlow)" />
      <image href="/media/wedding-car.webp" x="0" y="0" width={CAR_W} height={CAR_H} preserveAspectRatio="xMidYMid meet" />
    </g>
  );
}

export default function RoadTimeline() {
  const box = useRef<HTMLDivElement>(null);
  const road = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const car = useRef<SVGGElement>(null);

  useEffect(() => {
    const path = road.current;
    if (!path) return;
    const len = path.getTotalLength();
    // sample the road once: how far along it is the car when it reaches a given height
    const N = 220;
    const ys = Array.from({ length: N + 1 }, (_, i) => path.getPointAtLength((i / N) * len).y);
    const stops = Array.from(box.current?.querySelectorAll<HTMLElement>(".stop") ?? []);
    let raf = 0;
    const update = () => {
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // keep the car level with a line a little above the middle of the screen
      const targetY = ((innerHeight * 0.55 - r.top) / r.height) * H;
      let i = 0;
      while (i < N && ys[i] < targetY) i++;
      const at = (i / N) * len;
      const pt = path.getPointAtLength(at);
      const a = path.getPointAtLength(Math.max(0, at - 2));
      const b = path.getPointAtLength(Math.min(len, at + 2));
      const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
      car.current?.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${deg}) translate(${-CAR_W / 2} ${-CAR_H / 2})`);
      trail.current?.style.setProperty("stroke-dashoffset", String(1 - i / N));
      stops.forEach((s, k) => s.classList.toggle("is-lit", pt.y >= SLOTS[k].y - 90));
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, []);

  return (
    <div className="road" ref={box}>
      <img className="road__img" src="/media/promenade.webp" alt="" aria-hidden="true" loading="lazy" />
      <svg className="road__svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fff1c2" stopOpacity=".7" />
            <stop offset="1" stopColor="#fff1c2" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="carGlow">
            <stop offset="0" stopColor="#ffd58a" stopOpacity=".35" />
            <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={ROAD} className="road__line" ref={road} />
        <path d={ROAD} className="road__trail" ref={trail} pathLength={1} />
        <g ref={car}><Car /></g>
      </svg>

      <ol className="road__stops">
        {events.map((ev, i) => (
          <li key={ev.title} className="stop" style={{
            left: `${(SLOTS[i].x / W) * 100}%`, top: `${(SLOTS[i].y / H) * 100}%`, width: `${(SLOTS[i].w / W) * 100}%`,
            "--tilt": `${i % 2 ? 2.5 : -2.5}deg`,
          } as React.CSSProperties}>
            <span className="stop__ch">Stop {["one", "two", "three", "four"][i]}</span>
            <time>{ev.time ? `${ev.time} ${ev.period}` : "then"}</time>
            <b>{ev.title}</b>
            <span className="stop__n">{ev.note}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
