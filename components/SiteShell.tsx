import type { ReactNode } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { dictionaries, type Locale } from "@/lib/i18n";

/**
 * Header and footer around a page. `path` is the page's address after the language ("" for the homepage).
 * `quoteHref` points the header's "Get a quote" somewhere else, e.g. the Tom page's own contact section ("#contact").
 */
export default function SiteShell({
  lang,
  path = "",
  quoteHref,
  children,
}: {
  lang: Locale;
  path?: string;
  quoteHref?: string;
  children: ReactNode;
}) {
  const t = dictionaries[lang];
  const soon = `/${lang}/coming-soon`;
  const langSwitch = {
    label: t.langSwitch.label,
    href: t.langSwitch.href + path,
    hrefLang: lang === "en" ? "ar" : "en",
  };
  return (
    <>
      <SiteHeader
        lang={lang}
        siteName={t.siteName}
        nav={[
          ...(["solutions", "smartboards", "projects", "about", "news"] as const).map((key) => ({
            label: t.header.nav[key],
            href: key === "smartboards" ? `/${lang}/products` : soon,
            menu: { key, data: t.header.mega[key] },
          })),
          { label: t.header.nav.contact, href: soon },
        ]}
        getInTouch={{ label: t.header.getInTouch, href: quoteHref ?? soon }}
        langSwitch={langSwitch}
        menuOpen={t.header.menuOpen}
        menuClose={t.header.menuClose}
        navLabel={t.header.navLabel}
      />
      {children}
      <SiteFooter lang={lang} siteName={t.siteName} {...t.footer} href={soon} langSwitch={langSwitch} />
    </>
  );
}
