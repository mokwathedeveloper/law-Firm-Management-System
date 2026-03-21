'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CaseStatus } from "@/types";
import { cn } from "@/lib/utils";

const STAGES: { id: CaseStatus; label: string; color: string }[] = [
  { id: 'INTAKE', label: 'Intake', color: 'bg-slate-100' },
  { id: 'DRAFTING', label: 'Drafting', color: 'bg-blue-50' },
  { id: 'FILING', label: 'Filing', color: 'bg-indigo-50' },
  { id: 'SERVICE', label: 'Service', color: 'bg-purple-50' },
  { id: 'HEARING', label: 'Hearing', color: 'bg-amber-50' },
  { id: 'JUDGMENT', label: 'Judgment', color: 'bg-emerald-50' },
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
    <Card className="border-none shadow-premium overflow-hidden bg-white">
      <CardHeader className="pb-4 bg-white border-b border-slate-50">
        <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Litigation Workflow Pipeline</CardTitle>
      </CardHeader>
      <CardContent className="pt-8 pb-6">
        <div className="flex items-center w-full gap-2 h-16">
          {STAGES.map((stage, i) => {
            const count = getCount(stage.id);
            return (
              <div 
                key={stage.id} 
                className={cn(
                  "flex-1 h-full first:rounded-l-2xl last:rounded-r-2xl flex flex-col items-center justify-center relative group cursor-default transition-all duration-300 hover:flex-[1.8] border border-transparent hover:border-slate-200 hover:shadow-lg hover:shadow-slate-100/50",
                  stage.color
                )}
              >
                <span className="text-sm font-black text-slate-900 z-10 transition-transform group-hover:scale-125">{count}</span>
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-3 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap pointer-events-none shadow-premium z-50 translate-y-2 group-hover:translate-y-0">
                  <p className="font-bold tracking-tight">{stage.label}</p>
                  <p className="text-accent/80 font-black">{count} active matters</p>
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45" />
                </div>
                <div className="absolute bottom-2 w-1.5 h-1.5 bg-slate-900/5 rounded-full" />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-6 px-2">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Pipeline Entry</span>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Intake & Registry</span>
          </div>
          <div className="flex flex-col items-end text-right gap-1">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Resolution</span>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Final Judgment</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
