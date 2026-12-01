/**
 * Two ways to build:
 * - local (`npm run dev`, `npm run build && npm start`): a Next.js server, with the redirect and 404 rewrite below.
 * - GitHub Pages (STATIC_EXPORT=1, .github/workflows/pages.yml): static files in out/, served under
 *   NEXT_PUBLIC_BASE_PATH (/citix-mena-website). Pages has no server, so the redirect becomes public/index.html's
 *   forward to /en/ and unknown addresses get the exported 404.html.
 * No Cache-Control headers here: re-rendered frames keep their file names, so a long cache would serve stale frames.
 */
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false, // keep the dev badge out of captured frames
  ...(staticExport
    ? { output: "export", basePath, trailingSlash: true }
    : {
        async redirects() {
          return [{ source: "/", destination: "/en", permanent: false }];
        },
        // addresses outside /en and /ar (files in public/ are matched first) show the English 404 page
        async rewrites() {
          return { afterFiles: [{ source: "/:path((?!(?:en|ar|_next)(?:/|$)).+)", destination: "/en/not-found" }] };
        },
      }),
};
export default nextConfig;
