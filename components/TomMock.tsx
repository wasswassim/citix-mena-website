"use client";

import { useEffect, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/base-path";
import { REDUCED_MOTION } from "@/lib/motion";

/**
 * A Tom mockup from the sales deck (Wassim, 29 Nov 2026): the deck's screen video (288 x 864) under the deck's own
 * front-view Tom with its screen cut out (scripts/tom_page_mockups.py, media/web/tom/mock). A `picture` is one of the
 * deck's finished Tom mockups, shown as it is.
 *
 * The video loops, muted, while it is on screen and `active` (a carousel passes false for the cards it is not on);
 * it pauses off screen. It starts again from the top each time it becomes active. With reduced motion it stays on its
 * poster.
 */
type Props = { video?: string; picture?: string; alt: string; active?: boolean };

const BASE = `${BASE_PATH}/media/tom/mock/`;

export default function TomMock({ video, picture, alt, active = true }: Props) {
  const boxRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || !video) return;
    const io = new IntersectionObserver((entries) => setSeen(entries[entries.length - 1].isIntersecting), {
      threshold: 0.2,
    });
    io.observe(el);
    // a video's poster is fetched at once even with preload="none", so it is set only a screen ahead
    const ahead = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          ahead.disconnect();
        }
      },
      { rootMargin: "100% 100%" },
    );
    ahead.observe(el);
    return () => {
      io.disconnect();
      ahead.disconnect();
    };
  }, [video]);

  const play = seen && active;
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (play && !window.matchMedia(REDUCED_MOTION).matches) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [play]);

  // back to the first frame whenever the card is left, so it starts from the top when it comes back
  useEffect(() => {
    const v = videoRef.current;
    if (v && !active && v.currentTime > 0) v.currentTime = 0;
  }, [active]);

  if (picture) {
    return (
      <figure className="mock mock-picture" ref={boxRef}>
        <img src={`${BASE}${picture}.webp`} alt={alt} width={386} height={1391} loading="lazy" decoding="async" />
      </figure>
    );
  }

  return (
    <figure className="mock" ref={boxRef}>
      <video
        ref={videoRef}
        className="mock-screen"
        muted
        loop
        playsInline
        preload="none"
        poster={near ? `${BASE}${video}.webp` : undefined}
        aria-label={alt}
      >
        <source src={`${BASE}${video}.webm`} type="video/webm" />
        <source src={`${BASE}${video}.mp4`} type="video/mp4" />
      </video>
      <img className="mock-frame" src={`${BASE}tom-frame.webp`} alt="" width={316} height={1136} loading="lazy" decoding="async" />
    </figure>
  );
}
