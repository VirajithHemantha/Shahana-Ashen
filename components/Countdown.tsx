"use client";

import { Fragment, useEffect, useState } from "react";

function remaining(target: number, seconds: boolean) {
  const s = Math.floor(Math.max(0, target - Date.now()) / 1000);
  const t = Math.floor(s / 60);
  const parts = [Math.floor(t / 1440), Math.floor((t % 1440) / 60), t % 60];
  return seconds ? [...parts, s % 60] : parts;
}

const allLabels = ["days", "hours", "minutes", "seconds"];

// Ticking [days, hours, minutes, seconds?] until a moment; zeros until the client takes over
export function useCountdown(to: string, seconds = false) {
  const [parts, setParts] = useState(() => (seconds ? [0, 0, 0, 0] : [0, 0, 0]));
  useEffect(() => {
    const target = new Date(to).getTime();
    setParts(remaining(target, seconds));
    const id = setInterval(() => setParts(remaining(target, seconds)), seconds ? 1000 : 15000);
    return () => clearInterval(id);
  }, [to, seconds]);
  return parts;
}

export default function Countdown({ to, seconds = false, className = "" }: { to: string; seconds?: boolean; className?: string }) {
  const labels = allLabels.slice(0, seconds ? 4 : 3);
  const parts = useCountdown(to, seconds);

  return (
    <div className={`cd rv ${className}`} role="timer" aria-label="Time until the celebration">
      {parts.map((value, i) => (
        <Fragment key={labels[i]}>
          {i > 0 && <i aria-hidden="true">:</i>}
          <div><b>{value}</b><span>{labels[i]}</span></div>
        </Fragment>
      ))}
    </div>
  );
}
