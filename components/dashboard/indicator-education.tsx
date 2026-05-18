import { BookOpenCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardPayload, IndicatorEducation } from "@/types/market";

function EducationBlock({ title, education }: { title: string; education: IndicatorEducation }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm leading-6 text-slate-300">
        <p>
          <span className="text-slate-500">这是什么：</span>
          {education.what}
        </p>
        <p>
          <span className="text-slate-500">为什么重要：</span>
          {education.whyImportant}
        </p>
        <p>
          <span className="text-slate-500">如何影响黄金：</span>
          {education.goldImpact}
        </p>
      </CardContent>
    </Card>
  );
}

export function IndicatorEducation({ data }: { data: DashboardPayload }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <BookOpenCheck className="h-4 w-4 text-amber-300" />
        <h2 className="text-sm font-semibold text-slate-100">指标解释</h2>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <EducationBlock education={data.instruments.gold.explanation} title="黄金" />
        <EducationBlock education={data.instruments.cnyGold.explanation} title="人民币黄金" />
        <EducationBlock education={data.instruments.dxy.explanation} title="DXY" />
        <EducationBlock education={data.instruments.us10y.explanation} title="US10Y" />
        <EducationBlock education={data.fedRate.explanation} title="Fed Rate" />
      </div>
    </section>
  );
}
