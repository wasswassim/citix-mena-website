/** Loading screen switch (components/SiteLoader.tsx). Plain module so the server page can inline the script. */
// Runs before first paint: the loader plays on every page load (Wassim, 17 Nov 2026), never with reduced motion
// (no JS = never shown).
export const LOADER_SCRIPT = `(function(){try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.loader="on";document.documentElement.dataset.motion="ok";}}catch(e){}})();`;
// The same motion switch without the loading screen, for inner pages with scroll animation (Tom page, 29 Nov 2026).
export const MOTION_SCRIPT = `(function(){try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.motion="ok";}}catch(e){}})();`;
