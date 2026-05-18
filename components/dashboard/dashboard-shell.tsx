"use client";

import { useState } from "react";
import { AnalysisPanel } from "@/components/dashboard/analysis-panel";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardSkeleton } from "@/components/dashboard/loading-skeleton";
import { DataQualityNotice } from "@/components/dashboard/data-quality-notice";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ErrorBanner } from "@/components/dashboard/error-banner";
import { FedRateChart } from "@/components/dashboard/fed-rate-chart";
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
    cnyGold: true,
    dxy: true,
    us10y: true,
    fed: true
  });
  const { data, error, isLoading, refresh } = useMarketDashboard(range);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_12%_0%,rgba(245,196,81,0.14),transparent_28%),radial-gradient(circle_at_82%_12%,rgba(56,189,248,0.10),transparent_26%)]" />
      <header className="relative border-b border-slate-800/80 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-3 px-4 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="warning">Gold Macro</Badge>
              <span className="text-xs uppercase text-slate-500">AI Financial Dashboard</span>
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-50 md:text-3xl">
              黄金宏观分析仪表盘
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              用美元、收益率、政策利率和人民币计价黄金，解释黄金为什么涨跌。
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-400">
            {data ? `更新：${formatDateTime(data.updatedAt)}` : "等待市场数据"}
          </div>
        </div>
      </header>

      <main className="relative mx-auto grid max-w-[1500px] gap-5 px-4 py-5 lg:grid-cols-[280px_minmax(0,1fr)]">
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
                height={390}
                instrument={data.instruments.gold}
                subtitle="主图优先使用 1M 小时线；长周期自动切换为日线"
              />
              <div className="grid gap-4 xl:grid-cols-2">
                {visibleIndicators.cnyGold ? (
                  <InstrumentChart
                    color={chartTheme.cnyGold}
                    instrument={data.instruments.cnyGold}
                    subtitle="由国际金价与 USD/CNY 换算为人民币/克"
                  />
                ) : null}
                {visibleIndicators.dxy ? (
                  <InstrumentChart color={chartTheme.dxy} instrument={data.instruments.dxy} />
                ) : null}
                {visibleIndicators.us10y ? (
                  <InstrumentChart color={chartTheme.us10y} instrument={data.instruments.us10y} />
                ) : null}
                {visibleIndicators.fed ? <FedRateChart fedRate={data.fedRate} /> : null}
              </div>
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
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
