/** Loading screen switch (components/SiteLoader.tsx on the homepage, components/TomLoader.tsx on the Tom page). Plain module so the server page can inline the script. */
// Runs before first paint: the loader plays on every page load (Wassim, 17 Nov 2026), reduced motion included since
// 9 Dec 2026 (lib/motion.ts). No JS = never shown.
export const LOADER_SCRIPT = `(function(){var d=document.documentElement;d.dataset.loader="on";d.dataset.motion="ok";})();`;
