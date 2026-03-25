'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CaseStatus } from "@/types";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const STAGES: { id: CaseStatus; label: string; color: string; border: string; glow: string }[] = [
  { id: 'INTAKE', label: 'Intake', color: 'bg-blue-50/30', border: 'border-blue-100/50', glow: 'shadow-blue-200/20' },
  { id: 'DRAFTING', label: 'Drafting', color: 'bg-indigo-50/30', border: 'border-indigo-100/50', glow: 'shadow-indigo-200/20' },
  { id: 'FILING', label: 'Filing', color: 'bg-violet-50/30', border: 'border-violet-100/50', glow: 'shadow-violet-200/20' },
  { id: 'SERVICE', label: 'Service', color: 'bg-purple-50/30', border: 'border-purple-100/50', glow: 'shadow-purple-200/20' },
  { id: 'HEARING', label: 'Hearing', color: 'bg-fuchsia-50/30', border: 'border-fuchsia-100/50', glow: 'shadow-fuchsia-200/20' },
  { id: 'JUDGMENT', label: 'Judgment', color: 'bg-rose-50/30', border: 'border-rose-100/50', glow: 'shadow-rose-200/20' },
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
    <Card className="border-none shadow-premium overflow-hidden bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/40">
      <CardHeader className="pb-6 pt-8 px-10 border-b border-slate-100/50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Matter Lifecycle Intelligence</CardTitle>
          <div className="flex gap-1.5">
             {[1,2,3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-slate-200" />)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-14 pb-12 px-10">
        <div className="flex items-center w-full gap-5 h-28">
          {STAGES.map((stage, i) => {
            const count = getCount(stage.id);
            return (
              <motion.div 
                key={stage.id} 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05, translateY: -8 }}
                className={cn(
                  "flex-1 h-full rounded-[2.2rem] flex flex-col items-center justify-center relative group cursor-pointer transition-all duration-500 border",
                  stage.color,
                  stage.border,
                  count > 0 ? cn("bg-white shadow-premium scale-[1.05] z-10 border-slate-200", stage.glow) : "opacity-30 grayscale-[0.8]"
                )}
              >
                <span className={cn(
                  "text-3xl font-black tracking-tighter transition-all duration-500",
                  count > 0 ? "text-slate-900" : "text-slate-300"
                )}>{count}</span>
                
                <div className="absolute -top-20 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[10px] px-6 py-4 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap pointer-events-none shadow-2xl z-50 translate-y-4 group-hover:translate-y-0 border border-white/10 backdrop-blur-md">
                  <p className="font-black tracking-[0.2em] uppercase text-[8px] text-slate-500 mb-1">{stage.label}</p>
                  <p className="font-bold text-white text-base">{count} Active Matters</p>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-950 rotate-45 border-r border-b border-white/10" />
                </div>

                <div className={cn(
                  "mt-3 w-2 h-2 rounded-full transition-all duration-500",
                  count > 0 ? "bg-slate-900 shadow-glow" : "bg-slate-200"
                )} />
              </motion.div>
            );
          })}
        </div>
        <div className="flex justify-between mt-12 px-4">
          <div className="flex flex-col gap-3">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Entry Phase</span>
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-glow" />
              <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Registry Intake</span>
            </div>
          </div>
          <div className="flex flex-col items-end text-right gap-3">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Disposition</span>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Judicial Finality</span>
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
