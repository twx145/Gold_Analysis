import { DatabaseZap } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 bg-slate-950/60 p-8 text-center">
      <DatabaseZap className="h-8 w-8 text-slate-500" />
      <h2 className="mt-4 text-base font-semibold text-slate-100">暂无可用市场数据</h2>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        系统没有收到可展示的价格序列。稍后刷新后会重新请求内部 API。
      </p>
    </div>
  );
}
