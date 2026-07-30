import {
  BENCHMARK_IN,
  BENCHMARK_US,
  SECTOR_ETFS,
  STOCK_UNIVERSE,
  yahooKey,
} from "./universe";
import { fetchManyCharts, fetchYahooChart } from "./yahoo";
import {
  buildScanResult,
  computeStockMetrics,
  type ScanResult,
} from "./analytics";

function barsChange30d(
  bars: { close: number }[] | undefined,
): number {
  if (!bars || bars.length < 2) return 0;
  return ((bars[bars.length - 1].close - bars[0].close) / bars[0].close) * 100;
}

export async function runMarketScan(): Promise<ScanResult> {
  const stockYahoo = STOCK_UNIVERSE.map((s) => yahooKey(s));
  const etfSymbols = SECTOR_ETFS.map((e) => e.symbol);
  const allSymbols = [
    ...new Set([...stockYahoo, ...etfSymbols, BENCHMARK_US, BENCHMARK_IN]),
  ];

  // Higher concurrency for large NSE+US universe (Vercel 60s budget)
  const charts = await fetchManyCharts(allSymbols, 16, "1mo");

  for (const bench of [BENCHMARK_US, BENCHMARK_IN]) {
    if (!charts.has(bench)) {
      const retry = await fetchYahooChart(bench, "1mo");
      if (retry) charts.set(bench, retry);
    }
  }

  const benchmarks = {
    US: barsChange30d(charts.get(BENCHMARK_US)?.bars),
    IN: barsChange30d(charts.get(BENCHMARK_IN)?.bars),
  };

  const stocks = [];
  for (const meta of STOCK_UNIVERSE) {
    const chart = charts.get(yahooKey(meta));
    if (!chart || chart.bars.length < 5) continue;
    const bench =
      meta.market === "IN" ? benchmarks.IN : benchmarks.US;
    stocks.push(computeStockMetrics(meta, chart, bench));
  }

  const etfMetrics = new Map<
    string,
    { symbol: string; change7d: number; change30d: number }
  >();
  for (const etf of SECTOR_ETFS) {
    const chart = charts.get(etf.symbol);
    if (!chart || chart.bars.length < 5) continue;
    const bars = chart.bars;
    const end = bars[bars.length - 1].close;
    const i7 = Math.max(0, bars.length - 1 - 7);
    etfMetrics.set(`${etf.market}:${etf.sector}`, {
      symbol: etf.symbol.replace(/\.NS$/, ""),
      change7d: ((end - bars[i7].close) / bars[i7].close) * 100,
      change30d: ((end - bars[0].close) / bars[0].close) * 100,
    });
  }

  return buildScanResult(
    stocks,
    etfMetrics,
    benchmarks,
    STOCK_UNIVERSE.length,
  );
}
