import { Brain, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MarketAnalysisSignal, MarketAnalysisResult } from "@/types/market";

function signalTone(direction: MarketAnalysisSignal["direction"]) {
  if (direction === "bullish") {
    return "bullish";
  }

  if (direction === "bearish") {
    return "bearish";
  }

  return "neutral";
}

export function AnalysisPanel({ analysis }: { analysis: MarketAnalysisResult }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-amber-300" />
          AI 宏观分析
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-slate-50">{analysis.headline}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">{analysis.summary}</p>
        </div>

        <div className="space-y-3">
          {analysis.reasons.map((reason) => (
            <div className="flex gap-2 text-sm text-slate-300" key={reason}>
              <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{reason}</span>
            </div>
          ))}
        </div>

        <div className="grid gap-2 md:grid-cols-2">
          {analysis.signals.map((signal) => (
            <div className="rounded-md border border-slate-800 bg-slate-900/60 p-3" key={signal.label}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-100">{signal.label}</span>
                <Badge tone={signalTone(signal.direction)}>{signal.direction}</Badge>
              </div>
              <p className="text-xs leading-5 text-slate-400">{signal.explanation}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
