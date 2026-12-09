/** Product ids in a module of their own, so a client component can use them without pulling both dictionaries
 * (lib/i18n.ts) into its bundle. */
// All products page (25 Nov 2026, components/ProductCollage.tsx). Ids are also the page's anchors (/en/products#tom).
export const productIds = [
  "jumbo",
  "baloo",
  "tom",
  "shark",
  "jerry",
  "pillar",
  "simba",
  "xone",
  "smartbox",
  "citixos",
] as const;
export type ProductId = (typeof productIds)[number];
