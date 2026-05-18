import { Gauge } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { statusLabel } from "@/lib/formatters";
import type { MarketAnalysisResult } from "@/types/market";

function statusTone(status: MarketAnalysisResult["status"]) {
  if (status === "Bullish") {
    return "bullish";
  }

  if (status === "Bearish") {
    return "bearish";
  }

  return "neutral";
}

export function MarketStatusCard({ analysis }: { analysis: MarketAnalysisResult }) {
  const confidence = Math.round(analysis.confidence * 100);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-amber-300" />
          市场状态
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Badge tone={statusTone(analysis.status)}>{analysis.status}</Badge>
            <div className="mt-3 text-3xl font-semibold text-slate-50">
              {statusLabel(analysis.status)}
            </div>
            <p className="mt-2 text-sm text-slate-400">置信度 {confidence}%</p>
          </div>
          <div
            className="grid h-24 w-24 place-items-center rounded-full"
            style={{
              background: `conic-gradient(#f5c451 ${confidence * 3.6}deg, rgba(51, 65, 85, 0.9) 0deg)`
            }}
          >
            <div className="grid h-20 w-20 place-items-center rounded-full bg-slate-950 text-lg font-semibold text-slate-50">
              {confidence}%
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
