"use client";

import { Fragment, useEffect, useState } from "react";

function remaining(target: number) {
  const t = Math.floor(Math.max(0, target - Date.now()) / 60000);
  return [Math.floor(t / 1440), Math.floor((t % 1440) / 60), t % 60];
}

const labels = ["days", "hours", "minutes"];

export default function Countdown({ to }: { to: string }) {
  // Start at zeros so server and client markup match, then tick on the client
  const [parts, setParts] = useState([0, 0, 0]);

  useEffect(() => {
    const target = new Date(to).getTime();
    setParts(remaining(target));
    const id = setInterval(() => setParts(remaining(target)), 15000);
    return () => clearInterval(id);
  }, [to]);

  return (
    <div className="cd rv" role="timer" aria-label="Time until the celebration">
      {parts.map((value, i) => (
        <Fragment key={labels[i]}>
          {i > 0 && <i aria-hidden="true">:</i>}
          <div><b>{value}</b><span>{labels[i]}</span></div>
        </Fragment>
      ))}
    </div>
  );
}
