"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import MegaMenu, { itemHref } from "@/components/MegaMenu";
import type { Locale, MegaKey, MegaMenuData } from "@/lib/i18n";
import { BASE_PATH } from "@/lib/base-path";

/**
 * Fixed, transparent header over the hero (runbook v5 P5, bluesqx layout rebuilt in our stack).
 * Desktop: wordmark left, nav centred, "Get in touch" + EN/AR right. Mobile: wordmark, "Get in touch", "+" menu.
 * Mega menu (21 Nov 2026): Solutions, Smartboards, Projects, About and News open a drop-down panel (components/MegaMenu.tsx)
 * on hover, click or Enter; moving between them crossfades the panels; leaving the header, Escape or a click on a
 * link closes it. On mobile the same sub-pages open as accordions in the menu.
 */

type Props = {
  lang: Locale;
  siteName: string;
  nav: { href: string; label: string; menu?: { key: MegaKey; data: MegaMenuData } }[];
  getInTouch: { href: string; label: string };
  langSwitch: { href: string; label: string; hrefLang: string };
  menuOpen: string;
  menuClose: string;
  navLabel: string;
};

export default function SiteHeader(p: Props) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Mega menu: which panel is open (desktop), with a short grace period on leave so the pointer can cross the gap
  // between a button and its panel, and a short hover intent so sweeping across the nav does not flash panels.
  const megaId = useId();
  const [mega, setMega] = useState<MegaKey | null>(null);
  const [warm, setWarm] = useState(false);
  const timer = useRef<number>(0);
  const triggers = useRef<Partial<Record<MegaKey, HTMLButtonElement | null>>>({});
  const later = useCallback((fn: () => void, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(fn, ms);
  }, []);
  const hoverOpen = (key: MegaKey) => {
    setWarm(true);
    later(() => setMega(key), mega ? 0 : 70);
  };
  const closeMega = useCallback(() => {
    window.clearTimeout(timer.current);
    setMega(null);
  }, []);
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      triggers.current[mega]?.focus();
      closeMega();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mega, closeMega]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Keyboard order: the panels sit after the header in the DOM, so Tab from an open button jumps into its panel,
  // Tab off the panel's last link goes on to the next menu button, and Shift+Tab off its first link goes back.
  const panelLinks = (key: MegaKey) =>
    [...document.querySelectorAll<HTMLElement>(`#${CSS.escape(`${megaId}-${key}`)} a`)];
  const onTriggerKey = (key: MegaKey, e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && mega === key)) {
      e.preventDefault();
      setMega(key);
      requestAnimationFrame(() => panelLinks(key)[0]?.focus());
    }
  };
  const onPanelKey = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !mega) return;
    const links = panelLinks(mega);
    const trigger = triggers.current[mega];
    if (e.shiftKey && e.target === links[0]) {
      e.preventDefault();
      trigger?.focus();
    } else if (!e.shiftKey && e.target === links[links.length - 1]) {
      const next = trigger?.closest("li")?.nextElementSibling?.querySelector<HTMLElement>("a, button");
      if (next) {
        e.preventDefault();
        closeMega();
        next.focus();
      }
    }
  };

  // Header tone and frosting (Wassim, 15 Nov 2026, like the reference): the tone follows the section 25 px below the
  // top of the screen (light sections are marked data-header-theme="light"; everything else is dark), and after
  // 96 px of scroll the header turns into frosted glass of that tone (app/globals.css). Transparent at the very top.
  const topRef = useRef<HTMLDivElement>(null);
  const [light, setLight] = useState(false);
  const [frosted, setFrosted] = useState(false);
  useEffect(() => {
    let raf = 0;
    const TONE_LINE = 25;
    const FROST_AFTER = 96;
    const check = () => {
      raf = 0;
      const onLight = [...document.querySelectorAll<HTMLElement>('[data-header-theme="light"]')].some((el) => {
        const b = el.getBoundingClientRect();
        return b.top <= TONE_LINE && b.bottom > TONE_LINE;
      });
      setLight(onLight);
      setFrosted(window.scrollY > FROST_AFTER);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // focus inside the menu would fall to <body> once it is hidden: back to the button that opened it
      if (document.getElementById(menuId)?.contains(document.activeElement)) menuBtnRef.current?.focus();
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, menuId]);

  return (
    <div
      ref={topRef}
      className="site-top"
      data-open={open || undefined}
      data-mega={mega ?? undefined}
      data-theme={light ? "light" : undefined}
      data-frosted={frosted || undefined}
      onPointerLeave={(e) => e.pointerType === "mouse" && later(() => setMega(null), 180)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeMega();
      }}
    >
      <header className="site-header">
        {/* Official CITIX › MENA logo from citixmena.com (media/brand/_download_2026-11-15/SOURCE.md).
            Brand rules: never stretched (height set, width follows), never bottom-right, clear space = the X. */}
        <Link href={`/${p.lang}`} className="site-name">
          <img className="logo-light" src={`${BASE_PATH}/media/brand/citix-logo-white.png`} alt={p.siteName} width={934} height={280} />
          {/* Brand book "black / red" version for light sections: made from the official file by turning only its
              white pixels black (red X and chevron untouched). */}
          <img
            className="logo-dark"
            src={`${BASE_PATH}/media/brand/citix-logo-black.png`}
            alt=""
            aria-hidden="true"
            width={934}
            height={280}
          />
        </Link>
        <nav className="site-nav" aria-label={p.navLabel}>
          <ul>
            {p.nav.map((n) => {
              const m = n.menu;
              return m ? (
                <li key={n.label} onPointerEnter={(e) => e.pointerType === "mouse" && hoverOpen(m.key)}>
                  <button
                    type="button"
                    ref={(el) => {
                      triggers.current[m.key] = el;
                    }}
                    className="nav-trigger"
                    aria-expanded={mega === m.key}
                    aria-controls={`${megaId}-${m.key}`}
                    onFocus={() => setWarm(true)}
                    onKeyDown={(e) => onTriggerKey(m.key, e)}
                    onClick={() => setMega((cur) => (cur === m.key ? null : m.key))}
                  >
                    {n.label}
                  </button>
                </li>
              ) : (
                <li key={n.label} onPointerEnter={(e) => e.pointerType === "mouse" && later(() => setMega(null), 120)}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="header-actions">
          {/* a same-page target (the Tom page's "#contact") is a plain link, so the contact section can catch the click */}
          {p.getInTouch.href.startsWith("#") ? (
            <a className="btn-outline" href={p.getInTouch.href}>
              {p.getInTouch.label}
              <Arrow />
            </a>
          ) : (
            <Link className="btn-outline" href={p.getInTouch.href}>
              {p.getInTouch.label}
              <Arrow />
            </Link>
          )}
          <Link className="lang-switch" href={p.langSwitch.href} hrefLang={p.langSwitch.hrefLang}>
            {p.langSwitch.label}
          </Link>
          <button
            type="button"
            ref={menuBtnRef}
            className="menu-btn"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? p.menuClose : p.menuOpen}
            onClick={() => setOpen((o) => !o)}
          >
            {/* icon style A (17 Nov 2026): two lines, crossing into an X when open (app/globals.css) */}
            <svg viewBox="0 0 16 14" width="16" height="14" aria-hidden="true">
              <path className="menu-line menu-line-1" d="M1 4.75h14" stroke="currentColor" strokeWidth="1.5" />
              <path className="menu-line menu-line-2" d="M1 9.25h14" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      </header>
      <div
        className="mega"
        onPointerEnter={(e) => e.pointerType === "mouse" && window.clearTimeout(timer.current)}
        onKeyDown={onPanelKey}
      >
        {p.nav.map(
          (n) =>
            n.menu && (
              <MegaMenu
                key={n.menu.key}
                id={`${megaId}-${n.menu.key}`}
                menuKey={n.menu.key}
                data={n.menu.data}
                href={n.href}
                rtl={p.lang === "ar"}
                open={mega === n.menu.key}
                warm={warm}
                onNavigate={closeMega}
              />
            ),
        )}
      </div>
      <div id={menuId} className="mobile-menu" hidden={!open}>
        <ul>
          {p.nav.map((n) => (
            <li key={n.label}>
              {n.menu ? (
                <details className="mobile-group">
                  <summary>{n.label}</summary>
                  <ul>
                    {n.menu.data.columns
                      .flatMap((c) => c.items)
                      .map((item) => (
                        <li key={item.id}>
                          <Link href={itemHref(n.menu!.key, n.href, item.id)} onClick={() => setOpen(false)}>
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    <li>
                      <Link className="mobile-all" href={n.href} onClick={() => setOpen(false)}>
                        {n.menu.data.feature.cta}
                      </Link>
                    </li>
                  </ul>
                </details>
              ) : (
                <Link href={n.href} onClick={() => setOpen(false)}>
                  {n.label}
                </Link>
              )}
            </li>
          ))}
          <li>
            <Link href={p.langSwitch.href} hrefLang={p.langSwitch.hrefLang}>
              {p.langSwitch.label}
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
