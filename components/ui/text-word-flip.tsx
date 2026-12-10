"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

/**
 * Text Word Flip, after the 21st.dev component by wensity (https://21st.dev/@wensity/components/text-word-flip),
 * rebuilt for this site (17 Nov 2026) without framer-motion or Tailwind: the same motion in CSS (app/globals.css,
 * .word-flip). Each word's letters blur in one after another and rise into place; after a hold the word leaves
 * up and outward, blurring and growing, while the next one comes in.
 *
 * Arabic letters join, so Arabic words are never split into letters: they come in word by word instead.
 * The exit leans toward the reading direction (mirrored in RTL). The cycle pauses while off screen or in a
 * hidden tab; Decorative: the parent provides the readable text.
 */
type Props = {
  words: string[];
  /** Hold time per word, ms */
  duration?: number;
  /** Stagger between letters, s */
  letterDelay?: number;
  /** Stagger between words inside a phrase, s */
  wordDelay?: number;
  className?: string;
};

const EXIT_MS = 700;
const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

function Word({ text, letterDelay, wordDelay }: { text: string; letterDelay: number; wordDelay: number }) {
  const parts = text.split(" ").filter(Boolean);
  const joined = ARABIC.test(text);
  return (
    <>
      {parts.map((w, wi) => (
        <span key={wi} className="word-flip-part">
          {joined ? (
            <span className="word-flip-ch" style={{ "--d": `${wi * wordDelay}s` } as CSSProperties}>
              {w}
            </span>
          ) : (
            Array.from(w).map((ch, ci) => (
              <span
                key={ci}
                className="word-flip-ch"
                style={{ "--d": `${wi * wordDelay + ci * letterDelay}s` } as CSSProperties}
              >
                {ch}
              </span>
            ))
          )}
          {wi < parts.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

export function TextWordFlip({ words, duration = 2200, letterDelay = 0.05, wordDelay = 0.3, className }: Props) {
  // each shown word keeps one element from its entry to its exit (same key), so the browser never paints a
  // fresh copy of it: a fresh copy counted as new page content and pushed Chrome's LCP to ~7.5 s on /ar (10 Dec 2026)
  const [current, setCurrent] = useState({ i: 0, key: 0 });
  const [leaving, setLeaving] = useState<{ i: number; key: number } | null>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  const currentRef = useRef(current);

  useEffect(() => {
    if (words.length < 2) return;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    if (rootRef.current) io.observe(rootRef.current);
    let clear = 0;
    const id = window.setInterval(() => {
      if (!onScreen || document.hidden) return;
      const cur = currentRef.current;
      const next = { i: (cur.i + 1) % words.length, key: cur.key + 1 };
      currentRef.current = next;
      setLeaving(cur);
      setCurrent(next);
      window.clearTimeout(clear);
      clear = window.setTimeout(() => setLeaving(null), EXIT_MS);
    }, Math.max(900, duration));
    return () => {
      io.disconnect();
      window.clearInterval(id);
      window.clearTimeout(clear);
    };
  }, [words.length, duration]);

  const cls = className ? `word-flip ${className}` : "word-flip";
  return (
    <span ref={rootRef} className={cls} aria-hidden="true">
      {leaving && (
        <span key={leaving.key} className="word-flip-word is-out">
          <Word text={words[leaving.i]} letterDelay={letterDelay} wordDelay={wordDelay} />
        </span>
      )}
      <span key={current.key} className="word-flip-word is-in">
        <Word text={words[current.i]} letterDelay={letterDelay} wordDelay={wordDelay} />
      </span>
    </span>
  );
}
