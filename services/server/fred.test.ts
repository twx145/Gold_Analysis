import { describe, expect, it } from "vitest";
import { normalizeFredRateSnapshot } from "@/services/server/fred";

describe("normalizeFredRateSnapshot", () => {
  it("normalizes FRED observations into a current snapshot and sorted chart series", () => {
    const result = normalizeFredRateSnapshot({
      observations: [
        { date: "2026-03-01", value: "4.50" },
        { date: "2026-01-01", value: "4.75" },
        { date: "2026-02-01", value: "4.50" }
      ]
    });

    expect(result.currentRate).toBe(4.5);
    expect(result.previousRate).toBe(4.5);
    expect(result.change).toBe(0);
    expect(result.lastUpdated).toBe("2026-03-01");
    expect(result.series).toEqual([
      { date: "2026-01-01", value: 4.75 },
      { date: "2026-02-01", value: 4.5 },
      { date: "2026-03-01", value: 4.5 }
    ]);
  });
});
