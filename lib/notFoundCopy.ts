import type { Locale } from "@/lib/i18n";

// separate from lib/i18n.ts: the 404 page is a client component, so the whole dictionary would ship with it
export const notFoundCopy: Record<Locale, { title: string; body: string; back: string }> = {
  en: { title: "Page not found", body: "The link may be old or incorrect.", back: "Back to the homepage" },
  ar: { title: "الصفحة غير موجودة", body: "قد يكون الرابط قديماً أو غير صحيح.", back: "العودة إلى الصفحة الرئيسية" },
};
