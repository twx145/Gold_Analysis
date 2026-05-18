import { analyzeMacroMarket } from "@/analysis/macro-rules";
import { indicatorEducation } from "@/analysis/education";
import type {
  DashboardPayload,
  FedRateSnapshot,
  MarketInstrument,
  MarketRange
} from "@/types/market";
import { deriveCnyGoldInstrument } from "@/services/server/cny-gold";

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
  wave: number,
  dataInterval: MarketInstrument["dataInterval"] = "1d"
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
    dataInterval,
    series,
    explanation: indicatorEducation[id] ?? indicatorEducation.gold
  };
}

function makeFedSeries() {
  return Array.from({ length: 24 }, (_, index) => {
    const remaining = 23 - index;
    const value = index < 8 ? 5.25 : index < 16 ? 5 : 4.75;

    return {
      date: toDate(remaining * 30),
      value
    };
  });
}

export function makeFallbackFedRate(): FedRateSnapshot {
  const series = makeFedSeries();
  const current = series.at(-1)?.value ?? 4.75;
  const previous = series.at(-2)?.value ?? current;

  return {
    currentRate: current,
    previousRate: previous,
    change: current - previous,
    lastUpdated: series.at(-1)?.date ?? toDate(0),
    source: "Demo fallback",
    series,
    explanation: indicatorEducation.fedRate
  };
}

export function makeFallbackDashboardData(
  range: MarketRange,
  warnings: string[] = []
): DashboardPayload {
  const gold = makeInstrument(
    "gold",
    range,
    "Gold Futures Proxy",
    "GC=F",
    "usd",
    2350,
    55,
    18,
    range === "1M" ? "60m" : "1d"
  );
  const usdCny = makeInstrument("usdcny", range, "USD/CNY", "CNY=X", "cny", 7.2, -0.08, 0.03);
  const cnyGold = deriveCnyGoldInstrument(gold, usdCny);
  const dxy = makeInstrument("dxy", range, "US Dollar Index", "DX-Y.NYB", "index", 104, -1.2, 0.45);
  const us10y = makeInstrument("us10y", range, "US 10Y Yield", "^TNX", "percent", 4.45, -0.18, 0.06);
  const payload: DashboardPayload = {
    range,
    updatedAt: new Date().toISOString(),
    dataQuality: "demo",
    warnings,
    instruments: {
      gold,
      cnyGold,
      usdcny: usdCny,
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

  return {
    ...payload,
    analysis: analyzeMacroMarket(payload)
  };
}
