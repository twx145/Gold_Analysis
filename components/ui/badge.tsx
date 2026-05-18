import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "default" | "bullish" | "bearish" | "neutral" | "warning";

const toneClass: Record<BadgeTone, string> = {
  default: "border-slate-700 bg-slate-900 text-slate-200",
  bullish: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  bearish: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  neutral: "border-slate-600 bg-slate-800 text-slate-300",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-200"
};

export function Badge({
  className,
  tone = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        toneClass[tone],
        className
      )}
      {...props}
    />
  );
}
