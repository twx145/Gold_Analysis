import { describe, expect, it } from "vitest";
import { deriveCnyGoldInstrument } from "@/services/server/cny-gold";
import type { MarketInstrument } from "@/types/market";

const education = {
  what: "what",
  whyImportant: "why",
  goldImpact: "impact"
};

function goldInstrument(): MarketInstrument {
  return {
    id: "gold",
    name: "Gold Futures Proxy",
    symbol: "GC=F",
    current: 2488.278144,
    previousClose: 2457.612744338028,
    change: 30.665399661972,
    changePercent: 1.265,
    unit: "usd",
    dataInterval: "60m",
    series: [
      { date: "2026-05-18 09:00", value: 2457.612744338028 },
      { date: "2026-05-18 10:00", value: 2488.278144 }
    ],
    explanation: education
  };
}

function usdCnyInstrument(): MarketInstrument {
  return {
    id: "usdcny",
    name: "USD/CNY",
    symbol: "CNY=X",
    current: 7.2,
    previousClose: 7.1,
    change: 0.1,
    changePercent: 1.4,
    unit: "cny",
    dataInterval: "1d",
    series: [
      { date: "2026-05-17", value: 7.1 },
      { date: "2026-05-18", value: 7.2 }
    ],
    explanation: education
  };
}

describe("deriveCnyGoldInstrument", () => {
  it("converts gold USD/oz into RMB gold CNY/g using USD/CNY", () => {
    const result = deriveCnyGoldInstrument(goldInstrument(), usdCnyInstrument());

    expect(result.id).toBe("cnyGold");
    expect(result.symbol).toBe("CNY/g");
    expect(result.current).toBeCloseTo(576);
    expect(result.previousClose).toBeCloseTo(561);
    expect(result.series).toEqual([
      { date: "2026-05-18 09:00", value: 561 },
      { date: "2026-05-18 10:00", value: 576 }
    ]);
  });
});
