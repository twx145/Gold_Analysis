import type { DashboardPayload, MarketRange } from "@/types/market";

export async function fetchMarketDashboard(
  range: MarketRange,
  signal?: AbortSignal
): Promise<DashboardPayload> {
  const response = await fetch(`/api/market-data?range=${range}`, {
    cache: "no-store",
    signal
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(payload?.message ?? "市场数据加载失败");
  }

  return (await response.json()) as DashboardPayload;
}
