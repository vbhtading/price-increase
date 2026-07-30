# RiseScan

Next.js stock rise scanner for **Vercel**. Pulls the last ~30 trading days from Yahoo Finance and scores a liquid US universe for:

- **High risers** — largest ~30-day percent gains  
- **Price trends** — sustained upward structure (slope, R², higher highs/lows)  
- **Bursting now** — short-horizon thrust with volume and acceleration  
- **Segments (7d)** — sector ETF heat plus stock leaders  
- **Extra tools** — volume-confirmed rises, breakouts, risk-adjusted returns, overheated RSI

## Stack

- Next.js App Router + TypeScript + Tailwind  
- Server route `GET /api/scan` (Node.js, `maxDuration` 60s)  
- Yahoo Finance chart API (no API key)

## Local

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push this repo to GitHub  
2. Import the project in Vercel (framework: Next.js)  
3. Deploy — no env vars required  

The scan route caches CDN responses for ~5 minutes (`s-maxage=300`).

## Notes

- Not investment advice. Yahoo data can be delayed and occasionally rate-limited.  
- Universe is a curated large/mid-cap set across 10 sectors plus sector ETFs vs SPY.
