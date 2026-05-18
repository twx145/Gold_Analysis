import { analyzeMacroMarket } from "@/analysis/macro-rules";
import type {
  DashboardPayload,
  DataQuality,
  FedRateSnapshot,
  MarketInstrument,
  MarketRange
} from "@/types/market";
import { getOrSetCache } from "@/services/server/cache";
import { deriveCnyGoldInstrument } from "@/services/server/cny-gold";
import { readNumberEnv } from "@/services/server/env";
import { makeFallbackDashboardData, makeFallbackFedRate } from "@/services/server/fallback-data";
import { fetchFedRateSnapshot } from "@/services/server/fred";
import { fetchGoldInstrument } from "@/services/server/gold-price";
import { fetchYahooInstrument, yahooInstruments } from "@/services/server/yahoo-finance";

const VALID_RANGES: MarketRange[] = ["1M", "3M", "6M", "1Y"];

export function parseMarketRange(value: string | null | undefined): MarketRange {
  return VALID_RANGES.includes(value as MarketRange) ? (value as MarketRange) : "1M";
}

function qualityFromFailures(failures: number, totalSources: number): DataQuality {
  if (failures === 0) {
    return "live";
  }

  if (failures >= totalSources) {
    return "demo";
  }

  return "partial";
}

async function settleInstrument(
  id: "dxy" | "us10y" | "usdcny",
  range: MarketRange,
  fallback: MarketInstrument
): Promise<{ value: MarketInstrument; warning?: string; failed: boolean }> {
  try {
    return {
      value: await fetchYahooInstrument(yahooInstruments[id], range),
      failed: false
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown market data error";

    return {
      value: fallback,
      warning: `${fallback.name} 使用演示数据：${message}`,
      failed: true
    };
  }
}

async function settleGoldInstrument(
  range: MarketRange,
  fallback: MarketInstrument
): Promise<{ value: MarketInstrument; warning?: string; failed: boolean }> {
  try {
    return {
      value: await fetchGoldInstrument(range),
      failed: false
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown gold data error";

    return {
      value: fallback,
      warning: `${fallback.name} 使用演示数据：${message}`,
      failed: true
    };
  }
}

async function settleFedRate(
  fallback: FedRateSnapshot
): Promise<{ value: FedRateSnapshot; warning?: string; failed: boolean }> {
  try {
    return {
      value: await fetchFedRateSnapshot(),
      failed: false
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown FRED error";

    return {
      value: fallback,
      warning: `美联储利率使用演示数据：${message}`,
      failed: true
    };
  }
}

async function loadMarketDashboardData(range: MarketRange): Promise<DashboardPayload> {
  const fallback = makeFallbackDashboardData(range);
  const [gold, usdCny, dxy, us10y, fedRate] = await Promise.all([
    settleGoldInstrument(range, fallback.instruments.gold),
    settleInstrument("usdcny", range, fallback.instruments.usdcny),
    settleInstrument("dxy", range, fallback.instruments.dxy),
    settleInstrument("us10y", range, fallback.instruments.us10y),
    settleFedRate(makeFallbackFedRate())
  ]);
  const warnings = [gold.warning, usdCny.warning, dxy.warning, us10y.warning, fedRate.warning].filter(
    (item): item is string => Boolean(item)
  );
  const failures = [gold, usdCny, dxy, us10y, fedRate].filter((item) => item.failed).length;
  const cnyGold = deriveCnyGoldInstrument(gold.value, usdCny.value);
  const payload: DashboardPayload = {
    range,
    updatedAt: new Date().toISOString(),
    dataQuality: qualityFromFailures(failures, 5),
    warnings,
    instruments: {
      gold: gold.value,
      cnyGold,
      usdcny: usdCny.value,
      dxy: dxy.value,
      us10y: us10y.value
    },
    fedRate: fedRate.value,
    analysis: fallback.analysis
  };

  return {
    ...payload,
    analysis: analyzeMacroMarket(payload)
  };
}

export async function getMarketDashboardData(range: MarketRange): Promise<DashboardPayload> {
  const ttlMs = readNumberEnv("MARKET_DATA_CACHE_SECONDS", 300) * 1000;

  return getOrSetCache(`market-dashboard:${range}`, ttlMs, () =>
    loadMarketDashboardData(range)
  );
}
