import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductCollage from "@/components/ProductCollage";
import SiteShell from "@/components/SiteShell";
import { dictionaries, isLocale } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    ...dictionaries[lang].collage.meta,
    alternates: {
      canonical: `/${lang}/products`,
      languages: { en: "/en/products", ar: "/ar/products", "x-default": "/en/products" },
    },
  };
}

export default async function ProductsPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  const c = t.collage;
  return (
    <SiteShell lang={lang} path="/products">
      <main id="main" tabIndex={-1}>
        <ProductCollage
          title={c.title}
          sub={c.sub}
          open={c.open}
          close={c.close}
          prev={c.prev}
          next={c.next}
          quote={c.quote}
          pause={t.landowners.pause}
          play={t.landowners.play}
          quoteHref={`/${lang}/coming-soon`}
          items={c.items}
        />
      </main>
    </SiteShell>
  );
}
