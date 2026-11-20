"use client";

// Velvet Ruby: an invitation template. Glitter falls, the velvet curtain opens,
// and the couple dance; then a letter rises from a lace envelope.

import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import Icon from "./Icon";
import FlipCalendar from "./FlipCalendar";
import Countdown from "./Countdown";
import Sparkles from "./Sparkles";
import RsvpForm from "./RsvpForm";
import { coupleNames, mapsEmbed, mapsLink, wedding } from "@/lib/wedding";

type Stage = "wall" | "playing" | "names";

// Second of the intro film when the curtain starts to part and the names appear
const NAMES_AT = 2.6;

const parents = wedding.parents.filter((p) => p.names.trim());

export default function Invitation({ guest = "" }: { guest?: string }) {
  // Fetch the first frame of the intro before anything else so the glitter shows at once
  preload("/media/intro-first.webp", { as: "image", fetchPriority: "high" });

  const [stage, setStage] = useState<Stage>("wall");
  const [ended, setEnded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [swatch, setSwatch] = useState<number | null>(null);
  const film = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const env = useRef<HTMLDivElement>(null);
  const eve = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const playMusic = useCallback(() => {
    const el = audio.current;
    if (!el) return;
    el.volume = 0.5;
    el.play().then(() => setPlaying(true), () => setPlaying(false));
  }, []);

  function toggleMusic() {
    const el = audio.current;
    if (!el) return;
    if (el.paused) playMusic();
    else { el.pause(); setPlaying(false); }
  }

  const showNames = useCallback(() => setStage("names"), []);

  // If the film can't play, jump to its last frame and show the names
  const stillEnd = useCallback(() => {
    film.current?.pause();
    setEnded(true);
    showNames();
  }, [showNames]);

  function open() {
    if (stage !== "wall") return;
    playMusic(); // the tap is the gesture browsers need before playing audio
    try { navigator.vibrate?.([20, 30, 40]); } catch { /* not supported */ }
    setStage("playing");
    const v = film.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) { stillEnd(); return; }
    v.currentTime = 0;
    v.play().catch(stillEnd);
    // the film never got going (slow network, power saving): don't keep the guest waiting
    timers.current.push(window.setTimeout(() => { if (v.currentTime < 0.3) stillEnd(); }, 8000));
  }

  // Lock scrolling until the names appear; #open skips the intro (handy while editing)
  useEffect(() => {
    const t = timers.current;
    if (location.hash === "#open") { setStage("names"); setEnded(true); return; }
    document.documentElement.classList.add("is-intro");
    return () => { t.forEach(clearTimeout); document.documentElement.classList.remove("is-intro"); };
  }, []);

  const named = stage === "names";
  useEffect(() => {
    if (named) document.documentElement.classList.remove("is-intro");
  }, [named]);

  // Reveal on scroll, and the letter rises once the envelope is in view
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    // A script heading starts fully clipped, which the observer treats as invisible,
    // so headings are revealed when their section comes into view instead
    const heads = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.querySelectorAll(":scope > .t.rv").forEach((t) => t.classList.add("is-in"));
        heads.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -15% 0px" });
    document.querySelectorAll(".rv").forEach((el) => {
      if (el.classList.contains("t")) { if (el.parentElement) heads.observe(el.parentElement); }
      else io.observe(el);
    });
    const envIo = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); envIo.disconnect(); }
    }, { threshold: 0.45 });
    if (env.current) envIo.observe(env.current);
    return () => { io.disconnect(); heads.disconnect(); envIo.disconnect(); };
  }, []);

  // Timeline lights up as it scrolls past
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const vh = window.innerHeight;
      const list = eve.current;
      if (list) {
        const r = list.getBoundingClientRect();
        const mark = vh * 0.62;
        list.style.setProperty("--pl", String(Math.max(0, Math.min(1, (mark - r.top) / r.height))));
        list.querySelectorAll("li").forEach((li) => {
          li.classList.toggle("is-lit", li.getBoundingClientRect().top < mark);
        });
      }
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const introClass = ["intro",
    stage !== "wall" && "is-go",
    named && "is-names",
    ended && "is-still",
  ].filter(Boolean).join(" ");

  const colors = wedding.dressCode.colors;

  return (
    <>
      {/* ============ 0 · Glitter wall, velvet curtain, the couple ============ */}
      <header className={introClass} onClick={open}
        role={stage === "wall" ? "button" : undefined} tabIndex={stage === "wall" ? 0 : undefined}
        onKeyDown={(e) => { if (stage === "wall" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); } }}
        aria-label={stage === "wall" ? `A wall of ruby glitter. Tap to open the invitation from ${wedding.partner1} and ${wedding.partner2}` : undefined}>
        <img className="intro__blur" src="/media/intro-first.webp" alt="" aria-hidden="true" fetchPriority="high" />
        <div className="intro__box">
          <video ref={film} className="intro__v" src="/media/intro.mp4" poster="/media/intro-first.webp"
            muted playsInline preload="auto" disablePictureInPicture
            aria-label={`Ruby glitter falls away, the velvet curtain opens and ${wedding.partner1} and ${wedding.partner2} dance in a beam of light`}
            onTimeUpdate={(e) => { if (e.currentTarget.currentTime >= NAMES_AT) showNames(); }}
            onEnded={() => { setEnded(true); showNames(); }}
            onError={() => { if (stage !== "wall") stillEnd(); }} />
          <img className="intro__last" src="/media/intro-last.webp" loading="lazy" alt="" aria-hidden="true" />
        </div>
        <div className="intro__shade" aria-hidden="true" />
        <div className="intro__veil" aria-hidden="true" />
        <Sparkles active={stage === "wall"} />
        <div className="intro__frame" aria-hidden="true" />

        <div className="intro__top" aria-hidden={stage !== "wall"}>
          <p className="intro__for">{guest ? `${guest}, your invitation is under the glitter` : "An invitation is hiding under the glitter"}</p>
          <span className="intro__mono"><span>{wedding.monogram[0]}</span><i>&amp;</i><span>{wedding.monogram[1]}</span></span>
        </div>
        <div className="intro__hint" aria-hidden={stage !== "wall"}>
          <span className="intro__tap" aria-hidden="true" />
          <p className="intro__touch">Touch the glitter</p>
          <p className="intro__or">and watch it fall away</p>
        </div>

        <div className="hero" aria-live="polite">
          <p className="hero__tog">{guest ? `Dear ${guest},` : "Together with their families"}</p>
          <h1 className="hero__names">
            <span className="hero__n hero__n--1">{wedding.partner1}</span>
            <span className="hero__amp">&amp;</span>
            <span className="hero__n hero__n--2">{wedding.partner2}</span>
          </h1>
          <p className="hero__inv">invite you to celebrate their {wedding.eventName.toLowerCase()}</p>
        </div>
        <div className="hero__foot">
          <p className="hero__date">{wedding.dateShort.replace(/\s*\.\s*/g, " ")}</p>
          <p className="hero__place">{wedding.venue.name}, {wedding.venue.area}</p>
          <span className="hero__cue" aria-hidden="true" />
        </div>
      </header>

      <main id="page">
        {/* ============ 1 · Letter rising from the envelope ============ */}
        <section className="sec s-silk letter" id="letter">
          <div className="wrap">
            <div className="env" ref={env}>
              <div className="env__back" />
              <article className="note">
                <h2>{guest ? `Dear ${guest}` : "Dear family and friends"}</h2>
                <p className="letter__txt">{wedding.letter}</p>
                {parents.map((p) => (
                  <p className="letter__fam" key={p.label}><b>{p.label}</b>{p.names}</p>
                ))}
                <p className="letter__sig">{coupleNames}</p>
              </article>
              <div className="env__front" />
            </div>
          </div>
        </section>

        {/* ============ 2 · Flip calendar ============ */}
        <FlipCalendar />

        {/* ============ 3 · The day ============ */}
        <section className="sec s-pearl" id="day">
          <span className="lace lace--top" aria-hidden="true" />
          <div className="wrap">
            <h2 className="t rv">The day</h2>
            <p className="sub rv">How our celebration will unfold</p>
            <div className="eve" ref={eve}>
              <span className="eve__line" aria-hidden="true"><i /></span>
              <ol>
                {wedding.events.map((ev) => (
                  <li key={ev.title}>
                    {ev.time
                      ? <time>{ev.time}<small>{ev.period}</small></time>
                      : <time className="then">then</time>}
                    <div className="eve__tx"><b>{ev.title}</b><span>{ev.note}</span></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <span className="lace lace--bot" aria-hidden="true" />
        </section>

        {/* ============ 4 · Where ============ */}
        <section className="sec s-night" id="venue">
          <div className="wrap">
            <h2 className="t rv">Where</h2>
            <figure className="arch rv">
              <div className="arch__in">
                <iframe title={`Map of ${wedding.venue.name}`} src={mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            </figure>
            <p className="v-name rv">{wedding.venue.name}</p>
            <p className="v-addr rv">{wedding.venue.address}</p>
            <div className="v-acts rv">
              <a className="btn btn--gold" href={mapsLink} target="_blank" rel="noopener noreferrer">Get directions</a>
            </div>
          </div>
        </section>

        {/* ============ 5 · Dress code ============ */}
        <section className="sec s-silk" id="dress">
          <div className="wrap">
            <h2 className="t rv">Dress code</h2>
            <p className="sub rv" aria-live="polite">{swatch === null ? wedding.dressCode.title : colors[swatch].name}</p>
            <ul className="pal rv" aria-label="Our colours">
              {colors.map((c, i) => (
                <li key={c.name}>
                  <button type="button" style={{ "--c": c.hex } as React.CSSProperties} aria-label={c.name}
                    aria-pressed={swatch === i} onClick={() => setSwatch(swatch === i ? null : i)} />
                  <span>{c.name}</span>
                </li>
              ))}
            </ul>
            <p className="dc-note rv">{wedding.dressCode.note}</p>
          </div>
        </section>

        {/* ============ 6 · A few wishes ============ */}
        {wedding.wishes.length > 0 && (
          <section className="sec s-pearl" id="wishes">
            <span className="lace lace--top" aria-hidden="true" />
            <div className="wrap">
              <h2 className="t rv">A few wishes</h2>
              <div className="wish">
                {wedding.wishes.map((w) => (
                  <article className="wcard rv" key={w.title}><h3>{w.title}</h3><p>{w.text}</p></article>
                ))}
              </div>
            </div>
            <span className="lace lace--bot" aria-hidden="true" />
          </section>
        )}

        {/* ============ 7 · RSVP ============ */}
        <section className="sec s-velvet" id="rsvp">
          <div className="wrap">
            <div className="rsvp">
              <h2 className="t">Will you join us?</h2>
              <p className="sub">Kindly reply at your earliest convenience</p>
              <RsvpForm defaultName={guest} />
            </div>
          </div>
        </section>

        {/* ============ 8 · Questions ============ */}
        {wedding.faq.length > 0 && (
          <section className="sec s-night" id="faq">
            <div className="wrap">
              <h2 className="t rv">Questions</h2>
              <div className="faq rv">
                {wedding.faq.map((f) => (
                  <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ============ 9 · Until we meet ============ */}
        <section className="sec closing" id="end">
          <div className="wrap">
            <h2 className="t rv">Until we meet</h2>
            <Countdown to={wedding.start} />
            <div className="love rv">
              <p>With love,</p>
              <p className="s">{wedding.partner1}<em>&amp;</em>{wedding.partner2}</p>
            </div>
            {wedding.contacts.length > 0 && (
              <div className="contacts rv">
                {wedding.contacts.map((c) => (
                  <a key={c.href} href={c.href} {...(c.whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{c.label}</a>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <small className="made">
        Made with love for {coupleNames}. Want one like this?{" "}
        <a href="https://wa.me/94707819074" target="_blank" rel="noreferrer">invitemint</a>
      </small>

      {/* Background music: "Ordinary" (violin cover) by ViOLiNiA Zhanna Stelmakh */}
      <audio ref={audio} src="/assets/music.mp3" loop preload="none" />
      {stage !== "wall" && (
        <button type="button" className="music-btn" onClick={toggleMusic}
          aria-label={playing ? "Pause music" : "Play music"} aria-pressed={playing}>
          <Icon name="music" className="ic-on" />
          <Icon name="musicOff" className="ic-off" />
        </button>
      )}
    </>
  );
}
