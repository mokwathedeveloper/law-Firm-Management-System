import { format } from 'date-fns';
import { MapPin, Calendar, Clock, ArrowRight, Gavel, ShieldCheck } from 'lucide-react';
import { Hearing } from '@/types';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function HearingsList({ hearings }: { hearings: Hearing[] }) {
  if (hearings.length === 0) {
    return (
      <div className="p-20 text-center bg-slate-50/30 rounded-[2.5rem] border border-dashed border-slate-200">
        <div className="w-20 h-20 rounded-3xl bg-white border border-slate-100 flex items-center justify-center mx-auto mb-8 shadow-inner">
          <Calendar size={32} strokeWidth={1.5} className="text-slate-200" />
        </div>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Registry Clear</p>
        <p className="text-sm text-slate-500 font-medium mt-3 tracking-tight">No upcoming judicial sessions detected in the firm registry.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {hearings.slice(0, 10).map((h, i) => (
        <motion.div 
          key={h.id} 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          whileHover={{ x: 8 }}
          className="p-6 flex items-start gap-8 hover:bg-slate-50/50 transition-all duration-500 group cursor-pointer border-b border-slate-50 last:border-0 relative overflow-hidden"
        >
          <div className="absolute left-0 top-0 w-1.5 h-full bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <div className="text-center shrink-0 w-20 py-4 rounded-[1.5rem] bg-white border border-slate-100 shadow-sm group-hover:shadow-premium transition-all duration-500 flex flex-col items-center justify-center">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{format(new Date(h.scheduled_at), 'MMM')}</p>
            <p className="text-3xl font-black text-slate-950 leading-none tracking-tighter">{format(new Date(h.scheduled_at), 'd')}</p>
          </div>

          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-600 px-3 py-1 rounded-full bg-blue-50/50 border border-blue-100/50">Judicial Session</span>
              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                 <ShieldCheck size={10} /> Certified Filing
              </span>
            </div>
            
            <h4 className="text-lg font-black text-slate-900 truncate leading-tight group-hover:text-blue-600 transition-colors tracking-tight uppercase font-serif-organic italic">{h.title}</h4>
            
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mt-5">
              {h.court && (
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    {h.court}
                  </p>
                </div>
              )}
              <div className="flex items-center gap-2.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <Clock size={14} strokeWidth={2.5} className="text-slate-200" />
                {format(new Date(h.scheduled_at), 'h:mm a')}
              </div>
            </div>
          </div>

          <div className="pt-2">
             <div className="w-12 h-12 rounded-2xl border border-slate-100 flex items-center justify-center bg-white group-hover:bg-slate-950 group-hover:text-white transition-all duration-500 shadow-sm group-hover:rotate-12">
               <ArrowRight size={20} strokeWidth={3} />
             </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
