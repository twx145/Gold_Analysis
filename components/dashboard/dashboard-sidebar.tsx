"use client";

import { BookOpen, RefreshCw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { MarketRange } from "@/types/market";

const ranges: MarketRange[] = ["1M", "3M", "6M", "1Y"];

interface DashboardSidebarProps {
  range: MarketRange;
  isLoading: boolean;
  teachingMode: boolean;
  visibleIndicators: {
    cnyGold: boolean;
    dxy: boolean;
    us10y: boolean;
    fed: boolean;
  };
  onRangeChange: (range: MarketRange) => void;
  onRefresh: () => void;
  onTeachingModeChange: (checked: boolean) => void;
  onIndicatorChange: (indicator: "cnyGold" | "dxy" | "us10y" | "fed", checked: boolean) => void;
}

export function DashboardSidebar({
  range,
  isLoading,
  teachingMode,
  visibleIndicators,
  onRangeChange,
  onRefresh,
  onTeachingModeChange,
  onIndicatorChange
}: DashboardSidebarProps) {
  return (
    <aside className="space-y-4">
      <Card className="border-slate-800/80 bg-slate-950/80">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-amber-300" />
            控制台
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <p className="mb-2 text-xs font-medium uppercase text-slate-500">Time Range</p>
            <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
              {ranges.map((item) => (
                <Button
                  className={cn(range === item && "ring-1 ring-amber-300")}
                  key={item}
                  onClick={() => onRangeChange(item)}
                  size="sm"
                  variant={range === item ? "default" : "secondary"}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>

          <Button className="w-full" disabled={isLoading} onClick={onRefresh} variant="secondary">
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            刷新数据
          </Button>
        </CardContent>
      </Card>

      <Card className="border-slate-800/80 bg-slate-950/80">
        <CardHeader>
          <CardTitle>图表开关</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <IndicatorToggle
            checked={visibleIndicators.cnyGold}
            label="人民币黄金"
            onChange={(checked) => onIndicatorChange("cnyGold", checked)}
          />
          <IndicatorToggle
            checked={visibleIndicators.dxy}
            label="美元指数 DXY"
            onChange={(checked) => onIndicatorChange("dxy", checked)}
          />
          <IndicatorToggle
            checked={visibleIndicators.us10y}
            label="美国10年期收益率"
            onChange={(checked) => onIndicatorChange("us10y", checked)}
          />
          <IndicatorToggle
            checked={visibleIndicators.fed}
            label="Fed Rate"
            onChange={(checked) => onIndicatorChange("fed", checked)}
          />
          <div className="flex items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <span className="flex items-center gap-2 text-sm text-slate-300">
              <BookOpen className="h-4 w-4 text-amber-300" />
              教学模式
            </span>
            <Switch checked={teachingMode} label="教学模式" onCheckedChange={onTeachingModeChange} />
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}

function IndicatorToggle({
  checked,
  label,
  onChange
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-slate-300">{label}</span>
      <Switch checked={checked} label={label} onCheckedChange={onChange} />
    </div>
  );
}
