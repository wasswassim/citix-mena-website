import type { Locale } from "@/lib/i18n";
import type { ProductId } from "@/lib/products";

/**
 * Where a product's "Learn more" goes (Wassim, 30 Nov 2026: the homepage product cards and the products page lead to
 * the product's own page). Only Tom has a page so far; the others go to the coming-soon page until theirs are built.
 */
const PAGES: Partial<Record<ProductId, string>> = { tom: "/products/tom" };

export const productHref = (lang: Locale, id: ProductId) => `/${lang}${PAGES[id] ?? "/coming-soon"}`;
