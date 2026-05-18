"use client";

import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  label: string;
  onCheckedChange: (checked: boolean) => void;
}

export function Switch({ checked, label, onCheckedChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative h-6 w-11 rounded-full border transition",
        checked ? "border-amber-300 bg-amber-300/80" : "border-slate-700 bg-slate-800"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-slate-950 transition",
          checked ? "left-5" : "left-0.5"
        )}
      />
    </button>
  );
}
