"use client";

// Four pendant lamps hang from the ceiling, one above each part of the countdown.
// As the section scrolls in they switch on one by one, each throwing a beam of
// warm light onto its number.

import { useCountdown } from "./Countdown";
import { wedding } from "@/lib/wedding";

const UNITS = ["Days", "Hours", "Minutes", "Seconds"];
// cord lengths (px), staggered so the lamps hang at different heights
const CORDS = [46, 104, 70, 128];

function Shade() {
  return (
    <svg className="lmp__shade" viewBox="0 0 90 66" aria-hidden="true">
      <defs>
        <linearGradient id="shadeOut" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#120f33" />
          <stop offset=".45" stopColor="#2c2566" />
          <stop offset=".6" stopColor="#3a3280" />
          <stop offset="1" stopColor="#100d2c" />
        </linearGradient>
        <linearGradient id="shadeRim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6a36" />
          <stop offset=".5" stopColor="#f6dfa8" />
          <stop offset="1" stopColor="#8a6a36" />
        </linearGradient>
        <radialGradient id="shadeIn" cx=".5" cy=".2" r=".8">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset=".6" stopColor="#ffd486" />
          <stop offset="1" stopColor="#d89a45" />
        </radialGradient>
      </defs>
      {/* canopy cap */}
      <rect x="40" y="0" width="10" height="7" rx="2" fill="url(#shadeRim)" />
      {/* the bell of the shade */}
      <path d="M45 6 C30 6 24 14 20 26 C16 38 10 46 4 52 L86 52 C80 46 74 38 70 26 C66 14 60 6 45 6 Z" fill="url(#shadeOut)" />
      {/* gold filigree on the shade */}
      <path d="M22 30 Q45 22 68 30 M14 44 Q45 34 76 44" fill="none" stroke="#d9b47c" strokeWidth=".8" opacity=".75" />
      <path d="M45 12 v8 M38 26 q7 -6 14 0" fill="none" stroke="#d9b47c" strokeWidth=".8" opacity=".6" />
      {/* the lit opening and the bulb */}
      <ellipse className="lmp__mouth" cx="45" cy="52" rx="41" ry="6" fill="url(#shadeIn)" />
      <ellipse className="lmp__mouth-off" cx="45" cy="52" rx="41" ry="6" fill="#0d0b26" />
      <ellipse cx="45" cy="52" rx="41" ry="6" fill="none" stroke="url(#shadeRim)" strokeWidth="2" />
      <circle className="lmp__bulb" cx="45" cy="57" r="6.5" fill="#fffaf0" />
      {/* tassel */}
      <path d="M45 58 v5" stroke="#d9b47c" strokeWidth="1" />
    </svg>
  );
}

export default function LampCountdown() {
  const parts = useCountdown(wedding.start, true);
  return (
    <section className="sec lumen s-stars" id="countdown" aria-label="Countdown to the celebration">
      <span className="lumen__rail" aria-hidden="true" />
      <div className="wrap">
        <div className="lumen__row rv" role="timer" aria-label={`${parts[0]} days, ${parts[1]} hours, ${parts[2]} minutes to go`}>
          {UNITS.map((u, i) => (
            <div className="lmp" key={u} style={{ "--c": `${CORDS[i]}px`, "--i": i } as React.CSSProperties}>
              <div className="lmp__hang" aria-hidden="true">
                <span className="lmp__cord" />
                <Shade />
                <span className="lmp__beam" />
              </div>
              <div className="lmp__read" aria-hidden="true">
                <b>{String(parts[i]).padStart(2, "0")}</b>
                <span>{u}</span>
              </div>
              <span className="lmp__pool" aria-hidden="true" />
            </div>
          ))}
        </div>
        <h2 className="t rv">Counting the moments</h2>
        <p className="sub rv">until we celebrate together on {wedding.dateDay}</p>
      </div>
    </section>
  );
}
