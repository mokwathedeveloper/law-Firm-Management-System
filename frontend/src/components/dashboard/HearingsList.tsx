import { format } from 'date-fns';
import { MapPin } from 'lucide-react';
import { Hearing } from '@/types';
import { StatusBadge } from '@/components/ui/badge';

export function HearingsList({ hearings }: { hearings: Hearing[] }) {
  if (hearings.length === 0) {
    return <div className="card text-sm text-slate-400 text-center py-8">No upcoming hearings</div>;
  }
  return (
    <div className="space-y-2">
      {hearings.slice(0, 6).map(h => (
        <div key={h.id} className="card flex items-start gap-3 hover:shadow-elevated transition-shadow duration-150">
          <div className="text-center shrink-0 w-10">
            <p className="text-xs text-slate-400">{format(new Date(h.scheduled_at), 'MMM')}</p>
            <p className="text-lg font-bold text-primary leading-none">{format(new Date(h.scheduled_at), 'd')}</p>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{h.title}</p>
            {h.court && (
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin size={10} /> {h.court}
              </p>
            )}
            <p className="text-xs text-slate-400 mt-0.5">{format(new Date(h.scheduled_at), 'h:mm a')}</p>
          </div>
          <StatusBadge status={h.status} />
        </div>
      ))}
    </div>
  );
}
