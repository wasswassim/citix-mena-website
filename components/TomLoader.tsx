"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { onFilm } from "@/lib/film-progress";

/**
 * Tom page loading screen (Wassim, 1 Dec 2026): Tom's outline stands in the dark and its screen fills with Pulse Red as
 * the opening film really loads (the first pass of its frames, lib/film-progress.ts), counted up below. When full, the
 * screen flashes once and the curtain slides up, the same exit as the homepage loader (components/SiteLoader.tsx).
 *
 * Same switch as the homepage: the pre-paint LOADER_SCRIPT (lib/loader.ts) sets <html data-loader="on"> unless reduced
 * motion; CSS hides it otherwise and slides it away on its own after 7 s if this never runs. Reached by a link inside
 * the site (no page load, so no pre-paint script), it switches itself on before the first paint and plays the same
 * way (Wassim, 1 Dec 2026). Phones (no film): it fills
 * with the page load instead. Click, tap or any key skips it. While it is up, wheel, touch and keys are held so the
 * story film under it does not start playing its steps.
 */
const MQ = "(min-width: 900px) and (prefers-reduced-motion: no-preference)"; // when the film loads (ScrollFilm.tsx)
const MIN_MS = 1100; // the screen never fills faster than this, so the fill reads as a fill
const MAX_MS = 6500; // never hold the page longer, whatever the network
const FLASH_MS = 260; // the full screen's flash before the curtain
const EXIT_MS = 900; // the curtain (app/globals.css)
const LATE_MS = 4000; // a later start (slow hydration) skips straight to the curtain (see SiteLoader.tsx)

export default function TomLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"idle" | "run" | "full" | "out" | "gone">("idle");
  const doneRef = useRef(false);
  const fromRef = useRef(0); // where the CSS crawl had got to (app/globals.css) when the script took over
  const [late, setLate] = useState(false);
  const inAppRef = useRef<boolean | null>(null); // reached by a link inside the site (decided once, strict mode safe)

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setPhase("full");
    window.setTimeout(() => setPhase("out"), FLASH_MS);
    window.setTimeout(() => {
      document.documentElement.dataset.loader = "off";
      setPhase("gone");
    }, FLASH_MS + EXIT_MS);
  }, []);

  // a layout effect, so a loader switched on here covers the page before it is ever painted
  useLayoutEffect(() => {
    const html = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the pre-paint script leaves "on" on a page load; a link inside the site finds the previous page's "off" or nothing
    if (inAppRef.current === null) inAppRef.current = html.dataset.loader !== "on";
    if (inAppRef.current && !still) {
      // the pre-paint script never ran: switch the loader and the page's scroll animations on here
      html.dataset.motion = "ok";
      html.dataset.loader = "on";
      setPhase("run");
      return;
    }
    const on = html.dataset.loader === "on";
    const root = rootRef.current;
    if (on && root) {
      fromRef.current = parseFloat(getComputedStyle(root).getPropertyValue("--p")) || 0;
      root.style.setProperty("--p", fromRef.current.toFixed(4)); // held there when the crawl stops
      if (performance.now() > LATE_MS || getComputedStyle(root).visibility === "hidden") {
        // a late start: no flash, and the CSS failsafe keeps running (no is-live), so a curtain it already slid away
        // never comes back; one still up slides away now
        doneRef.current = true;
        if (getComputedStyle(root).visibility === "hidden") {
          html.dataset.loader = "off";
          return setPhase("gone");
        }
        setLate(true);
        setPhase("out");
        window.setTimeout(() => {
          html.dataset.loader = "off";
          setPhase("gone");
        }, EXIT_MS);
        return;
      }
    }
    setPhase(on ? "run" : "gone");
  }, [finish]);

  useEffect(() => {
    if (phase !== "run") return;
    const root = rootRef.current;
    const num = numRef.current;
    if (!root || !num) return;
    const t0 = performance.now();
    // the film loads only when it is near the top of the window: a link to #contact or a restored scroll waits for the
    // page load instead
    const film = window.matchMedia(MQ).matches && !location.hash && window.scrollY < window.innerHeight;
    let real = 0;
    let loaded = document.readyState === "complete";
    const onLoad = () => {
      loaded = true;
    };
    window.addEventListener("load", onLoad);
    const off = onFilm((p) => {
      if (p.total) real = p.loaded / p.total;
    });
    let shown = fromRef.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = now - t0;
      // phones: a slow crawl until the page has loaded, then the rest
      const target = film ? real : loaded ? 1 : Math.min(0.9, t / 2500);
      const goal = Math.max(Math.min(target, t / MIN_MS), fromRef.current); // never back down from the crawl
      shown += (goal - shown) * 0.14;
      if (goal >= 1 && shown > 0.993) shown = 1;
      root.style.setProperty("--p", shown.toFixed(4));
      num.textContent = String(Math.round(shown * 100)).padStart(2, "0");
      if (shown >= 1) return finish();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const safety = window.setTimeout(finish, MAX_MS);
    return () => {
      cancelAnimationFrame(raf);
      off();
      window.clearTimeout(safety);
      window.removeEventListener("load", onLoad);
    };
  }, [phase, finish]);

  // input is held until the curtain has gone (flash and slide included), in the capture phase and stopped there, so
  // the story film's own wheel, touch and key handlers never see it and the page opens on its title
  const holding = phase === "run" || phase === "full" || phase === "out";
  useEffect(() => {
    if (!holding) return;
    const hold = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const skip = (e: KeyboardEvent) => {
      hold(e);
      finish();
    };
    const opts = { capture: true, passive: false } as const;
    window.addEventListener("wheel", hold, opts);
    window.addEventListener("touchmove", hold, opts);
    window.addEventListener("keydown", skip, opts);
    return () => {
      window.removeEventListener("wheel", hold, opts);
      window.removeEventListener("touchmove", hold, opts);
      window.removeEventListener("keydown", skip, opts);
    };
  }, [holding, finish]);

  if (phase === "gone") return null;
  const cls = ["site-loader", "tom-loader", phase !== "idle" && !late && "is-live", phase === "full" && "is-full", phase === "out" && "is-full is-out"];
  return (
    <div ref={rootRef} className={cls.filter(Boolean).join(" ")} aria-hidden="true" onClick={finish}>
      <div className="tom-loader-stage">
        {/* Tom in outline, 1 : 3.5 like the real board: cap, body, the screen that fills, base */}
        <svg className="tom-loader-tom" viewBox="0 0 66 200">
          <defs>
            <linearGradient id="tom-loader-red" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#990332" />
              <stop offset="1" stopColor="#FD0332" />
            </linearGradient>
          </defs>
          <rect className="tom-loader-fill" x="13" y="30" width="40" height="146" fill="url(#tom-loader-red)" />
          <rect className="tom-loader-scan" x="13" y="30" width="40" height="0.8" />
          <rect className="tom-loader-line" x="13" y="30" width="40" height="146" />
          <rect className="tom-loader-line" x="8" y="12" width="50" height="175" rx="2" />
          <rect className="tom-loader-line" x="5" y="4" width="56" height="10" rx="2" />
          <rect className="tom-loader-line" x="17" y="187" width="32" height="8" />
        </svg>
        <p className="tom-loader-name">Tom</p>
        <p className="tom-loader-pct">
          <span ref={numRef}>00</span>%
        </p>
      </div>
    </div>
  );
}
