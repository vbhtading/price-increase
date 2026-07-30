export interface DailyBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ChartResult {
  symbol: string;
  bars: DailyBar[];
  currency?: string;
  exchange?: string;
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      meta?: { currency?: string; exchangeName?: string; symbol?: string };
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          open?: (number | null)[];
          high?: (number | null)[];
          low?: (number | null)[];
          close?: (number | null)[];
          volume?: (number | null)[];
        }>;
      };
    }>;
    error?: { code?: string; description?: string } | null;
  };
}

const YAHOO_CHART =
  "https://query1.finance.yahoo.com/v8/finance/chart";

async function fetchWithTimeout(
  url: string,
  ms = 12_000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; RiseScan/1.0; +https://vercel.com)",
        Accept: "application/json",
      },
      next: { revalidate: 300 },
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchYahooChart(
  symbol: string,
  range: "1mo" | "5d" | "3mo" = "1mo",
  interval: "1d" | "1h" = "1d",
): Promise<ChartResult | null> {
  const url = `${YAHOO_CHART}/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false&events=div%7Csplit`;

  try {
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;

    const data = (await res.json()) as YahooChartResponse;
    const result = data.chart?.result?.[0];
    if (!result?.timestamp?.length) return null;

    const quote = result.indicators?.quote?.[0];
    if (!quote) return null;

    const bars: DailyBar[] = [];
    for (let i = 0; i < result.timestamp.length; i++) {
      const close = quote.close?.[i];
      const open = quote.open?.[i];
      const high = quote.high?.[i];
      const low = quote.low?.[i];
      const volume = quote.volume?.[i];
      if (
        close == null ||
        open == null ||
        high == null ||
        low == null ||
        volume == null ||
        !Number.isFinite(close)
      ) {
        continue;
      }
      bars.push({
        date: new Date(result.timestamp[i] * 1000).toISOString().slice(0, 10),
        open,
        high,
        low,
        close,
        volume,
      });
    }

    if (bars.length < 3) return null;

    return {
      symbol: result.meta?.symbol ?? symbol,
      bars,
      currency: result.meta?.currency,
      exchange: result.meta?.exchangeName,
    };
  } catch {
    return null;
  }
}

/** Fetch many symbols with bounded concurrency (Vercel-friendly). */
export async function fetchManyCharts(
  symbols: string[],
  concurrency = 8,
  range: "1mo" | "5d" | "3mo" = "1mo",
): Promise<Map<string, ChartResult>> {
  const out = new Map<string, ChartResult>();
  let idx = 0;

  async function worker() {
    while (idx < symbols.length) {
      const current = symbols[idx++];
      const chart = await fetchYahooChart(current, range);
      if (chart) out.set(current, chart);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, symbols.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return out;
}
