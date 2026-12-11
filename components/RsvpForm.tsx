"use client";

import { useState } from "react";
import { wedding } from "@/lib/wedding";

type Reply = "yes" | "no";

export default function RsvpForm({ defaultName = "" }: { defaultName?: string }) {
  const [name, setName] = useState(defaultName);
  const [attending, setAttending] = useState<Reply | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ name: string; attending: Reply; guests: number } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const who = name.trim();
    if (!who) { setError("Please write your name so we know who replied."); return; }
    if (!attending) { setError("Please let us know if you will come."); return; }
    setSending(true);
    setError("");
    try {
      const count = attending === "yes" ? 1 : 0;
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: who, attending, guests: count, invitedAs: defaultName }),
      });
      const result = await res.json().catch(() => ({ ok: false }));
      if (!result.ok) throw new Error();
      setSent({ name: who, attending, guests: count });
    } catch {
      setError("Sorry, we couldn't send your reply. Please try again or contact us directly.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="done" role="status">
        <p className="p">
          {sent.attending === "yes"
            ? `Thank you, ${sent.name}! We can't wait to celebrate with you.`
            : `Thank you, ${sent.name}. You will be missed!`}
        </p>
        {sent.attending === "yes" && (
          <div className="ticket">
            <span className="ticket__h">Admit</span>
            <span className="ticket__name">{sent.name}</span>
            <dl className="ticket__grid">
              <div><dt>Date</dt><dd>{wedding.dateShort.replace(/\s/g, "")}</dd></div>
              <div><dt>Time</dt><dd>{new Date(wedding.start).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Colombo" })}</dd></div>
              <div className="w"><dt>Place</dt><dd>{wedding.venue.name}, {wedding.venue.area}</dd></div>
            </dl>
          </div>
        )}
        <button className="btn" type="button" onClick={() => setSent(null)}>Change my reply</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="f">
        <label className="lbl" htmlFor="gName">Your full name</label>
        <input className="in" id="gName" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <fieldset className="f">
        <legend>Will you come?</legend>
        <div className="choice">
          <label><input type="radio" name="come" checked={attending === "yes"} onChange={() => setAttending("yes")} /> Yes, with pleasure</label>
          <label><input type="radio" name="come" checked={attending === "no"} onChange={() => setAttending("no")} /> Sadly, I can&apos;t come</label>
        </div>
      </fieldset>
      <button className="btn btn--wide" type="submit" disabled={sending}>{sending ? "Sending..." : "Send my reply"}</button>
      {error && <p className="err" role="alert">{error}</p>}
    </form>
  );
}
