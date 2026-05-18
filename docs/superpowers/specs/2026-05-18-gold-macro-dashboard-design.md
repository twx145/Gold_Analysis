# Gold Macro Analysis Dashboard Design

## Product Shape

Build a dark, professional financial dashboard that helps beginners understand why gold is rising or falling. The first screen is the working dashboard, not a landing page. It combines market data, charts, a rules-driven macro analysis engine, and plain-language education for each indicator.

## Architecture

The app uses Next.js App Router with TypeScript, Tailwind CSS, shadcn-style local UI primitives, and Recharts. The frontend calls one internal market-data endpoint so UI components do not know about Yahoo Finance or FRED. The backend path is implemented both as a Next route for local `next dev` and as a Netlify Function for Netlify deployment.

## Data Sources

Yahoo Finance provides chart data for spot gold (`XAUUSD=X`), the US Dollar Index (`DX-Y.NYB`), and the US 10-year yield proxy (`^TNX`, normalized from the Yahoo quote scale). FRED is optional for Federal Reserve rate data through `FRED_API_KEY`; when the key is absent or a source fails, the API returns clearly marked fallback data with warnings.

## Analysis Rules

The rules engine scores DXY, US10Y, gold momentum, and Fed rate direction. DXY up and US10Y up together produce a bearish pressure explanation. DXY down and US10Y down together produce a bullish support explanation. Conflicting signals produce a neutral status with lower confidence and beginner-friendly reasons.

## UI Flow

The page contains a top market overview, a gold main chart, DXY and US10Y trend panels, an AI-style analysis panel, a market status card, and a sidebar for range selection, refresh, indicator visibility, and teaching mode. Loading, error, partial-data, and empty states are explicit.

## Deployment

Netlify uses `netlify.toml`, `@netlify/plugin-nextjs`, and `netlify/functions/market-data.mts`. Secrets stay in Netlify environment variables and `.env.example` documents the optional keys.
