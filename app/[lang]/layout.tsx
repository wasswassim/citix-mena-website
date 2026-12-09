import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { dictionaries, dir, isLocale, locales } from "@/lib/i18n";
import "../globals.css";
import { BASE_PATH } from "@/lib/base-path";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#000000", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = dictionaries[lang];
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: `/${lang}`, languages: { en: "/en", ar: "/ar", "x-default": "/en" } },
  };
}

/**
 * Gilroy (Wassim, 21 Nov 2026): the six weights the site uses, built as WOFF2 by scripts/build-fonts.py into
 * public/fonts/gilroy/ and committed since 9 Dec 2026 so the GitHub Pages site shows them (Wassim: the repo is public
 * only for the CEO's review). Declared here rather than in app/globals.css so the paths get the site's prefix.
 * Latin only; if a file is missing the stack falls back to Century Gothic.
 */
const GILROY_RANGE = "U+0000-00FF, U+0100-017F, U+2000-206F, U+20A0-20CF, U+2190-21FF, U+2122, U+2212";
const GILROY_CSS = [300, 400, 500, 600, 700, 800]
  .map(
    (w) =>
      `@font-face{font-family:"Gilroy";font-style:normal;font-weight:${w};font-display:swap;` +
      `src:url("${BASE_PATH}/fonts/gilroy/gilroy-${w}.woff2") format("woff2");unicode-range:${GILROY_RANGE}}`,
  )
  .join("");

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} dir={dir(lang)} suppressHydrationWarning>
      <head>
        {/* Gilroy: the body (Light) and heading (ExtraBold) weights load first; the other four on demand */}
        <link rel="preload" href={`${BASE_PATH}/fonts/gilroy/gilroy-300.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href={`${BASE_PATH}/fonts/gilroy/gilroy-800.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: GILROY_CSS }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
