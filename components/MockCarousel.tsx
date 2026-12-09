"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import TomMock from "@/components/TomMock";
import { REDUCED_MOTION } from "@/lib/motion";

/**
 * Card carousel of the Tom page (Wassim, 29 Nov 2026), modelled on the "Get the highlights" gallery of Apple's
 * product pages (studied on apple.com, code our own): wide rounded cards side by side, one centred at a time with its
 * neighbours peeking; under them a pill of dots, where the current dot stretches into a bar that fills while its card
 * plays, and a round play / pause / replay button. Cards advance by themselves while the carousel is on screen; after
 * the last card the button offers to play again. Swiping or scrolling the row, or a dot, picks a card.
 *
 * Each card: text on one side, the sales deck's Tom mockup(s) on the other (components/TomMock). Only the current
 * card's videos play. Reduced motion: nothing advances by itself and the videos stay on their posters.
 */
export type MockSpec = { video?: string; picture?: string };
export type CarouselCard = {
  title: string;
  text: string;
  alt: string;
  mocks: MockSpec[];
};
type Labels = {
  play: string;
  pause: string;
  replay: string;
  slide: string;
  goTo: string;
};
type Props = {
  id: string;
  label: string;
  cards: CarouselCard[];
  labels: Labels;
};

const CARD_MS = 8000; // the deck's videos are 8 s long

export default function MockCarousel({ id, label, cards, labels }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const settleRef = useRef(0);
  const [active, setActive] = useState(0);
  const [round, setRound] = useState(0); // restarts the progress bar
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);
  const [inView, setInView] = useState(false);
  const n = cards.length;
  const activeRef = useRef(0);
  activeRef.current = active;

  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches)
      setPlaying(false);
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[entries.length - 1].isIntersecting),
      {
        threshold: 0.35,
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // centre a card in the row (scrollBy on the measured offset works the same in both writing directions)
  const centre = useCallback((i: number, smooth = true) => {
    const track = trackRef.current;
    const card = cardRefs.current[i];
    if (!track || !card) return;
    const t = track.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const reduce = window.matchMedia(
      REDUCED_MOTION,
    ).matches;
    track.scrollBy({
      left: c.left + c.width / 2 - (t.left + t.width / 2),
      behavior: smooth && !reduce ? "smooth" : "auto",
    });
  }, []);

  const go = useCallback(
    (i: number) => {
      setActive(i);
      setRound((r) => r + 1);
      setEnded(false);
      centre(i);
    },
    [centre],
  );

  // the row was swiped or scrolled: once it settles, the card nearest the centre becomes the current one
  const onScroll = () => {
    window.clearTimeout(settleRef.current);
    settleRef.current = window.setTimeout(() => {
      const track = trackRef.current;
      if (!track) return;
      const t = track.getBoundingClientRect();
      const mid = t.left + t.width / 2;
      let best = 0;
      let dist = Infinity;
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const r = card.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      if (best !== activeRef.current) {
        setActive(best);
        setRound((r) => r + 1);
        setEnded(false);
      }
    }, 120);
  };
  useEffect(() => () => window.clearTimeout(settleRef.current), []);

  // the current card's bar has filled: next card, or the end
  const onFilled = () => {
    if (active < n - 1) go(active + 1);
    else {
      setEnded(true);
      setPlaying(false);
    }
  };

  const toggle = () => {
    if (ended) {
      setPlaying(true);
      go(0);
    } else setPlaying((p) => !p);
  };

  const running = playing && inView && !ended;
  const buttonLabel = ended
    ? labels.replay
    : playing
      ? labels.pause
      : labels.play;

  return (
    <div
      className="mc"
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <ul id={id} className="mc-track" ref={trackRef} onScroll={onScroll}>
        {cards.map((c, i) => (
          <li
            key={c.title}
            ref={(node) => {
              cardRefs.current[i] = node;
            }}
            className="mc-card"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} ${labels.slide} ${n}`}
            aria-current={i === active || undefined}
          >
            <div className="mc-text">
              <h3 className="mc-title">{c.title}</h3>
              <p className="mc-copy">{c.text}</p>
            </div>
            <div
              className={
                c.mocks.length > 1 ? "mc-mocks mc-mocks-pair" : "mc-mocks"
              }
            >
              {c.mocks.map((m, mi) => (
                <TomMock
                  key={mi}
                  video={m.video}
                  picture={m.picture}
                  alt={mi === 0 ? c.alt : ""}
                  active={i === active && inView && (playing || ended)}
                />
              ))}
            </div>
          </li>
        ))}
      </ul>

      <div className="mc-controls">
        <div className="mc-dots" role="group" aria-label={label}>
          {cards.map((c, i) => (
            <button
              key={c.title}
              type="button"
              className="mc-dot"
              aria-label={`${labels.goTo} ${i + 1} ${labels.slide} ${n}`}
              aria-controls={id}
              aria-current={i === active || undefined}
              onClick={() => go(i)}
            >
              {i === active && (
                <span
                  key={round}
                  className="mc-fill"
                  data-run={running ? "" : undefined}
                  data-done={ended ? "" : undefined}
                  style={{ "--mc-ms": `${CARD_MS}ms` } as CSSProperties}
                  onAnimationEnd={onFilled}
                />
              )}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="mc-play"
          aria-label={buttonLabel}
          onClick={toggle}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            {ended ? (
              <path
                d="M12 5a7 7 0 1 1-6.6 4.7M5 4v5h5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : playing ? (
              <path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z" fill="currentColor" />
            ) : (
              <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
