"use client";

import { useCallback, useEffect, useState } from "react";
import type { ScanResult } from "@/lib/analytics";
import { formatPct, pctClass } from "@/lib/format";
import { StockTable } from "./StockTable";
import { SegmentBoard } from "./SegmentBoard";

type TabId =
  | "risers"
  | "trend"
  | "burst"
  | "segments"
  | "tools";

const TABS: { id: TabId; label: string }[] = [
  { id: "risers", label: "High risers" },
  { id: "trend", label: "Price trends" },
  { id: "burst", label: "Bursting now" },
  { id: "segments", label: "Segments 7d" },
  { id: "tools", label: "More tools" },
];

export function Dashboard() {
  const [data, setData] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("risers");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/scan", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const json = (await res.json()) as ScanResult;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load scan");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const scannedLabel = data
    ? new Date(data.scannedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  return (
    <div className="shell">
      <header className="hero">
        <div className="hero-bg" aria-hidden />
        <div className="hero-inner">
          <p className="brand">RiseScan</p>
          <h1>Where price is climbing — and where it is accelerating.</h1>
          <p className="lede">
            Live Yahoo Finance scan across {data?.universeSize ?? 70}+ liquid US
            names. Thirty-day risers, trend structure, short-burst momentum, and
            seven-day segment strength.
          </p>
          <div className="cta-row">
            <button
              type="button"
              className="btn primary"
              onClick={() => void load()}
              disabled={loading}
            >
              {loading ? "Scanning markets…" : "Rescan now"}
            </button>
            {scannedLabel && (
              <span className="meta-chip">
                Updated {scannedLabel} · {data?.successCount} symbols · SPY{" "}
                <em className={pctClass(data?.benchmark30d ?? 0)}>
                  {formatPct(data?.benchmark30d ?? 0)} / 30d
                </em>
              </span>
            )}
          </div>
        </div>
      </header>

      <nav className="tabs" aria-label="Analysis views">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={tab === t.id ? "tab active" : "tab"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {error && (
        <div className="banner error" role="alert">
          {error}. Check network access to Yahoo Finance, then rescan.
        </div>
      )}

      {loading && !data && (
        <div className="banner loading">
          Pulling last ~30 sessions from Yahoo and scoring the universe…
        </div>
      )}

      {data && (
        <main className="main">
          {tab === "risers" && (
            <StockTable
              title="Highest price rise · ~30 days"
              subtitle="Sorted by percent gain from the start of the Yahoo 1-month window to the latest close."
              rows={data.highRisers}
              columns={["30d", "7d", "3d", "1d", "rs", "rsi"]}
            />
          )}

          {tab === "trend" && (
            <StockTable
              title="Sustained upward trends"
              subtitle="Linear slope + R² fit, higher highs/lows, and consecutive green sessions — not just a one-day spike."
              rows={data.trending}
              columns={["trend", "30d", "7d", "rsi", "rs"]}
            />
          )}

          {tab === "burst" && (
            <StockTable
              title="Bursting right now"
              subtitle="Short-horizon thrust: 1–3 day gains, volume expansion, acceleration, and fresh breakouts."
              rows={data.bursting}
              columns={["burst", "1d", "3d", "vol", "7d"]}
            />
          )}

          {tab === "segments" && <SegmentBoard segments={data.segments} />}

          {tab === "tools" && (
            <div className="tools-grid">
              <StockTable
                title="Volume-confirmed rises"
                subtitle="7-day gains with elevated volume vs the 20-day average — moves backed by participation."
                rows={data.volumeConfirmed}
                columns={["7d", "vol", "3d", "1d"]}
              />
              <StockTable
                title="Breakouts"
                subtitle="Price pressing against the 20-session high with positive 3-day follow-through."
                rows={data.breakouts}
                columns={["3d", "7d", "1d", "vol"]}
              />
              <StockTable
                title="Risk-adjusted risers"
                subtitle="30-day return divided by annualized volatility — smoother climbs preferred."
                rows={data.riskAdjusted}
                columns={["30d", "rsi", "rs", "7d"]}
              />
              <StockTable
                title="Overheated (RSI ≥ 70)"
                subtitle="Strong recent rises that may be extended — useful for mean-reversion caution."
                rows={data.overheated}
                columns={["rsi", "7d", "1d", "30d"]}
              />
            </div>
          )}
        </main>
      )}

      <footer className="site-foot">
        <p>
          Data via Yahoo Finance chart API. Not investment advice. Delayed/quoted
          prices may vary. Built for Vercel Node.js serverless routes.
        </p>
      </footer>
    </div>
  );
}
