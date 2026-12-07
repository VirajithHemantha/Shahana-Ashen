"use client";

import { useEffect, useState } from "react";

// Writes the invitation onto the blank easel board, letter by letter, as if by hand.
// Each line keeps its full width reserved, so nothing shifts while it is typed.

type Line = { text: string; cls: string; speed: number };

export default function TypeBoard({ lines, start, onDone, label }: {
  lines: Line[];
  start: boolean;
  onDone: () => void;
  label: string;
}) {
  const total = lines.reduce((n, l) => n + l.text.length, 0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setCount(total); return; }
    let n = 0;
    let t = 0;
    const step = () => {
      n += 1;
      setCount(n);
      if (n >= total) return;
      // which line is the next letter on, and is it the first letter of that line?
      let acc = 0;
      for (const l of lines) {
        if (n < acc + l.text.length) {
          const pause = n === acc ? 420 : 0;
          t = window.setTimeout(step, l.speed + pause);
          return;
        }
        acc += l.text.length;
      }
    };
    t = window.setTimeout(step, 500);
    return () => clearTimeout(t);
  }, [start, total, lines]);

  const done = count >= total;
  useEffect(() => { if (done) onDone(); }, [done, onDone]);

  let left = count;
  let caretPlaced = false;
  return (
    <div className={`board${done ? " is-done" : ""}`} role="img" aria-label={label}>
      {lines.map((l, i) => {
        const shown = Math.max(0, Math.min(l.text.length, left));
        left -= l.text.length;
        const caret = !caretPlaced && !done && start && shown < l.text.length;
        if (caret) caretPlaced = true;
        return (
          <p key={i} className={l.cls} aria-hidden="true">
            <span className="board__ink">{l.text.slice(0, shown)}</span>
            {caret && <span className="board__caret" />}
            <span className="board__rest">{l.text.slice(shown)}</span>
          </p>
        );
      })}
    </div>
  );
}
