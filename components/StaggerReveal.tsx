"use client";

import { useEffect } from "react";

/**
 * Apple's staggered fade-in (Wassim, 29 Nov 2026), studied on apple.com/macbook-pro/proled-xdr-display (their
 * StaggeredFadeIn settings, code our own): when a group's top reaches 85 % of the screen height, its items rise 30 px
 * and fade in, one after another 0.15 s apart (rise 0.7 s, fade 0.9 s, ease-in-out), once.
 *
 * Mounted once per page. A group is any [data-stagger] element; its items are its direct children, or, with
 * data-stagger-deep, the elements marked [data-stagger-item]. app/globals.css hides the items only while
 * html[data-motion="ok"] (motion allowed and JavaScript on) and the group has no data-in, so nothing stays hidden
 * without JavaScript or with reduced motion.
 */
export default function StaggerReveal() {
  useEffect(() => {
    const groups = [
      ...document.querySelectorAll<HTMLElement>("[data-stagger]"),
    ];
    for (const g of groups) {
      const items = g.hasAttribute("data-stagger-deep")
        ? g.querySelectorAll<HTMLElement>("[data-stagger-item]")
        : g.children;
      [...items].forEach((it, i) =>
        (it as HTMLElement).style.setProperty("--si", String(i)),
      );
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    groups.forEach((g) => io.observe(g));
    return () => io.disconnect();
  }, []);
  return null;
}
