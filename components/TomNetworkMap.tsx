"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import { REDUCED_MOTION } from "@/lib/motion";

/**
 * Where Tom runs (Wassim, 29 Nov 2026): a live map in the look of the sales deck's network maps (slides 23-25: dark
 * streets, red-based Tom pins). MapLibre GL with OpenFreeMap's free "dark" style (OpenStreetMap data, no key, commercial
 * use allowed), loaded only when the section comes near.
 *
 * The overview shows one pin per network; choosing one (on the map or in the panel) flies there and shows each Tom.
 * Tom counts are the deck's (Al Majaz and Al Heera 14, Al Mamsha 5) and the project notes' (Yas Island 2). The
 * positions are read off the deck's network maps against OpenStreetMap, so they are approximate, and the map says
 * so; replace them with the company's GPS list when it arrives. Scroll and one-finger drags stay with the page
 * (cooperative gestures).
 */
type NetworkId = "majaz" | "mamsha" | "yas";
type Item = { id: NetworkId; place: string; title: string; text: string };
type Props = {
  items: Item[];
  toms: string;
  approx: string;
  back: string;
  mapLabel: string;
  lang: "en" | "ar";
};

type LngLat = [number, number];
// flip: the label sits on the other side of the pin (Al Majaz and Al Mamsha are close on the overview)
const NETWORKS: Record<
  NetworkId,
  { pin: LngLat; toms: LngLat[]; flip?: boolean }
> = {
  majaz: {
    pin: [55.3905, 25.3495],
    flip: true,
    toms: [
      // around Khalid Lagoon: Al Khan St, the Al Majaz waterfront, Corniche St
      [55.3757, 25.3335],
      [55.3762, 25.33],
      [55.3772, 25.3262],
      [55.3802, 25.3246],
      [55.3828, 25.3239],
      [55.3854, 25.3237],
      [55.3878, 25.3242],
      [55.3902, 25.3252],
      [55.3918, 25.3279],
      [55.3926, 25.3331],
      // along Al Muntazah St towards Al Heera Beach
      [55.3926, 25.3682],
      [55.3988, 25.3736],
      [55.404, 25.3791],
      [55.4092, 25.3851],
    ],
  },
  mamsha: {
    pin: [55.4668, 25.3085],
    toms: [
      // Khalid Bin Sultan Al Qasimi Blvd by Al Mamsha, and 06 Mall
      [55.4602, 25.3134],
      [55.4636, 25.3109],
      [55.4669, 25.3081],
      [55.4702, 25.3056],
      [55.4968, 25.2905],
    ],
  },
  yas: {
    pin: [54.6085, 24.4868],
    toms: [
      [54.618, 24.479],
      [54.599, 24.495],
    ],
  },
};
const OVERVIEW: [LngLat, LngLat] = [
  [54.52, 24.42],
  [55.56, 25.43],
];
const STYLE = "https://tiles.openfreemap.org/styles/dark";

export default function TomNetworkMap({
  items,
  toms,
  approx,
  back,
  mapLabel,
  lang,
}: Props) {
  // the map is rebuilt only when the networks themselves change, not on every new items array
  const itemsKey = items.map((it) => `${it.id}:${it.title}`).join("|");
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const panelId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const pinsRef = useRef<Marker[]>([]);
  const tomsRef = useRef<Marker[]>([]);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<NetworkId | null>(null);
  // keyboard focus follows the panel: the detail title on choosing a network, its list item on going back
  const titleRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const lastRef = useRef<NetworkId | null>(null);
  const moveFocus = useRef(false);
  const choose = (id: NetworkId | null) => {
    moveFocus.current = true;
    if (id) lastRef.current = id;
    setSelected(id);
  };
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    if (selected) titleRef.current?.focus();
    else
      listRef.current
        ?.querySelector<HTMLButtonElement>(`[data-id="${lastRef.current}"]`)
        ?.focus();
  }, [selected]);

  // load the map only when the section comes near
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || !boxRef.current) return;
    let cancelled = false;
    let map: MapLibreMap | null = null;
    (async () => {
      const [{ default: maplibregl }] = await Promise.all([
        import("maplibre-gl"),
        // @ts-expect-error a plain stylesheet has no types; webpack loads it as a CSS chunk
        import("maplibre-gl/dist/maplibre-gl.css"), // its stylesheet arrives with it, never render-blocking
      ]);
      if (cancelled || !boxRef.current) return;
      const reduce = window.matchMedia(
        REDUCED_MOTION,
      ).matches;
      map = new maplibregl.Map({
        container: boxRef.current,
        style: STYLE,
        bounds: OVERVIEW,
        fitBoundsOptions: { padding: overviewPadding(boxRef.current, lang) },
        attributionControl: { compact: true },
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        fadeDuration: reduce ? 0 : 300,
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(
        new maplibregl.NavigationControl({ showCompass: false }),
        lang === "ar" ? "top-left" : "top-right",
      );
      mapRef.current = map;

      // the free dark style names a sprite icon it does not ship ("circle-11"): an empty one keeps the console quiet
      map.on("styleimagemissing", (e) => {
        if (map && !map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) });
      });
      map.on("load", () => {
        if (!map) return;
        // the deck's look: major roads in a muted olive over the dark streets
        for (const layer of map.getStyle().layers ?? []) {
          if (
            layer.type === "line" &&
            /motorway|trunk|primary/.test(layer.id) &&
            !/casing|tunnel|label/.test(layer.id)
          ) {
            try {
              map.setPaintProperty(layer.id, "line-color", "#5c5a43");
            } catch {
              /* a style change upstream must not break the map */
            }
          }
        }
        setReady(true);
      });

      // one pin per network
      pinsRef.current = itemsRef.current.map((it) => {
        const el = document.createElement("button");
        el.type = "button";
        const flip = NETWORKS[it.id].flip;
        el.className = flip ? "nm-pin nm-pin-flip" : "nm-pin";
        el.setAttribute("aria-label", it.title);
        el.innerHTML = `<span class="nm-pin-dot" aria-hidden="true"></span><span class="nm-pin-label">${escapeHtml(it.title)}</span>`;
        el.addEventListener("click", () => choose(it.id));
        return new maplibregl.Marker({
          element: el,
          anchor: flip ? "right" : "left",
        })
          .setLngLat(NETWORKS[it.id].pin)
          .addTo(map!);
      });
    })();
    return () => {
      cancelled = true;
      pinsRef.current.forEach((m) => m.remove());
      tomsRef.current.forEach((m) => m.remove());
      pinsRef.current = [];
      tomsRef.current = [];
      map?.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, [near, itemsKey, lang]);

  // fly to a network and show its Tom smartboards, or back to the overview
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    let alive = true;
    const reduce = window.matchMedia(
      REDUCED_MOTION,
    ).matches;
    tomsRef.current.forEach((m) => m.remove());
    tomsRef.current = [];
    pinsRef.current.forEach((m) =>
      m.getElement().classList.toggle("is-hidden", selected !== null),
    );
    if (!selected) {
      map.fitBounds(OVERVIEW, {
        padding: overviewPadding(map.getContainer(), lang),
        duration: reduce ? 0 : 1800,
      });
      return;
    }
    const net = NETWORKS[selected];
    // frame the network's Tom smartboards, leaving room for the panel on wide maps
    const wide = map.getContainer().clientWidth >= 900;
    const side = wide ? 440 : 48;
    map.fitBounds(bounds(net.toms), {
      padding: {
        top: 72,
        bottom: wide ? 72 : 200,
        left: lang === "ar" ? 64 : side,
        right: lang === "ar" ? side : 64,
      },
      maxZoom: 15,
      linear: false,
      duration: reduce ? 0 : 2400,
    });
    (async () => {
      const maplibregl = (await import("maplibre-gl")).default;
      if (!alive) return;
      tomsRef.current = net.toms.map((p, i) => {
        const el = document.createElement("span");
        el.className = "nm-tom";
        el.style.setProperty("--i", String(i));
        el.setAttribute("aria-hidden", "true");
        return new maplibregl.Marker({ element: el, anchor: "bottom" })
          .setLngLat(p)
          .addTo(map);
      });
    })();
    return () => {
      alive = false;
    };
  }, [selected, ready, lang]);

  const current = items.find((it) => it.id === selected);

  return (
    <div className="nm">
      <div
        ref={boxRef}
        className="nm-map"
        role="region"
        aria-label={mapLabel}
      />
      <div className="nm-panel" id={panelId} aria-live="polite">
        {current ? (
          <div className="nm-detail">
            <p className="nm-place">{current.place}</p>
            <h3 ref={titleRef} className="nm-title" tabIndex={-1}>
              {current.title}
            </h3>
            <p className="nm-text">{current.text}</p>
            <p className="nm-count">
              <span className="nm-count-n">
                {NETWORKS[current.id].toms.length}
              </span>{" "}
              {toms}
            </p>
            <button
              type="button"
              className="nm-back"
              onClick={() => choose(null)}
            >
              {back}
            </button>
          </div>
        ) : (
          <ul ref={listRef} className="nm-list">
            {items.map((it) => (
              <li key={it.id}>
                <button
                  type="button"
                  className="nm-item"
                  data-id={it.id}
                  onClick={() => choose(it.id)}
                  aria-controls={panelId}
                >
                  <span className="nm-place">{it.place}</span>
                  <span className="nm-item-title">{it.title}</span>
                  <span className="nm-item-count">
                    {NETWORKS[it.id].toms.length} {toms}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="nm-approx">{approx}</p>
      </div>
    </div>
  );
}

// the overview leaves room for the panel on wide maps (on the right in Arabic)
function overviewPadding(box: HTMLElement, lang: "en" | "ar") {
  const side = box.clientWidth >= 900 ? 420 : 40;
  return {
    top: 40,
    bottom: box.clientWidth >= 900 ? 40 : 260,
    left: lang === "ar" ? 40 : side,
    right: lang === "ar" ? side : 40,
  };
}

function bounds(points: LngLat[]): [LngLat, LngLat] {
  const lngs = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
