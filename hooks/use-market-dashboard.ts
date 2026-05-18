"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchMarketDashboard } from "@/services/client/market-api";
import type { DashboardPayload, MarketRange } from "@/types/market";

export function useMarketDashboard(range: MarketRange) {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshToken, setRefreshToken] = useState(0);

  const refresh = useCallback(() => {
    setRefreshToken((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const payload = await fetchMarketDashboard(range, controller.signal);
        setData(payload);
      } catch (loadError) {
        if (controller.signal.aborted) {
          return;
        }

        setError(loadError instanceof Error ? loadError.message : "市场数据加载失败");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => controller.abort();
  }, [range, refreshToken]);

  return {
    data,
    error,
    isLoading,
    refresh
  };
}
