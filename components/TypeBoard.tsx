"use client";

import { useEffect, useState } from "react";

// Shows the invitation on the easel board as soon as the scene has loaded.
// Each line keeps its full width reserved, so nothing shifts when it appears.

type Line = { text: string; cls: string; speed: number };

export default function TypeBoard({ lines, start, onDone, label }: {
  lines: Line[];
  start: boolean;
  onDone: () => void;
  label: string;
}) {
  const total = lines.reduce((n, l) => n + l.text.length, 0);
  const [count, setCount] = useState(0);

  // Show the whole board at once as soon as the scene is ready (no letter-by-letter typing)
  useEffect(() => { if (start) setCount(total); }, [start, total]);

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
