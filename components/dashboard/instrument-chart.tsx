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
import {
  formatChangePercent,
  formatChartValue,
  formatInstrumentValue,
  intervalLabel
} from "@/lib/formatters";
import { chartTheme } from "@/styles/chart-theme";
import type { MarketInstrument } from "@/types/market";

interface InstrumentChartProps {
  instrument: MarketInstrument;
  color: string;
  height?: number;
  subtitle?: string;
}

function toneForChange(change: number) {
  if (change > 0) {
    return "bullish";
  }

  if (change < 0) {
    return "bearish";
  }

  return "neutral";
}

export function InstrumentChart({
  instrument,
  color,
  height = 300,
  subtitle
}: InstrumentChartProps) {
  const gradientId = `${instrument.id}-gradient`;

  return (
    <Card className="overflow-hidden border-slate-800/80 bg-slate-950/80">
      <CardHeader className="border-b border-slate-800/70 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{instrument.name}</CardTitle>
              <Badge tone="default">{intervalLabel(instrument.dataInterval)}</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500">{subtitle ?? instrument.symbol}</p>
          </div>
          <div className="text-right">
            <div className="text-lg font-semibold text-slate-50">
              {formatInstrumentValue(instrument)}
            </div>
            <Badge tone={toneForChange(instrument.changePercent)}>
              {formatChangePercent(instrument.changePercent)}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div style={{ height }}>
          <ResponsiveContainer height="100%" width="100%">
            <AreaChart data={instrument.series} margin={{ left: -8, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.38} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.03} />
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
                tickFormatter={(value) => formatChartValue(Number(value), instrument.unit)}
                tickLine={false}
                width={68}
              />
              <Tooltip
                contentStyle={{
                  background: chartTheme.tooltipBackground,
                  border: "1px solid rgba(148, 163, 184, 0.24)",
                  borderRadius: 8,
                  color: "#e2e8f0"
                }}
                formatter={(value) => [formatChartValue(Number(value), instrument.unit), instrument.name]}
                labelStyle={{ color: "#cbd5e1" }}
              />
              <Area
                dataKey="value"
                fill={`url(#${gradientId})`}
                stroke={color}
                strokeWidth={2}
                type="monotone"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
