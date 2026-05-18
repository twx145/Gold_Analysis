# Gold Macro Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable Next.js and Netlify dashboard that explains gold macro drivers for beginners.

**Architecture:** A single dashboard UI calls a unified internal market-data API. Server services fetch and normalize external data, cache responses, fall back gracefully, and pass snapshots through a rules-driven macro analysis module.

**Tech Stack:** Next.js 16.2.6, React 19.2.6, TypeScript 6.0.3, Tailwind CSS 4.3.0, Recharts 3.8.1, Netlify Functions, Vitest.

---

### Task 1: Project Configuration

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `postcss.config.mjs`
- Create: `tailwind.config.ts`
- Create: `eslint.config.mjs`
- Create: `vitest.config.ts`
- Create: `netlify.toml`
- Create: `.env.example`
- Create: `.gitignore`

- [x] Pin current package versions from npm registry.
- [x] Configure Next.js, TypeScript strict mode, Tailwind, Vitest, ESLint, and Netlify build settings.

### Task 2: Red Tests For Core Logic

**Files:**
- Create: `analysis/macro-rules.test.ts`
- Create: `services/server/yahoo-finance.test.ts`
- Create: `types/market.ts`

- [x] Add failing tests for bearish, bullish, and neutral macro-analysis scenarios.
- [x] Add failing tests for Yahoo chart normalization and malformed payload handling.

### Task 3: Analysis And Server Data Layer

**Files:**
- Create: `analysis/macro-rules.ts`
- Create: `analysis/education.ts`
- Create: `services/server/yahoo-finance.ts`
- Create: `services/server/fred.ts`
- Create: `services/server/cache.ts`
- Create: `services/server/env.ts`
- Create: `services/server/fallback-data.ts`
- Create: `services/server/market-data.ts`

- [x] Implement rules that convert market snapshots into beginner-friendly explanations.
- [x] Implement Yahoo/FRED clients with timeouts, normalization, cache, and fallback data.
- [x] Run `npm test` and confirm the red tests turn green.

### Task 4: API Adapters

**Files:**
- Create: `app/api/market-data/route.ts`
- Create: `netlify/functions/market-data.mts`

- [x] Expose `/api/market-data?range=1M|3M|6M|1Y` through both local Next and Netlify Function adapters.
- [x] Return JSON errors with helpful messages and no leaked secrets.

### Task 5: Dashboard UI

**Files:**
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `components/ui/*.tsx`
- Create: `components/dashboard/*.tsx`
- Create: `hooks/use-market-dashboard.ts`
- Create: `services/client/market-api.ts`
- Create: `lib/formatters.ts`
- Create: `lib/utils.ts`
- Create: `styles/chart-theme.ts`

- [x] Build the responsive dark financial dashboard with market cards, charts, analysis, sidebar controls, loading, empty, and error states.
- [x] Keep UI components presentation-only and keep fetching in hooks/services.

### Task 6: Documentation And Verification

**Files:**
- Modify: `README.md`

- [x] Document local run, Netlify deployment, environment variables, and extension points.
- [x] Run `npm install`, `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
- [x] Start the app and inspect local HTTP responses; browser plugin was blocked by client on localhost.
