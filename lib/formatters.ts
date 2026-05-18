import type { MarketInstrument, MarketStatus } from "@/types/market";

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2
});

const cnyFormatter = new Intl.NumberFormat("zh-CN", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 2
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

  if (instrument.unit === "cny") {
    return `¥${cnyFormatter.format(instrument.current)}`;
  }

  if (instrument.unit === "percent") {
    return `${numberFormatter.format(instrument.current)}%`;
  }

  return numberFormatter.format(instrument.current);
}

export function formatChartValue(value: number, unit: MarketInstrument["unit"]): string {
  if (unit === "usd") {
    return `$${numberFormatter.format(value)}`;
  }

  if (unit === "cny") {
    return `¥${cnyFormatter.format(value)}`;
  }

  if (unit === "percent") {
    return `${numberFormatter.format(value)}%`;
  }

  return numberFormatter.format(value);
}

export function formatChange(value: number, unit: MarketInstrument["unit"]): string {
  const sign = value > 0 ? "+" : "";

  if (unit === "percent") {
    return `${sign}${numberFormatter.format(value)} pts`;
  }

  if (unit === "usd") {
    return `${sign}$${numberFormatter.format(Math.abs(value))}`;
  }

  if (unit === "cny") {
    return `${sign}¥${cnyFormatter.format(Math.abs(value))}`;
  }

  return `${sign}${numberFormatter.format(value)}`;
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

export function intervalLabel(interval?: MarketInstrument["dataInterval"]): string {
  if (interval === "60m") {
    return "小时线";
  }

  if (interval === "monthly") {
    return "月度";
  }

  if (interval === "derived") {
    return "换算";
  }

  return "日线";
}
