import { format } from 'date-fns';
import { MapPin, Calendar, Clock, ArrowRight } from 'lucide-react';
import { Hearing } from '@/types';
import { motion } from 'framer-motion';

export function HearingsList({ hearings }: { hearings: Hearing[] }) {
  if (hearings.length === 0) {
    return (
      <div className="p-24 text-center bg-white/40 backdrop-blur-sm rounded-[2.5rem]">
        <div className="w-24 h-24 rounded-[3rem] bg-white border border-slate-100 flex items-center justify-center mx-auto mb-8 shadow-premium">
          <Calendar size={40} strokeWidth={1} className="text-slate-200" />
        </div>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Registry Clear</p>
        <p className="text-base text-slate-500 font-bold mt-3 tracking-tight">No upcoming judicial sessions detected.</p>
      </div>
    );
  }
  return (
    <div className="divide-y divide-slate-100/30">
      {hearings.slice(0, 6).map((h, i) => (
        <motion.div 
          key={h.id} 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="p-10 flex items-start gap-8 hover:bg-slate-50/50 transition-all duration-300 group cursor-pointer"
        >
          <div className="text-center shrink-0 w-20 py-5 rounded-[2.2rem] bg-white border border-slate-200 shadow-premium group-hover:shadow-premium-hover group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500 ease-out">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2.5">{format(new Date(h.scheduled_at), 'MMM')}</p>
            <p className="text-3xl font-black text-slate-900 leading-none tracking-tighter">{format(new Date(h.scheduled_at), 'd')}</p>
          </div>
          <div className="flex-1 min-w-0 pt-2">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100/50">Judicial Session</span>
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">#SESS-{h.id.slice(0,4).toUpperCase()}</span>
            </div>
            <h4 className="text-lg font-black text-slate-900 truncate leading-tight group-hover:text-blue-600 transition-colors tracking-tight">{h.title}</h4>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-5">
              {h.court && (
                <p className="text-[11px] font-black text-slate-500 flex items-center gap-2.5 bg-slate-100/50 px-3.5 py-1.5 rounded-xl border border-slate-200/30">
                  <MapPin size={14} strokeWidth={2.5} className="text-slate-400" /> {h.court}
                </p>
              )}
              <p className="text-[11px] font-black text-slate-400 flex items-center gap-2.5 uppercase tracking-widest">
                <Clock size={14} strokeWidth={2.5} className="text-slate-200" />
                {format(new Date(h.scheduled_at), 'h:mm a')}
              </p>
            </div>
          </div>
          <div className="pt-3">
             <div className="w-12 h-12 rounded-full border border-slate-100 flex items-center justify-center bg-white group-hover:bg-slate-950 group-hover:text-white transition-all duration-500 shadow-premium group-hover:shadow-premium-hover group-hover:translate-x-2">
               <ArrowRight size={20} strokeWidth={2.5} />
             </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
