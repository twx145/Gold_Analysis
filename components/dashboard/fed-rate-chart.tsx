"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { chartTheme } from "@/styles/chart-theme";
import type { FedRateSnapshot } from "@/types/market";

export function FedRateChart({ fedRate }: { fedRate: FedRateSnapshot }) {
  return (
    <Card className="overflow-hidden border-slate-800/80 bg-slate-950/80">
      <CardHeader className="border-b border-slate-800/70 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>Fed Rate 历史</CardTitle>
              <Badge tone="default">月度</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500">FRED FEDFUNDS，观察政策利率环境</p>
          </div>
          <div className="text-right">
            <div className="text-lg font-semibold text-slate-50">
              {fedRate.currentRate.toFixed(2)}%
            </div>
            <Badge tone={fedRate.change > 0 ? "bearish" : fedRate.change < 0 ? "bullish" : "neutral"}>
              {fedRate.change > 0 ? "+" : ""}
              {fedRate.change.toFixed(2)} pts
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="h-[300px]">
          <ResponsiveContainer height="100%" width="100%">
            <AreaChart data={fedRate.series} margin={{ left: -8, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="fed-gradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor={chartTheme.fed} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={chartTheme.fed} stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartTheme.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                minTickGap={32}
                stroke={chartTheme.text}
                tick={{ fill: chartTheme.text, fontSize: 11 }}
                tickLine={false}
              />
              <YAxis
                domain={["dataMin", "dataMax"]}
                stroke={chartTheme.text}
                tick={{ fill: chartTheme.text, fontSize: 11 }}
                tickFormatter={(value) => `${Number(value).toFixed(2)}%`}
                tickLine={false}
                width={60}
              />
              <Tooltip
                contentStyle={{
                  background: chartTheme.tooltipBackground,
                  border: "1px solid rgba(148, 163, 184, 0.24)",
                  borderRadius: 8,
                  color: "#e2e8f0"
                }}
                formatter={(value) => [`${Number(value).toFixed(2)}%`, "Fed Rate"]}
                labelStyle={{ color: "#cbd5e1" }}
              />
              <Area
                dataKey="value"
                fill="url(#fed-gradient)"
                stroke={chartTheme.fed}
                strokeWidth={2}
                type="stepAfter"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
