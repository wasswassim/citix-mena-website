"use client";

import { useEffect, useId, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { HOW_HOLD } from "@/components/HowWeWork";

/**
 * CTA with marquee, after the 21st.dev component Wassim sent (25 Nov 2026), rebuilt for this site in plain CSS
 * (app/globals.css, .own) without Tailwind: text and a button on one side, two rows of square pictures running in
 * opposite directions on the other. Used for the network section (for brands), straight after How we work.
 *
 * The button's letters scramble and resolve on hover or focus. A hidden copy of the label keeps its width, and Arabic
 * is left alone because random letters would break its joined forms. The rows run only while the section is on
 * screen, and pause on hover or with the pause button; reduced motion shows them as a still grid.
 */
type Picture = { src: string; alt: string };
type Props = {
  eyebrow: string;
  title: string;
  lines: string[];
  cta: string;
  href: string;
  pause: string;
  play: string;
  rows: Picture[][];
  rtl: boolean;
};

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function ScrambleText({ text, run }: { text: string; run: number }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    setShown(text);
    if (!run || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let done = 0;
    const timer = window.setInterval(() => {
      done += 1 / 2;
      if (done >= text.length) window.clearInterval(timer);
      setShown([...text].map((ch, i) => (ch === " " || i < done ? ch : CHARS[Math.floor(Math.random() * CHARS.length)])).join(""));
    }, 30);
    return () => window.clearInterval(timer);
  }, [text, run]);
  return (
    <span className="own-cta-text">
      <span className="own-cta-size">{text}</span>
      <span className="own-cta-live" aria-hidden="true">
        {shown}
      </span>
    </span>
  );
}

function Row({ pictures, reverse }: { pictures: Picture[]; reverse: boolean }) {
  return (
    <div className="own-row">
      {[0, 1].map((copy) => (
        <ul key={copy} className={reverse ? "own-track own-track-reverse" : "own-track"} aria-hidden={copy === 1 || undefined}>
          {pictures.map((p) => (
            <li key={p.src}>
              <img src={p.src} alt={copy ? "" : p.alt} width={720} height={720} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

export default function CtaWithMarquee({ eyebrow, title, lines, cta, href, pause, play, rows, rtl }: Props) {
  const titleId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);

  // Fade in. On desktop with motion, CSS pulls this section up under the last screen of the pinned How we work,
  // transparent, so its blinds stay visible. It shows as soon as the blinds have closed (its top is then HOW_HOLD of a
  // screen down) and hides again only when scrolled back above that point. Elsewhere it shows once, on scroll.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pinned = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
    let raf = 0;
    const check = () => {
      raf = 0;
      if (reduce.matches) return setShown(true);
      const top = el.getBoundingClientRect().top;
      if (pinned.matches && document.documentElement.dataset.motion === "ok") setShown(top <= window.innerHeight * HOW_HOLD + 2);
      else if (top < window.innerHeight * 0.7) setShown(true);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const seen = new IntersectionObserver((entries) => setLive(entries[entries.length - 1].isIntersecting));
    seen.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      seen.disconnect();
    };
  }, []);

  const scramble = () => {
    if (!rtl) setRun((n) => n + 1);
  };

  return (
    <section
      ref={sectionRef}
      className="own"
      data-shown={shown ? "" : undefined}
      data-live={live && !paused ? "" : undefined}
      aria-labelledby={titleId}
    >
      <div className="own-text">
        <p className="own-eyebrow">{eyebrow}</p>
        <h2 id={titleId} className="own-title">
          {title}
        </h2>
        <div className="own-lines">
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
        <a className="btn-outline own-cta" href={href} onMouseEnter={scramble} onFocus={scramble}>
          <ScrambleText text={cta} run={run} />
          <Arrow />
        </a>
      </div>

      <div className="own-rows">
        {rows.map((pictures, i) => (
          <Row key={i} pictures={pictures} reverse={i % 2 === 0} />
        ))}
        <button type="button" className="own-pause" aria-label={paused ? play : pause} onClick={() => setPaused(!paused)}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d={paused ? "M3 1.5 10 6 3 10.5Z" : "M2.5 1.5h2.5v9H2.5ZM7 1.5h2.5v9H7Z"} fill="currentColor" />
          </svg>
        </button>
      </div>
    </section>
  );
}
