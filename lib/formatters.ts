import type { MarketInstrument, MarketStatus } from "@/types/market";

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2
});

const percentFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
  signDisplay: "always"
});

export function formatInstrumentValue(instrument: MarketInstrument): string {
  if (instrument.unit === "usd") {
    return `$${numberFormatter.format(instrument.current)}`;
  }

  if (instrument.unit === "percent") {
    return `${numberFormatter.format(instrument.current)}%`;
  }

  return numberFormatter.format(instrument.current);
}

export function formatChange(value: number, unit: MarketInstrument["unit"]): string {
  const sign = value > 0 ? "+" : "";
  const suffix = unit === "percent" ? " pts" : "";

  return `${sign}${numberFormatter.format(value)}${suffix}`;
}

export function formatChangePercent(value: number): string {
  return `${percentFormatter.format(value)}%`;
}

export function formatDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(isoDate));
}

export function statusLabel(status: MarketStatus): string {
  const labels: Record<MarketStatus, string> = {
    Bullish: "偏多",
    Bearish: "偏空",
    Neutral: "中性"
  };

  return labels[status];
}
