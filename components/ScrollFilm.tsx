"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { reportFilm } from "@/lib/film-progress";

/**
 * A Blender film played by the scroll (Tom page, 26 Nov 2026), the way Apple's product pages scrub their films:
 * the section pins for `screens` screens and its progress picks the frame drawn on a canvas.
 *
 * Text beats slide in from the start side (left in English) and drift on toward the end side as they leave, each over
 * its own share of the scroll. A beat can point at parts of the product: thin lines run from its text to points
 * Blender wrote for every frame (anchors.json, fractions of the 1600 x 900 frame), so they stay on the part while the
 * camera moves.
 *
 * Story mode (`snap`, Wassim 27 Nov 2026): the behaviour of the 21st.dev "Sticky Content Wrapper" Wassim sent, rebuilt
 * here without GSAP or Tailwind: the film is the sticky media, the text steps rise in from below and leave upward
 * (`motion="rise"`), and a scroll cue sits at the bottom until the last step. The steps (`snap`, shares of the scroll)
 * are played, not scrubbed (Wassim, 27 Nov 2026): while the film is pinned, one swipe, wheel move, arrow key or touch
 * drag plays it to the next step (or back to the one before) at one fixed, eased pace, however hard the swipe; input
 * during a step and the touchpad's momentum after it are swallowed. Past the last step (or above the first) the page
 * scrolls on as usual. A scrollbar drag that stops between steps settles on the nearest one.
 *
 * Pixel veil (`pixels`, Wassim 27 Nov 2026, the city zoom-out): the film's first frames are low resolution, so they open
 * under a mosaic of their own colours (the line-art city's navy, slate blue and white), with a few cells flickering
 * and the film softly blurred beneath; the section's top edge breaks into scattered pixels as it scrolls in over the
 * black section above. Once pinned, the mosaic dissolves cell by cell (in random order) and the blur clears over the
 * first `pixels` share of the scroll, as the zoom-out starts.
 *
 * Desktop with motion allowed (CSS media query, so the layout is right from the first paint): pinned and scrubbed.
 * Phones and reduced motion: no pin; each beat shows its own still above its text (no JS: the same, via <noscript>).
 * All the text is plain HTML, crawlable and read in order by screen readers.
 */
export type FilmBeat = {
  from: number; // share of the pinned scroll where the beat starts and ends
  to: number;
  side: "start" | "end";
  points?: string[]; // anchors.json keys the callout lines point at
  still: number; // the frame shown with this beat on phones
  enter?: boolean; // false: already shown at the start (a title over the first frame)
  exit?: boolean; // false: still shown at the end
  content: ReactNode;
};
type Props = {
  id: string;
  base: string; // folder of 0000.webp ... and anchors.json
  count: number;
  screens: number; // scroll length of the pin, in screens
  poster: number; // frame shown before the film is ready
  beats: FilmBeat[];
  rtl: boolean;
  priority?: boolean; // the first film on the page: its poster is the LCP image
  motion?: "slide" | "rise"; // beats slide in from their side (default) or rise from below and leave upward
  snap?: number[]; // story mode: the steps (shares of the scroll) the film plays between, one per swipe
  cue?: string; // story mode: the scroll cue's label
  pixels?: number; // pixel veil: share of the scroll over which it dissolves (none when unset)
};

const FW = 1600;
const FH = 900;
const MQ = "(min-width: 900px)";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
// With no JS the pinned layout would hide every beat but the first, so the stacked layout is forced.
const NOSCRIPT =
  ".film{height:auto!important}.film-sticky{position:relative!important;height:auto!important}" +
  ".film-canvas,.film-pixels,.film-lines,.film-poster,.film-cue{display:none!important}.film-still{display:block!important}" +
  ".film-beat{position:static!important;width:auto!important;opacity:1!important;transform:none!important;padding:0 var(--gutter) 56px!important}";
const frameUrl = (base: string, f: number) => `${base}${String(f).padStart(4, "0")}.webp`;

const HEAD = 0.1; // the black margin the films keep above Tom's cap, as a share of the frame height
const HEAD_GAP = 12; // px between the site header and the top of Tom
const PIX_CELL = 14; // px, one cell of the pixel veil
const PIX_EDGE = 300; // px: how deep the section's top edge breaks into scattered pixels (each column its own start)
const PIX_BLUR = 7; // px of blur on the film under the veil, cleared as it dissolves
const PIX_TICK = 90; // ms between flickers
// the line art's white and light blues, and black
const PIX_SPARK = [
  [0xee, 0xf3, 0xff],
  [0x9d, 0xb7, 0xe8],
  [0x5d, 0x7f, 0xbf],
];
const BLACK = [0, 0, 0];
const EASE_MS = 70; // how fast the film catches up after a jump (a wheel notch, a flick)
const EASE_FROM = 2; // frames: a scroll step smaller than this is drawn at once, so a touchpad never lags
const PLAY_MS = 900; // one step of the film, from one text to the next, whatever the swipe
const SETTLE_MS = 700; // back onto a step after a scrollbar drag
const SNAP_IDLE = 380; // ms without scrolling before a scrollbar drag settles on a step
const GESTURE_GAP = 300; // ms without wheel events that ends a stream of them (a swipe and its momentum)
const INTENT = 30; // px a new stream must add up to before it counts as a swipe: a momentum's stray tail never does
const COOLDOWN = 350; // ms after a step ends during which the same stream cannot start another
const TOUCH_MIN = 24; // px a finger moves before it counts as a swipe

export default function ScrollFilm({
  id,
  base,
  count,
  screens,
  poster,
  beats,
  rtl,
  priority = false,
  motion = "slide",
  snap,
  cue,
  pixels = 0,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const linesRef = useRef<SVGSVGElement>(null);
  const pixRef = useRef<HTMLCanvasElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  // a string, so a parent that rebuilds the array every render does not restart the film
  const snapKey = snap?.map((s) => clamp01(s).toFixed(4)).join(",") ?? "";

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const svg = linesRef.current;
    const sticky = stickyRef.current;
    if (!section || !canvas || !svg || !sticky) return;
    const mq = window.matchMedia(MQ);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pix = pixels > 0 ? pixRef.current : null;
    const pctx = pix?.getContext("2d") ?? null;
    const tiny = pix ? document.createElement("canvas") : null; // the film shrunk to one pixel per cell
    const tctx = tiny?.getContext("2d", { willReadFrequently: true }) ?? null;
    const cells = pix ? document.createElement("canvas") : null; // the veil at one pixel per cell, scaled up sharp
    const cctx = cells?.getContext("2d") ?? null;
    let sample = new Uint8ClampedArray(0); // the frame's colour under each cell
    let sampleKey = "";
    let veilImg: ImageData | null = null;
    let flickT = 0;
    let cols = 0;
    let rows = 0;
    let order = new Float32Array(0); // each cell's turn to dissolve
    let edge = new Float32Array(0); // and its share of the ragged top edge
    let start = new Float32Array(0); // px below the section top where each column's pixels begin (a jagged skyline)
    let ramp = new Float32Array(0); // px over which they thicken from scattered to solid
    let veilKey = "";
    const frames: (HTMLImageElement | null)[] = new Array(count).fill(null);
    let anchors: Record<string, Record<string, number[]>> | null = null;
    let started = false;
    let raf = 0;
    let drawn = -1;
    let dead = false;
    let lastLines = "";
    const pending = new Set<HTMLImageElement>();
    const ctrl = new AbortController();

    // Frames load in passes (every 8th, every 4th, every 2nd, all), so a rough film is ready early.
    const load = () => {
      if (started) return;
      started = true;
      // GitHub Pages now and then answers a burst of requests with a 503: the anchors and each frame get two retries
      const getAnchors = (tries: number) =>
        fetch(`${base}anchors.json`, { signal: ctrl.signal })
          .then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            return r.json();
          })
          .then((a) => {
            anchors = a;
            schedule();
          })
          .catch(() => {
            if (!dead && !ctrl.signal.aborted && tries < 2) window.setTimeout(() => getAnchors(tries + 1), 600 * (tries + 1));
          });
      getAnchors(0);
      const order: number[] = [];
      for (const step of [8, 4, 2, 1]) for (let f = 0; f < count; f += step) if (!order.includes(f)) order.push(f);
      let next = 0;
      // the first film on the page reports its first pass (every 8th frame) to the page loader (TomLoader.tsx)
      const first = Math.ceil(count / 8);
      let firstDone = 0;
      if (priority) reportFilm(0, first); // a fresh count, not the last visit's (the page reached again by a link)
      const settled = (n: number) => {
        if (priority && n < first) reportFilm(++firstDone, first);
      };
      const pump = () => {
        if (dead || next >= order.length) return;
        const n = next++;
        fetchFrame(n, order[n], 0);
      };
      const fetchFrame = (n: number, f: number, tries: number) => {
        const img = new Image();
        pending.add(img);
        img.decoding = "async";
        img.src = frameUrl(base, f);
        // decoded before it is kept, so drawing it while scrubbing never decodes on the main thread
        img.decode().then(
          () => {
            if (dead) return;
            pending.delete(img);
            frames[f] = img;
            settled(n);
            if (drawn < 0 || Math.abs(f - want) < Math.abs(drawn - want)) schedule();
            pump();
          },
          () => {
            if (dead) return;
            pending.delete(img);
            if (tries < 2) return void window.setTimeout(() => !dead && fetchFrame(n, f, tries + 1), 600 * (tries + 1));
            settled(n);
            pump();
          },
        );
      };
      for (let k = 0; k < 4; k++) pump();
    };

    let want = poster;
    const nearest = (f: number) => {
      for (let d = 0; d < count; d++) {
        if (frames[f - d]) return f - d;
        if (frames[f + d]) return f + d;
      }
      return -1;
    };

    // The frame covers the canvas, placed so the top of Tom (HEAD, the black margin the films keep above the cap) lands
    // just under the fixed site header, not behind it; whatever does not fit is cropped from the bottom, the dark floor.
    const header = document.querySelector<HTMLElement>(".site-top");
    const fit = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const under = header ? Math.max(header.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top, 0) : 0;
      const s = Math.max(w / FW, h / FH);
      // between: the frame's bottom on the window's bottom (no gap) and a small push down (the frame is all black there)
      const y = Math.min(Math.max(under + HEAD_GAP - HEAD * FH * s, h - FH * s), h * 0.15);
      return { w, h, s, x: (w - FW * s) / 2, y };
    };

    // The film follows the scroll directly while it moves in small steps (a touchpad, which already glides), and eases
    // only across a jump (a mouse-wheel notch, a hard flick), so those no longer skip frames. No blending of frames: two
    // camera positions laid over each other read as a ghost.
    const veil = (rect: DOMRect, p: number, box: ReturnType<typeof fit>, dpr: number) => {
      const k = clamp01(p / pixels); // 0: all cells on, 1: dissolved
      const tick = Math.floor(performance.now() / PIX_TICK);
      const busy = k < 1 && rect.bottom > 0 && rect.top < window.innerHeight;
      canvas.style.filter = busy && k < 1 ? `blur(${(PIX_BLUR * (1 - smooth(k))).toFixed(2)}px)` : "";
      if (!busy) {
        if (veilKey) {
          pctx!.clearRect(0, 0, pix!.width, pix!.height);
          veilKey = "";
        }
        return;
      }
      const key = `${tick}|${k.toFixed(3)}|${drawn}|${Math.round(rect.top)}|${box.w}x${box.h}`;
      if (key === veilKey) return void flicker();
      veilKey = key;
      const c = Math.ceil(box.w / PIX_CELL);
      const r = Math.ceil(box.h / PIX_CELL);
      if (c !== cols || r !== rows) {
        cols = c;
        rows = r;
        order = new Float32Array(c * r).map(() => Math.random());
        edge = new Float32Array(c * r).map(() => Math.random());
        // a messy skyline, not a straight line: each column starts at its own depth (clumps, gaps, a few lone spikes
        // reaching up) and thickens over its own short ramp, so no row is ever solid across the width
        const raw = Array.from({ length: c }, () => Math.random());
        start = new Float32Array(c).map((_, x) => {
          const near = (raw[Math.max(0, x - 1)] + 2 * raw[x] + raw[Math.min(c - 1, x + 1)]) / 4;
          const spike = Math.random() < 0.07 ? 0.25 : 1; // a column that reaches up much further
          return PIX_CELL + (PIX_EDGE * 0.62 - PIX_CELL) * near * spike;
        });
        ramp = new Float32Array(c).map(() => 40 + 110 * Math.random());
        tiny!.width = cells!.width = c;
        tiny!.height = cells!.height = r;
        veilImg = cctx!.createImageData(c, r);
        sample = new Uint8ClampedArray(c * r * 4);
        sampleKey = "";
      }
      if (pix!.width !== Math.round(box.w * dpr) || pix!.height !== Math.round(box.h * dpr)) {
        pix!.width = Math.round(box.w * dpr);
        pix!.height = Math.round(box.h * dpr);
      }
      const sk = `${drawn}|${box.x.toFixed(1)}|${box.y.toFixed(1)}|${box.s.toFixed(4)}`;
      if (sk !== sampleKey && drawn >= 0 && frames[drawn]) {
        sampleKey = sk;
        tctx!.fillStyle = "#000";
        tctx!.fillRect(0, 0, c, r);
        const q = box.s / PIX_CELL;
        tctx!.drawImage(frames[drawn]!, box.x / PIX_CELL, box.y / PIX_CELL, FW * q, FH * q);
        sample = tctx!.getImageData(0, 0, c, r).data;
      }
      const out = veilImg!.data;
      const put = (i: number, rgb: ArrayLike<number>, at = 0) => {
        out[i * 4] = rgb[at];
        out[i * 4 + 1] = rgb[at + 1];
        out[i * 4 + 2] = rgb[at + 2];
        out[i * 4 + 3] = 255;
      };
      // the top edge, while the section is still scrolling in: rows nearer the top are more often left black
      const edgeOn = rect.top > -PIX_EDGE;
      for (let y = 0; y < r; y++) {
        const top = y * PIX_CELL;
        const fromTop = top - Math.min(rect.top, 0); // distance from the section's own top edge
        for (let x = 0; x < c; x++) {
          const i = y * c + x;
          // this column's edge, breathing a little with the flicker
          const from = start[x] + PIX_CELL * Math.sin(tick * 0.55 + x * 1.7);
          const ragged = edgeOn ? clamp01((fromTop - from) / ramp[x]) : 1;
          if (order[i] < k) {
            out[i * 4 + 3] = 0; // dissolved
            continue;
          }
          const flick = (Math.imul(i, 2654435761) ^ Math.imul(tick, 40503)) >>> 0;
          if (ragged < 1 && edge[i] > ragged * ragged) {
            // still the black of the section above, now and then a lone pixel ahead of the edge
            put(i, flick % 7 === 0 && edge[i] - ragged * ragged < 0.25 ? PIX_SPARK[flick % 3] : BLACK);
            continue;
          }
          if (flick % 61 === 0) put(i, PIX_SPARK[flick % 3]);
          else put(i, sample, i * 4);
        }
      }
      cctx!.putImageData(veilImg!, 0, 0);
      const g = pctx!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, box.w, box.h);
      g.imageSmoothingEnabled = false;
      g.drawImage(cells!, 0, 0, c * PIX_CELL, r * PIX_CELL);
      flicker(); // keep flickering while the veil is up
    };
    // the veil only changes once per flicker tick, so it comes back on a timer rather than on every frame
    const flicker = () => {
      if (flickT || dead) return;
      flickT = window.setTimeout(() => {
        flickT = 0;
        schedule();
      }, PIX_TICK - (performance.now() % PIX_TICK) + 1);
    };

    let shown = -1; // the progress on screen
    let lastT = 0;
    const render = (now: number) => {
      raf = 0;
      if (!mq.matches) return;
      const rect = section.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const target = span > 0 ? clamp01(-rect.top / span) : 0;
      const off = rect.bottom < 0 || rect.top > window.innerHeight;
      const dt = lastT ? Math.min(now - lastT, 100) : 16;
      lastT = now;
      if (shown < 0 || off || Math.abs(target - shown) * (count - 1) < EASE_FROM) shown = target;
      else shown += (target - shown) * (1 - Math.exp(-dt / EASE_MS));
      if (Math.abs(target - shown) * Math.max(span, 1) < 0.5) shown = target;
      const p = shown;
      want = Math.round(p * (count - 1));

      // canvas
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const box = fit();
      if (canvas.width !== Math.round(box.w * dpr) || canvas.height !== Math.round(box.h * dpr)) {
        canvas.width = Math.round(box.w * dpr);
        canvas.height = Math.round(box.h * dpr);
        drawn = -1;
      }
      const f = nearest(want);
      if (f >= 0 && f !== drawn) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, box.w, box.h);
        ctx.drawImage(frames[f]!, box.x, box.y, FW * box.s, FH * box.s);
        drawn = f;
        section.dataset.ready = "";
      }
      if (pix && pctx && tiny && tctx) veil(rect, p, box, dpr);

      // beats and their lines: all layout reads first, then the writes
      const at = anchors?.[String(f >= 0 ? f : want)];
      const st = sticky.getBoundingClientRect();
      const dir = rtl ? -1 : 1;
      const state = beats.map((b, i) => {
        const el = beatRefs.current[i];
        const t = (p - b.from) / Math.max(1e-6, b.to - b.from);
        const into = b.enter === false ? 1 : smooth(t / 0.22);
        const out = b.exit === false ? 0 : smooth((t - 0.78) / 0.22);
        const o = t < 0 && b.enter !== false ? 0 : t > 1 && b.exit !== false ? 0 : Math.min(into, 1 - out);
        const copy = el && b.points && at && o > 0.02 ? (el.querySelector<HTMLElement>(".film-copy") ?? el) : null;
        return { el, t, into, out, o, r: copy ? copy.getBoundingClientRect() : null };
      });
      let lines = "";
      if (cue) section.style.setProperty("--cue", (1 - smooth((p - 0.8) / 0.15)).toFixed(3));
      beats.forEach((b, i) => {
        const { el, t, into, out, o, r } = state[i];
        if (!el) return;
        el.style.setProperty("--o", o.toFixed(3));
        if (motion === "rise") el.style.setProperty("--y", `${(28 * (1 - into) - 28 * out).toFixed(1)}px`);
        else el.style.setProperty("--x", `${(dir * (-56 * (1 - into) + 56 * out)).toFixed(1)}px`);
        el.toggleAttribute("data-on", o > 0.02);
        if (!r || !at || !b.points) return;
        // lines leave the text on the side that faces the product
        const towardEnd = (b.side === "start") !== rtl;
        const x0 = (towardEnd ? r.right + 24 : r.left - 24) - st.left;
        const draw = smooth((t - 0.12) / 0.3);
        b.points.forEach((key, k) => {
          const a = at[key];
          if (!a || a[2] <= 0 || !Number.isFinite(a[0]) || !Number.isFinite(a[1])) return;
          if (a[0] < 0 || a[0] > 1 || a[1] < 0 || a[1] > 1) return; // off the frame: no callout
          const x1 = box.x + a[0] * FW * box.s;
          const y1 = box.y + a[1] * FH * box.s;
          const y0 = r.top - st.top + r.height * (0.35 + 0.15 * k);
          const len = Math.hypot(x1 - x0, y1 - y0);
          lines +=
            `<g opacity="${o.toFixed(3)}"><line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"` +
            ` stroke-dasharray="${len.toFixed(1)}" stroke-dashoffset="${(len * (1 - draw)).toFixed(1)}"/>` +
            `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="${(5 * draw).toFixed(2)}"/>` +
            `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="${(14 * draw).toFixed(2)}" class="film-ring"/></g>`;
        });
      });
      if (lines !== lastLines) svg.innerHTML = lastLines = lines;
      if (shown !== target) schedule(); // still easing
      else lastT = 0;
    };
    const schedule = () => {
      if (!dead && !raf) raf = requestAnimationFrame(render);
    };

    // Story mode: the steps are played, not scrubbed (see the top of this file).
    const steps = snapKey ? snapKey.split(",").map(Number) : [];
    let idle = 0;
    let held = false;
    let glide = 0; // rAF of the step playing, 0 when none
    let playEnd = 0;
    let lastWheel = 0;
    let sum = 0; // signed px of the current wheel stream
    let mags: number[] = []; // its last few event sizes, to tell a fresh push from fading momentum
    let used = false; // this stream already played a step: the rest of it (its momentum) is swallowed
    let lockY: number | null = null; // the page is held here while a played stream is still arriving
    let touchY: number | null = null;
    const geo = () => {
      const rect = section.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      return { span, p: span > 0 ? -rect.top / span : 0, pinned: span > 0 && rect.top <= 1 && -rect.top <= span + 1 };
    };
    const stopGlide = () => {
      if (glide) cancelAnimationFrame(glide);
      glide = 0;
    };
    const playTo = (top: number, ms: number) => {
      stopGlide();
      const from = window.scrollY;
      const dy = top - from;
      let t0 = 0;
      const tick = (now: number) => {
        if (!t0) t0 = now;
        const k = Math.min(1, (now - t0) / ms);
        const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; // ease in-out
        window.scrollTo(0, Math.round(from + dy * e));
        if (k < 1) glide = requestAnimationFrame(tick);
        else {
          glide = 0;
          playEnd = now;
          lockY = used ? window.scrollY : null;
        }
      };
      glide = requestAnimationFrame(tick);
    };
    // One step in direction dir (+1 down, -1 up). True when the film took the input (the caller then stops the page
    // scrolling): a step started, or one is still playing. False outside the film or past its end that way.
    const step = (dir: number) => {
      if (!steps.length || !mq.matches || !dir) return false;
      const g = geo();
      if (!g.pinned) return false;
      if (glide) return true;
      const i = target(g.p, dir);
      if (i < 0) return false;
      playTo(window.scrollY + (steps[i] - g.p) * g.span, PLAY_MS);
      return true;
    };
    // Where a step in direction dir would go from p, or -1 past the film's end that way.
    const target = (p: number, dir: number) => {
      const eps = 0.004;
      if (dir > 0) return steps.findIndex((v) => v > p + eps);
      for (let k = steps.length - 1; k >= 0; k--) if (steps[k] < p - eps) return k;
      return -1;
    };
    const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
    // A touchpad keeps sending wheel events after the fingers lift (momentum), fading and, at its tail, a few tiny
    // events far apart. So a stream plays a step only once it adds up to INTENT px, plays one step only, and the rest
    // of it is swallowed; a second step in the same stream needs a clear new push (the latest events well above the
    // fading ones before them), and never within COOLDOWN of the last step's end.
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !steps.length || !mq.matches) return; // ctrl + wheel is the browser's zoom
      let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : 0;
      if (!d) return;
      if (e.deltaMode === 1) d *= 16; // lines
      else if (e.deltaMode === 2) d *= window.innerHeight; // pages
      const now = performance.now();
      if (now - lastWheel > GESTURE_GAP) {
        sum = 0;
        mags = [];
        used = false;
        lockY = null;
      }
      lastWheel = now;
      if (Math.sign(d) !== Math.sign(sum)) sum = 0; // turned round
      sum += d;
      mags.push(Math.abs(d));
      if (mags.length > 8) mags.shift();
      const g = geo();
      if (!g.pinned) return;
      if (glide || now - playEnd < COOLDOWN) {
        e.preventDefault();
        return;
      }
      if (used) {
        const push = mags.length >= 6 && avg(mags.slice(-2)) > 2 * avg(mags.slice(0, -2)) && avg(mags.slice(-2)) > 15;
        if (!push) {
          e.preventDefault();
          return;
        }
        used = false;
        lockY = null;
        sum = d;
      }
      const dir = Math.sign(sum);
      if (Math.abs(sum) < INTENT) {
        e.preventDefault(); // not a swipe yet (or a stray tail): the page does not move
        return;
      }
      if (target(g.p, dir) < 0) return; // past the end that way: the page scrolls on
      e.preventDefault();
      used = true;
      step(dir);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName))) return;
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
      const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      const dir = down ? 1 : up ? -1 : 0;
      if (dir && step(dir)) e.preventDefault();
    };
    const press = () => {
      held = true;
      window.clearTimeout(idle);
    };
    const release = () => {
      if (!held) return;
      held = false;
      if (steps.length) arm();
    };
    const onTouchStart = (e: TouchEvent) => {
      press();
      touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
      used = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null || !steps.length || !mq.matches) return;
      if (used) {
        e.preventDefault();
        return;
      }
      const dy = touchY - e.touches[0].clientY;
      if (Math.abs(dy) < TOUCH_MIN) {
        if (geo().pinned) e.preventDefault();
        return;
      }
      if (step(Math.sign(dy))) {
        used = true;
        e.preventDefault();
      }
    };
    const onTouchEnd = () => {
      touchY = null;
      release();
    };

    // a scrollbar drag (the one scroll the film does not take over) that stops between steps settles on the nearest
    const settle = () => {
      if (!steps.length || held || glide || !mq.matches) return;
      const g = geo();
      if (!g.pinned) return;
      const near = steps.reduce((acc, v) => (Math.abs(v - g.p) < Math.abs(acc - g.p) ? v : acc), steps[0]);
      const dy = (near - g.p) * g.span;
      if (Math.abs(dy) > 2) playTo(window.scrollY + dy, SETTLE_MS);
    };
    function arm() {
      window.clearTimeout(idle);
      idle = window.setTimeout(settle, SNAP_IDLE);
    }
    const onScroll = () => {
      // momentum the browser would not let us cancel: keep the page on the step it just played to
      if (lockY !== null && !glide) {
        if (performance.now() - lastWheel > GESTURE_GAP) lockY = null;
        else if (Math.abs(window.scrollY - lockY) > 1) {
          window.scrollTo(0, lockY);
          return;
        }
      }
      if (near) schedule(); // far off screen the film has nothing to draw
      if (steps.length && !held && !glide) arm();
    };
    const onResize = () => {
      schedule();
      if (steps.length) arm();
    };

    let near = false;
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near && mq.matches) load();
        schedule(); // once more on the way out too, so the beats settle where the scroll left them
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(section);
    const onMq = () => {
      if (mq.matches) {
        load();
        drawn = -1;
        schedule();
      } else {
        beatRefs.current.forEach((el) => {
          el?.style.removeProperty("--o");
          el?.style.removeProperty("--x");
          el?.style.removeProperty("--y");
        });
        svg.innerHTML = lastLines = "";
        canvas.style.filter = "";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    // a film without steps takes no input: no blocking wheel or touch listener, so the page scrolls on the compositor
    if (steps.length) {
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("keydown", onKey);
      window.addEventListener("pointerdown", press, { passive: true });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", release);
      window.addEventListener("touchend", onTouchEnd);
      window.addEventListener("touchcancel", onTouchEnd);
    }
    mq.addEventListener("change", onMq);
    schedule();
    return () => {
      dead = true;
      window.clearTimeout(idle);
      window.clearTimeout(flickT);
      stopGlide();
      ctrl.abort();
      pending.forEach((img) => {
        img.src = "";
      });
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      mq.removeEventListener("change", onMq);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [base, count, poster, beats, rtl, motion, snapKey, cue, pixels, priority]);

  return (
    <section ref={sectionRef} id={id} className="film" style={{ "--screens": screens } as CSSProperties}>
      <noscript>
        <style>{NOSCRIPT}</style>
      </noscript>
      <div ref={stickyRef} className="film-sticky">
        {/* the film is desktop only, so phones never download the poster */}
        <picture className="film-poster">
          <source media={MQ} srcSet={frameUrl(base, poster)} />
          <img
            src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
            alt=""
            width={FW}
            height={FH}
            fetchPriority={priority ? "high" : undefined}
            loading={priority ? undefined : "lazy"}
          />
        </picture>
        <canvas ref={canvasRef} className="film-canvas" aria-hidden="true" />
        {pixels > 0 && <canvas ref={pixRef} className="film-pixels" aria-hidden="true" />}
        <svg ref={linesRef} className="film-lines" aria-hidden="true" />
        {beats.map((b, i) => (
          <div
            key={i}
            ref={(el) => {
              beatRefs.current[i] = el;
            }}
            className={`film-beat film-${b.side}`}
            data-on={b.enter === false ? "" : undefined}
            style={{ "--o": b.enter === false ? 1 : 0 } as CSSProperties}
          >
            <img
              className="film-still"
              src={frameUrl(base, b.still)}
              alt=""
              width={FW}
              height={FH}
              loading={priority && i === 0 ? undefined : "lazy"}
            />
            <div className="film-copy">{b.content}</div>
          </div>
        ))}
        {cue && (
          <div className="film-cue" aria-hidden="true">
            <span>{cue}</span>
            <svg viewBox="0 0 20 28" fill="none">
              <polyline points="2,2 10,9 18,2" />
              <polyline points="2,10 10,17 18,10" />
              <polyline points="2,18 10,25 18,18" />
            </svg>
          </div>
        )}
      </div>
    </section>
  );
}
