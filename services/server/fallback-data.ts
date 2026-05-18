import { indicatorEducation } from "@/analysis/education";
import type {
  DashboardPayload,
  FedRateSnapshot,
  MarketInstrument,
  MarketRange
} from "@/types/market";

const RANGE_POINTS: Record<MarketRange, number> = {
  "1M": 30,
  "3M": 90,
  "6M": 180,
  "1Y": 365
};

function toDate(daysAgo: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function makeSeries(range: MarketRange, base: number, drift: number, wave: number) {
  const points = RANGE_POINTS[range];

  return Array.from({ length: points }, (_, index) => {
    const remaining = points - index - 1;
    const trend = (index / Math.max(points - 1, 1)) * drift;
    const cycle = Math.sin(index / 6) * wave;

    return {
      date: toDate(remaining),
      value: Number((base + trend + cycle).toFixed(4))
    };
  });
}

function makeInstrument(
  id: MarketInstrument["id"],
  range: MarketRange,
  name: string,
  symbol: string,
  unit: MarketInstrument["unit"],
  base: number,
  drift: number,
  wave: number
): MarketInstrument {
  const series = makeSeries(range, base, drift, wave);
  const current = series.at(-1)?.value ?? base;
  const previousClose = series.at(-2)?.value ?? base;
  const change = current - previousClose;

  return {
    id,
    name,
    symbol,
    current,
    previousClose,
    change,
    changePercent: previousClose === 0 ? 0 : (change / previousClose) * 100,
    unit,
    series,
    explanation: indicatorEducation[id]
  };
}

export function makeFallbackFedRate(): FedRateSnapshot {
  return {
    currentRate: 4.5,
    previousRate: 4.5,
    change: 0,
    lastUpdated: toDate(0),
    source: "Demo fallback",
    explanation: indicatorEducation.fedRate
  };
}

export function makeFallbackDashboardData(
  range: MarketRange,
  warnings: string[] = []
): DashboardPayload {
  const gold = makeInstrument("gold", range, "XAU/USD Spot", "XAUUSD=X", "usd", 2350, 55, 18);
  const dxy = makeInstrument("dxy", range, "US Dollar Index", "DX-Y.NYB", "index", 104, -1.2, 0.45);
  const us10y = makeInstrument("us10y", range, "US 10Y Yield", "^TNX", "percent", 4.45, -0.18, 0.06);

  return {
    range,
    updatedAt: new Date().toISOString(),
    dataQuality: "demo",
    warnings,
    instruments: {
      gold,
      dxy,
      us10y
    },
    fedRate: makeFallbackFedRate(),
    analysis: {
      status: "Neutral",
      confidence: 0.5,
      headline: "等待宏观数据",
      summary: "当前正在使用演示数据，适合查看仪表盘结构，不适合解读真实市场。",
      reasons: ["外部数据源不可用时，系统会回退到演示数据并明确提示。"],
      signals: []
    }
  };
}
