import { format } from 'date-fns';
import { MapPin } from 'lucide-react';
import { Hearing } from '@/types';
import { StatusBadge } from '@/components/ui/badge';

export function HearingsList({ hearings }: { hearings: Hearing[] }) {
  if (hearings.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4">
          <MapPin size={20} className="text-slate-200" />
        </div>
        <p className="text-sm text-slate-400 font-medium italic">No upcoming hearings scheduled.</p>
      </div>
    );
  }
  return (
    <div className="divide-y divide-slate-50/60">
      {hearings.slice(0, 6).map(h => (
        <div key={h.id} className="p-5 flex items-start gap-4 hover:bg-slate-50/30 transition-all duration-200 group">
          <div className="text-center shrink-0 w-12 py-1.5 rounded-xl bg-slate-50 border border-slate-100 group-hover:bg-white group-hover:border-slate-200 transition-colors">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-1">{format(new Date(h.scheduled_at), 'MMM')}</p>
            <p className="text-lg font-black text-slate-900 leading-none">{format(new Date(h.scheduled_at), 'd')}</p>
          </div>
          <div className="flex-1 min-w-0 pt-0.5">
            <p className="text-sm font-bold text-slate-900 truncate leading-snug group-hover:text-accent transition-colors">{h.title}</p>
            <div className="flex items-center gap-3 mt-1.5">
              {h.court && (
                <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <MapPin size={12} className="text-accent/60" /> {h.court}
                </p>
              )}
              <p className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                {format(new Date(h.scheduled_at), 'h:mm a')}
              </p>
            </div>
          </div>
          <div className="pt-1">
            <StatusBadge status={h.status} className="shadow-none border-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
