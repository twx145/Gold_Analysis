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
    limit: "2"
  });

  const response = await fetch(
    `https://api.stlouisfed.org/fred/series/observations?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`FRED request failed with ${response.status}`);
  }

  const payload = (await response.json()) as { observations?: FredObservation[] };
  const observations = payload.observations ?? [];
  const current = observations[0];
  const previous = observations[1];
  const currentRate = current ? parseRate(current.value) : undefined;
  const previousRate = previous ? parseRate(previous.value) : undefined;

  if (currentRate === undefined || previousRate === undefined) {
    throw new Error("FRED response did not include usable FEDFUNDS observations");
  }

  return {
    currentRate,
    previousRate,
    change: currentRate - previousRate,
    lastUpdated: current.date,
    source: "FRED FEDFUNDS",
    explanation: indicatorEducation.fedRate
  };
}
