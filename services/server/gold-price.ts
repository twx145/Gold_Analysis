import type { MarketInstrument, MarketRange } from "@/types/market";
import { fetchAlphaVantageGoldHistory } from "@/services/server/alpha-vantage";
import { readServerEnv } from "@/services/server/env";
import { fetchYahooInstrument, yahooInstruments } from "@/services/server/yahoo-finance";

export async function fetchGoldInstrument(range: MarketRange): Promise<MarketInstrument> {
  const alphaVantageApiKey = readServerEnv("ALPHA_VANTAGE_API_KEY");

  if (alphaVantageApiKey) {
    try {
      return await fetchAlphaVantageGoldHistory(alphaVantageApiKey, range);
    } catch {
      // If the free API quota is exhausted, keep the dashboard usable with a no-key proxy.
    }
  }

  return fetchYahooInstrument(yahooInstruments.gold, range);
}
