"use client";

// The countdown to the wedding: days, hours, minutes and seconds, each fading in
// one after another as the section scrolls into view.

import { useCountdown } from "./Countdown";
import { wedding } from "@/lib/wedding";

const UNITS = ["Days", "Hours", "Minutes", "Seconds"];

export default function LampCountdown() {
  const parts = useCountdown(wedding.start, true);
  return (
    <section className="sec lumen" id="countdown" aria-label="Countdown to the celebration">
      <div className="wrap">
        <div className="lumen__row rv" role="timer" aria-label={`${parts[0]} days, ${parts[1]} hours, ${parts[2]} minutes to go`}>
          {UNITS.map((u, i) => (
            <div className="lmp" key={u} style={{ "--i": i } as React.CSSProperties}>
              <div className="lmp__read" aria-hidden="true">
                <b>{String(parts[i]).padStart(2, "0")}</b>
                <span>{u}</span>
              </div>
            </div>
          ))}
        </div>
        <h2 className="t rv">Counting the moments</h2>
        <p className="sub rv">until we celebrate together on {wedding.dateDay}</p>
      </div>
    </section>
  );
}
