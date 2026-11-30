"use client";

import Link from "next/link";
import { useId, useState, type FormEvent, type Ref } from "react";
import Arrow from "@/components/Arrow";
import type { Dictionary } from "@/lib/i18n";

/**
 * The contact form, shared by the contact section (components/ContactCTA.tsx) and the product detail view of the
 * products page (components/ProductCollage.tsx), so both look and behave the same. Next to Send, a call link for those
 * who would rather talk (Wassim, 30 Nov 2026). The form is not connected to a backend yet: a submit only validates and
 * then says plainly that nothing was sent.
 */
type Labels = Pick<
  Dictionary["cta"],
  "formTitle" | "fields" | "optional" | "interests" | "choose" | "submit" | "sentNote" | "back" | "call"
>;

export const MailIcon = () => (
  <svg className="lw-icon" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="1.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);
export const PhoneIcon = () => (
  <svg className="lw-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 4h3.5l1.6 4.2-2.2 1.4a11.5 11.5 0 0 0 6.5 6.5l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4Z" />
  </svg>
);

type Props = {
  labels: Labels;
  callHref: string;
  onBack: () => void;
  firstFieldRef?: Ref<HTMLInputElement>;
  /** a product to preselect as the interest (the products page) */
  interest?: string;
};

export default function QuoteForm({ labels: p, callHref, onBack, firstFieldRef, interest }: Props) {
  const id = useId();
  const f = (k: string) => `${id}-${k}`;
  const [sent, setSent] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };
  const interests = interest && !p.interests.includes(interest) ? [interest, ...p.interests] : p.interests;

  return (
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
          <select id={f("interest")} name="interest" defaultValue={interest ?? ""} required>
            <option value="" disabled>
              {p.choose}
            </option>
            {interests.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        <div className="lw-field lw-wide">
          <label htmlFor={f("message")}>{p.fields.message}</label>
          <textarea id={f("message")} name="message" rows={3} />
        </div>
        <div className="lw-form-actions lw-wide">
          <button type="button" className="lw-back" onClick={onBack}>
            <Arrow />
            {p.back}
          </button>
          <div className="lw-form-send">
            <Link className="lw-form-call" href={callHref}>
              <PhoneIcon />
              {p.call}
            </Link>
            <button type="submit" className="btn-outline">
              {p.submit}
              <Arrow />
            </button>
          </div>
        </div>
        <p className="lw-note lw-wide" role="status">
          {sent ? p.sentNote : ""}
        </p>
      </form>
    </div>
  );
}
