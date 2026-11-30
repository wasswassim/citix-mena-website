"use client";

import { useEffect, useRef } from "react";

/**
 * Proven attention (Wassim, 29 Nov 2026): the "PROLED XDR" moment of Apple's MacBook Pro display page, studied on
 * apple.com/macbook-pro/proled-xdr-display (their glow presets and scroll keyframes; code our own, CSS instead of
 * their WebGL). The +53% sits in a stage two screens tall and pins in the middle of the screen.
 *  - From the moment it rises from the bottom edge until it has been pinned for a third of a screen, a band of light
 *    sweeps across it from left to right while three glow layers build up (a tight blue-white edge, a warm halo, a
 *    wide soft bloom). Halfway through, the solid letters fade out, so only the light draws the number; they come
 *    back at the very end.
 *  - The glow then fades; still pinned, the number shrinks to 80 % and fades out.
 *  - The words that follow (eyebrow, headline, text, note) come in with the page's staggered reveal
 *    (components/StaggerReveal.tsx).
 *  - From the moment the letters go until the end of the build the light charges (--c): it sharpens and brightens and
 *    throbs ever faster (--th); at the end the pulse fires once (data-pulse) as the letters return.
 * The scroll sets --sweep, --e (glow exposure), --gl (glow opacity), --solid, --s, --o and --c on the section.
 * Without motion: the number is shown with a soft resting glow, nothing pins.
 */
type Props = {
  eyebrow: string;
  value: string;
  label: string;
  habit: string;
  note: string;
  titleId: string;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));

export default function GlowStat({
  eyebrow,
  value,
  label,
  habit,
  note,
  titleId,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    const stage = stageRef.current;
    const num = numRef.current;
    if (!el || !stage || !num) return;
    const mq = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let raf = 0;
    let shown = -1; // the build as drawn: eased toward the scroll's value so wheel steps don't make it jump
    let target = 0;
    let top = 0; // the stage's top, from the last scroll read
    let vh = 1;
    let phase = 0;
    let lastT = 0;
    let prevBuild = -1; // set by the first frame, so a page opened below the stage doesn't fire the pulse
    const set = (name: string, v: number) =>
      el.style.setProperty(name, v.toFixed(4));

    const still = () => {
      for (const [k, v] of [
        ["--sweep", 1],
        ["--e", 0.55],
        ["--gl", 1],
        ["--solid", 1],
        ["--s", 1],
        ["--o", 1],
        ["--c", 0],
        ["--th", 0],
      ] as const)
        set(k, v);
    };

    // One frame: ease the build toward the scroll, draw everything from it, and keep going while it is still moving
    // or the light is charging (the throb is time-based, so it breathes while the page rests).
    const frame = (t: number) => {
      raf = 0;
      if (!mq.matches || document.documentElement.dataset.motion !== "ok") {
        still();
        return;
      }
      const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 1 / 60;
      lastT = t;
      shown =
        shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-dt * 9)); // ~110 ms to settle
      const build = Math.abs(target - shown) < 0.0005 ? target : shown;
      // the glow fades once the pulse has had time to be seen, then the pinned number shrinks and fades out
      const fade = ramp(-top, 0.42 * vh, 0.6 * vh);
      const out = ramp(-top, 0.6 * vh, vh);
      set("--sweep", build);
      set("--e", build);
      set("--gl", 1 - fade);
      // out between 50 % and 62 % of the build, back in over its last 6 %
      set(
        "--solid",
        build < 0.94 ? 1 - ramp(build, 0.5, 0.62) : ramp(build, 0.94, 1),
      );
      set("--s", 1 - 0.2 * out);
      set("--o", 1 - out);
      // Charging (Wassim, 30 Nov 2026): from the moment the letters go until the pulse, eased in. The throb is a soft
      // sine, slowly quickening (0.5 to 2 Hz) and never deep, so it reads as breathing light rather than flicker.
      const c = ramp(build, 0.5, 0.94);
      const charge = c * c;
      set("--c", charge);
      const charging = charge > 0 && charge < 1;
      if (charging) {
        phase += 2 * Math.PI * (0.5 + 1.5 * charge) * dt;
        set("--th", charge * (1 - Math.cos(phase)) * 0.5);
      } else {
        set("--th", 0);
        phase = 0;
      }
      // the pulse: the stored light is released once, when the build completes on the way down the page
      if (prevBuild >= 0 && prevBuild < 0.94 && build >= 0.94) {
        delete el.dataset.pulse;
        void el.offsetWidth; // restart the animation
        el.dataset.pulse = "";
      }
      prevBuild = build;
      if (charging || build !== target) raf = requestAnimationFrame(frame);
      else lastT = 0;
    };

    // Scroll: read the layout once and let the frame loop draw it
    const read = () => {
      vh = window.innerHeight;
      top = stage.getBoundingClientRect().top; // the number is centred in the stage's first screen, then pinned
      const a = vh / 2 - num.offsetHeight / 2; // the stage top when the number's bottom meets the bottom edge
      // the build runs from there until the stage has been pinned for 0.35 of a screen, so the charge and the pulse
      // play while the number holds still in the middle (longer, Wassim, 30 Nov 2026)
      target = ramp(a - top, 0, Math.max(1, a + 0.35 * vh));
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const endPulse = (e: AnimationEvent) => {
      if (e.animationName === "glow-pulse") delete el.dataset.pulse;
    };
    el.addEventListener("animationend", endPulse);
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    mq.addEventListener("change", read);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("animationend", endPulse);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      mq.removeEventListener("change", read);
    };
  }, []);

  return (
    <section ref={ref} className="glow" aria-labelledby={titleId}>
      <div ref={stageRef} className="glow-stage">
        <div className="glow-pin">
          {/* decorative: the headline below says the same in words */}
          <p ref={numRef} className="glow-num" aria-hidden="true">
            <span className="glow-solid">{value}</span>
            <span className="glow-light">{value}</span>
          </p>
        </div>
      </div>
      <div className="glow-copy tp-center" data-stagger>
        <p className="tp-eyebrow">{eyebrow}</p>
        <h2 id={titleId} className="tp-h2 glow-h">
          <span className="glow-value">{value}</span> {label}
        </h2>
        <p className="tp-sub">{habit}</p>
        <p className="tp-note">{note}</p>
      </div>
    </section>
  );
}
