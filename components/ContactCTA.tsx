"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Arrow from "@/components/Arrow";
import QuoteForm, { MailIcon, PhoneIcon } from "@/components/QuoteForm";
import { REDUCED_MOTION } from "@/lib/motion";

/**
 * Contact (v3, Wassim, 21 Nov 2026): the 21st.dev "Let's work together" section rebuilt in plain CSS (no Tailwind or
 * lucide; icons drawn here), with its motion:
 *  - in: its content fades in when it scrolls into view;
 *  - idle: status line, the two-line heading that lifts on hover between two rules, and the round arrow button;
 *  - click (heading or arrow): the original's click-out (heading rises, the ring grows and fades, the arrow flies
 *    off) and, half a second later, "Let's talk" with two stacked buttons in the original's "Book a call" style:
 *    Call (a phone or WhatsApp link later; the coming-soon page for now) and Email;
 *  - Email: the button grows into the contact form card. Back or Escape steps back.
 *  - Any link to #contact on the page (Tom's calls to action, Wassim, 30 Nov 2026) scrolls here and opens the choice,
 *    so the visitor lands on the Call and Email buttons; so does arriving with #contact in the address.
 * The form (components/QuoteForm.tsx) is not connected to a backend yet.
 */
type Props = {
  status: string;
  title: [string, string];
  sub: string;
  slogan: string;
  call: string;
  email: string;
  back: string;
  open: string;
  talk: string;
  chooseNote: string;
  eyebrow: string;
  formTitle: string;
  fields: { name: string; company: string; email: string; phone: string; interest: string; message: string };
  optional: string;
  interests: string[];
  choose: string;
  submit: string;
  sentNote: string;
  callHref: string;
};

type View = "idle" | "choose" | "form" | "closing";

// the CITIX chevron (components/Arrow), drawn larger for the round button
const Chevron = () => (
  <svg className="lw-go-arrow" viewBox="0 0 10 12" aria-hidden="true">
    <path d="M3 1.5 7.5 6 3 10.5" />
  </svg>
);
// the card's clip, as an inset from each edge (px) with the site's corner
const inset = (t: number, r: number, b: number, l: number) => `inset(${t}px ${r}px ${b}px ${l}px round 4px)`;
const CARD_MS = 650;

export default function ContactCTA(p: Props) {
  const id = useId();
  const f = (k: string) => `${id}-${k}`;
  const sectionRef = useRef<HTMLElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const callRef = useRef<HTMLAnchorElement>(null);
  const emailRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const timer = useRef(0);

  // Fade in once, when it scrolls into view
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduce = window.matchMedia(REDUCED_MOTION);
    let raf = 0;
    const check = () => {
      raf = 0;
      if (reduce.matches) return setShown(true);
      if (el.getBoundingClientRect().top < window.innerHeight * 0.65) setShown(true);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  const [view, setView] = useState<View>("idle");

  // clip of the card that matches the Email button exactly (both are laid out while the card is in the flow)
  const buttonClip = () => {
    const card = cardRef.current?.getBoundingClientRect();
    const btn = emailRef.current?.querySelector(".lw-btn-body")?.getBoundingClientRect();
    if (!card || !btn) return inset(0, 0, 0, 0);
    return inset(btn.top - card.top, card.right - btn.right, card.bottom - btn.bottom, btn.left - card.left);
  };

  // Email -> form: the card starts clipped to the button and opens to its full size
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (view !== "form" || !card) return;
    card.style.transition = "none";
    card.style.clipPath = buttonClip();
    card.dataset.phase = "from";
    void card.offsetWidth;
    card.style.transition = "";
    card.style.clipPath = inset(0, 0, 0, 0);
    card.dataset.phase = "to";
    const r = card.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 0) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    timer.current = window.setTimeout(() => firstFieldRef.current?.focus({ preventScroll: true }), CARD_MS - 150);
  }, [view]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (next: View, focus?: () => void) => {
    window.clearTimeout(timer.current);
    setView(next);
    if (focus) timer.current = window.setTimeout(focus, next === "choose" ? 700 : 60);
  };
  const openChoice = () => go("choose", () => callRef.current?.focus({ preventScroll: true }));
  const backToIdle = () => go("idle", () => goRef.current?.focus({ preventScroll: true }));
  const openForm = () => go("form");
  // form -> choice: the card closes back onto the Email button, then the buttons return
  const closeForm = () => {
    const card = cardRef.current;
    window.clearTimeout(timer.current);
    if (!card) return setView("choose");
    card.style.clipPath = buttonClip();
    card.dataset.phase = "back";
    setView("closing");
    timer.current = window.setTimeout(() => {
      card.style.clipPath = "";
      delete card.dataset.phase;
      setView("choose");
      // after the render that lifts inert
      timer.current = window.setTimeout(() => emailRef.current?.focus({ preventScroll: true }), 60);
    }, CARD_MS);
  };

  useEffect(() => {
    if (view !== "choose" && view !== "form") return;
    const onKey = (e: KeyboardEvent) => {
      // only for this section: Escape in a dialog or the menu belongs to them
      if (e.key !== "Escape" || e.defaultPrevented || !sectionRef.current?.contains(document.activeElement)) return;
      if (view === "form") closeForm();
      else backToIdle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  // Links to #contact: scroll here and show the Call and Email buttons
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduce = () => window.matchMedia(REDUCED_MOTION).matches;
    const arrive = () => {
      setShown(true);
      setView((v) => (v === "idle" ? "choose" : v));
      window.clearTimeout(timer.current);
      // focus Call once the choice shows (not if the form was already open: Call is inert then)
      timer.current = window.setTimeout(() => {
        if (!callRef.current?.closest("[inert]")) callRef.current?.focus({ preventScroll: true });
      }, reduce() ? 60 : 900);
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (!a || a.hash !== "#contact" || a.pathname !== window.location.pathname) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" });
      if (window.location.hash !== "#contact") window.history.pushState(null, "", "#contact");
      arrive();
    };
    if (window.location.hash === "#contact") arrive();
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const d = (n: number) => ({ "--d": n }) as CSSProperties;

  return (
    <section
      ref={sectionRef}
      className="lw"
      id="contact"
      data-view={view}
      data-shown={shown ? "" : undefined}
      aria-labelledby={f("title")}
    >
      <div className="lw-stage">
        {/* ---------- invitation ---------- */}
        <div className="lw-idle" inert={view !== "idle"}>
          <p className="lw-status lw-fade" style={d(0)}>
            <span className="lw-dot" aria-hidden="true" />
            {p.status}
          </p>

          <div className="lw-hero lw-fade" style={d(1)} onClick={openChoice}>
            <span className="lw-rule lw-rule-start" aria-hidden="true" />
            <h2 id={f("title")} className="lw-title">
              <span className="lw-mask">
                <span className="lw-line">{p.title[0]}</span>
              </span>{" "}
              <span className="lw-mask">
                <span className="lw-line lw-line-muted">{p.title[1]}</span>
              </span>
            </h2>
            <button
              ref={goRef}
              type="button"
              className="lw-go"
              aria-label={p.open}
              aria-expanded={view !== "idle"}
              aria-controls={f("choose")}
            >
              <span className="lw-ring" aria-hidden="true" />
              <Chevron />
            </button>
            <span className="lw-rule lw-rule-end" aria-hidden="true" />
          </div>

          <div className="lw-foot lw-fade" style={d(2)}>
            <p className="lw-sub">{p.sub}</p>
            <p className="lw-slogan">{p.slogan}</p>
          </div>
        </div>

        {/* ---------- "Let's talk": call or email ---------- */}
        <div className="lw-choose" id={f("choose")} inert={view !== "choose"}>
          <div className="lw-choose-head">
            <span className="lw-kicker">{p.eyebrow}</span>
            <h3 className="lw-talk">{p.talk}</h3>
          </div>

          <div className="lw-buttons">
            <Link ref={callRef} className="lw-btn lw-btn-call" href={p.callHref}>
              <span className="lw-btn-rule" aria-hidden="true" />
              <span className="lw-btn-body">
                <PhoneIcon />
                <span className="lw-btn-label">{p.call}</span>
                <Arrow />
              </span>
              <span className="lw-btn-rule" aria-hidden="true" />
            </Link>
            <button
              ref={emailRef}
              type="button"
              className="lw-btn lw-btn-email"
              aria-expanded={view === "form"}
              aria-controls={f("card")}
              onClick={openForm}
            >
              <span className="lw-btn-rule" aria-hidden="true" />
              <span className="lw-btn-body">
                <MailIcon />
                <span className="lw-btn-label">{p.email}</span>
                <Arrow />
              </span>
              <span className="lw-btn-rule" aria-hidden="true" />
            </button>
          </div>

          <span className="lw-note-line">{p.chooseNote}</span>
          <button type="button" className="lw-back lw-back-choose" onClick={backToIdle}>
            <Arrow />
            {p.back}
          </button>
        </div>

        {/* ---------- the Email button grown into the form card ---------- */}
        <div className="lw-card" id={f("card")} ref={cardRef} inert={view !== "form"}>
          <QuoteForm labels={p} callHref={p.callHref} onBack={closeForm} firstFieldRef={firstFieldRef} />
        </div>
      </div>
    </section>
  );
}
