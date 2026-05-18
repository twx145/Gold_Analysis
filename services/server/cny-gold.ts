import { indicatorEducation } from "@/analysis/education";
import type { MarketInstrument } from "@/types/market";

const TROY_OUNCE_IN_GRAMS = 31.1034768;

function roundCnyPerGram(value: number): number {
  return Number(value.toFixed(2));
}

function convertUsdOzToCnyGram(goldUsdOz: number, usdCny: number): number {
  return roundCnyPerGram((goldUsdOz * usdCny) / TROY_OUNCE_IN_GRAMS);
}

export function deriveCnyGoldInstrument(
  gold: MarketInstrument,
  usdCny: MarketInstrument
): MarketInstrument {
  const current = convertUsdOzToCnyGram(gold.current, usdCny.current);
  const previousClose = convertUsdOzToCnyGram(gold.previousClose, usdCny.previousClose);
  const change = current - previousClose;
  const series = gold.series.map((point, index) => {
    const fxPoint = usdCny.series[index] ?? usdCny.series.at(-1);
    const fxValue = fxPoint?.value ?? usdCny.current;

    return {
      date: point.date,
      value: convertUsdOzToCnyGram(point.value, fxValue)
    };
  });

  return {
    id: "cnyGold",
    name: "人民币黄金",
    symbol: "CNY/g",
    current,
    previousClose,
    change,
    changePercent: previousClose === 0 ? 0 : (change / previousClose) * 100,
    unit: "cny",
    dataInterval: "derived",
    series,
    explanation: indicatorEducation.cnyGold
  };
}
