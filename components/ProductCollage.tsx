"use client";

import Link from "next/link";
import { type CSSProperties, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Arrow from "@/components/Arrow";
import QuoteForm from "@/components/QuoteForm";
import SquareUnits from "@/components/SquareUnits";
import type { Dictionary, Product } from "@/lib/i18n";
import { productIds, type ProductId } from "@/lib/products";
import { BASE_PATH } from "@/lib/base-path";
import { REDUCED_MOTION } from "@/lib/motion";

/**
 * All products page (Wassim, 25 Nov 2026: "an interactive card collage"), after the products slide of the company's
 * site file: one dark mosaic that fills the screen, with the title in its centre card.
 *
 * Hover or keyboard focus: the card's column and the card itself grow while the others shrink and dim (flex-grow in
 * app/globals.css), a red light follows the pointer, and the five products with a film play it. Click: the card
 * expands into a detail view (View Transitions where the browser has them, otherwise it simply opens) with the
 * previous and next product, also on the arrow keys. /en/products#tom opens Tom directly. In the detail view (Wassim,
 * 30 Nov 2026): "Learn more" leads to the product's own page, and "Get a quote" grows into the contact form the way the
 * contact section's Email button does (components/ContactCTA.tsx), with a call link beside Send. Reduced motion: no
 * growing, no film, no transition. Phones: a two-column collage, big screens across.
 */
// frame: the film in its card; whole: the picture uncropped, its blurred copy filling the rest of the card
type Media = { src: string; position?: string; film?: string; frame?: CSSProperties; whole?: boolean };
const P = `${BASE_PATH}/media/collage/`;
const F = `${BASE_PATH}/media/products/`;
// Baloo's film fills the card's height (6:5, so 120cqh wide) with the screen 34.5% across: put that at the card's middle
const SCREEN: CSSProperties = { objectPosition: "calc(50cqw - 41.4cqh) 50%", scale: 1.3, transformOrigin: "50% 56%" };
const MEDIA: Record<ProductId, Media> = {
  jumbo: { src: `${P}jumbo.webp`, position: "60% 50%", film: `${F}jumbo` },
  baloo: { src: `${P}baloo.webp`, position: "50% 70%", film: `${F}baloo`, frame: SCREEN },
  // Simba (Wassim, 9 Dec 2026): the whole screen (sales deck video 1), picture and film uncropped
  simba: { src: `${P}simba-whole.webp`, film: `${F}simba-whole`, frame: { objectFit: "contain" }, whole: true },
  tom: { src: `${P}tom.webp`, film: `${F}tom-daynight` },
  jerry: { src: `${P}jerry.webp`, film: `${F}jerry` },
  pillar: { src: `${P}pillar.webp` },
  shark: { src: `${P}shark.webp`, position: "62% 50%" }, // the red car render (brand book p. 96), cropped under its screen
  xone: { src: `${P}xone.webp`, position: "50% 30%" },
  smartbox: { src: `${P}smartbox.webp` },
  citixos: { src: `${P}citixos.webp` },
};

// The mosaic: five columns, each a stack of cards; `grow` is a card's (or column's) share, `at` the column's place on
// desktop. They are written in reading order, which is also the phone order: the title first, then the big screens.
type Cell = { id: ProductId | "title"; grow: number };
const COLUMNS: { at: number; grow: number; cells: Cell[] }[] = [
  { at: 3, grow: 2.1, cells: [{ id: "title", grow: 0.75 }, { id: "jumbo", grow: 1.3 }, { id: "simba", grow: 1.1 }] },
  { at: 1, grow: 0.95, cells: [{ id: "tom", grow: 2.1 }, { id: "xone", grow: 1.1 }] },
  { at: 2, grow: 1.1, cells: [{ id: "baloo", grow: 1.7 }, { id: "smartbox", grow: 1 }] },
  { at: 4, grow: 1, cells: [{ id: "shark", grow: 0.85 }, { id: "pillar", grow: 1.9 }] },
  { at: 5, grow: 0.95, cells: [{ id: "jerry", grow: 1.9 }, { id: "citixos", grow: 0.95 }] },
];

type Props = {
  title: string;
  sub: string;
  open: string;
  close: string;
  prev: string;
  next: string;
  quote: string;
  learn: string;
  pause: string;
  play: string;
  /** each product's own page (lib/routes.ts) */
  learnHrefs: Record<ProductId, string>;
  callHref: string;
  form: Dictionary["cta"];
  items: Record<ProductId, Product>;
};

// the form card's clip, as an inset from each edge (px), and its timing: the same as the contact section's
const inset = (t: number, r: number, b: number, l: number) => `inset(${t}px ${r}px ${b}px ${l}px round 4px)`;
const CARD_MS = 650;
type Quote = "closed" | "open" | "closing";

const grow = (g: number) => ({ "--g": g }) as CSSProperties;
const isProduct = (id: string): id is ProductId => (productIds as readonly string[]).includes(id);
const reducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;

export default function ProductCollage(p: Props) {
  const titleId = useId();
  const detailId = useId();
  const [hovered, setHovered] = useState<ProductId | null>(null);
  const [opened, setOpened] = useState<ProductId | null>(null);
  const [morph, setMorph] = useState<ProductId | null>(null); // the card the detail view grows out of or back into
  const [paused, setPaused] = useState(true);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const films = useRef<Partial<Record<ProductId, HTMLVideoElement | null>>>({});
  const nextRef = useRef<HTMLButtonElement>(null);
  const detailFilm = useRef<HTMLVideoElement>(null);
  const [quote, setQuote] = useState<Quote>("closed");
  const quoteBtn = useRef<HTMLButtonElement>(null);
  const quoteCard = useRef<HTMLDivElement>(null);
  const quoteField = useRef<HTMLInputElement>(null);
  const quoteTimer = useRef(0);
  const quoteId = useId();

  // The product on its way in (state follows once the transition starts), so quick presses count from the right one
  const target = useRef<ProductId | null>(null);
  const last = useRef<ProductId | null>(null);
  const turn = useRef(0);
  const show = useCallback((id: ProductId | null) => {
    const from = target.current;
    if (id === from) return;
    target.current = id;
    if (id) last.current = id;
    const apply = () => {
      setOpened(target.current);
      setHovered(null);
      setPaused(true); // until the film really plays
    };
    if (!("startViewTransition" in document) || reducedMotion()) return apply();
    const mine = ++turn.current;
    // Opening grows the card into the detail view, closing shrinks it back; while open, the detail view has the name
    flushSync(() => setMorph(from ? null : id));
    const run = document.startViewTransition(() =>
      flushSync(() => {
        apply();
        setMorph(target.current ? null : from);
      }),
    );
    run.ready.catch(() => {}); // a quick second step skips the first one's transition
    run.finished.finally(() => {
      if (mine === turn.current) setMorph(null);
    });
  }, []);

  const close = () => {
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    show(null);
  };
  const step = (by: number) => {
    if (!target.current) return;
    const i = productIds.indexOf(target.current) + by;
    show(productIds[(i + productIds.length) % productIds.length]);
  };

  // The dialog follows the state before the next paint, so the transition captures it open (or closed). Focus starts on
  // "next", returns there when the focused control (a film's pause button) goes away, and on closing moves to the card
  // of the product that was shown.
  useLayoutEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (opened) {
      const opening = !d.open;
      if (opening) d.showModal();
      if (opening || !d.contains(document.activeElement)) nextRef.current?.focus();
    } else if (d.open) {
      d.close();
      if (last.current) document.getElementById(last.current)?.querySelector("button")?.focus({ preventScroll: true });
    }
  }, [opened]);

  // Address anchors (#tom) open that product: on arrival, with Back and Forward, and from a menu link while already on
  // this page (Next changes the address without a hashchange event, so those clicks are watched).
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      show(isProduct(id) ? id : null);
    };
    const onLink = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      const id = a?.hash.slice(1) ?? "";
      if (a?.pathname === window.location.pathname && isProduct(id)) show(id);
    };
    const arrival = window.setTimeout(read); // flushSync may not run inside an effect
    window.addEventListener("hashchange", read);
    document.addEventListener("click", onLink);
    return () => {
      window.clearTimeout(arrival);
      window.removeEventListener("hashchange", read);
      document.removeEventListener("click", onLink);
    };
  }, [show]);

  // Films: only the hovered or focused card plays, and it picks up where it stopped
  useEffect(() => {
    for (const id of productIds) {
      const v = films.current[id];
      if (!v) continue;
      if (id === hovered && !opened && !reducedMotion()) v.play().catch(() => {});
      else v.pause();
    }
  }, [hovered, opened]);
  useEffect(() => {
    if (!reducedMotion()) detailFilm.current?.play().catch(() => {});
  }, [opened]);

  // "Get a quote": the form card starts clipped to the button and opens over the text; Back closes it onto the button
  const buttonClip = () => {
    const card = quoteCard.current?.getBoundingClientRect();
    const btn = quoteBtn.current?.getBoundingClientRect();
    if (!card || !btn) return inset(0, 0, 0, 0);
    return inset(btn.top - card.top, card.right - btn.right, card.bottom - btn.bottom, btn.left - card.left);
  };
  useLayoutEffect(() => {
    const card = quoteCard.current;
    if (quote !== "open" || !card) return;
    if (reducedMotion()) {
      card.dataset.phase = "to";
      quoteField.current?.focus({ preventScroll: true });
      return;
    }
    card.style.transition = "none";
    card.style.clipPath = buttonClip();
    card.dataset.phase = "from";
    void card.offsetWidth;
    card.style.transition = "";
    card.style.clipPath = inset(0, 0, 0, 0);
    card.dataset.phase = "to";
    window.clearTimeout(quoteTimer.current);
    quoteTimer.current = window.setTimeout(() => quoteField.current?.focus({ preventScroll: true }), CARD_MS - 150);
  }, [quote]);
  const closeQuote = () => {
    const card = quoteCard.current;
    window.clearTimeout(quoteTimer.current);
    const done = () => {
      setQuote("closed");
      quoteTimer.current = window.setTimeout(() => quoteBtn.current?.focus({ preventScroll: true }), 60);
    };
    if (!card || reducedMotion()) return done();
    card.style.clipPath = buttonClip();
    card.dataset.phase = "back";
    setQuote("closing");
    quoteTimer.current = window.setTimeout(done, CARD_MS);
  };
  // another product, or the view closing, puts the form away at once
  useEffect(() => {
    window.clearTimeout(quoteTimer.current);
    setQuote("closed");
  }, [opened]);
  useEffect(() => () => window.clearTimeout(quoteTimer.current), []);

  const light = (e: React.PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${((e.clientX - b.left) / b.width) * 100}%`);
    e.currentTarget.style.setProperty("--y", `${((e.clientY - b.top) / b.height) * 100}%`);
  };

  const card = ({ id, grow: g }: Cell) => {
    if (id === "title")
      return (
        <div key={id} className="tile tile-title" style={grow(g)}>
          <h1 id={titleId}>{p.title}</h1>
          <p>{p.sub}</p>
        </div>
      );
    const item = p.items[id];
    const m = MEDIA[id];
    return (
      <article
        key={id}
        id={id}
        className="tile"
        data-id={id}
        style={{ ...grow(g), "--i": productIds.indexOf(id) } as CSSProperties}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(id)}
        onPointerLeave={() => setHovered((h) => (h === id ? null : h))}
        onPointerMove={light}
      >
        <div
          className={m.whole ? "tile-media tile-whole" : "tile-media"}
          style={{ viewTransitionName: morph === id ? "product" : undefined, ...(m.whole && { "--pic": `url("${m.src}")` }) } as CSSProperties}
        >
          <img src={m.src} alt={item.alt} fetchPriority={id === "jumbo" ? "high" : undefined} decoding="async" style={{ objectPosition: m.position }} />
          {m.film && (
            <video
              ref={(el) => {
                films.current[id] = el;
              }}
              style={m.frame}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              onPlaying={(e) => (e.currentTarget.dataset.on = "")}
              onPause={(e) => delete e.currentTarget.dataset.on}
            >
              <source src={`${m.film}.mp4`} type="video/mp4" />
              <source src={`${m.film}.webm`} type="video/webm" />
            </video>
          )}
        </div>
        <div className="tile-text">
          <h2>{item.name}</h2>
          <p>{item.tag}</p>
        </div>
        <p className="sr-only">
          {item.text} {item.points.join(". ")}. {item.specs.map((s) => `${s.label}: ${s.value}`).join(". ")}
        </p>
        <button
          type="button"
          className="tile-open"
          aria-haspopup="dialog"
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHovered(id)}
          onBlur={() => setHovered((h) => (h === id ? null : h))}
          onClick={() => show(id)}
        >
          <span className="sr-only">
            {p.open} {item.name}
          </span>
          <span className="tile-go">
            <Arrow />
          </span>
        </button>
      </article>
    );
  };

  const item = opened && p.items[opened];
  const media = opened && MEDIA[opened];

  return (
    <section className="collage-page" aria-labelledby={titleId}>
      <div className="collage">
        {COLUMNS.map((col) => (
          <div key={col.at} className="collage-col" style={{ ...grow(col.grow), order: col.at }}>
            {col.cells.map(card)}
          </div>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="detail"
        aria-labelledby={detailId}
        onCancel={(e) => {
          // a second Escape without a click in between can't be held back by the browser: then the view just closes
          if (!e.cancelable) return;
          e.preventDefault();
          if (quote === "open") closeQuote();
          else if (quote === "closed") close();
        }}
        onClose={() => {
          if (target.current) close(); // closed by the browser itself: catch the state up
        }}
        onPointerDown={(e) => e.target === e.currentTarget && quote === "closed" && close()}
        onKeyDown={(e) => {
          if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey) return;
          if (quote !== "closed") return; // the arrows move the caret in the form
          const forward = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
          step(e.key === forward ? 1 : -1);
        }}
      >
        {item && media && (
          <div className="detail-panel" data-id={opened}>
            <div className="detail-media" style={{ viewTransitionName: "product" }}>
              <img className="detail-blur" src={media.src} alt="" aria-hidden="true" />
              {media.film ? (
                <video
                  key={opened}
                  ref={detailFilm}
                  poster={media.src}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={item.alt}
                  onPlay={() => setPaused(false)}
                  onPause={() => setPaused(true)}
                >
                  <source src={`${media.film}.mp4`} type="video/mp4" />
                  <source src={`${media.film}.webm`} type="video/webm" />
                </video>
              ) : (
                <img src={media.src} alt={item.alt} />
              )}
              {media.film && (
                <button
                  type="button"
                  className="own-pause detail-pause"
                  aria-label={paused ? p.play : p.pause}
                  onClick={() => (paused ? detailFilm.current?.play().catch(() => {}) : detailFilm.current?.pause())}
                >
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <path d={paused ? "M3 1.5 10 6 3 10.5Z" : "M2.5 1.5h2.5v9H2.5ZM7 1.5h2.5v9H7Z"} fill="currentColor" />
                  </svg>
                </button>
              )}
            </div>
            <div className="detail-text">
              {/* under the open form, the text and its controls are out of reach */}
              <div className="detail-under" inert={quote !== "closed"}>
                <div className="detail-bar">
                  <p className="detail-count" aria-live="polite" aria-atomic="true">
                    <span className="sr-only">{item.name}, </span>
                    {productIds.indexOf(opened) + 1} / {productIds.length}
                  </p>
                  <button type="button" className="detail-btn detail-prev" aria-label={p.prev} onClick={() => step(-1)}>
                    <Arrow />
                  </button>
                  <button type="button" ref={nextRef} className="detail-btn" aria-label={p.next} onClick={() => step(1)}>
                    <Arrow />
                  </button>
                  <button type="button" className="detail-btn" aria-label={p.close} onClick={close}>
                    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                      <path d="m1.5 1.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </button>
                </div>
                <div className="detail-body">
                  <p className="detail-tag">{item.tag}</p>
                  <h2 id={detailId}>{item.name}</h2>
                  <p className="detail-lead">{item.text}</p>
                  <ul>
                    {item.points.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  {item.specs.length > 0 && (
                    <dl>
                      {item.specs.map((s) => (
                        <div key={s.label}>
                          <dt>{s.label}</dt>
                          <dd>
                            <SquareUnits text={s.value} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div className="detail-actions">
                    <button
                      ref={quoteBtn}
                      type="button"
                      className="btn-outline"
                      aria-expanded={quote === "open"}
                      aria-controls={quoteId}
                      onClick={() => setQuote("open")}
                    >
                      {p.quote}
                      <Arrow />
                    </button>
                    <Link className="btn-ghost" href={p.learnHrefs[opened]}>
                      {p.learn}
                      <Arrow />
                    </Link>
                  </div>
                </div>
              </div>
              {quote !== "closed" && (
                <div ref={quoteCard} id={quoteId} className="lw-card detail-quote" inert={quote !== "open"}>
                  <QuoteForm
                    labels={p.form}
                    callHref={p.callHref}
                    onBack={closeQuote}
                    firstFieldRef={quoteField}
                    interest={item.name}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
