'use client';
import { useQuery } from '@apollo/client';
import { GET_CASE_ACTIVITIES } from '@/lib/graphql.activities';
import { CheckCircle, FileText, Calendar, Gavel, User, AlertCircle, Clock } from 'lucide-react';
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

const ACTION_META: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  'case.created':       { icon: <CheckCircle size={12} />, label: 'Case opened', color: 'text-green-500' },
  'case.status_changed':{ icon: <AlertCircle size={12} />, label: 'Status changed', color: 'text-amber-500' },
  'case.archived':      { icon: <Gavel size={12} />, label: 'Case archived', color: 'text-purple-500' },
  'document.uploaded':  { icon: <FileText size={12} />, label: 'Document uploaded', color: 'text-blue-500' },
  'hearing.scheduled':  { icon: <Calendar size={12} />, label: 'Hearing scheduled', color: 'text-orange-500' },
  'task.created':       { icon: <Clock size={12} />, label: 'Task created', color: 'text-slate-400' },
  'task.status_changed':{ icon: <CheckCircle size={12} />, label: 'Task updated', color: 'text-slate-400' },
  'client.created':     { icon: <User size={12} />, label: 'Client added', color: 'text-teal-500' },
};

export function CaseTimeline({ caseId }: { caseId: string }) {
  const { data, loading } = useQuery(GET_CASE_ACTIVITIES, { variables: { caseId } });
  const activities = data?.caseActivities ?? [];

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0 pb-6">
        <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
          <Clock size={16} className="text-accent" /> Case Audit Trail
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        {loading && <p className="text-sm text-slate-400 py-4 text-center animate-pulse">Retrieving history…</p>}
        {!loading && activities.length === 0 && (
          <div className="py-12 text-center bg-slate-50/50 rounded-xl border border-dashed">
            <Clock size={32} className="mx-auto text-slate-300 mb-2 opacity-50" />
            <p className="text-xs text-slate-400 font-medium">No activity recorded for this matter.</p>
          </div>
        )}
        <Timeline>
          {activities.map((event: any) => {
            const meta = ACTION_META[event.action] ?? { 
              icon: <CheckCircle size={12} />, 
              label: event.action, 
              color: 'text-slate-300' 
            };
            return (
              <TimelineItem key={event.id} icon={meta.icon} className="group">
                <TimelineHeader>
                  <TimelineTitle className="group-hover:text-accent transition-colors">
                    {meta.label}
                  </TimelineTitle>
                  <TimelineDescription>
                    {format(new Date(event.created_at), 'MMM d, yyyy · h:mm a')}
                  </TimelineDescription>
                </TimelineHeader>
                {event.users?.full_name && (
                  <TimelineContent>
                    Action performed by <span className="font-bold text-slate-900">{event.users.full_name}</span>
                  </TimelineContent>
                )}
              </TimelineItem>
            );
          })}
        </Timeline>
      </CardContent>
    </Card>
  );
}
