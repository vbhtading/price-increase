import { INDIA_STOCKS } from "./universe-india";

export type SectorId =
  | "Technology"
  | "Healthcare"
  | "Financials"
  | "Consumer"
  | "Energy"
  | "Industrials"
  | "Communication"
  | "Utilities"
  | "Materials"
  | "Real Estate";

export type MarketId = "US" | "IN";

export interface StockMeta {
  symbol: string;
  name: string;
  sector: SectorId;
  market: MarketId;
  /** Yahoo Finance ticker used for chart fetches */
  yahooSymbol: string;
}

function us(symbol: string, name: string, sector: SectorId): StockMeta {
  return { symbol, name, sector, market: "US", yahooSymbol: symbol };
}

/** Liquid large/mid-cap US universe */
export const US_STOCKS: StockMeta[] = [
  us("AAPL", "Apple", "Technology"),
  us("MSFT", "Microsoft", "Technology"),
  us("NVDA", "NVIDIA", "Technology"),
  us("AVGO", "Broadcom", "Technology"),
  us("ORCL", "Oracle", "Technology"),
  us("CRM", "Salesforce", "Technology"),
  us("AMD", "AMD", "Technology"),
  us("ADBE", "Adobe", "Technology"),
  us("INTC", "Intel", "Technology"),
  us("CSCO", "Cisco", "Technology"),
  us("NOW", "ServiceNow", "Technology"),
  us("PLTR", "Palantir", "Technology"),
  us("UNH", "UnitedHealth", "Healthcare"),
  us("JNJ", "Johnson & Johnson", "Healthcare"),
  us("LLY", "Eli Lilly", "Healthcare"),
  us("ABBV", "AbbVie", "Healthcare"),
  us("MRK", "Merck", "Healthcare"),
  us("PFE", "Pfizer", "Healthcare"),
  us("TMO", "Thermo Fisher", "Healthcare"),
  us("ISRG", "Intuitive Surgical", "Healthcare"),
  us("JPM", "JPMorgan", "Financials"),
  us("V", "Visa", "Financials"),
  us("MA", "Mastercard", "Financials"),
  us("BAC", "Bank of America", "Financials"),
  us("GS", "Goldman Sachs", "Financials"),
  us("MS", "Morgan Stanley", "Financials"),
  us("BLK", "BlackRock", "Financials"),
  us("SCHW", "Charles Schwab", "Financials"),
  us("AMZN", "Amazon", "Consumer"),
  us("TSLA", "Tesla", "Consumer"),
  us("HD", "Home Depot", "Consumer"),
  us("MCD", "McDonald's", "Consumer"),
  us("NKE", "Nike", "Consumer"),
  us("SBUX", "Starbucks", "Consumer"),
  us("COST", "Costco", "Consumer"),
  us("WMT", "Walmart", "Consumer"),
  us("PG", "Procter & Gamble", "Consumer"),
  us("KO", "Coca-Cola", "Consumer"),
  us("XOM", "Exxon Mobil", "Energy"),
  us("CVX", "Chevron", "Energy"),
  us("COP", "ConocoPhillips", "Energy"),
  us("SLB", "Schlumberger", "Energy"),
  us("EOG", "EOG Resources", "Energy"),
  us("CAT", "Caterpillar", "Industrials"),
  us("GE", "GE Aerospace", "Industrials"),
  us("HON", "Honeywell", "Industrials"),
  us("UPS", "UPS", "Industrials"),
  us("BA", "Boeing", "Industrials"),
  us("DE", "John Deere", "Industrials"),
  us("RTX", "RTX", "Industrials"),
  us("GOOGL", "Alphabet", "Communication"),
  us("META", "Meta", "Communication"),
  us("NFLX", "Netflix", "Communication"),
  us("DIS", "Disney", "Communication"),
  us("CMCSA", "Comcast", "Communication"),
  us("TMUS", "T-Mobile", "Communication"),
  us("NEE", "NextEra Energy", "Utilities"),
  us("DUK", "Duke Energy", "Utilities"),
  us("SO", "Southern Co", "Utilities"),
  us("AEP", "American Electric", "Utilities"),
  us("LIN", "Linde", "Materials"),
  us("APD", "Air Products", "Materials"),
  us("FCX", "Freeport-McMoRan", "Materials"),
  us("NEM", "Newmont", "Materials"),
  us("AMT", "American Tower", "Real Estate"),
  us("PLD", "Prologis", "Real Estate"),
  us("EQIX", "Equinix", "Real Estate"),
  us("SPG", "Simon Property", "Real Estate"),
];

export const STOCK_UNIVERSE: StockMeta[] = [...US_STOCKS, ...INDIA_STOCKS];

export const BENCHMARK_US = "SPY";
export const BENCHMARK_IN = "NIFTYBEES.NS";

/** Sector ETF proxies — US Select Sector SPDRs + India Nippon/others where available */
export const SECTOR_ETFS: {
  symbol: string;
  sector: SectorId;
  name: string;
  market: MarketId;
}[] = [
  { symbol: "XLK", sector: "Technology", name: "Technology Select", market: "US" },
  { symbol: "XLV", sector: "Healthcare", name: "Health Care Select", market: "US" },
  { symbol: "XLF", sector: "Financials", name: "Financial Select", market: "US" },
  { symbol: "XLY", sector: "Consumer", name: "Consumer Discretionary", market: "US" },
  { symbol: "XLE", sector: "Energy", name: "Energy Select", market: "US" },
  { symbol: "XLI", sector: "Industrials", name: "Industrial Select", market: "US" },
  { symbol: "XLC", sector: "Communication", name: "Communication Services", market: "US" },
  { symbol: "XLU", sector: "Utilities", name: "Utilities Select", market: "US" },
  { symbol: "XLB", sector: "Materials", name: "Materials Select", market: "US" },
  { symbol: "XLRE", sector: "Real Estate", name: "Real Estate Select", market: "US" },
  { symbol: "ITBEES.NS", sector: "Technology", name: "Nippon India IT ETF", market: "IN" },
  { symbol: "PHARMABEES.NS", sector: "Healthcare", name: "Nippon India Pharma ETF", market: "IN" },
  { symbol: "BANKBEES.NS", sector: "Financials", name: "Nippon India Bank ETF", market: "IN" },
  { symbol: "CONSUMBEES.NS", sector: "Consumer", name: "Nippon India Consumption", market: "IN" },
  { symbol: "PSUBNKBEES.NS", sector: "Financials", name: "Nippon India PSU Bank", market: "IN" },
];

export function yahooKey(meta: Pick<StockMeta, "yahooSymbol" | "symbol">): string {
  return meta.yahooSymbol || meta.symbol;
}
