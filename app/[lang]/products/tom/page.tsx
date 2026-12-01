import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Arrow from "@/components/Arrow";
import ContactCTA from "@/components/ContactCTA";
import GlowStat from "@/components/GlowStat";
import HowWeWork from "@/components/HowWeWork";
import MockCarousel, {
  type CarouselCard,
  type MockSpec,
} from "@/components/MockCarousel";
import ScrollFilm, { type FilmBeat } from "@/components/ScrollFilm";
import OsDashboard from "@/components/OsDashboard";
import SiteShell from "@/components/SiteShell";
import StaggerReveal from "@/components/StaggerReveal";
import TomMock from "@/components/TomMock";
import TomLoader from "@/components/TomLoader";
import TomNetworkMap from "@/components/TomNetworkMap";
import TrustedMarquee from "@/components/TrustedMarquee";
import VideoDialog from "@/components/VideoDialog";
import { CoverflowCarousel } from "@/components/ui/coverflow-carousel";
import { dictionaries, isLocale, type TomWidgetId } from "@/lib/i18n";
import { LOADER_SCRIPT } from "@/lib/loader";
import "./tom.css";
import { BASE_PATH } from "@/lib/base-path";

/**
 * Tom product page (Wassim, 26 Nov 2026), modelled on the funnel of Apple's MacBook Pro page but selling what clients
 * get. All black (the homepage's #000), site branding unchanged.
 *  1 opening story (Blender, scrubbed, snapping like the 21st.dev Sticky Content Wrapper): the first frame, then Tom on
 *    the left and the AI camera, AI analytics, the heat widget and the ad on the right; the screen plays the company's
 *    own video (sales deck slide 40)
 *  Then, in Wassim's order (v3, 29 Nov 2026), built from the sales deck's own Tom mockups (scripts/tom_page_mockups.py):
 *  2 the homepage's trusted-by logo strip  3 relevant ads, an Apple-style card carousel (slides 36-37)  4 the real
 *  widgets from Figma in the 21st.dev coverflow  5 custom widget carousel (47-48)  6 the ad formats (32)  7 BluePortal
 *  (44-45)  8 how a campaign runs, animated like the homepage's How we work (55, 64)  9 proven attention, the +53%
 *  lighting up like Apple's "PROLED XDR" (9)  10 the city zoom-out (Blender, scrubbed) and the logo strip again
 *  11 dynamic creative carousel (39-42)  12 analytics (30-31)  13 Tom vs a standard billboard (10)  14 where Tom runs,
 *  a live map of the networks (23-25)  15 the homepage's contact section with this page's words.
 * Calls to action (Wassim, 30 Nov 2026), placed the way Apple's product pages place theirs: the header's "Get a quote"
 * stays on screen (Apple's sticky Buy), a quote button in the opening and "Watch the video" right after it, short text
 * links at the end of a few feature sections, and a quote button with a call link after the comparison. Every one of
 * them is a link to #contact, which scrolls to the contact section and opens its Call and Email buttons
 * (components/ContactCTA.tsx).
 * Films: scripts/tom_page_screen.py + scripts/tom_page_blender.py, frames in media/web/tom/{open,zoom}.
 */
type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    ...dictionaries[lang].tomPage.meta,
    alternates: {
      canonical: `/${lang}/products/tom`,
      languages: {
        en: "/en/products/tom",
        ar: "/ar/products/tom",
        "x-default": "/en/products/tom",
      },
    },
  };
}

// the Figma widgets in coverflow order (media/web/tom/widgets, scripts/tom_page_mockups.py)
const WIDGETS: [TomWidgetId, string][] = [
  ["weatherDay", "weather_day"],
  ["heat", "heat"],
  ["street", "street"],
  ["air", "air"],
  ["seatbelt", "seatbelt"],
  ["landmark", "landmark"],
  ["headlights", "headlights"],
  ["weatherNight", "weather_night"],
];

// the deck's mockups of each carousel, card by card (media/web/tom/mock)
const RELEVANT: MockSpec[][] = [
  [{ video: "relevant-supermarket" }],
  [{ video: "relevant-seatbelt" }],
  [{ video: "relevant-atm" }],
  [{ video: "relevant-gym" }],
];
const CUSTOM: MockSpec[][] = [
  [{ video: "custom-navigation" }],
  [{ video: "custom-countdown" }],
];
const DYNAMIC: MockSpec[][] = [
  [{ video: "dco-heat" }],
  [{ video: "dco-day" }, { video: "dco-night" }],
  [{ picture: "holiday-a" }, { picture: "holiday-b" }],
];
const FORMATS = ["format-standard", "format-bluemagic", "format-spacecake"];
const PORTAL = ["portal-data", "portal-countdown", "portal-live"];

const withMocks = (
  cards: { title: string; text: string; alt: string }[],
  mocks: MockSpec[][],
): CarouselCard[] => cards.map((c, i) => ({ ...c, mocks: mocks[i] ?? [] }));

function Check({ yes, label }: { yes: boolean; label: string }) {
  return (
    <span
      className={yes ? "tp-mark tp-yes" : "tp-mark tp-no"}
      role="img"
      aria-label={label}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        {yes ? (
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        ) : (
          <path d="M7 7l10 10M17 7 7 17" />
        )}
      </svg>
    </span>
  );
}

export default async function TomPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang].tomPage;
  const home = dictionaries[lang];
  const trustedLabel = home.hero.trusted;
  const rtl = lang === "ar";
  const soon = `/${lang}/coming-soon`;
  // The opening story: the first frame with the title on the left, then Tom moves to the left half and four steps
  // follow on the right, each held at a snap point (STEP apart) with the film frame Blender framed for it.
  // The film is never mirrored (the logo on the cap would read backwards), so in Arabic the sides stay physical too.
  const OPEN_COUNT = 240; // frames of the opening film (scripts/tom_page_blender.py)
  const STEP = 1 / t.film.steps.length;
  const left = rtl ? "end" : "start";
  const right = rtl ? "start" : "end";
  // callout lines (anchor keys written by the render): only the AI camera step points at the lens (Wassim, 30 Nov
  // 2026); the other steps show what they describe in full
  const POINTS: (string[] | undefined)[] = [["lens"]];
  const opening: FilmBeat[] = [
    {
      from: -0.45 * STEP,
      to: 0.45 * STEP,
      side: left,
      still: 0,
      enter: false,
      content: (
        <>
          <h1 className="tp-title">{t.film.title}</h1>
          <p className="tp-lead">{t.film.lead}</p>
          <a className="btn-outline tp-hero-cta" href="#contact">
            {t.actions.quote}
            <Arrow />
          </a>
        </>
      ),
    },
    ...t.film.steps.map((s, i): FilmBeat => ({
      from: (i + 0.55) * STEP,
      to: (i + 1.45) * STEP,
      side: right,
      points: POINTS[i],
      still: Math.min(
        OPEN_COUNT - 1,
        Math.round((i + 1) * STEP * (OPEN_COUNT - 1)),
      ),
      exit: i < t.film.steps.length - 1,
      content: (
        <>
          <p className="tp-beat-eyebrow">{s.eyebrow}</p>
          <h2 className="tp-beat-title">{s.title}</h2>
          <p className="tp-beat-text">{s.text}</p>
          {s.list && (
            <ul className="tp-beat-list">
              {s.list.map((li) => (
                <li key={li}>{li}</li>
              ))}
            </ul>
          )}
        </>
      ),
    })),
  ];

  // the zoom-out keeps only its closing line (Wassim, 29 Nov 2026)
  const zoom: FilmBeat[] = [
    {
      from: 0.62,
      to: 1,
      side: "start",
      still: 95,
      exit: false,
      content: (
        <>
          <h2 className="tp-beat-title">{t.zoom.endTitle}</h2>
          <p className="tp-beat-text">{t.zoom.endText}</p>
        </>
      ),
    },
  ];

  return (
    <>
      {/* loading screen and scroll animation switch before paint (lib/loader.ts), as on the homepage */}
      <script dangerouslySetInnerHTML={{ __html: LOADER_SCRIPT }} />
      <TomLoader />
      <SiteShell lang={lang} path="/products/tom" quoteHref="#contact">
        <main id="main" tabIndex={-1} className="tp">
          <ScrollFilm
            id="tom-film"
            base={`${BASE_PATH}/media/tom/open/`}
            count={OPEN_COUNT}
            screens={6}
            poster={0}
            beats={opening}
            rtl={rtl}
            priority
            motion="rise"
            snap={Array.from(
              { length: t.film.steps.length + 1 },
              (_, i) => i * STEP,
            )}
            cue={t.film.scroll}
          />

          <section className="tp-trusted" aria-label={trustedLabel}>
            <TrustedMarquee label={trustedLabel} className="trusted" />
          </section>

          <section
            className="tp-section tp-center tp-moments"
            aria-labelledby="tp-moments-title"
            data-stagger
          >
            <p className="tp-eyebrow">{t.moments.eyebrow}</p>
            <h2 id="tp-moments-title" className="tp-h2">
              {t.moments.title}
            </h2>
            <p className="tp-sub">{t.moments.sub}</p>
            {/* the new Tom's teaser, "Coming soon to Sharjah" (the company's own film, Motion_3D/TOM.mp4) */}
            <div className="tp-watch">
              <VideoDialog
                label={t.actions.watch}
                title={t.actions.video}
                close={t.actions.close}
                alt={t.actions.videoAlt}
                poster={`${BASE_PATH}/media/tom/teaser/tom-teaser-poster.webp`}
                ratio={9 / 16}
                sources={[
                  { src: `${BASE_PATH}/media/tom/teaser/tom-teaser.mp4`, type: "video/mp4" },
                  { src: `${BASE_PATH}/media/tom/teaser/tom-teaser.webm`, type: "video/webm" },
                ]}
              />
            </div>
            <MockCarousel
              id="tp-relevant-cards"
              label={t.moments.eyebrow}
              cards={withMocks(t.moments.cards, RELEVANT)}
              labels={t.carousel}
            />
          </section>

          <section
            className="tp-section tp-center tp-widgets"
            aria-labelledby="tp-widgets-title"
            data-stagger
          >
            <p className="tp-eyebrow">{t.widgets.eyebrow}</p>
            <h2 id="tp-widgets-title" className="tp-h2">
              {t.widgets.title}
            </h2>
            <p className="tp-sub">{t.widgets.sub}</p>
            <CoverflowCarousel
              className="tp-coverflow"
              slides={WIDGETS.map(([id, file]) => ({
                src: `${BASE_PATH}/media/tom/widgets/${file}.webp`,
                alt: t.widgets.items[id].name,
                title: t.widgets.items[id].name,
                subtitle: t.widgets.items[id].text,
              }))}
              cardWidth="clamp(170px, 19vw, 288px)"
              aspect={1.5}
              fit="contain"
              rotate={40}
              fade={0.14}
              showCaption
              showPagination
              showNavigation
              label={t.widgets.eyebrow}
              prevLabel={t.widgets.prev}
              nextLabel={t.widgets.next}
              ofLabel={t.carousel.slide}
              goToLabel={t.carousel.goTo}
            />
            <p className="tp-note">{t.widgets.more}</p>
          </section>

          <section
            className="tp-section tp-center tp-custom"
            aria-labelledby="tp-custom-title"
            data-stagger
          >
            <p className="tp-eyebrow">{t.custom.eyebrow}</p>
            <h2 id="tp-custom-title" className="tp-h2">
              {t.custom.title}
            </h2>
            <p className="tp-sub">{t.custom.sub}</p>
            <MockCarousel
              id="tp-custom-cards"
              label={t.custom.eyebrow}
              cards={withMocks(t.custom.cards, CUSTOM)}
              labels={t.carousel}
            />
            <p className="tp-note">{t.custom.note}</p>
          </section>

          {/* ad formats: the text on the left, the mockups on the right (Wassim, 30 Nov 2026) */}
          <section
            className="tp-section tp-duo tp-formats"
            aria-labelledby="tp-formats-title"
          >
            <div className="tp-duo-text" data-stagger>
              <p className="tp-eyebrow">{t.formats.eyebrow}</p>
              <h2 id="tp-formats-title" className="tp-h2">
                {t.formats.title}
              </h2>
              <p className="tp-sub">{t.formats.sub}</p>
              <a className="tp-link" href="#contact">
                {t.actions.formats}
                <Arrow />
              </a>
            </div>
            <ul className="tp-trio" data-stagger>
              {t.formats.items.slice(0, FORMATS.length).map((f, i) => (
                <li key={f.name} className="tp-trio-item">
                  <TomMock video={FORMATS[i]} alt={f.alt} />
                  <h3>
                    {f.name} <span className="tp-format-share">{f.share}%</span>
                  </h3>
                  <p>{f.text}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* BluePortal: the opposite, the mockups on the left and the text on the right */}
          <section
            className="tp-section tp-duo tp-duo-flip tp-portal"
            aria-labelledby="tp-portal-title"
          >
            <div className="tp-duo-text" data-stagger>
              <p className="tp-eyebrow">{t.portal.eyebrow}</p>
              <h2 id="tp-portal-title" className="tp-h2">
                {t.portal.title}
              </h2>
              <p className="tp-sub">{t.portal.sub}</p>
            </div>
            <ul className="tp-trio" data-stagger>
              {t.portal.items.slice(0, PORTAL.length).map((it, i) => (
                <li key={it.name} className="tp-trio-item">
                  <TomMock video={PORTAL[i]} alt={it.alt} />
                  <h3>{it.name}</h3>
                  <p>{it.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <HowWeWork
            {...t.process}
            stepLabel={home.how.stepLabel}
            rtl={rtl}
            variant="tom"
          />

          <GlowStat
            titleId="tp-attention-title"
            eyebrow={t.attention.eyebrow}
            value="+53%"
            label={t.attention.label}
            habit={t.attention.habit}
            note={t.attention.note}
          />

          <ScrollFilm
            id="tom-zoom"
            base={`${BASE_PATH}/media/tom/zoom/`}
            count={96}
            screens={3}
            poster={0}
            beats={zoom}
            rtl={rtl}
            pixels={0.16}
          />

          <section className="tp-trusted" aria-label={trustedLabel}>
            <TrustedMarquee label={trustedLabel} className="trusted" />
          </section>

          <section
            className="tp-section tp-center tp-dynamic"
            aria-labelledby="tp-dynamic-title"
            data-stagger
          >
            <p className="tp-eyebrow">{t.dynamic.eyebrow}</p>
            <h2 id="tp-dynamic-title" className="tp-h2">
              {t.dynamic.title}
            </h2>
            <p className="tp-sub">{t.dynamic.sub}</p>
            <MockCarousel
              id="tp-dynamic-cards"
              label={t.dynamic.eyebrow}
              cards={withMocks(t.dynamic.cards, DYNAMIC)}
              labels={t.carousel}
            />
          </section>

          <section
            className="tp-section tp-analytics"
            aria-labelledby="tp-analytics-title"
          >
            <div className="tp-split" data-stagger data-stagger-deep>
              <div>
                <p className="tp-eyebrow" data-stagger-item>
                  {t.analytics.eyebrow}
                </p>
                <h2 id="tp-analytics-title" className="tp-h2" data-stagger-item>
                  {t.analytics.title}
                </h2>
                <p className="tp-sub" data-stagger-item>
                  {t.analytics.text}
                </p>
                <ul className="tp-points">
                  {t.analytics.points.map((p) => (
                    <li key={p} data-stagger-item>
                      {p}
                    </li>
                  ))}
                </ul>
                <a className="tp-link" href="#contact" data-stagger-item>
                  {t.actions.analytics}
                  <Arrow />
                </a>
              </div>
              <OsDashboard panel={t.analytics.panel} />
            </div>
          </section>

          <section
            className="tp-section tp-center tp-compare"
            aria-labelledby="tp-compare-title"
            data-stagger
          >
            <p className="tp-eyebrow">{t.compare.eyebrow}</p>
            <h2 id="tp-compare-title" className="tp-h2">
              {t.compare.title}
            </h2>
            <table className="tp-table">
              <thead>
                <tr>
                  <td />
                  <th scope="col">{t.compare.them}</th>
                  <th scope="col" className="tp-us">
                    {t.compare.us}
                  </th>
                </tr>
              </thead>
              <tbody>
                {t.compare.rows.map((r) => (
                  <tr key={r.topic}>
                    <th scope="row">{r.topic}</th>
                    <td>
                      <Check
                        yes={r.them}
                        label={r.them ? t.compare.yes : t.compare.no}
                      />
                    </td>
                    <td className="tp-us">
                      <Check
                        yes={r.us}
                        label={r.us ? t.compare.yes : t.compare.no}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="tp-note tp-compare-note">{t.compare.note}</p>
            <div className="tp-actions">
              <a className="btn-outline" href="#contact">
                {t.actions.quote}
                <Arrow />
              </a>
              <a className="tp-link" href="#contact">
                {t.actions.call}
                <Arrow />
              </a>
            </div>
          </section>

          <section
            className="tp-section tp-center tp-network"
            aria-labelledby="tp-network-title"
            data-stagger
          >
            <p className="tp-eyebrow">{t.network.eyebrow}</p>
            <h2 id="tp-network-title" className="tp-h2">
              {t.network.title}
            </h2>
            <p className="tp-sub">{t.network.sub}</p>
            <a className="tp-link" href="#contact">
              {t.actions.network}
              <Arrow />
            </a>
            <TomNetworkMap
              items={t.network.items}
              toms={t.network.toms}
              approx={t.network.approx}
              back={t.network.back}
              mapLabel={t.network.mapLabel}
              lang={lang}
            />
          </section>

          <StaggerReveal />

          <ContactCTA
            {...home.cta}
            title={t.cta.title}
            sub={t.cta.text}
            status={t.cta.spec}
            callHref={soon}
          />
        </main>
      </SiteShell>
    </>
  );
}
