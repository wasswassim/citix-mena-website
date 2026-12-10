"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * Motion helpers shared by the components. Since 9 Dec 2026 (Wassim) the site always plays its loaders, videos,
 * reveals and 3D, even when the computer asks for reduced motion, so everyone who opens the link sees the same site.
 */

/** a clip-path inset from each edge (px), with the site's corner */
export const inset = (t: number, r: number, b: number, l: number, round = 4) =>
  `inset(${t}px ${r}px ${b}px ${l}px round ${round}px)`;

/** the clip of `card` that matches `target` exactly (a card opening from, or closing onto, a button or link) */
export function clipTo(card?: DOMRect, target?: DOMRect, round = 4) {
  if (!card || !target) return inset(0, 0, 0, 0, round);
  return inset(target.top - card.top, card.right - target.right, card.bottom - target.bottom, target.left - card.left, round);
}

/**
 * Reveal on first scroll into view: "armed" (hidden, waiting) only if the section starts below the fold, then "in".
 * A section already on screen stays "off", so it is never left hidden.
 */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  const [reveal, setReveal] = useState<"off" | "armed" | "in">("off");
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    setReveal("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setReveal("in");
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return reveal;
}
