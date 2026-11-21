"use client";

import { Fragment, useEffect, useId, useRef, useState, type CSSProperties } from "react";

/**
 * How we work (v3, Wassim, 21 Nov 2026): layout and motion modelled on the "How we work" section of trionn.com/services
 * (studied in the browser; code our own). A light section with a small label column, a large heading and the four
 * steps from the company documents (lib/i18n.ts) in columns over a baseline with "+" marks at each column edge.
 *
 * Motion (desktop, motion allowed): the section pins for three screens of scroll.
 *  - in: the heading letters darken one after another as the section arrives (time-based, once revealed);
 *  - scrub: the baseline draws from mark to mark, a turning "x" at its tip; each step fades in as the line reaches it;
 *  - out: black horizontal blinds of uneven height close over the section from the bottom up, ending on the black of
 *    the contact section that follows.
 * Phones and reduced motion: nothing pins, the steps are simply shown.
 */
type Step = { title: string; text: string };
type Props = { eyebrow: string; title: string; sub: string; stepLabel: string; steps: Step[]; rtl: boolean };

// blinds: heights in % of the screen (sum 100), drawn bottom-up with a little jitter
const BLINDS = [5, 9, 3, 12, 6, 4, 10, 7, 3, 11, 5, 8, 4, 13];
const JITTER = [0.1, 0.02, 0.14, 0.05, 0.12, 0, 0.09, 0.03, 0.15, 0.06, 0.11, 0.01, 0.13, 0.04];

// share of the pinned scroll: steps draw over [STEPS_FROM, STEPS_TO], blinds close over [OUT_FROM, 1]
const STEPS_FROM = 0.04;
const STEPS_TO = 0.78;
const OUT_FROM = 0.84;
// after the blinds have closed the section stays pinned for HOW_HOLD of a screen more (CSS height); the contact
// section fades in during it, so scrolling back up from the contact has room before the blinds reopen
export const HOW_HOLD = 0.25;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export default function HowWeWork({ eyebrow, title, sub, stepLabel, steps, rtl }: Props) {
  const titleId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const segRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const blindRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Reveal: in motion mode the section is pulled up over the end of the projects tunnel (CSS margin) so that it
  // reaches the top of the screen just as the dive turns white; it stays hidden until then. Scrolling back up hides
  // it again so the dive can replay.
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    const tunnel = el?.previousElementSibling;
    if (!el || !(tunnel instanceof HTMLElement) || !tunnel.classList.contains("tunnel")) {
      setRevealed(true);
      return;
    }
    const check = () => {
      if (document.documentElement.dataset.motion !== "ok") return setRevealed(true);
      setRevealed(el.getBoundingClientRect().top <= 2);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  // Scrub: one rAF-batched pass per scroll sets --p on each step and line segment and --b on each blind.
  // The pinned mode mirrors the CSS media query; outside it everything is shown (--p = 1, blinds open).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const mq = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
    const n = steps.length;
    let raf = 0;
    const set = (node: HTMLElement | null, name: string, v: number) => node?.style.setProperty(name, v.toFixed(4));
    const run = () => {
      raf = 0;
      const pinned = mq.matches && document.documentElement.dataset.motion === "ok";
      let p = 1;
      if (pinned) {
        const r = el.getBoundingClientRect();
        p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight * (1 + HOW_HOLD)));
      }
      const span = (STEPS_TO - STEPS_FROM) / n;
      for (let i = 0; i < n; i++) {
        const v = pinned ? clamp01((p - STEPS_FROM - i * span) / span) : 1;
        set(stepRefs.current[i], "--p", v);
        set(segRefs.current[i], "--p", v);
      }
      const q = pinned ? clamp01((p - OUT_FROM) / (1 - OUT_FROM)) : 0;
      BLINDS.forEach((_, i) => {
        // bottom bands start first; each closes over 30 % of the exit
        const start = (1 - (i + 0.5) / BLINDS.length) * 0.55 + JITTER[i];
        set(blindRefs.current[i], "--b", clamp01((q - start) / 0.3));
      });
      // once the blinds are mostly closed the header switches to its tone for dark sections; a synthetic scroll
      // lets SiteHeader re-read the marker even if scrolling has already stopped
      const dark = q > 0.55;
      if (dark !== !el.hasAttribute("data-header-theme")) {
        if (dark) el.removeAttribute("data-header-theme");
        else el.setAttribute("data-header-theme", "light");
        window.dispatchEvent(new Event("scroll"));
      }
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    mq.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      mq.removeEventListener("change", queue);
    };
  }, [steps.length]);

  // heading split for the letter reveal: letters in English, whole words in Arabic (letters would break the joining)
  const words = title.split(" ");
  let c = 0;

  return (
    <section
      ref={sectionRef}
      className={revealed ? "how is-revealed" : "how"}
      data-header-theme="light"
      aria-labelledby={titleId}
    >
      <div className="how-pin">
        <div className="how-grid">
          <p className="how-eyebrow">{eyebrow}</p>
          <div className="how-main">
            <h2 id={titleId} className="how-title" aria-label={title}>
              {words.map((w, wi) => (
                <Fragment key={wi}>
                  {wi > 0 && " "}
                  <span className="how-word" aria-hidden="true">
                    {rtl ? (
                      <span className="how-char" style={{ "--c": c++ * 2 } as CSSProperties}>
                        {w}
                      </span>
                    ) : (
                      [...w].map((ch, ci) => (
                        <span key={ci} className="how-char" style={{ "--c": c++ } as CSSProperties}>
                          {ch}
                        </span>
                      ))
                    )}
                  </span>
                </Fragment>
              ))}
            </h2>
            <p className="how-sub">{sub}</p>

            <ol className="how-steps" style={{ "--n": steps.length } as CSSProperties}>
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  ref={(node) => {
                    stepRefs.current[i] = node;
                  }}
                  className="how-step"
                >
                  <span className="how-step-label">
                    {stepLabel} - {i + 1}
                  </span>
                  <h3 className="how-step-title">{s.title}</h3>
                  <p className="how-step-text">{s.text}</p>
                </li>
              ))}
            </ol>

            {/* baseline: one segment per step, "+" at every column edge, a turning "x" at the drawing tip */}
            <div className="how-line" aria-hidden="true">
              {steps.map((s, i) => (
                <span
                  key={s.title}
                  ref={(node) => {
                    segRefs.current[i] = node;
                  }}
                  className={i === steps.length - 1 ? "how-seg how-seg-last" : "how-seg"}
                >
                  <span className="how-seg-line" />
                  <span className="how-mark how-mark-start" />
                  <span className="how-tip" />
                  {i === steps.length - 1 && <span className="how-mark how-mark-end" />}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="how-blinds" aria-hidden="true">
          {BLINDS.map((h, i) => (
            <span
              key={i}
              ref={(node) => {
                blindRefs.current[i] = node;
              }}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
