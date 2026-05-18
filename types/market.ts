export type MarketRange = "1M" | "3M" | "6M" | "1Y";

export type MarketStatus = "Bullish" | "Bearish" | "Neutral";

export type DataQuality = "live" | "partial" | "demo";

export interface MarketPoint {
  date: string;
  value: number;
}

export interface MarketInstrument {
  id: "gold" | "dxy" | "us10y";
  name: string;
  symbol: string;
  current: number;
  previousClose: number;
  change: number;
  changePercent: number;
  unit: "usd" | "index" | "percent";
  series: MarketPoint[];
  explanation: IndicatorEducation;
}

export interface FedRateSnapshot {
  currentRate: number;
  previousRate: number;
  change: number;
  lastUpdated: string;
  source: string;
  explanation: IndicatorEducation;
}

export interface IndicatorEducation {
  what: string;
  whyImportant: string;
  goldImpact: string;
}

export interface MarketAnalysisSignal {
  label: string;
  direction: "bullish" | "bearish" | "neutral";
  weight: number;
  explanation: string;
}

export interface MarketAnalysisResult {
  status: MarketStatus;
  confidence: number;
  headline: string;
  summary: string;
  reasons: string[];
  signals: MarketAnalysisSignal[];
}

export interface DashboardPayload {
  range: MarketRange;
  updatedAt: string;
  dataQuality: DataQuality;
  warnings: string[];
  instruments: {
    gold: MarketInstrument;
    dxy: MarketInstrument;
    us10y: MarketInstrument;
  };
  fedRate: FedRateSnapshot;
  analysis: MarketAnalysisResult;
}
