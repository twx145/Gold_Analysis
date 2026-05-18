import { describe, expect, it } from "vitest";
import { buildYahooChartUrl, normalizeYahooChartResponse } from "@/services/server/yahoo-finance";

describe("normalizeYahooChartResponse", () => {
  it("uses hourly Yahoo data for the 1M gold chart and daily data for longer ranges", () => {
    const hourlyUrl = new URL(buildYahooChartUrl("GC=F", "1M", "gold"));
    const dailyUrl = new URL(buildYahooChartUrl("GC=F", "3M", "gold"));

    expect(hourlyUrl.searchParams.get("range")).toBe("1mo");
    expect(hourlyUrl.searchParams.get("interval")).toBe("60m");
    expect(dailyUrl.searchParams.get("range")).toBe("3mo");
    expect(dailyUrl.searchParams.get("interval")).toBe("1d");
  });

  it("turns a Yahoo chart payload into ordered points and daily change data", () => {
    const result = normalizeYahooChartResponse(
      {
        chart: {
          result: [
            {
              meta: {
                symbol: "GC=F",
                regularMarketPrice: 2350,
                chartPreviousClose: 2300
              },
              timestamp: [1778899200, 1778985600],
              indicators: {
                quote: [
                  {
                    close: [2325, 2350]
                  }
                ]
              }
            }
          ],
          error: null
        }
      },
      {
        id: "gold",
        name: "Gold Futures",
        symbol: "GC=F",
        unit: "usd",
        fallbackPreviousClose: 2300
      }
    );

    expect(result.current).toBe(2350);
    expect(result.previousClose).toBe(2300);
    expect(result.change).toBe(50);
    expect(result.changePercent).toBeCloseTo(2.1739, 4);
    expect(result.series).toEqual([
      { date: "2026-05-16", value: 2325 },
      { date: "2026-05-17", value: 2350 }
    ]);
  });

  it("rejects payloads without enough usable close values", () => {
    expect(() =>
      normalizeYahooChartResponse(
        {
          chart: {
            result: [
              {
                meta: {
                  symbol: "DX-Y.NYB",
                  regularMarketPrice: 101,
                  chartPreviousClose: 100
                },
                timestamp: [1778899200],
                indicators: {
                  quote: [
                    {
                      close: [null]
                    }
                  ]
                }
              }
            ],
            error: null
          }
        },
        {
          id: "dxy",
          name: "US Dollar Index",
          symbol: "DX-Y.NYB",
          unit: "index",
          fallbackPreviousClose: 100
        }
      )
    ).toThrow("Yahoo chart response did not include usable prices");
  });
});
