"use client";

import type { SegmentPerformance } from "@/lib/analytics";
import { formatPct, pctClass } from "@/lib/format";

export function SegmentBoard({ segments }: { segments: SegmentPerformance[] }) {
  const maxAbs = Math.max(...segments.map((s) => Math.abs(s.change7d)), 1);

  return (
    <section className="panel">
      <header className="panel-head">
        <h2>Segment heat · 7 days</h2>
        <p>
          Sector ETF returns with average stock moves and the strongest names in
          each segment.
        </p>
      </header>
      <div className="segment-list">
        {segments.map((seg) => (
          <article key={seg.sector} className="segment-row">
            <div className="segment-meta">
              <div className="segment-title">
                <strong>{seg.sector}</strong>
                <span className="tag">{seg.market}</span>
                {seg.etfSymbol && <span className="tag">{seg.etfSymbol}</span>}
              </div>
              <div className="segment-leaders">
                {seg.leaders.map((l) => (
                  <span key={l.symbol}>
                    {l.symbol}{" "}
                    <em className={pctClass(l.change7d)}>{formatPct(l.change7d, 1)}</em>
                  </span>
                ))}
              </div>
            </div>
            <div className="segment-bars">
              <div className="bar-track">
                <div
                  className={`bar-fill ${pctClass(seg.change7d)}`}
                  style={{
                    width: `${(Math.abs(seg.change7d) / maxAbs) * 100}%`,
                  }}
                />
              </div>
              <div className="segment-nums mono">
                <span className={pctClass(seg.change7d)}>
                  {formatPct(seg.change7d)} ETF
                </span>
                <span className="muted">
                  stocks avg {formatPct(seg.avgStockChange7d)}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
