"use client";

import { useState } from "react";
import { AnalysisPanel } from "@/components/dashboard/analysis-panel";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardSkeleton } from "@/components/dashboard/loading-skeleton";
import { DataQualityNotice } from "@/components/dashboard/data-quality-notice";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ErrorBanner } from "@/components/dashboard/error-banner";
import { IndicatorEducation } from "@/components/dashboard/indicator-education";
import { InstrumentChart } from "@/components/dashboard/instrument-chart";
import { MarketOverview } from "@/components/dashboard/market-overview";
import { MarketStatusCard } from "@/components/dashboard/market-status-card";
import { Badge } from "@/components/ui/badge";
import { useMarketDashboard } from "@/hooks/use-market-dashboard";
import { formatDateTime } from "@/lib/formatters";
import { chartTheme } from "@/styles/chart-theme";
import type { MarketRange } from "@/types/market";

export function DashboardShell() {
  const [range, setRange] = useState<MarketRange>("1M");
  const [teachingMode, setTeachingMode] = useState(true);
  const [visibleIndicators, setVisibleIndicators] = useState({
    dxy: true,
    us10y: true
  });
  const { data, error, isLoading, refresh } = useMarketDashboard(range);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(245,196,81,0.12),transparent_34%),#020617] text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="warning">Gold Macro</Badge>
              <span className="text-xs text-slate-500">AI Financial Dashboard</span>
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-50 md:text-3xl">
              黄金宏观分析仪表盘
            </h1>
          </div>
          <div className="text-sm text-slate-400">
            {data ? `更新：${formatDateTime(data.updatedAt)}` : "等待市场数据"}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-5 px-4 py-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <DashboardSidebar
          isLoading={isLoading}
          onIndicatorChange={(indicator, checked) =>
            setVisibleIndicators((current) => ({ ...current, [indicator]: checked }))
          }
          onRangeChange={setRange}
          onRefresh={refresh}
          onTeachingModeChange={setTeachingMode}
          range={range}
          teachingMode={teachingMode}
          visibleIndicators={visibleIndicators}
        />

        <section className="space-y-4">
          {error ? <ErrorBanner message={error} /> : null}
          {isLoading && !data ? <DashboardSkeleton /> : null}
          {!isLoading && !data ? <EmptyState /> : null}

          {data ? (
            <>
              <DataQualityNotice data={data} />
              <MarketOverview data={data} />
              <InstrumentChart
                color={chartTheme.gold}
                height={360}
                instrument={data.instruments.gold}
              />
              <div className="grid gap-4 xl:grid-cols-2">
                {visibleIndicators.dxy ? (
                  <InstrumentChart color={chartTheme.dxy} instrument={data.instruments.dxy} />
                ) : null}
                {visibleIndicators.us10y ? (
                  <InstrumentChart color={chartTheme.us10y} instrument={data.instruments.us10y} />
                ) : null}
              </div>
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
                <AnalysisPanel analysis={data.analysis} />
                <MarketStatusCard analysis={data.analysis} />
              </div>
              {teachingMode ? <IndicatorEducation data={data} /> : null}
            </>
          ) : null}
        </section>
      </main>
    </div>
  );
}
