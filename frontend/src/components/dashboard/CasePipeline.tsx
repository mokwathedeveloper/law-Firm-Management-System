'use client';
import { CaseStatus } from "@/types";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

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
    <div className="w-full space-y-12">
      <div className="flex items-center w-full gap-6 h-32">
        {STAGES.map((stage, i) => {
          const count = getCount(stage.id);
          return (
            <motion.div 
              key={stage.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.05, translateY: -8 }}
              className={cn(
                "flex-1 h-full rounded-[2rem] flex flex-col items-center justify-center relative group cursor-pointer transition-all duration-500 border",
                stage.color,
                stage.border,
                count > 0 ? "bg-white shadow-premium border-slate-200 rotate-1" : "opacity-30 grayscale"
              )}
            >
              <div className="relative z-10 flex flex-col items-center">
                <span className={cn(
                  "text-3xl font-black tracking-tighter transition-all duration-500",
                  count > 0 ? "text-slate-950" : "text-slate-300"
                )}>{count}</span>
                <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-500">{stage.label}</span>
              </div>
              
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[10px] px-5 py-4 rounded-[1.25rem] opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap pointer-events-none shadow-2xl z-50 translate-y-4 group-hover:translate-y-0 border border-white/10 backdrop-blur-xl">
                <p className="font-black tracking-widest uppercase text-[8px] text-slate-500 mb-1">Workflow Phase</p>
                <p className="font-black text-white text-base tracking-tight">{stage.label} — {count} Matters</p>
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-950 rotate-45 border-r border-b border-white/10" />
              </div>

              <div className={cn(
                "mt-3 w-2 h-2 rounded-full transition-all duration-500",
                count > 0 ? "bg-blue-600 shadow-glow animate-pulse" : "bg-slate-200"
              )} />
            </motion.div>
          );
        })}
      </div>
      
      <div className="flex justify-between px-4">
        <div className="flex items-center gap-6">
           <div className="flex flex-col gap-2">
              <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Lifecycle Entry</span>
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-glow animate-pulse" />
                <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Initial Intake</span>
              </div>
           </div>
           <div className="h-8 w-px bg-slate-100 mx-4" />
           <p className="text-[10px] text-slate-400 font-medium italic max-w-xs leading-relaxed">
              Monitoring matter velocity through the firm's certified litigation pipeline.
           </p>
        </div>
        
        <div className="flex flex-col items-end text-right gap-2">
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Final Resolution</span>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Judicial Finality</span>
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-premium" />
          </div>
        </div>
      </div>
    </div>
  );
}
