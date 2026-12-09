/**
 * Motion switch (Wassim, 9 Dec 2026): the site plays its loaders, videos, reveals and 3D even when the computer asks
 * for reduced motion (Windows "Animation effects" off, macOS "Reduce motion"), so everyone who opens the link sees
 * the same site. This media query never matches: the still versions behind it stay in place, ready if that is reversed.
 */
export const REDUCED_MOTION = "not all";
