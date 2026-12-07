"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CalendarButton from "./CalendarButton";
import { wedding } from "@/lib/wedding";

// A desk calendar that turns its pages as the guest scrolls, landing on the
// month of the celebration and circling the day.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const LEAD = 3; // months shown before the wedding month

function monthGrid(year: number, month: number) {
  const first = (new Date(year, month, 1).getDay() + 6) % 7; // Monday first
  const days = new Date(year, month + 1, 0).getDate();
  return { first, days };
}

export default function FlipCalendar() {
  const [y, m, d] = wedding.start.slice(0, 10).split("-").map(Number);
  const pages = useMemo(() => Array.from({ length: LEAD + 1 }, (_, i) => {
    const date = new Date(y, m - 1 - LEAD + i, 1);
    return { year: date.getFullYear(), month: date.getMonth() };
  }), [y, m]);

  const sec = useRef<HTMLElement>(null);
  const pageEls = useRef<(HTMLDivElement | null)[]>([]);
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    const flips = pages.length - 1;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function set(p: number) {
      pageEls.current.forEach((pg, i) => {
        if (!pg) return;
        if (i >= flips) { pg.style.setProperty("--sh", "0"); return; }
        const f = Math.max(0, Math.min(1, p * flips - i));
        pg.style.setProperty("--a", String(f * 180));
        pg.style.setProperty("--o", f > .85 ? String(Math.max(0, 1 - (f - .85) / .15)) : "1");
        // the page underneath darkens while this one is lifted
        const under = pageEls.current[i + 1];
        if (under && f > 0 && f < 1) under.style.setProperty("--sh", String(.25 * Math.sin(f * Math.PI)));
      });
      setLanded(p >= .985);
    }

    if (still) { set(1); return; }

    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el!.getBoundingClientRect();
        const travel = r.height - window.innerHeight - 70;
        const p = travel > 0 ? Math.max(0, Math.min(1, (-r.top - travel * .08) / (travel * .8))) : 1;
        set(p);
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pages]);

  const target = MONTHS[m - 1];

  return (
    <section ref={sec} className="sec s-velvet s-stars dsec" id="date" style={{ "--n": pages.length } as React.CSSProperties}>
      <div className={`dstage${landed ? " is-landed" : ""}`}>
        <h2 className="t rv">Save the date</h2>
        <p className="sub rv">Turn the pages to our day</p>
        <div className="desk" role="img" aria-label={`Calendar for ${target} ${y} with the ${d}th circled`}>
          <div className="desk__board" />
          {pages.map((pg, i) => {
            const { first, days } = monthGrid(pg.year, pg.month);
            const isTarget = i === pages.length - 1;
            return (
              <div key={`${pg.year}-${pg.month}`} className="pg" style={{ zIndex: pages.length - i }}
                ref={(node) => { pageEls.current[i] = node; }}>
                <div className="pg__f">
                  <div className="pg__m">{MONTHS[pg.month]}</div>
                  <div className="pg__y">{pg.year}</div>
                  <div className="pg__g">
                    {DOW.map((w) => <b key={w}>{w}</b>)}
                    {Array.from({ length: first }, (_, k) => <span key={`e${k}`} />)}
                    {Array.from({ length: days }, (_, k) => {
                      const day = k + 1;
                      const we = (first + k) % 7 >= 5;
                      const hit = isTarget && day === d;
                      return (
                        <span key={day} className={hit ? "day" : we ? "is-we" : undefined}>
                          {day}
                          {hit && (
                            <svg className="ring" viewBox="0 0 100 80" aria-hidden="true">
                              <path pathLength={1} d="M58 12C38 8 14 18 12 38c-2 20 20 32 42 30s36-14 34-32C86 18 66 8 44 12 34 14 26 20 22 26" />
                            </svg>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="pg__b" />
              </div>
            );
          })}
          <div className="desk__head" aria-hidden="true">{wedding.monogram[0]} &amp; {wedding.monogram[1]}</div>
          <img className="desk__pearls" src="/media/pearls.webp" alt="" aria-hidden="true" loading="lazy" />
        </div>
        <div className="dinfo">
          <p className="dinfo__d"><b>{wedding.dateDay}</b>{wedding.dateNote}</p>
          <CalendarButton />
        </div>
      </div>
    </section>
  );
}
