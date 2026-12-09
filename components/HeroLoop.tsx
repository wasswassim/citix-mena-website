"use client";

import { useEffect, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/base-path";
import { REDUCED_MOTION } from "@/lib/motion";

/**
 * Hero "Tom" (26 Nov 2026): the New Tom in a desert oasis, an old quarter at night and a city street, one steady camera
 * push-in with hard cuts; the 14.4 s loop is played twice per file (28.8 s). Muted, behind the hero copy.
 * - The poster is a plain <img> rendered on the server (the LCP element); the video fades in over it once playing.
 * - Desktop/landscape gets the 16:9 loop, portrait screens a 9:16 crop centred on Tom.
 * - reduced motion: plays like everywhere else since 9 Dec 2026 (lib/motion.ts); the poster-only branch stays behind it.
 * - Paused while off-screen or while the tab is hidden; not requested before the page has loaded.
 */
const PORTRAIT = "(max-aspect-ratio: 4/5)";
const SRC = {
  wide: { mp4: `${BASE_PATH}/media/hero/hero_tom_16x9.mp4`, webm: `${BASE_PATH}/media/hero/hero_tom_16x9.webm` },
  tall: { mp4: `${BASE_PATH}/media/hero/hero_tom_9x16.mp4`, webm: `${BASE_PATH}/media/hero/hero_tom_9x16.webm` },
};

export default function HeroLoop({ alt }: { alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [variant, setVariant] = useState<"wide" | "tall" | null>(null);
  const [playing, setPlaying] = useState(false);

  // Pick the variant on the client (and again if the screen flips between portrait and landscape).
  useEffect(() => {
    const reduce = window.matchMedia(REDUCED_MOTION);
    const portrait = window.matchMedia(PORTRAIT);
    const pick = () => setVariant(reduce.matches ? null : portrait.matches ? "tall" : "wide");
    // the video waits for the page's load event, so the poster (the LCP image), fonts and scripts come first
    if (document.readyState === "complete") pick();
    else window.addEventListener("load", pick, { once: true });
    reduce.addEventListener("change", pick);
    portrait.addEventListener("change", pick);
    return () => {
      window.removeEventListener("load", pick);
      reduce.removeEventListener("change", pick);
      portrait.removeEventListener("change", pick);
    };
  }, []);

  // Play only while visible on screen and while the tab is in front.
  useEffect(() => {
    const v = ref.current;
    if (!v || !variant) return;
    setPlaying(false);
    let onScreen = true;
    const sync = () => {
      if (onScreen && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(v);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [variant]);

  return (
    <div className="hero-media">
      <picture>
        <source media={PORTRAIT} srcSet={`${BASE_PATH}/media/hero/hero_tom_9x16_poster.webp`} />
        <img src={`${BASE_PATH}/media/hero/hero_tom_16x9_poster.webp`} alt={alt} width={1280} height={720} fetchPriority="high" />
      </picture>
      {variant && (
        <video
          key={variant}
          ref={ref}
          className={playing ? "is-playing" : undefined}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
        >
          <source src={SRC[variant].webm} type="video/webm" />
          <source src={SRC[variant].mp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
