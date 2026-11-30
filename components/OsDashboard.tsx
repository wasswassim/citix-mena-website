import type { CSSProperties } from "react";
import type { TomPage } from "@/lib/i18n";

/**
 * Analytics panel of the Tom page (Wassim, 29 Nov 2026: "change the graph"): an example Citix OS screen built in code,
 * laid out like the dashboard mock-up in the company's site file (sidebar, campaign cards with a ring each). That
 * mock-up itself can't be used: 344 px wide, Russian interface, a real person's photo. Every figure is example data
 * and the panel says so; swap in a real screenshot when the company sends one.
 * The rings fill when the analytics block is revealed (components/StaggerReveal.tsx, app/globals.css).
 */
type Panel = TomPage["analytics"]["panel"];

export default function OsDashboard({ panel }: { panel: Panel }) {
  return (
    <figure
      className="os"
      data-stagger-item
      aria-label={`Citix OS: ${panel.title} (${panel.example})`}
    >
      <div className="os-bar" aria-hidden="true">
        <span className="os-dots">
          <span />
          <span />
          <span />
        </span>
        <span className="os-app">Citix OS</span>
      </div>
      <div className="os-body">
        <ul className="os-nav" aria-hidden="true">
          {panel.nav.map((n, i) => (
            <li key={n} className={i === 0 ? "is-on" : undefined}>
              {n}
            </li>
          ))}
        </ul>
        <div className="os-main">
          <div className="os-head">
            <span className="os-title">{panel.title}</span>
            <span className="os-tag">{panel.example}</span>
          </div>
          <dl className="os-metrics">
            {panel.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
          <p className="os-sub">{panel.listLabel}</p>
          <ul className="os-list">
            {panel.campaigns.map((c, i) => (
              <li
                key={c.name}
                style={{ "--v": c.played, "--i": i } as CSSProperties}
              >
                <svg
                  className="os-ring"
                  viewBox="0 0 40 40"
                  role="img"
                  aria-label={`${c.played}% ${panel.playedLabel}`}
                >
                  <circle
                    className="os-ring-track"
                    cx="20"
                    cy="20"
                    r="16"
                    pathLength={100}
                  />
                  <circle
                    className="os-ring-fill"
                    cx="20"
                    cy="20"
                    r="16"
                    pathLength={100}
                  />
                  <text
                    x="20"
                    y="20"
                    dominantBaseline="central"
                    textAnchor="middle"
                    aria-hidden="true"
                  >
                    {c.played}
                  </text>
                </svg>
                <span className="os-camp">
                  <span className="os-camp-name">{c.name}</span>
                  <span className="os-camp-where">{c.where}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}
