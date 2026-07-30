"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ScanResult, StockMetrics, SegmentPerformance } from "@/lib/analytics";
import { filterByMarket } from "@/lib/analytics";
import type { MarketId } from "@/lib/universe";
import { formatPct, pctClass } from "@/lib/format";
import { StockTable } from "./StockTable";
import { SegmentBoard } from "./SegmentBoard";

type TabId = "risers" | "trend" | "burst" | "segments" | "tools";
type MarketFilter = MarketId | "ALL";

const TABS: { id: TabId; label: string }[] = [
  { id: "risers", label: "High risers" },
  { id: "trend", label: "Price trends" },
  { id: "burst", label: "Bursting now" },
  { id: "segments", label: "Segments 7d" },
  { id: "tools", label: "More tools" },
];

const MARKETS: { id: MarketFilter; label: string }[] = [
  { id: "IN", label: "NSE India" },
  { id: "US", label: "US" },
  { id: "ALL", label: "All" },
];

function takeFiltered(
  rows: StockMetrics[],
  market: MarketFilter,
  n: number,
): StockMetrics[] {
  return filterByMarket(rows, market).slice(0, n);
}

export function Dashboard() {
  const [data, setData] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("risers");
  const [market, setMarket] = useState<MarketFilter>("IN");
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

  const bench =
    market === "US"
      ? data?.benchmarks?.US
      : market === "IN"
        ? data?.benchmarks?.IN
        : data?.benchmarks?.IN;
  const benchLabel =
    market === "US" ? "SPY" : market === "IN" ? "Nifty BeES" : "Nifty BeES";

  const segments: SegmentPerformance[] = useMemo(() => {
    if (!data) return [];
    if (market === "ALL") return data.segments;
    return data.segments.filter((s) => s.market === market);
  }, [data, market]);

  return (
    <div className="shell">
      <header className="hero">
        <div className="hero-bg" aria-hidden />
        <div className="hero-inner">
          <p className="brand">RiseScan</p>
          <h1>Where price is climbing — and where it is accelerating.</h1>
          <p className="lede">
            Live Yahoo Finance scan across NSE India and US names (
            {data?.universeSize ?? "280"}+). Thirty-day risers, trend structure,
            short-burst momentum, and seven-day segment strength.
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
                Updated {scannedLabel} · {data?.successCount}/
                {data?.universeSize} symbols · {benchLabel}{" "}
                <em className={pctClass(bench ?? 0)}>
                  {formatPct(bench ?? 0)} / 30d
                </em>
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="filters">
        <nav className="market-tabs" aria-label="Market">
          {MARKETS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={market === m.id ? "tab active" : "tab"}
              onClick={() => setMarket(m.id)}
            >
              {m.label}
            </button>
          ))}
        </nav>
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
      </div>

      {error && (
        <div className="banner error" role="alert">
          {error}. Check network access to Yahoo Finance, then rescan.
        </div>
      )}

      {loading && !data && (
        <div className="banner loading">
          Pulling last ~30 sessions from Yahoo for NSE + US — this can take up
          to a minute…
        </div>
      )}

      {data && (
        <main className="main">
          {tab === "risers" && (
            <StockTable
              title="Highest price rise · ~30 days"
              subtitle="Sorted by percent gain from the start of the Yahoo 1-month window to the latest close."
              rows={takeFiltered(data.highRisers, market, 20)}
              columns={["30d", "7d", "3d", "1d", "rs", "rsi"]}
            />
          )}

          {tab === "trend" && (
            <StockTable
              title="Sustained upward trends"
              subtitle="Linear slope + R² fit, higher highs/lows, and consecutive green sessions — not just a one-day spike."
              rows={takeFiltered(data.trending, market, 15)}
              columns={["trend", "30d", "7d", "rsi", "rs"]}
            />
          )}

          {tab === "burst" && (
            <StockTable
              title="Bursting right now"
              subtitle="Short-horizon thrust: 1–3 day gains, volume expansion, acceleration, and fresh breakouts."
              rows={takeFiltered(data.bursting, market, 15)}
              columns={["burst", "1d", "3d", "vol", "7d"]}
            />
          )}

          {tab === "segments" && <SegmentBoard segments={segments} />}

          {tab === "tools" && (
            <div className="tools-grid">
              <StockTable
                title="Volume-confirmed rises"
                subtitle="7-day gains with elevated volume vs the 20-day average — moves backed by participation."
                rows={takeFiltered(data.volumeConfirmed, market, 10)}
                columns={["7d", "vol", "3d", "1d"]}
              />
              <StockTable
                title="Breakouts"
                subtitle="Price pressing against the 20-session high with positive 3-day follow-through."
                rows={takeFiltered(data.breakouts, market, 10)}
                columns={["3d", "7d", "1d", "vol"]}
              />
              <StockTable
                title="Risk-adjusted risers"
                subtitle="30-day return divided by annualized volatility — smoother climbs preferred."
                rows={takeFiltered(data.riskAdjusted, market, 10)}
                columns={["30d", "rsi", "rs", "7d"]}
              />
              <StockTable
                title="Overheated (RSI ≥ 70)"
                subtitle="Strong recent rises that may be extended — useful for mean-reversion caution."
                rows={takeFiltered(data.overheated, market, 10)}
                columns={["rsi", "7d", "1d", "30d"]}
              />
            </div>
          )}
        </main>
      )}

      <footer className="site-foot">
        <p>
          Data via Yahoo Finance chart API (NSE via .NS). Not investment advice.
          Built for Vercel Node.js serverless routes.
        </p>
      </footer>
    </div>
  );
}
