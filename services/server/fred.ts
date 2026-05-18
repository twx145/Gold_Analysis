import { indicatorEducation } from "@/analysis/education";
import type { FedRateSnapshot } from "@/types/market";
import { readServerEnv } from "@/services/server/env";

type FredObservation = {
  date: string;
  value: string;
};

function parseRate(value: string): number | undefined {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function normalizeFredRateSnapshot(payload: { observations?: FredObservation[] }): FedRateSnapshot {
  const series = (payload.observations ?? [])
    .map((observation) => {
      const value = parseRate(observation.value);
      return value === undefined ? undefined : { date: observation.date, value };
    })
    .filter((point): point is { date: string; value: number } => point !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (series.length < 2) {
    throw new Error("FRED response did not include usable FEDFUNDS observations");
  }

  const current = series.at(-1);
  const previous = series.at(-2);

  if (!current || !previous) {
    throw new Error("FRED response did not include usable FEDFUNDS observations");
  }

  return {
    currentRate: current.value,
    previousRate: previous.value,
    change: current.value - previous.value,
    lastUpdated: current.date,
    source: "FRED FEDFUNDS",
    series,
    explanation: indicatorEducation.fedRate
  };
}

export async function fetchFedRateSnapshot(): Promise<FedRateSnapshot> {
  const apiKey = readServerEnv("FRED_API_KEY");

  if (!apiKey) {
    throw new Error("FRED_API_KEY is not configured");
  }

  const params = new URLSearchParams({
    series_id: "FEDFUNDS",
    api_key: apiKey,
    file_type: "json",
    sort_order: "desc",
    limit: "24"
  });

  const response = await fetch(
    `https://api.stlouisfed.org/fred/series/observations?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`FRED request failed with ${response.status}`);
  }

  return normalizeFredRateSnapshot((await response.json()) as { observations?: FredObservation[] });
}
