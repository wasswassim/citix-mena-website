import Link from "next/link";
import { notFound } from "next/navigation";
import AboutStatement from "@/components/AboutStatement";
import Arrow from "@/components/Arrow";
import CompanyFacts from "@/components/CompanyFacts";
import ContactCTA from "@/components/ContactCTA";
import HeroLoop from "@/components/HeroLoop";
import HowWeWork from "@/components/HowWeWork";
import NetworkSection from "@/components/NetworkSection";
import ProductCards from "@/components/ProductCards";
import ProjectTunnel from "@/components/ProjectTunnel";
import SiteLoader from "@/components/SiteLoader";
import SiteShell from "@/components/SiteShell";
import TrustedMarquee from "@/components/TrustedMarquee";
import CtaWithMarquee from "@/components/ui/cta-with-marquee";
import { TextWordFlip } from "@/components/ui/text-word-flip";
import { dictionaries, isLocale } from "@/lib/i18n";
import { LOADER_SCRIPT } from "@/lib/loader";
import { productHref } from "@/lib/routes";
import { BASE_PATH } from "@/lib/base-path";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  const soon = `/${lang}/coming-soon`;
  const owners = t.landowners;
  const ownerPicture = (file: string, alt: keyof typeof owners.alts) => ({
    src: `${BASE_PATH}/media/landowners/${file}.webp`,
    alt: owners.alts[alt],
  });

  return (
    <>
      {/* Loading screen (17 Nov 2026): the pre-paint script decides whether it plays (once per session). */}
      <script dangerouslySetInnerHTML={{ __html: LOADER_SCRIPT }} />
      <SiteLoader label={t.siteName} />
      <SiteShell lang={lang}>
        <main id="main" tabIndex={-1}>
          {/* Hero: the Tom loop (26 Nov 2026) + flat 50% overlay, H1 top-start, CTAs bottom-end,
              trusted-by marquee at the bottom. */}
          <section className="hero" aria-labelledby="hero-title">
            <HeroLoop alt={t.hero.imageAlt} />
            <div className="hero-overlay" aria-hidden="true" />

            <div className="hero-title-wrap">
              <h1 id="hero-title" className="hero-title">
                <span className="hero-line">{t.hero.line1}</span> <span className="hero-line">{t.hero.line2}</span>
              </h1>
            </div>

            {/* Ecosystem (Wassim, 17 Nov 2026): one line whose last word flips through the platform's parts, level with
                the buttons. The full list stays in the HTML for readers and crawlers. */}
            <div className="hero-flip">
              <p className="hero-flip-line">
                <span className="hero-flip-lead">{t.ecosystem.lead}</span>{" "}
                <TextWordFlip words={t.ecosystem.cards.map((c) => c.title)} className="hero-flip-word" />
              </p>
              <ul className="sr-only">
                {t.ecosystem.cards.map((c) => (
                  <li key={c.title}>
                    {c.title}: {c.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="hero-ctas">
              <Link className="btn-outline" href={soon}>
                {t.hero.ctaSolutions}
                <Arrow />
              </Link>
              <Link className="btn-outline" href={soon}>
                {t.hero.ctaProject}
                <Arrow />
              </Link>
            </div>

            <TrustedMarquee label={t.hero.trusted} />
          </section>

          <CompanyFacts title={t.facts.title} facts={t.facts.items} />

          <AboutStatement
            title={t.about.title}
            paragraphs={t.about.paragraphs}
            ctaLine={t.about.ctaLine}
            cta={t.about.cta}
            href={soon}
          />

          <NetworkSection {...t.network} />

          <ProductCards
            title={t.products.title}
            sub={t.products.sub}
            cta={t.products.cta}
            all={t.products.all}
            href={`/${lang}/products`}
            cardHrefs={(["jumbo", "baloo", "tom", "jerry"] as const).map((id) => productHref(lang, id))}
            cards={t.products.cards}
          />

          {/* Projects (17 Nov 2026): cards fly out of a tunnel as the page scrolls (idea from the bluesqx experience
              section, motion from the 21st.dev Perspective Tunnel Hero, both rebuilt in our code). */}
          <ProjectTunnel {...t.projects} />

          {/* How we work (v3, 21 Nov 2026): the four steps from the company documents, laid out and animated after
              trionn.com/services (pinned line-drawing timeline, closed by black blinds). It opens on the tunnel's white. */}
          <HowWeWork {...t.how} rtl={lang === "ar"} />

          {/* Landowners (25 Nov 2026): the 21st.dev CTA with marquee Wassim sent, rebuilt without Tailwind; it fades in on
              the black left by How we work's blinds. The button leads to the contact section. */}
          <CtaWithMarquee
            eyebrow={owners.eyebrow}
            title={owners.title}
            lines={owners.lines}
            cta={owners.cta}
            href="#contact"
            pause={owners.pause}
            play={owners.play}
            rtl={lang === "ar"}
            rows={[
              [
                ownerPicture("baloo", "baloo"),
                ownerPicture("pillar-traffic", "pillarTraffic"),
                ownerPicture("tom-yas-day", "tomDay"),
                ownerPicture("pillar-night", "pillarNight"),
              ],
              [
                ownerPicture("jumbo", "jumbo"),
                ownerPicture("pillar-sunset", "pillarSunset"),
                ownerPicture("tom-yas-night", "tomNight"),
                ownerPicture("pillar-station", "pillarStation"),
              ],
            ]}
          />

          {/* Contact (21 Nov 2026): "Let's work together" (rebuilt from 21st.dev) with a call button and an email
              button that opens the form; the form is not connected to a backend yet. */}
          <ContactCTA {...t.cta} callHref={soon} />
        </main>
      </SiteShell>
    </>
  );
}
