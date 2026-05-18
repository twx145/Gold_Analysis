import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-100">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <Badge tone="bearish">数据错误</Badge>
        <p className="mt-2">{message}</p>
      </div>
    </div>
  );
}
