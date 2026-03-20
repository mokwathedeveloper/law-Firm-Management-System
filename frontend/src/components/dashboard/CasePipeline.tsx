'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CaseStatus } from "@/types";
import { cn } from "@/lib/utils";

const STAGES: { id: CaseStatus; label: string; color: string }[] = [
  { id: 'INTAKE', label: 'Intake', color: 'bg-slate-200' },
  { id: 'DRAFTING', label: 'Drafting', color: 'bg-blue-200' },
  { id: 'FILING', label: 'Filing', color: 'bg-indigo-200' },
  { id: 'SERVICE', label: 'Service', color: 'bg-purple-200' },
  { id: 'HEARING', label: 'Hearing', color: 'bg-amber-200' },
  { id: 'JUDGMENT', label: 'Judgment', color: 'bg-emerald-200' },
];

interface StatusCount {
  status: string;
  count: number;
}

export function CasePipeline({ statusBreakdown = [] }: { statusBreakdown?: StatusCount[] }) {
  const getCount = (status: string) => {
    return statusBreakdown.find(s => s.status.toLowerCase() === status.toLowerCase())?.count || 0;
  };

  return (
    <Card className="border-none shadow-elevated overflow-hidden bg-white">
      <CardHeader className="pb-2 bg-slate-50/50 border-b">
        <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Workload Pipeline</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="flex items-center w-full gap-1.5 h-14 mt-2">
          {STAGES.map((stage, i) => {
            const count = getCount(stage.id);
            return (
              <div 
                key={stage.id} 
                className={cn(
                  "flex-1 h-full first:rounded-l-xl last:rounded-r-xl flex flex-col items-center justify-center relative group cursor-help transition-all hover:flex-[1.5]",
                  stage.color
                )}
              >
                <span className="text-xs font-black text-slate-700 z-10">{count}</span>
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap pointer-events-none shadow-xl border border-white/10 z-50 translate-y-2 group-hover:translate-y-0">
                  <p className="font-bold">{stage.label}</p>
                  <p className="text-accent">{count} matters</p>
                </div>
                <div className="absolute bottom-1 w-1 h-1 bg-slate-900/10 rounded-full" />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-4 px-1">
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">Initial</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Intake</span>
          </div>
          <div className="flex flex-col items-end text-right">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">Final</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Judgment</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
