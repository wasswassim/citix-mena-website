/**
 * The site's URL prefix: "" locally, "/citix-mena-website" on GitHub Pages (set at build time by
 * .github/workflows/pages.yml). Next.js adds it to links and its own files; plain paths to /media and /fonts in the
 * code get it from here.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
