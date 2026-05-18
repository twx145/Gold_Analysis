import { Activity, Banknote, CircleDollarSign, Landmark, Scale } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatChange, formatChangePercent, formatInstrumentValue } from "@/lib/formatters";
import type { DashboardPayload, MarketInstrument } from "@/types/market";

const icons = {
  gold: CircleDollarSign,
  cnyGold: Scale,
  dxy: Banknote,
  us10y: Landmark,
  usdcny: Banknote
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
  const Icon = icons[instrument.id] ?? Activity;

  return (
    <Card className="overflow-hidden border-slate-800/80 bg-slate-950/80">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-slate-900 text-amber-300">
              <Icon className="h-4 w-4" />
            </span>
            <span className="truncate">{instrument.name}</span>
          </span>
          <Badge tone={toneForChange(instrument.changePercent)}>{instrument.symbol}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold text-slate-50">
          {formatInstrumentValue(instrument)}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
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
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      <InstrumentCard instrument={data.instruments.gold} />
      <InstrumentCard instrument={data.instruments.cnyGold} />
      <InstrumentCard instrument={data.instruments.dxy} />
      <InstrumentCard instrument={data.instruments.us10y} />
      <Card className="overflow-hidden border-slate-800/80 bg-slate-950/80">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-slate-900 text-rose-300">
                <Activity className="h-4 w-4" />
              </span>
              Fed Rate
            </span>
            <Badge tone="default">{data.fedRate.source}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold text-slate-50">
            {data.fedRate.currentRate.toFixed(2)}%
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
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
