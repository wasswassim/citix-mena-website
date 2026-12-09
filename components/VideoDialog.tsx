"use client";

import { useEffect, useId, useRef } from "react";
import { REDUCED_MOTION } from "@/lib/motion";

/**
 * "Watch the video" (Wassim, 30 Nov 2026), after the "Watch the film" link under the hero of Apple's product pages:
 * a text link with a round play mark. Clicking it opens the film in a card that grows out of the link (the same clip
 * expansion as the contact form's card) and closes back onto it (the close button, Escape or a click outside).
 * The film starts from the beginning on each opening, sound off (its controls can turn it on), and stops on closing.
 * Reduced motion: the card simply appears and disappears.
 */
type Props = {
  label: string;
  title: string;
  close: string;
  alt: string;
  poster: string;
  sources: { src: string; type: string }[];
  /** width / height of the film, for the card's shape */
  ratio: number;
};

const MS = 650;
const inset = (t: number, r: number, b: number, l: number, round = 4) =>
  `inset(${t}px ${r}px ${b}px ${l}px round ${round}px)`;
const reduced = () => window.matchMedia(REDUCED_MOTION).matches;

export default function VideoDialog({ label, title, close, alt, poster, sources, ratio }: Props) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const linkRef = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // the card's clip that matches the link exactly
  const linkClip = () => {
    const c = cardRef.current?.getBoundingClientRect();
    const l = linkRef.current?.getBoundingClientRect();
    if (!c || !l) return inset(0, 0, 0, 0);
    return inset(l.top - c.top, c.right - l.right, c.bottom - l.bottom, l.left - c.left, l.height / 2);
  };

  const open = () => {
    const d = dialogRef.current;
    const card = cardRef.current;
    const v = videoRef.current;
    if (!d || !card || d.open) return;
    window.clearTimeout(timer.current);
    d.showModal();
    delete d.dataset.closing;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    if (reduced()) return;
    card.style.transition = "none";
    card.style.clipPath = linkClip();
    card.dataset.phase = "from";
    void card.offsetWidth;
    card.style.transition = "";
    card.style.clipPath = inset(0, 0, 0, 0, 8);
    card.dataset.phase = "to";
  };

  const shut = () => {
    const d = dialogRef.current;
    const card = cardRef.current;
    if (!d?.open || d.dataset.closing !== undefined) return;
    if (!card || reduced()) return d.close();
    d.dataset.closing = "";
    card.style.clipPath = linkClip();
    card.dataset.phase = "back";
    timer.current = window.setTimeout(() => d.close(), MS);
  };

  return (
    <>
      <button ref={linkRef} type="button" className="watch-link" aria-haspopup="dialog" onClick={open}>
        {label}
        <span className="watch-mark" aria-hidden="true">
          <svg viewBox="0 0 12 12" width="10" height="10">
            <path d="M3.5 1.8 10 6l-6.5 4.2Z" fill="currentColor" />
          </svg>
        </span>
      </button>
      <dialog
        ref={dialogRef}
        className="watch-dialog"
        aria-labelledby={titleId}
        onCancel={(e) => {
          if (!e.cancelable) return; // the browser closes it itself
          e.preventDefault();
          shut();
        }}
        onClose={() => {
          const d = dialogRef.current;
          if (d) delete d.dataset.closing;
          if (cardRef.current) cardRef.current.style.clipPath = "";
          videoRef.current?.pause();
        }}
        onPointerDown={(e) => e.target === e.currentTarget && shut()}
      >
        <div ref={cardRef} className="watch-card" style={{ aspectRatio: String(ratio) }}>
          <video ref={videoRef} poster={poster} controls playsInline muted preload="none" aria-label={alt}>
            {sources.map((s) => (
              <source key={s.src} src={s.src} type={s.type} />
            ))}
          </video>
          <button type="button" className="watch-close" aria-label={close} onClick={shut}>
            <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">
              <path d="m1.5 1.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
        <p id={titleId} className="watch-title">
          {title}
        </p>
      </dialog>
    </>
  );
}
