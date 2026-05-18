import { indicatorEducation } from "@/analysis/education";
import type { MarketInstrument, MarketPoint, MarketRange } from "@/types/market";

const RANGE_POINT_LIMIT: Record<MarketRange, number> = {
  "1M": 32,
  "3M": 95,
  "6M": 190,
  "1Y": 380
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function parseNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
}

function readClose(record: Record<string, unknown>): number | undefined {
  return (
    parseNumber(record.close) ??
    parseNumber(record.Close) ??
    parseNumber(record.value) ??
    parseNumber(record.price) ??
    parseNumber(record["4. close"]) ??
    parseNumber(record["close price"])
  );
}

function findTimeSeries(payload: unknown): Record<string, unknown> | undefined {
  const root = asRecord(payload);

  if (root.Information || root.Note || root["Error Message"]) {
    return undefined;
  }

  for (const value of Object.values(root)) {
    const candidate = asRecord(value);
    const hasDateKeys = Object.keys(candidate).some((key) => /^\d{4}-\d{2}-\d{2}$/.test(key));

    if (hasDateKeys) {
      return candidate;
    }
  }

  return undefined;
}

export function normalizeAlphaVantageGoldHistory(
  payload: unknown,
  range: MarketRange
): MarketInstrument {
  const timeSeries = findTimeSeries(payload);

  if (!timeSeries) {
    throw new Error("Alpha Vantage did not return gold history");
  }

  const series: MarketPoint[] = Object.entries(timeSeries)
    .map(([date, rawValue]) => {
      const close = readClose(asRecord(rawValue));
      return close === undefined ? undefined : { date, value: close };
    })
    .filter((point): point is MarketPoint => point !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-RANGE_POINT_LIMIT[range]);

  if (series.length < 2) {
    throw new Error("Alpha Vantage did not return enough gold history");
  }

  const current = series.at(-1)?.value;
  const previousClose = series.at(-2)?.value;

  if (current === undefined || previousClose === undefined || previousClose === 0) {
    throw new Error("Alpha Vantage did not return usable gold prices");
  }

  const change = current - previousClose;

  return {
    id: "gold",
    name: "XAU/USD Spot",
    symbol: "XAU/USD",
    current,
    previousClose,
    change,
    changePercent: (change / previousClose) * 100,
    unit: "usd",
    series,
    explanation: indicatorEducation.gold
  };
}

export async function fetchAlphaVantageGoldHistory(
  apiKey: string,
  range: MarketRange
): Promise<MarketInstrument> {
  const params = new URLSearchParams({
    function: "GOLD_SILVER_HISTORY",
    symbol: "GOLD",
    interval: "daily",
    apikey: apiKey
  });
  const response = await fetch(`https://www.alphavantage.co/query?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Alpha Vantage request failed with ${response.status}`);
  }

  return normalizeAlphaVantageGoldHistory(await response.json(), range);
}
