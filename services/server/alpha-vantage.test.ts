import { describe, expect, it } from "vitest";
import { normalizeAlphaVantageGoldHistory } from "@/services/server/alpha-vantage";

describe("normalizeAlphaVantageGoldHistory", () => {
  it("normalizes an Alpha Vantage gold time series into a market instrument", () => {
    const result = normalizeAlphaVantageGoldHistory(
      {
        "Time Series": {
          "2026-05-18": {
            close: "2425.50"
          },
          "2026-05-17": {
            close: "2400.00"
          }
        }
      },
      "1M"
    );

    expect(result.name).toBe("XAU/USD Spot");
    expect(result.symbol).toBe("XAU/USD");
    expect(result.current).toBe(2425.5);
    expect(result.previousClose).toBe(2400);
    expect(result.change).toBeCloseTo(25.5);
    expect(result.changePercent).toBeCloseTo(1.0625);
    expect(result.series).toEqual([
      { date: "2026-05-17", value: 2400 },
      { date: "2026-05-18", value: 2425.5 }
    ]);
  });

  it("rejects API limit, information, and error payloads", () => {
    expect(() =>
      normalizeAlphaVantageGoldHistory(
        {
          Information: "Please claim your free API key."
        },
        "1M"
      )
    ).toThrow("Alpha Vantage did not return gold history");
  });
});
