import Link from "next/link";
import type { ReactNode } from "react";
import Arrow from "@/components/Arrow";
import type { MegaKey, MegaMenuData } from "@/lib/i18n";
import { BASE_PATH } from "@/lib/base-path";

/**
 * Mega menu panels (Wassim, 21 Nov 2026), modelled on the bluesqx.com drop-down (structure and motion studied, code
 * and assets our own): a light frame drops under the header with a dark feature card on the start side and white
 * column cards of sub-pages, each with a thumbnail or an icon. Panels crossfade when moving between menu buttons
 * (app/globals.css, .mega). Open/close state lives in components/SiteHeader.tsx.
 * Media: one image of its own per feature card (media/web/menu); tiles reuse the product posters and project images,
 * and those without a photo get a line icon (no invented product imagery for Smart Pillar, Simba, Citix OS or
 * Oman Oil).
 */

const FEATURE: Record<MegaKey, string> = {
  solutions: `${BASE_PATH}/media/menu/solutions.webp`,
  smartboards: `${BASE_PATH}/media/menu/smartboards.webp`,
  projects: `${BASE_PATH}/media/menu/projects.webp`,
  about: `${BASE_PATH}/media/menu/about.webp`,
  news: `${BASE_PATH}/media/menu/news.webp`,
};

/* Arabic versions with the subject on the left, clear of the title */
const FEATURE_RTL: Partial<Record<MegaKey, string>> = {
  solutions: `${BASE_PATH}/media/menu/solutions-rtl.webp`,
  smartboards: `${BASE_PATH}/media/menu/smartboards-rtl.webp`,
  news: `${BASE_PATH}/media/menu/news-rtl.webp`,
};

const THUMB: Record<string, string> = {
  tom: `${BASE_PATH}/media/products/tom-poster-600.webp`,
  jerry: `${BASE_PATH}/media/products/jerry-poster-600.webp`,
  jumbo: `${BASE_PATH}/media/products/jumbo-poster-800.webp`,
  baloo: `${BASE_PATH}/media/products/baloo-poster-600.webp`,
  "p-sharjah": `${BASE_PATH}/media/projects/sharjah-skyline.webp`,
  "p-majaz": `${BASE_PATH}/media/projects/majaz-heera.webp`,
  "p-mamsha": `${BASE_PATH}/media/projects/al-mamsha.webp`,
  "p-06mall": `${BASE_PATH}/media/projects/06-mall.webp`,
  "p-chamber": `${BASE_PATH}/media/projects/chamber.webp`,
  "p-jumbo": `${BASE_PATH}/media/projects/jumbo.webp`,
  "p-baloo": `${BASE_PATH}/media/projects/baloo.webp`,
  "p-tom": `${BASE_PATH}/media/projects/tom.webp`,
};

// 24 × 24 line icons drawn for this site (stroke = currentColor)
const ICON: Record<string, ReactNode> = {
  blueportal: (
    <>
      <rect x="4" y="3" width="10" height="18" rx="1.5" />
      <path d="M21 8h-9M15 5l-3 3 3 3M12 16h9M18 13l3 3-3 3" />
    </>
  ),
  adaptive: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" />
    </>
  ),
  ar: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="1.5" />
      <path d="m12 8 3.2 1.8v3.9L12 15.5l-3.2-1.8V9.8L12 8ZM8.8 9.8 12 11.6l3.2-1.8M12 11.6v3.9" />
    </>
  ),
  threed: <path d="m12 2.5 8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2L12 2.5ZM3.5 7.2 12 12l8.5-4.8M12 12v9.5" />,
  hardware: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  software: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="M3 8h18M9.5 12 7 14.5 9.5 17M14.5 12 17 14.5 14.5 17" />
    </>
  ),
  ai: (
    <>
      <path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M5.5 12C7.3 8.8 9.5 7.5 12 7.5s4.7 1.3 6.5 4.5c-1.8 3.2-4 4.5-6.5 4.5s-4.7-1.3-6.5-4.5Z" />
    </>
  ),
  smartcity: <path d="M3 21h18M5 21V10l5-3v14M10 21V4l6 3v14M16 21v-9l3 1.5V21" />,
  blockchain: (
    <>
      <rect x="2.5" y="8.5" width="7" height="7" rx="1" />
      <rect x="14.5" y="8.5" width="7" height="7" rx="1" />
      <path d="M9.5 12h5" />
    </>
  ),
  vpn: (
    <>
      <path d="M12 2.5 4 5.5V11c0 5 3.4 9 8 10.5 4.6-1.5 8-5.5 8-10.5V5.5l-8-3Z" />
      <rect x="9" y="11" width="6" height="5" rx="0.8" />
      <path d="M10.2 11V9.5a1.8 1.8 0 0 1 3.6 0V11" />
    </>
  ),
  pillar: (
    <>
      <rect x="8" y="2.5" width="8" height="16" rx="1" />
      <path d="M8 8h8M12 18.5V21.5M7 21.5h10" />
    </>
  ),
  simba: <path d="M12 6v14M12 6 3 8.5v11L12 20M12 6l9 2.5v11L12 20" />,
  citixos: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1" />
      <path d="M15 17.25h4.5M17.25 15v4.5" />
    </>
  ),
  "p-oman": (
    <>
      <path d="M12 21.5s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  about: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20.5c.6-3.6 3.2-6 6.5-6s5.9 2.4 6.5 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M17.5 14.5c2.2.3 3.6 2.4 4 5" />
    </>
  ),
  investors: <path d="M3 21h18M3 17l5-5 4 3 8-8M15 7h5v5" />,
  partners: (
    <>
      <circle cx="9" cy="12" r="6" />
      <circle cx="15" cy="12" r="6" />
    </>
  ),
  press: (
    <>
      <path d="M4 10v4h3l9 4.5v-13L7 10H4ZM7.5 14l1.5 6h3l-1.2-4.4" />
      <path d="M19 9.5a4 4 0 0 1 0 5" />
    </>
  ),
  stories: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="m3 16.5 5-5 4 4 3-3 6 5.5" />
      <circle cx="15.5" cy="8.5" r="1.5" />
    </>
  ),
};

type Props = {
  id: string;
  menuKey: MegaKey;
  data: MegaMenuData;
  href: string;
  rtl: boolean;
  open: boolean;
  warm: boolean; // images load only once a menu has been hovered or focused
  onNavigate: () => void;
};

/** Tom has its own page (26 Nov 2026); the other smartboards are cards on the products page for now; the other menus are "coming soon". */
export const itemHref = (menuKey: MegaKey, href: string, id: string) =>
  menuKey !== "smartboards" ? href : id === "tom" ? `${href}/tom` : `${href}#${id}`;

export default function MegaMenu({ id, menuKey, data, href, rtl, open, warm, onNavigate }: Props) {
  return (
    <div id={id} className="mega-panel" data-menu={menuKey} data-open={open || undefined} aria-hidden={!open}>
      <Link href={href} className="mega-feature" onClick={onNavigate} tabIndex={open ? undefined : -1}>
        {warm && (
          <img src={(rtl && FEATURE_RTL[menuKey]) || FEATURE[menuKey]} alt="" loading="lazy" decoding="async" />
        )}
        <span className="mega-feature-title">{data.feature.title}</span>
        <span className="btn-outline mega-feature-cta">
          {data.feature.cta}
          <Arrow />
        </span>
      </Link>
      {data.columns.map((col) => (
        <div className="mega-col" key={col.title}>
          <p className="mega-col-title">{col.title}</p>
          <ul>
            {col.items.map((item) => (
              <li key={item.id}>
                <Link href={itemHref(menuKey, href, item.id)} className="mega-item" onClick={onNavigate} tabIndex={open ? undefined : -1}>
                  {THUMB[item.id] ? (
                    <span className="mega-thumb">
                      {warm && <img src={THUMB[item.id]} alt="" loading="lazy" decoding="async" />}
                    </span>
                  ) : (
                    <span className="mega-thumb mega-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="24" height="24">
                        {ICON[item.id]}
                      </svg>
                    </span>
                  )}
                  <span className="mega-item-text">
                    <span className="mega-item-label">{item.label}</span>
                    <span className="mega-item-sub">{item.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
