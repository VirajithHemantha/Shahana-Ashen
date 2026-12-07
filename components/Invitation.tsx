"use client";

// Moonlit Colombo: an easel on the Colombo waterfront at night writes the invitation
// by hand; "View invitation" sets the couple driving off under falling petals.
// Then a letter rises from an envelope.

import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import Icon from "./Icon";
import FlipCalendar from "./FlipCalendar";
import Countdown from "./Countdown";
import Sparkles from "./Sparkles";
import RsvpForm from "./RsvpForm";
import TypeBoard from "./TypeBoard";
import { Petals } from "./Colombo";
import RoadTimeline from "./RoadTimeline";
import LampCountdown from "./LampCountdown";
import { coupleNames, mapsEmbed, mapsLink, wedding } from "@/lib/wedding";

type Stage = "wall" | "playing" | "names";

// Second of the drive film when the names appear over it
const NAMES_AT = 4.6;
// The film stops here and holds this frame (wedding-drive-last.webp): after it, petals land on the bride's face
const STOP_AT = 7.5;

// Written on the easel board, one line after another
const BOARD = [
  { text: wedding.partner1, cls: "board__n", speed: 130 },
  { text: "&", cls: "board__amp", speed: 120 },
  { text: wedding.partner2, cls: "board__n", speed: 130 },
  { text: wedding.dateLong, cls: "board__date", speed: 60 },
];

const parents = wedding.parents.filter((p) => p.names.trim());

export default function Invitation({ guest = "" }: { guest?: string }) {
  // Fetch the first frame of the intro before anything else so the glitter shows at once
  preload("/media/wedding-board.webp", { as: "image", fetchPriority: "high" });

  const [stage, setStage] = useState<Stage>("wall");
  const [sceneReady, setSceneReady] = useState(false);
  const [written, setWritten] = useState(false);
  const scene = useRef<HTMLImageElement>(null);
  const [ended, setEnded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const env = useRef<HTMLDivElement>(null);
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
  const boardWritten = useCallback(() => setWritten(true), []);

  // Start writing once the waterfront picture is on screen (it may already be cached)
  useEffect(() => {
    const img = scene.current;
    if (img?.complete) setSceneReady(true);
    const t = window.setTimeout(() => setSceneReady(true), 2500);
    return () => clearTimeout(t);
  }, []);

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
    if (named) {
      document.documentElement.classList.remove("is-intro");
      document.documentElement.classList.add("is-ready");
    }
  }, [named]);

  // Pause the decorations of sections that are off screen, so phones only animate what is seen
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting));
    }, { rootMargin: "200px 0px" });
    document.querySelectorAll("main > section").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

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

  const introClass = ["intro",
    stage !== "wall" && "is-go",
    named && "is-names",
    ended && "is-still",
    written && "is-written",
  ].filter(Boolean).join(" ");

  return (
    <>
      {/* ============ 0 · Colombo waterfront easel, then the couple drive away ============ */}
      <header className={introClass}>
        <img className="intro__blur" src="/media/wedding-board.webp" alt="" aria-hidden="true" />
        <div className="intro__box">
          <video ref={film} className="intro__v" src="/media/wedding-drive.mp4" poster="/media/wedding-drive-first.webp"
            muted playsInline preload={sceneReady ? "auto" : "none"} disablePictureInPicture
            aria-label={`${wedding.partner1} and ${wedding.partner2} drive a vintage wedding car along the Colombo waterfront as petals fall`}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.currentTime >= NAMES_AT) showNames();
              if (v.currentTime >= STOP_AT && !v.paused) { v.pause(); setEnded(true); }
            }}
            onEnded={() => { setEnded(true); showNames(); }}
            onError={() => { if (stage !== "wall") stillEnd(); }} />
          <img className="intro__last" src="/media/wedding-drive-last.webp" loading="lazy" alt="" aria-hidden="true" />
          <div className="scene" aria-hidden={stage !== "wall"}>
            <div className="scene__in">
              <img ref={scene} className="scene__img" src="/media/wedding-board.webp" alt="" fetchPriority="high"
                onLoad={() => setSceneReady(true)} />
              <TypeBoard lines={BOARD} start={sceneReady} onDone={boardWritten}
                label={`${wedding.partner1} and ${wedding.partner2}, ${wedding.dateLong}`} />
            </div>
          </div>
        </div>
        <div className="intro__shade" aria-hidden="true" />
        <Sparkles active={stage === "wall"} />

        <div className="intro__top" aria-hidden={stage !== "wall"}>
          <p className="intro__for">{guest ? `Dear ${guest}, you are warmly invited` : "You are warmly invited"}</p>
        </div>
        <div className="intro__hint">
          <button type="button" className="vbtn" onClick={open} tabIndex={written && stage === "wall" ? 0 : -1}
            aria-hidden={!(written && stage === "wall")}>
            <span>View invitation</span>
          </button>
        </div>

        <div className="hero" aria-live="polite">
          <h1 className="hero__names">
            <span className="hero__n hero__n--1">{wedding.partner1}</span>
            <span className="hero__amp">&amp;</span>
            <span className="hero__n hero__n--2">{wedding.partner2}</span>
          </h1>
        </div>
        <div className="hero__foot">
          <a className="hero__scroll" href="#letter" tabIndex={named ? 0 : -1} aria-hidden={!named}
            onClick={(e) => { e.preventDefault(); document.getElementById("letter")?.scrollIntoView({ behavior: "smooth" }); }}>
            Scroll down
            <span className="hero__cue" aria-hidden="true" />
          </a>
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

        {/* ============ 1½ · Countdown ============ */}
        <LampCountdown />

        {/* ============ 2 · Flip calendar ============ */}
        <FlipCalendar />

        {/* ============ 3 · Our love story, along the promenade ============ */}
        <section className="sec s-night road-sec" id="story">
          <div className="wrap">
            <h2 className="t rv">Our love story</h2>
            <p className="sub rv">How two classmates found forever</p>
          </div>
          <RoadTimeline />
        </section>

        {/* ============ 4 · Where ============ */}
        <section className="sec s-night" id="venue">
          <div className="venue__photo" role="img" aria-label={`${wedding.venue.name} lit up at dusk`} />
          <div className="wrap">
            <h2 className="t rv">Where</h2>
            <div className="venue__space" aria-hidden="true" />
            <p className="v-kick rv">The celebration will be held at</p>
            <p className="v-name rv">{wedding.venue.name}<span>{wedding.venue.area}</span></p>
            <p className="v-addr rv">{wedding.venue.address}</p>
            <figure className="arch rv">
              <div className="arch__in">
                <iframe title={`Map of ${wedding.venue.name} ${wedding.venue.area}`} src={mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            </figure>
            <div className="v-acts rv">
              <a className="btn btn--gold" href={mapsLink} target="_blank" rel="noopener noreferrer">Get directions</a>
            </div>
          </div>
        </section>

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
          <Petals />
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
      <audio ref={audio} src="/media/song-shahana-ashen.mp3" loop preload="none" />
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
