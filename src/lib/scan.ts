import {
  BENCHMARK,
  SECTOR_ETFS,
  STOCK_UNIVERSE,
  type SectorId,
} from "./universe";
import { fetchManyCharts, fetchYahooChart } from "./yahoo";
import {
  buildScanResult,
  computeStockMetrics,
  type ScanResult,
} from "./analytics";

export async function runMarketScan(): Promise<ScanResult> {
  const stockSymbols = STOCK_UNIVERSE.map((s) => s.symbol);
  const etfSymbols = SECTOR_ETFS.map((e) => e.symbol);
  const allSymbols = [...new Set([...stockSymbols, ...etfSymbols, BENCHMARK])];

  const charts = await fetchManyCharts(allSymbols, 10, "1mo");

  // Ensure benchmark exists; retry once if missing
  if (!charts.has(BENCHMARK)) {
    const spy = await fetchYahooChart(BENCHMARK, "1mo");
    if (spy) charts.set(BENCHMARK, spy);
  }

  const spyBars = charts.get(BENCHMARK)?.bars;
  const benchmark30d = spyBars
    ? ((spyBars[spyBars.length - 1].close - spyBars[0].close) /
        spyBars[0].close) *
      100
    : 0;

  const stocks = [];
  for (const meta of STOCK_UNIVERSE) {
    const chart = charts.get(meta.symbol);
    if (!chart || chart.bars.length < 5) continue;
    stocks.push(computeStockMetrics(meta, chart, benchmark30d));
  }

  const etfMetrics = new Map<
    SectorId,
    { symbol: string; change7d: number; change30d: number }
  >();
  for (const etf of SECTOR_ETFS) {
    const chart = charts.get(etf.symbol);
    if (!chart || chart.bars.length < 5) continue;
    const bars = chart.bars;
    const end = bars[bars.length - 1].close;
    const i7 = Math.max(0, bars.length - 1 - 7);
    const i30 = 0;
    etfMetrics.set(etf.sector, {
      symbol: etf.symbol,
      change7d: ((end - bars[i7].close) / bars[i7].close) * 100,
      change30d: ((end - bars[i30].close) / bars[i30].close) * 100,
    });
  }

  return buildScanResult(
    stocks,
    etfMetrics,
    benchmark30d,
    STOCK_UNIVERSE.length,
  );
}
