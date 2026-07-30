import type { ChartResult, DailyBar } from "./yahoo";
import type { MarketId, SectorId, StockMeta } from "./universe";

export interface StockMetrics {
  symbol: string;
  name: string;
  sector: SectorId;
  market: MarketId;
  price: number;
  change1d: number;
  change3d: number;
  change7d: number;
  change30d: number;
  volume: number;
  avgVolume20: number;
  volumeRatio: number;
  trendSlope: number;
  trendR2: number;
  consecutiveUpDays: number;
  higherHighs: boolean;
  higherLows: boolean;
  rsi14: number;
  momentumScore: number;
  acceleration: number;
  breakout: boolean;
  distanceFrom20High: number;
  relativeStrength30d: number;
  volatility20: number;
  riskAdjustedReturn: number;
  burstScore: number;
  trendScore: number;
}

export interface SegmentPerformance {
  sector: SectorId;
  market: MarketId;
  etfSymbol?: string;
  change7d: number;
  change30d: number;
  avgStockChange7d: number;
  avgStockChange30d: number;
  leaders: { symbol: string; name: string; change7d: number }[];
  stockCount: number;
}

export interface ScanResult {
  scannedAt: string;
  universeSize: number;
  successCount: number;
  benchmarks: { US: number; IN: number };
  /** @deprecated use benchmarks.US — kept for older UI bits */
  benchmark30d: number;
  highRisers: StockMetrics[];
  trending: StockMetrics[];
  bursting: StockMetrics[];
  segments: SegmentPerformance[];
  volumeConfirmed: StockMetrics[];
  breakouts: StockMetrics[];
  riskAdjusted: StockMetrics[];
  overheated: StockMetrics[];
}

function pctChange(from: number, to: number): number {
  if (!from || !Number.isFinite(from)) return 0;
  return ((to - from) / from) * 100;
}

function mean(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function stdev(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  const v = mean(values.map((x) => (x - m) ** 2));
  return Math.sqrt(v);
}

function linearTrend(closes: number[]): { slopePct: number; r2: number } {
  const n = closes.length;
  if (n < 5) return { slopePct: 0, r2: 0 };
  const xs = closes.map((_, i) => i);
  const xMean = mean(xs);
  const yMean = mean(closes);
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - xMean;
    const dy = closes[i] - yMean;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const slope = denX === 0 ? 0 : num / denX;
  const slopePct = yMean === 0 ? 0 : (slope / yMean) * 100;
  const r2 = denX === 0 || denY === 0 ? 0 : (num * num) / (denX * denY);
  return { slopePct, r2 };
}

function computeRsi(closes: number[], period = 14): number {
  if (closes.length < period + 1) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    if (d >= 0) gains += d;
    else losses -= d;
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

function consecutiveUp(bars: DailyBar[]): number {
  let count = 0;
  for (let i = bars.length - 1; i > 0; i--) {
    if (bars[i].close > bars[i - 1].close) count++;
    else break;
  }
  return count;
}

function checkHigherHighsLows(bars: DailyBar[], lookback = 10): {
  higherHighs: boolean;
  higherLows: boolean;
} {
  const slice = bars.slice(-lookback);
  if (slice.length < 6) return { higherHighs: false, higherLows: false };
  const mid = Math.floor(slice.length / 2);
  const firstHigh = Math.max(...slice.slice(0, mid).map((b) => b.high));
  const secondHigh = Math.max(...slice.slice(mid).map((b) => b.high));
  const firstLow = Math.min(...slice.slice(0, mid).map((b) => b.low));
  const secondLow = Math.min(...slice.slice(mid).map((b) => b.low));
  return {
    higherHighs: secondHigh > firstHigh,
    higherLows: secondLow > firstLow,
  };
}

function changeOverDays(bars: DailyBar[], days: number): number {
  if (bars.length < 2) return 0;
  const end = bars[bars.length - 1].close;
  const idx = Math.max(0, bars.length - 1 - days);
  return pctChange(bars[idx].close, end);
}

export function computeStockMetrics(
  meta: StockMeta,
  chart: ChartResult,
  benchmark30d: number,
): StockMetrics {
  const bars = chart.bars;
  const closes = bars.map((b) => b.close);
  const volumes = bars.map((b) => b.volume);
  const price = closes[closes.length - 1];
  const change1d = changeOverDays(bars, 1);
  const change3d = changeOverDays(bars, 3);
  const change7d = changeOverDays(bars, 7);
  const change30d = changeOverDays(bars, Math.min(21, bars.length - 1));

  const avgVolume20 = mean(volumes.slice(-20));
  const volume = volumes[volumes.length - 1] ?? 0;
  const volumeRatio = avgVolume20 > 0 ? volume / avgVolume20 : 1;

  const { slopePct, r2 } = linearTrend(closes);
  const { higherHighs, higherLows } = checkHigherHighsLows(bars);
  const rsi14 = computeRsi(closes);

  const dailyReturns = closes
    .slice(1)
    .map((c, i) => (c - closes[i]) / closes[i]);
  const volatility20 = stdev(dailyReturns.slice(-20)) * Math.sqrt(252) * 100;

  const recentSlope = linearTrend(closes.slice(-7)).slopePct;
  const earlierSlope = linearTrend(
    closes.slice(0, Math.max(5, closes.length - 7)),
  ).slopePct;
  const acceleration = recentSlope - earlierSlope;

  const high20 = Math.max(...bars.slice(-20).map((b) => b.high));
  const distanceFrom20High = pctChange(high20, price);
  const breakout = price >= high20 * 0.995 && change3d > 0;

  const relativeStrength30d = change30d - benchmark30d;

  const momentumScore =
    change1d * 0.15 +
    change3d * 0.25 +
    change7d * 0.35 +
    change30d * 0.25;

  const burstScore =
    change1d * 2.2 +
    change3d * 1.4 +
    Math.max(0, volumeRatio - 1) * 8 +
    Math.max(0, acceleration) * 3 +
    (breakout ? 5 : 0) -
    (rsi14 > 78 ? 4 : 0);

  const trendScore =
    slopePct * 18 +
    r2 * 25 +
    consecutiveUp(bars) * 2.5 +
    (higherHighs ? 8 : 0) +
    (higherLows ? 8 : 0) +
    change30d * 0.35 +
    Math.max(0, relativeStrength30d) * 0.4;

  const riskAdjustedReturn =
    volatility20 > 0.5 ? change30d / volatility20 : change30d;

  return {
    symbol: meta.symbol,
    name: meta.name,
    sector: meta.sector,
    market: meta.market,
    price,
    change1d,
    change3d,
    change7d,
    change30d,
    volume,
    avgVolume20,
    volumeRatio,
    trendSlope: slopePct,
    trendR2: r2,
    consecutiveUpDays: consecutiveUp(bars),
    higherHighs,
    higherLows,
    rsi14,
    momentumScore,
    acceleration,
    breakout,
    distanceFrom20High,
    relativeStrength30d,
    volatility20,
    riskAdjustedReturn,
    burstScore,
    trendScore,
  };
}

function topBy(
  items: StockMetrics[],
  key: keyof StockMetrics,
  n: number,
  predicate?: (s: StockMetrics) => boolean,
): StockMetrics[] {
  return [...items]
    .filter(predicate ?? (() => true))
    .sort((a, b) => Number(b[key]) - Number(a[key]))
    .slice(0, n);
}

type EtfMetric = { symbol: string; change7d: number; change30d: number };

function buildSegments(
  stocks: StockMetrics[],
  market: MarketId,
  etfMetrics: Map<string, EtfMetric>,
): SegmentPerformance[] {
  const subset = stocks.filter((s) => s.market === market);
  const bySector = new Map<SectorId, StockMetrics[]>();
  for (const s of subset) {
    const list = bySector.get(s.sector) ?? [];
    list.push(s);
    bySector.set(s.sector, list);
  }

  const segments: SegmentPerformance[] = [];
  for (const [sector, list] of bySector) {
    const etf = etfMetrics.get(`${market}:${sector}`);
    const sorted = [...list].sort((a, b) => b.change7d - a.change7d);
    segments.push({
      sector,
      market,
      etfSymbol: etf?.symbol,
      change7d: etf?.change7d ?? mean(list.map((x) => x.change7d)),
      change30d: etf?.change30d ?? mean(list.map((x) => x.change30d)),
      avgStockChange7d: mean(list.map((x) => x.change7d)),
      avgStockChange30d: mean(list.map((x) => x.change30d)),
      leaders: sorted.slice(0, 3).map((x) => ({
        symbol: x.symbol,
        name: x.name,
        change7d: x.change7d,
      })),
      stockCount: list.length,
    });
  }
  segments.sort((a, b) => b.change7d - a.change7d);
  return segments;
}

export function buildScanResult(
  stocks: StockMetrics[],
  etfMetrics: Map<string, EtfMetric>,
  benchmarks: { US: number; IN: number },
  universeSize: number,
): ScanResult {
  return {
    scannedAt: new Date().toISOString(),
    universeSize,
    successCount: stocks.length,
    benchmarks,
    benchmark30d: benchmarks.IN || benchmarks.US,
    highRisers: topBy(stocks, "change30d", 25, (s) => s.change30d > 0),
    trending: topBy(
      stocks,
      "trendScore",
      20,
      (s) => s.trendSlope > 0 && s.trendR2 > 0.35 && s.change30d > 0,
    ),
    bursting: topBy(
      stocks,
      "burstScore",
      20,
      (s) => s.change1d > 0.5 || s.change3d > 2,
    ),
    segments: [
      ...buildSegments(stocks, "IN", etfMetrics),
      ...buildSegments(stocks, "US", etfMetrics),
    ],
    volumeConfirmed: topBy(
      stocks,
      "change7d",
      15,
      (s) => s.change7d > 2 && s.volumeRatio > 1.3,
    ),
    breakouts: topBy(
      stocks,
      "change3d",
      15,
      (s) => s.breakout && s.change7d > 0,
    ),
    riskAdjusted: topBy(
      stocks,
      "riskAdjustedReturn",
      15,
      (s) => s.change30d > 0,
    ),
    overheated: topBy(
      stocks,
      "rsi14",
      12,
      (s) => s.rsi14 >= 70 && s.change7d > 0,
    ),
  };
}

export function filterByMarket(
  rows: StockMetrics[],
  market: MarketId | "ALL",
): StockMetrics[] {
  if (market === "ALL") return rows;
  return rows.filter((r) => r.market === market);
}
