import { Activity, Banknote, CircleDollarSign, Landmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatChange, formatChangePercent, formatInstrumentValue } from "@/lib/formatters";
import type { DashboardPayload, MarketInstrument } from "@/types/market";

const icons = {
  gold: CircleDollarSign,
  dxy: Banknote,
  us10y: Landmark
};

function toneForChange(change: number) {
  if (change > 0) {
    return "bullish";
  }

  if (change < 0) {
    return "bearish";
  }

  return "neutral";
}

function InstrumentCard({ instrument }: { instrument: MarketInstrument }) {
  const Icon = icons[instrument.id];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-amber-300" />
            {instrument.name}
          </span>
          <Badge tone={toneForChange(instrument.changePercent)}>{instrument.symbol}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold text-slate-50">
          {formatInstrumentValue(instrument)}
        </div>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <Badge tone={toneForChange(instrument.changePercent)}>
            {formatChangePercent(instrument.changePercent)}
          </Badge>
          <span className="text-slate-400">{formatChange(instrument.change, instrument.unit)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function MarketOverview({ data }: { data: DashboardPayload }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <InstrumentCard instrument={data.instruments.gold} />
      <InstrumentCard instrument={data.instruments.dxy} />
      <InstrumentCard instrument={data.instruments.us10y} />
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-amber-300" />
              Fed Rate
            </span>
            <Badge tone="default">{data.fedRate.source}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold text-slate-50">
            {data.fedRate.currentRate.toFixed(2)}%
          </div>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <Badge tone={toneForChange(data.fedRate.change)}>
              {data.fedRate.change > 0 ? "+" : ""}
              {data.fedRate.change.toFixed(2)} pts
            </Badge>
            <span className="text-slate-400">{data.fedRate.lastUpdated}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
