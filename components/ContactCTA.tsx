"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import Arrow from "@/components/Arrow";
import { HOW_HOLD } from "@/components/HowWeWork";

/**
 * Contact (v3, Wassim, 21 Nov 2026): the 21st.dev "Let's work together" section rebuilt in plain CSS (no Tailwind or
 * lucide; icons drawn here), with its motion:
 *  - in: after How we work's black blinds the section is already in place (desktop: it sits under the last screen of
 *    the pinned How we work) and its content fades in; elsewhere it fades in when it scrolls into view;
 *  - idle: status line, the two-line heading that lifts on hover between two rules, and the round arrow button;
 *  - click (heading or arrow): the original's click-out (heading rises, the ring grows and fades, the arrow flies
 *    off) and, half a second later, "Let's talk" with two stacked buttons in the original's "Book a call" style:
 *    Call (a phone or WhatsApp link later; the coming-soon page for now) and Email;
 *  - Email: the button grows into the contact form card. Back or Escape steps back.
 * The form is not connected to a backend yet: a submit only validates and then says plainly that nothing was sent.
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
const PhoneIcon = () => (
  <svg className="lw-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 4h3.5l1.6 4.2-2.2 1.4a11.5 11.5 0 0 0 6.5 6.5l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4Z" />
  </svg>
);
const MailIcon = () => (
  <svg className="lw-icon" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="1.5" />
    <path d="m4 7 8 6 8-6" />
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

  // Fade in. On desktop with motion (the pinned How we work above), CSS pulls this section up under How we work's last
  // screen, transparent, so the blinds stay visible. It shows as soon as the blinds have closed (its top is then a
  // quarter screen down, HOW_HOLD) and hides again only when scrolled back above that point, which leaves room to
  // scroll up before the blinds reopen. Elsewhere it shows once, when it scrolls into view.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pinned = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
    const afterHow = el.previousElementSibling?.classList.contains("how") ?? false;
    let raf = 0;
    const check = () => {
      raf = 0;
      if (reduce.matches) return setShown(true);
      const r = el.getBoundingClientRect();
      if (afterHow && pinned.matches && document.documentElement.dataset.motion === "ok") setShown(r.top <= window.innerHeight * HOW_HOLD + 2);
      else if (r.top < window.innerHeight * 0.65) setShown(true);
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
  const [sent, setSent] = useState(false);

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
      setSent(false);
      setView("choose");
      // after the render that lifts inert
      timer.current = window.setTimeout(() => emailRef.current?.focus({ preventScroll: true }), 60);
    }, CARD_MS);
  };

  useEffect(() => {
    if (view !== "choose" && view !== "form") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (view === "form") closeForm();
      else backToIdle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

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
          <div className="lw-card-inner">
            <div className="lw-card-head">
              <MailIcon />
              <h3 className="lw-form-title">{p.formTitle}</h3>
            </div>
            <form className="lw-form" onSubmit={onSubmit} onChange={() => sent && setSent(false)}>
              <div className="lw-field">
                <label htmlFor={f("name")}>{p.fields.name}</label>
                <input ref={firstFieldRef} id={f("name")} name="name" autoComplete="name" required />
              </div>
              <div className="lw-field">
                <label htmlFor={f("company")}>{p.fields.company}</label>
                <input id={f("company")} name="company" autoComplete="organization" />
              </div>
              <div className="lw-field">
                <label htmlFor={f("email")}>{p.fields.email}</label>
                <input id={f("email")} name="email" type="email" autoComplete="email" required />
              </div>
              <div className="lw-field">
                <label htmlFor={f("phone")}>
                  {p.fields.phone} <span className="lw-opt">({p.optional})</span>
                </label>
                <input id={f("phone")} name="phone" type="tel" autoComplete="tel" dir="ltr" />
              </div>
              <div className="lw-field lw-wide">
                <label htmlFor={f("interest")}>{p.fields.interest}</label>
                <select id={f("interest")} name="interest" defaultValue="" required>
                  <option value="" disabled>
                    {p.choose}
                  </option>
                  {p.interests.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
              <div className="lw-field lw-wide">
                <label htmlFor={f("message")}>{p.fields.message}</label>
                <textarea id={f("message")} name="message" rows={3} />
              </div>
              <div className="lw-form-actions lw-wide">
                <button type="button" className="lw-back" onClick={closeForm}>
                  <Arrow />
                  {p.back}
                </button>
                <button type="submit" className="btn-outline">
                  {p.submit}
                  <Arrow />
                </button>
              </div>
              <p className="lw-note lw-wide" role="status">
                {sent ? p.sentNote : ""}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
