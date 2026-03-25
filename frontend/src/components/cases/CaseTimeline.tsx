'use client';
import { useQuery } from '@apollo/client';
import { GET_CASE_ACTIVITIES } from '@/lib/graphql.activities';
import { CheckCircle, FileText, Calendar, Gavel, User, AlertCircle, Clock, History, Activity, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { 
  Timeline, 
  TimelineItem, 
  TimelineHeader, 
  TimelineTitle, 
  TimelineDescription,
  TimelineContent
} from '@/components/ui/timeline';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const ACTION_META: Record<string, { icon: React.ReactNode; label: string; color: string; bg: string }> = {
  'case.created':       { icon: <CheckCircle2 size={12} />, label: 'Litigation Initiated', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  'case.status_changed':{ icon: <Activity size={12} />, label: 'Workflow Transition', color: 'text-amber-600', bg: 'bg-amber-50' },
  'case.archived':      { icon: <ShieldCheck size={12} />, label: 'Matter Archived', color: 'text-red-600', bg: 'bg-red-50' },
  'document.uploaded':  { icon: <FileText size={12} />, label: 'Registry Filing', color: 'text-blue-600', bg: 'bg-blue-50' },
  'hearing.scheduled':  { icon: <Gavel size={12} />, label: 'Hearing Docketed', color: 'text-purple-600', bg: 'bg-purple-50' },
  'task.created':       { icon: <Clock size={12} />, label: 'Task Delegation', color: 'text-slate-600', bg: 'bg-slate-50' },
  'task.status_changed':{ icon: <CheckCircle2 size={12} />, label: 'Task Resolved', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  'client.created':     { icon: <User size={12} />, label: 'Client Onboarded', color: 'text-teal-600', bg: 'bg-teal-50' },
};

export function CaseTimeline({ caseId }: { caseId: string }) {
  const { data, loading } = useQuery(GET_CASE_ACTIVITIES, { variables: { caseId } });
  const activities = data?.caseActivities ?? [];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
          <History size={14} className="text-blue-600" /> Immutable Audit Trail
        </h3>
        <Badge variant="outline" className="text-[8px] font-black border-slate-100 uppercase tracking-widest h-5">Registry Active</Badge>
      </div>

      {loading ? (
        <div className="space-y-8 pl-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex gap-6 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-slate-50 shrink-0" />
              <div className="flex-1 space-y-3 pt-1">
                <div className="h-3 bg-slate-50 rounded w-1/2" />
                <div className="h-2 bg-slate-50/50 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-[2.5rem] bg-slate-50/30 mx-2">
          <History size={32} className="mx-auto text-slate-200 mb-2 opacity-50" />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registry Log Clear</p>
        </div>
      ) : (
        <Timeline className="pl-2">
          {activities.map((event: any) => {
            const meta = ACTION_META[event.action] ?? { 
              icon: <CheckCircle2 size={12} />, 
              label: event.action, 
              color: 'text-slate-400',
              bg: 'bg-slate-50'
            };
            return (
              <TimelineItem key={event.id} className="pb-10 last:pb-0">
                <div className="flex gap-6 group">
                  <div className="relative flex flex-col items-center">
                    <div className={cn(
                      "w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-300 z-10 border-4 border-white",
                      meta.bg,
                      meta.color
                    )}>
                      {meta.icon}
                    </div>
                    <div className="absolute top-10 w-0.5 h-full bg-slate-100 group-last:hidden" />
                  </div>

                  <div className="flex-1 pt-0.5">
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="text-sm font-black text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
                        {meta.label}
                      </h4>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                        {format(new Date(event.created_at), 'h:mm a')}
                      </span>
                    </div>
                    
                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed mb-4">
                      {format(new Date(event.created_at), 'MMMM d, yyyy')}
                    </p>

                    {event.users && (
                      <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 group-hover:border-slate-200 transition-colors">
                        <Avatar className="h-5 w-5 rounded-lg">
                          <AvatarImage src={event.users.avatar_url} className="rounded-lg" />
                          <AvatarFallback className="bg-slate-900 text-blue-600 text-[8px] font-black rounded-lg">
                            {event.users.full_name?.slice(0, 2).toUpperCase() || '??'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                          {event.users.full_name || 'System Identity'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </TimelineItem>
            );
          })}
        </Timeline>
      )}
    </div>
  );
}
