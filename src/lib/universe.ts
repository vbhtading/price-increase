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

export interface StockMeta {
  symbol: string;
  name: string;
  sector: SectorId;
}

/** Liquid large/mid-cap universe spanning major US segments */
export const STOCK_UNIVERSE: StockMeta[] = [
  // Technology
  { symbol: "AAPL", name: "Apple", sector: "Technology" },
  { symbol: "MSFT", name: "Microsoft", sector: "Technology" },
  { symbol: "NVDA", name: "NVIDIA", sector: "Technology" },
  { symbol: "AVGO", name: "Broadcom", sector: "Technology" },
  { symbol: "ORCL", name: "Oracle", sector: "Technology" },
  { symbol: "CRM", name: "Salesforce", sector: "Technology" },
  { symbol: "AMD", name: "AMD", sector: "Technology" },
  { symbol: "ADBE", name: "Adobe", sector: "Technology" },
  { symbol: "INTC", name: "Intel", sector: "Technology" },
  { symbol: "CSCO", name: "Cisco", sector: "Technology" },
  { symbol: "NOW", name: "ServiceNow", sector: "Technology" },
  { symbol: "PLTR", name: "Palantir", sector: "Technology" },
  // Healthcare
  { symbol: "UNH", name: "UnitedHealth", sector: "Healthcare" },
  { symbol: "JNJ", name: "Johnson & Johnson", sector: "Healthcare" },
  { symbol: "LLY", name: "Eli Lilly", sector: "Healthcare" },
  { symbol: "ABBV", name: "AbbVie", sector: "Healthcare" },
  { symbol: "MRK", name: "Merck", sector: "Healthcare" },
  { symbol: "PFE", name: "Pfizer", sector: "Healthcare" },
  { symbol: "TMO", name: "Thermo Fisher", sector: "Healthcare" },
  { symbol: "ISRG", name: "Intuitive Surgical", sector: "Healthcare" },
  // Financials
  { symbol: "JPM", name: "JPMorgan", sector: "Financials" },
  { symbol: "V", name: "Visa", sector: "Financials" },
  { symbol: "MA", name: "Mastercard", sector: "Financials" },
  { symbol: "BAC", name: "Bank of America", sector: "Financials" },
  { symbol: "GS", name: "Goldman Sachs", sector: "Financials" },
  { symbol: "MS", name: "Morgan Stanley", sector: "Financials" },
  { symbol: "BLK", name: "BlackRock", sector: "Financials" },
  { symbol: "SCHW", name: "Charles Schwab", sector: "Financials" },
  // Consumer
  { symbol: "AMZN", name: "Amazon", sector: "Consumer" },
  { symbol: "TSLA", name: "Tesla", sector: "Consumer" },
  { symbol: "HD", name: "Home Depot", sector: "Consumer" },
  { symbol: "MCD", name: "McDonald's", sector: "Consumer" },
  { symbol: "NKE", name: "Nike", sector: "Consumer" },
  { symbol: "SBUX", name: "Starbucks", sector: "Consumer" },
  { symbol: "COST", name: "Costco", sector: "Consumer" },
  { symbol: "WMT", name: "Walmart", sector: "Consumer" },
  { symbol: "PG", name: "Procter & Gamble", sector: "Consumer" },
  { symbol: "KO", name: "Coca-Cola", sector: "Consumer" },
  // Energy
  { symbol: "XOM", name: "Exxon Mobil", sector: "Energy" },
  { symbol: "CVX", name: "Chevron", sector: "Energy" },
  { symbol: "COP", name: "ConocoPhillips", sector: "Energy" },
  { symbol: "SLB", name: "Schlumberger", sector: "Energy" },
  { symbol: "EOG", name: "EOG Resources", sector: "Energy" },
  // Industrials
  { symbol: "CAT", name: "Caterpillar", sector: "Industrials" },
  { symbol: "GE", name: "GE Aerospace", sector: "Industrials" },
  { symbol: "HON", name: "Honeywell", sector: "Industrials" },
  { symbol: "UPS", name: "UPS", sector: "Industrials" },
  { symbol: "BA", name: "Boeing", sector: "Industrials" },
  { symbol: "DE", name: "John Deere", sector: "Industrials" },
  { symbol: "RTX", name: "RTX", sector: "Industrials" },
  // Communication
  { symbol: "GOOGL", name: "Alphabet", sector: "Communication" },
  { symbol: "META", name: "Meta", sector: "Communication" },
  { symbol: "NFLX", name: "Netflix", sector: "Communication" },
  { symbol: "DIS", name: "Disney", sector: "Communication" },
  { symbol: "CMCSA", name: "Comcast", sector: "Communication" },
  { symbol: "TMUS", name: "T-Mobile", sector: "Communication" },
  // Utilities
  { symbol: "NEE", name: "NextEra Energy", sector: "Utilities" },
  { symbol: "DUK", name: "Duke Energy", sector: "Utilities" },
  { symbol: "SO", name: "Southern Co", sector: "Utilities" },
  { symbol: "AEP", name: "American Electric", sector: "Utilities" },
  // Materials
  { symbol: "LIN", name: "Linde", sector: "Materials" },
  { symbol: "APD", name: "Air Products", sector: "Materials" },
  { symbol: "FCX", name: "Freeport-McMoRan", sector: "Materials" },
  { symbol: "NEM", name: "Newmont", sector: "Materials" },
  // Real Estate
  { symbol: "AMT", name: "American Tower", sector: "Real Estate" },
  { symbol: "PLD", name: "Prologis", sector: "Real Estate" },
  { symbol: "EQIX", name: "Equinix", sector: "Real Estate" },
  { symbol: "SPG", name: "Simon Property", sector: "Real Estate" },
];

/** Sector ETF proxies for segment benchmarking */
export const SECTOR_ETFS: { symbol: string; sector: SectorId; name: string }[] =
  [
    { symbol: "XLK", sector: "Technology", name: "Technology Select" },
    { symbol: "XLV", sector: "Healthcare", name: "Health Care Select" },
    { symbol: "XLF", sector: "Financials", name: "Financial Select" },
    { symbol: "XLY", sector: "Consumer", name: "Consumer Discretionary" },
    { symbol: "XLE", sector: "Energy", name: "Energy Select" },
    { symbol: "XLI", sector: "Industrials", name: "Industrial Select" },
    { symbol: "XLC", sector: "Communication", name: "Communication Services" },
    { symbol: "XLU", sector: "Utilities", name: "Utilities Select" },
    { symbol: "XLB", sector: "Materials", name: "Materials Select" },
    { symbol: "XLRE", sector: "Real Estate", name: "Real Estate Select" },
  ];

export const BENCHMARK = "SPY";
