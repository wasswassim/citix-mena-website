/**
 * How far the page's first film has loaded (Tom page loader, 1 Dec 2026): components/ScrollFilm.tsx reports its first
 * pass of frames (every 8th, enough to scrub a rough film), components/TomLoader.tsx shows it. A tiny store rather than
 * an event, so a loader that subscribes after the film started still gets the latest count.
 */
type FilmProgress = { loaded: number; total: number };

let state: FilmProgress = { loaded: 0, total: 0 };
const subs = new Set<(p: FilmProgress) => void>();

export function reportFilm(loaded: number, total: number) {
  state = { loaded, total };
  subs.forEach((f) => f(state));
}

export function onFilm(f: (p: FilmProgress) => void) {
  subs.add(f);
  f(state);
  return () => {
    subs.delete(f);
  };
}
