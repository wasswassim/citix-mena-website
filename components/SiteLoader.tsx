"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { DARK_GLASS } from "@/lib/liquid-glass";
import { BASE_PATH } from "@/lib/base-path";

// the WebGL reveal in its own chunk, fetched only when the loader plays, so the homepage hydrates without it
const GlassIconReveal = dynamic(
  () => import("@/components/ui/liquid-glass-logo-reveal").then((m) => m.GlassIconReveal),
  { ssr: false },
);

/**
 * Loading screen (Wassim, 17 Nov 2026): the CITIX X (cut from the official logo, media/web/brand/citix-x-1024.webp)
 * lands as a drop of liquid glass, spreads into a tile, bends into colour and lets go, then the screen slides
 * up to reveal the hero. Same glass maths as the hero cards (lib/liquid-glass.ts).
 *
 * Shown on every page load (Wassim, 17 Nov 2026), never with reduced motion, never without JavaScript: a pre-paint script in
 * app/[lang]/page.tsx (LOADER_SCRIPT, lib/loader.ts) sets <html data-loader="on"> only when it should play; CSS hides the
 * screen otherwise and also slides it away on its own after a few seconds if this component never runs.
 * Click, tap or any key skips it.
 */
const FADE_MS = 900; // the slide-up exit in app/globals.css
// past this (a slow phone hydrating late) the loader just slides away: the CSS failsafe would hide it mid-animation
// while the page stayed held, so the visitor would see the hero but could not scroll
const LATE_MS = 4000;

export default function SiteLoader({ label }: { label: string }) {
  const [active, setActive] = useState(false);
  const [out, setOut] = useState(false);
  const doneRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setOut(true);
    window.setTimeout(() => {
      document.documentElement.dataset.loader = "off";
      setActive(false);
    }, FADE_MS);
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.loader !== "on") return;
    const el = rootRef.current;
    if (!el || performance.now() > LATE_MS || getComputedStyle(el).visibility === "hidden") return finish();
    el.style.animation = "none"; // the script owns the exit from here, so the failsafe cannot hide it mid-reveal
    setActive(true);
  }, [finish]);

  useEffect(() => {
    if (!active) return;
    const skip = () => finish();
    window.addEventListener("keydown", skip);
    // hold the page still under the loader without hiding the scrollbar (hiding it shifted the layout)
    const hold = (e: Event) => e.preventDefault();
    window.addEventListener("wheel", hold, { passive: false });
    window.addEventListener("touchmove", hold, { passive: false });
    // a safety net: never hold the page for more than 6 s, whatever happens to the animation
    const id = window.setTimeout(finish, 6000);
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", hold);
      window.removeEventListener("touchmove", hold);
      window.clearTimeout(id);
    };
  }, [active, finish]);

  return (
    <div ref={rootRef} className={out ? "site-loader is-out" : "site-loader"} aria-hidden="true" onClick={finish}>
      {active && (
        <GlassIconReveal
          className="site-loader-glass"
          // the component sets position: relative inline, so the full-screen size must be inline too
          style={{ position: "absolute", inset: 0 }}
          logo={`${BASE_PATH}/media/brand/citix-x-1024.webp`}
          look="dark"
          originalColors
          loop={false}
          replayOnClick={false}
          speed={1.15}
          tileSize={240}
          tuning={DARK_GLASS}
          label={label}
          onDone={finish}
        />
      )}
    </div>
  );
}
