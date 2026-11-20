"use client";

import { useEffect, useRef } from "react";

// Star-shaped glints that twinkle over the glitter wall, and a little trail of
// sparkles that follows the guest's finger. Drawn only while the wall is shown.

type Glint = { x: number; y: number; r: number; ph: number; sp: number; gold: boolean; life?: number; vy?: number };

export default function Sparkles({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const on = useRef(active);
  on.current = active;

  useEffect(() => {
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, raf = 0;
    let stars: Glint[] = [];
    const trail: Glint[] = [];

    function build() {
      const r = cv!.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
      const n = Math.round((W * H) / 5200);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: 3 + Math.random() * Math.random() * 9,
        ph: Math.random() * Math.PI * 2, sp: .6 + Math.random() * 1.6, gold: Math.random() < .45,
      }));
    }

    function star(x: number, y: number, r: number, a: number, gold: boolean) {
      if (a <= .01) return;
      const c = gold ? "255,226,170" : "255,246,238";
      const glow = g!.createRadialGradient(x, y, 0, x, y, r * 1.4);
      glow.addColorStop(0, `rgba(${c},${.55 * a})`);
      glow.addColorStop(1, `rgba(${c},0)`);
      g!.fillStyle = glow;
      g!.beginPath(); g!.arc(x, y, r * 1.4, 0, Math.PI * 2); g!.fill();
      // four-point star: long vertical and horizontal rays, thin waist
      g!.fillStyle = `rgba(${c},${a})`;
      g!.beginPath();
      const w = r * .14;
      g!.moveTo(x, y - r * 2); g!.lineTo(x + w, y - w); g!.lineTo(x + r * 1.5, y); g!.lineTo(x + w, y + w);
      g!.lineTo(x, y + r * 2); g!.lineTo(x - w, y + w); g!.lineTo(x - r * 1.5, y); g!.lineTo(x - w, y - w);
      g!.closePath(); g!.fill();
    }

    let fade = 1;
    function frame(now: number) {
      const t = now / 1000;
      fade = on.current ? Math.min(1, fade + .05) : Math.max(0, fade - .04);
      g!.setTransform(dpr, 0, 0, dpr, 0, 0);
      g!.clearRect(0, 0, W, H);
      g!.globalCompositeOperation = "lighter";
      for (const s of stars) {
        const k = Math.sin(t * s.sp + s.ph);
        star(s.x, s.y, s.r * (.6 + .4 * k), Math.max(0, k) ** 3 * fade, s.gold);
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        const s = trail[i];
        s.life! -= .022; s.y += s.vy!; s.vy! += .05;
        if (s.life! <= 0) { trail.splice(i, 1); continue; }
        star(s.x, s.y, s.r * s.life!, s.life! * fade, s.gold);
      }
      g!.globalCompositeOperation = "source-over";
      if (fade > 0 || trail.length) raf = requestAnimationFrame(frame);
      else raf = 0;
    }

    function brush(e: PointerEvent) {
      if (!on.current || still) return;
      const r = cv!.getBoundingClientRect();
      for (let i = 0; i < 2; i++) {
        trail.push({
          x: e.clientX - r.left + (Math.random() - .5) * 26, y: e.clientY - r.top + (Math.random() - .5) * 26,
          r: 4 + Math.random() * 6, ph: 0, sp: 0, gold: Math.random() < .6, life: 1, vy: .4 + Math.random(),
        });
      }
      if (trail.length > 120) trail.splice(0, trail.length - 120);
      if (!raf) raf = requestAnimationFrame(frame);
    }

    build();
    if (still) { frame(performance.now() + 1500); cancelAnimationFrame(raf); }
    else raf = requestAnimationFrame(frame);
    const host = cv.parentElement!;
    window.addEventListener("resize", build);
    host.addEventListener("pointermove", brush);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", build);
      host.removeEventListener("pointermove", brush);
    };
  }, []);

  return <canvas ref={canvas} className="sparkles" aria-hidden="true" />;
}
