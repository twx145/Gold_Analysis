import { indicatorEducation } from "@/analysis/education";
import type { MarketInstrument, MarketRange } from "@/types/market";

type YahooInstrumentConfig = Pick<MarketInstrument, "id" | "name" | "symbol" | "unit"> & {
  fallbackPreviousClose: number;
  dataInterval?: MarketInstrument["dataInterval"];
  valueScale?: number;
};

type YahooMeta = {
  regularMarketPrice?: unknown;
  chartPreviousClose?: unknown;
};

type YahooResult = {
  meta?: YahooMeta;
  timestamp?: unknown;
  indicators?: {
    quote?: Array<{
      close?: unknown;
    }>;
  };
};

const YAHOO_RANGE_MAP: Record<MarketRange, string> = {
  "1M": "1mo",
  "3M": "3mo",
  "6M": "6mo",
  "1Y": "1y"
};

export const yahooInstruments = {
  gold: {
    id: "gold",
    name: "Gold Futures Proxy",
    symbol: "GC=F",
    unit: "usd",
    fallbackPreviousClose: 2350
  },
  dxy: {
    id: "dxy",
    name: "US Dollar Index",
    symbol: "DX-Y.NYB",
    unit: "index",
    fallbackPreviousClose: 104
  },
  us10y: {
    id: "us10y",
    name: "US 10Y Yield",
    symbol: "^TNX",
    unit: "percent",
    fallbackPreviousClose: 4.4,
    valueScale: 0.1
  },
  usdcny: {
    id: "usdcny",
    name: "USD/CNY",
    symbol: "CNY=X",
    unit: "cny",
    fallbackPreviousClose: 7.2
  }
} satisfies Record<"gold" | "dxy" | "us10y" | "usdcny", YahooInstrumentConfig>;

export function getYahooInterval(range: MarketRange, id: MarketInstrument["id"]): "60m" | "1d" {
  return id === "gold" && range === "1M" ? "60m" : "1d";
}

export function buildYahooChartUrl(
  symbol: string,
  range: MarketRange,
  id: MarketInstrument["id"]
): string {
  const params = new URLSearchParams({
    range: YAHOO_RANGE_MAP[range],
    interval: getYahooInterval(range, id),
    events: "history"
  });

  return `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?${params.toString()}`;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function toPointDate(timestampSeconds: number, interval: MarketInstrument["dataInterval"]): string {
  const date = new Date(timestampSeconds * 1000);

  if (interval === "60m") {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }

  return date.toISOString().slice(0, 10);
}

function getYahooResult(payload: unknown): YahooResult {
  const chart = asRecord(asRecord(payload).chart);
  const results = chart.result;

  if (!Array.isArray(results) || !results[0]) {
    throw new Error("Yahoo chart response did not include a chart result");
  }

  return results[0] as YahooResult;
}

export function normalizeYahooChartResponse(
  payload: unknown,
  config: YahooInstrumentConfig
): MarketInstrument {
  const result = getYahooResult(payload);
  const valueScale = config.valueScale ?? 1;
  const timestamps = Array.isArray(result.timestamp) ? result.timestamp : [];
  const closes = Array.isArray(result.indicators?.quote?.[0]?.close)
    ? result.indicators?.quote?.[0]?.close ?? []
    : [];

  const series = timestamps
    .map((timestamp, index) => ({
      timestamp: finiteNumber(timestamp),
      value: finiteNumber(closes[index])
    }))
    .filter(
      (point): point is { timestamp: number; value: number } =>
        point.timestamp !== undefined && point.value !== undefined
    )
    .map((point) => ({
      date: toPointDate(point.timestamp, config.dataInterval),
      value: point.value * valueScale
    }));

  if (series.length < 2) {
    throw new Error("Yahoo chart response did not include usable prices");
  }

  const lastPoint = series.at(-1);
  const rawCurrent = finiteNumber(result.meta?.regularMarketPrice);
  const rawPreviousClose = finiteNumber(result.meta?.chartPreviousClose);
  const current = rawCurrent !== undefined ? rawCurrent * valueScale : lastPoint?.value;
  const previousClose =
    rawPreviousClose !== undefined
      ? rawPreviousClose * valueScale
      : series.at(-2)?.value ?? config.fallbackPreviousClose;

  if (current === undefined || previousClose === 0) {
    throw new Error("Yahoo chart response did not include usable prices");
  }

  const change = current - previousClose;

  return {
    id: config.id,
    name: config.name,
    symbol: config.symbol,
    current,
    previousClose,
    change,
    changePercent: (change / previousClose) * 100,
    unit: config.unit,
    dataInterval: config.dataInterval ?? "1d",
    series,
    explanation: indicatorEducation[config.id]
  };
}

async function fetchJsonWithTimeout(url: string, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "gold-macro-dashboard/0.1"
      }
    });

    if (!response.ok) {
      throw new Error(`Yahoo Finance request failed with ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchYahooInstrument(
  config: YahooInstrumentConfig,
  range: MarketRange
): Promise<MarketInstrument> {
  const interval = getYahooInterval(range, config.id);
  const url = buildYahooChartUrl(config.symbol, range, config.id);

  const payload = await fetchJsonWithTimeout(url, 8000);
  return normalizeYahooChartResponse(payload, { ...config, dataInterval: interval });
}
