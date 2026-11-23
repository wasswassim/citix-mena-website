import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { notFoundCopy } from "@/lib/notFoundCopy";
import { isLocale } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${notFoundCopy[isLocale(lang) ? lang : "en"].title} | CITIX MENA`, alternates: null };
}

// any address without a page of its own: the 404 page (app/[lang]/not-found.tsx)
export default function Missing() {
  notFound();
}
