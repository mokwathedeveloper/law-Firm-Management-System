'use client';
import { useQuery } from '@apollo/client';
import { GET_RECENT_ACTIVITIES } from '@/lib/graphql.activities';
import { format } from 'date-fns';
import { Clock, Briefcase, FileText, Calendar, User, ShieldAlert } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

const ACTION_ICONS: Record<string, React.ReactNode> = {
  'case.created':       <Briefcase size={12} className="text-blue-500" />,
  'case.status_changed':<ShieldAlert size={12} className="text-amber-500" />,
  'document.uploaded':  <FileText size={12} className="text-emerald-500" />,
  'hearing.scheduled':  <Calendar size={12} className="text-purple-500" />,
  'task.created':       <Clock size={12} className="text-slate-400" />,
  'client.created':     <User size={12} className="text-teal-500" />,
};

export function FirmActivities() {
  const { data, loading } = useQuery(GET_RECENT_ACTIVITIES, { variables: { limit: 6 } });
  const activities = data?.recentActivities ?? [];

  return (
    <Card className="border-none shadow-premium bg-white overflow-hidden">
      <CardHeader className="pb-4 bg-white border-b border-slate-50">
        <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
          <Clock size={14} className="text-accent" /> Firm Audit Log
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-6 space-y-5">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex gap-4 animate-pulse">
                <div className="w-10 h-10 rounded-xl bg-slate-50" />
                <div className="flex-1 space-y-2.5 pt-1">
                  <div className="h-3 bg-slate-50 rounded w-3/4" />
                  <div className="h-2 bg-slate-50/50 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4">
              <Clock size={20} className="text-slate-200" />
            </div>
            <p className="text-sm text-slate-400 font-medium italic">No firm activity recorded yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50/60">
            {activities.map((a: any) => (
              <div key={a.id} className="p-5 flex gap-4 hover:bg-slate-50/30 transition-all duration-200 group">
                <Avatar className="h-10 w-10 border-2 border-white shadow-sm shrink-0 rounded-xl">
                  <AvatarImage src={a.users?.avatar_url} className="rounded-xl" />
                  <AvatarFallback className="bg-slate-100 text-[10px] font-bold text-slate-500 rounded-xl">
                    {a.users?.full_name?.slice(0, 2).toUpperCase() || '??'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-bold text-slate-900 truncate">
                      {a.users?.full_name || 'System'}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">{getActionText(a.action)}</span>
                    {a.case_id && (
                      <Link href={`/cases/${a.case_id}`} className="text-xs font-bold text-accent hover:underline decoration-accent/30 underline-offset-2 truncate max-w-[150px]">
                        #{a.case_id.slice(0, 8)}
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-100/50 group-hover:bg-white group-hover:border-slate-200 transition-colors">
                      {ACTION_ICONS[a.action] || <Clock size={10} className="text-slate-300" />}
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                        {a.action.split('.')[0]}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                      <Clock size={10} className="opacity-50" />
                      {format(new Date(a.created_at), 'MMM d, h:mm a')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getActionText(action: string): string {
  const map: Record<string, string> = {
    'case.created': 'opened matter',
    'case.status_changed': 'updated workflow for',
    'document.uploaded': 'filed document in',
    'hearing.scheduled': 'scheduled hearing for',
    'task.created': 'assigned task in',
    'task.status_changed': 'updated task in',
    'client.created': 'registered new client',
  };
  return map[action] || action.replace('.', ' ');
}
