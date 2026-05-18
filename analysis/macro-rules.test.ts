import { describe, expect, it } from "vitest";
import { analyzeMacroMarket } from "@/analysis/macro-rules";
import type { DashboardPayload, MarketInstrument } from "@/types/market";

const education = {
  what: "说明指标是什么",
  whyImportant: "说明为什么重要",
  goldImpact: "说明如何影响黄金"
};

function instrument(
  id: MarketInstrument["id"],
  changePercent: number
): MarketInstrument {
  return {
    id,
    name: id,
    symbol: id,
    current: 100,
    previousClose: 100 - changePercent,
    change: changePercent,
    changePercent,
    unit: id === "us10y" ? "percent" : "index",
    series: [
      { date: "2026-05-17", value: 100 - changePercent },
      { date: "2026-05-18", value: 100 }
    ],
    explanation: education
  };
}

function payload(
  dxyChange: number,
  us10yChange: number,
  fedChange = 0
): DashboardPayload {
  return {
    range: "1M",
    updatedAt: "2026-05-18T00:00:00.000Z",
    dataQuality: "live",
    warnings: [],
    instruments: {
      gold: instrument("gold", 0.3),
      cnyGold: {
        ...instrument("gold", 0.3),
        id: "cnyGold",
        name: "人民币黄金",
        symbol: "CNY/g",
        unit: "cny"
      },
      usdcny: {
        ...instrument("gold", 0.1),
        id: "usdcny",
        name: "USD/CNY",
        symbol: "CNY=X",
        unit: "cny"
      },
      dxy: instrument("dxy", dxyChange),
      us10y: instrument("us10y", us10yChange)
    },
    fedRate: {
      currentRate: 4.75 + fedChange,
      previousRate: 4.75,
      change: fedChange,
      lastUpdated: "2026-05-18",
      source: "test",
      series: [
        { date: "2026-04-18", value: 4.75 },
        { date: "2026-05-18", value: 4.75 + fedChange }
      ],
      explanation: education
    },
    analysis: {
      status: "Neutral",
      confidence: 0.5,
      headline: "",
      summary: "",
      reasons: [],
      signals: []
    }
  };
}

describe("analyzeMacroMarket", () => {
  it("marks gold pressure as bearish when DXY and US10Y rise together", () => {
    const result = analyzeMacroMarket(payload(0.8, 0.12));

    expect(result.status).toBe("Bearish");
    expect(result.confidence).toBeGreaterThanOrEqual(0.65);
    expect(result.summary).toContain("美元");
    expect(result.summary).toContain("美债收益率");
    expect(result.reasons.join(" ")).toContain("压制黄金");
  });

  it("marks easier financial conditions as bullish when DXY and US10Y fall together", () => {
    const result = analyzeMacroMarket(payload(-0.7, -0.1));

    expect(result.status).toBe("Bullish");
    expect(result.confidence).toBeGreaterThanOrEqual(0.65);
    expect(result.summary).toContain("金融条件");
    expect(result.reasons.join(" ")).toContain("支撑黄金");
  });

  it("keeps the market neutral when signals conflict", () => {
    const result = analyzeMacroMarket(payload(0.5, -0.08, -0.25));

    expect(result.status).toBe("Neutral");
    expect(result.confidence).toBeGreaterThanOrEqual(0.45);
    expect(result.confidence).toBeLessThanOrEqual(0.7);
    expect(result.reasons.join(" ")).toContain("信号不完全一致");
  });
});
