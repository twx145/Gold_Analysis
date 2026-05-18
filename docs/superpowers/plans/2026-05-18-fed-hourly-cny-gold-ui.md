# Fed Chart, Hourly Gold, CNY Gold, and UI Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Fed rate chart, switch the gold main chart to hourly data when supported, add a CNY gold chart, and make the dashboard feel more polished and professional.

**Architecture:** Extend the existing `DashboardPayload` rather than adding a second API. Server services will fetch more historical FRED data, Yahoo hourly gold where possible, and USD/CNY for derived RMB gold. UI remains presentation-only and consumes the expanded payload.

**Tech Stack:** Next.js 16, TypeScript, Netlify Functions, Recharts, Vitest, Tailwind CSS.

---

### Task 1: Red Tests

**Files:**
- Create: `services/server/cny-gold.test.ts`
- Modify: `services/server/yahoo-finance.test.ts`
- Modify: `services/server/fred.test.ts`

- [x] Add a failing test proving CNY gold is derived as `XAU/USD * USD/CNY / 31.1034768`.
- [x] Add a failing test proving Yahoo gold uses `60m` interval for `1M` and daily interval for longer ranges.
- [x] Add a failing test proving FRED observations normalize to a sorted historical series.

### Task 2: Server Data Model

**Files:**
- Modify: `types/market.ts`
- Modify: `services/server/fred.ts`
- Modify: `services/server/yahoo-finance.ts`
- Create: `services/server/cny-gold.ts`
- Modify: `services/server/fallback-data.ts`
- Modify: `services/server/market-data.ts`

- [x] Add `cnyGold` to `DashboardPayload.instruments`.
- [x] Add `series` to `FedRateSnapshot`.
- [x] Add `dataInterval` metadata to market instruments.
- [x] Fetch hourly gold for `1M`, daily for longer ranges.
- [x] Fetch USD/CNY from Yahoo and derive RMB gold per gram.
- [x] Fetch up to 24 FRED `FEDFUNDS` observations for charting.

### Task 3: UI Upgrade

**Files:**
- Modify: `components/dashboard/dashboard-shell.tsx`
- Modify: `components/dashboard/market-overview.tsx`
- Modify: `components/dashboard/instrument-chart.tsx`
- Create: `components/dashboard/fed-rate-chart.tsx`
- Modify: `components/dashboard/dashboard-sidebar.tsx`
- Modify: `components/dashboard/indicator-education.tsx`
- Modify: `styles/chart-theme.ts`
- Modify: `lib/formatters.ts`

- [x] Add a Fed Rate historical chart.
- [x] Add a CNY gold chart.
- [x] Show a badge when gold is hourly.
- [x] Improve spacing, panel contrast, chart header information, and dashboard hierarchy.
- [x] Keep all UI text beginner-friendly and avoid investment advice.

### Task 4: Verification And Deployment

**Files:**
- Modify: `README.md`

- [x] Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
- [x] Smoke test `/api/market-data?range=1M`.
- [ ] Deploy to Netlify from a clean staging copy.
- [ ] Verify the deployed API includes `cnyGold`, `fedRate.series`, and live quality.
