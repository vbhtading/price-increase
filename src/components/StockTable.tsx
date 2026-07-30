"use client";

import type { StockMetrics } from "@/lib/analytics";
import { formatPct, formatPrice, formatVolume, pctClass } from "@/lib/format";

interface Props {
  title: string;
  subtitle: string;
  rows: StockMetrics[];
  columns?: Array<"30d" | "7d" | "3d" | "1d" | "rsi" | "vol" | "rs" | "trend" | "burst">;
  emptyHint?: string;
}

const COL_LABELS: Record<string, string> = {
  "30d": "30d",
  "7d": "7d",
  "3d": "3d",
  "1d": "1d",
  rsi: "RSI",
  vol: "Vol×",
  rs: "vs SPY",
  trend: "Trend",
  burst: "Burst",
};

function cellValue(row: StockMetrics, col: string): { text: string; cls: string } {
  switch (col) {
    case "30d":
      return { text: formatPct(row.change30d), cls: pctClass(row.change30d) };
    case "7d":
      return { text: formatPct(row.change7d), cls: pctClass(row.change7d) };
    case "3d":
      return { text: formatPct(row.change3d), cls: pctClass(row.change3d) };
    case "1d":
      return { text: formatPct(row.change1d), cls: pctClass(row.change1d) };
    case "rsi":
      return {
        text: row.rsi14.toFixed(0),
        cls: row.rsi14 >= 70 ? "hot" : row.rsi14 <= 30 ? "cool" : "flat",
      };
    case "vol":
      return {
        text: `${row.volumeRatio.toFixed(1)}×`,
        cls: row.volumeRatio >= 1.5 ? "hot" : "flat",
      };
    case "rs":
      return {
        text: formatPct(row.relativeStrength30d),
        cls: pctClass(row.relativeStrength30d),
      };
    case "trend":
      return { text: row.trendScore.toFixed(0), cls: "flat" };
    case "burst":
      return { text: row.burstScore.toFixed(1), cls: "flat" };
    default:
      return { text: "—", cls: "flat" };
  }
}

export function StockTable({
  title,
  subtitle,
  rows,
  columns = ["30d", "7d", "1d", "rsi"],
  emptyHint = "No matches in this scan window.",
}: Props) {
  return (
    <section className="panel">
      <header className="panel-head">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </header>
      {rows.length === 0 ? (
        <p className="empty">{emptyHint}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Sector</th>
                <th className="num">Price</th>
                {columns.map((c) => (
                  <th key={c} className="num">
                    {COL_LABELS[c]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.symbol}>
                  <td>
                    <div className="sym">
                      <strong>
                        {row.symbol}
                        <span className="mkt">{row.market}</span>
                      </strong>
                      <span>{row.name}</span>
                    </div>
                  </td>
                  <td className="muted">{row.sector}</td>
                  <td className="num mono">{formatPrice(row.price)}</td>
                  {columns.map((c) => {
                    const v = cellValue(row, c);
                    return (
                      <td key={c} className={`num mono ${v.cls}`}>
                        {v.text}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows[0] && (
        <footer className="panel-foot muted">
          Top print: {rows[0].symbol} · vol {formatVolume(rows[0].volume)}
        </footer>
      )}
    </section>
  );
}
