/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false, // keep the dev badge out of captured frames
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  // addresses outside /en and /ar (files in public/ are matched first) show the English 404 page
  async rewrites() {
    return { afterFiles: [{ source: "/:path((?!(?:en|ar|_next)(?:/|$)).+)", destination: "/en/not-found" }] };
  },
};
export default nextConfig;
