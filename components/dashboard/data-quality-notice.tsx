import { AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DashboardPayload } from "@/types/market";

export function DataQualityNotice({ data }: { data: DashboardPayload }) {
  if (data.dataQuality === "live" && data.warnings.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-100">
      <div className="flex items-center gap-2">
        <AlertCircle className="h-4 w-4" />
        <Badge tone="warning">{data.dataQuality}</Badge>
      </div>
      <div className="mt-2 space-y-1">
        {data.warnings.map((warning) => (
          <p key={warning}>{warning}</p>
        ))}
      </div>
    </div>
  );
}
