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
    <Card className="border-none shadow-elevated bg-white">
      <CardHeader className="pb-3 bg-slate-50/50 border-b">
        <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
          <Clock size={14} className="text-accent" /> Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-slate-100 rounded w-3/4" />
                  <div className="h-2 bg-slate-50 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-xs text-slate-400 font-medium italic">No recent activities.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {activities.map((a: any) => (
              <div key={a.id} className="p-4 flex gap-3 hover:bg-slate-50/50 transition-colors">
                <Avatar className="h-8 w-8 border border-white shadow-sm shrink-0">
                  <AvatarImage src={a.users?.avatar_url} />
                  <AvatarFallback className="bg-slate-100 text-[10px] font-bold text-slate-500">
                    {a.users?.full_name?.slice(0, 2).toUpperCase() || '??'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-slate-900 truncate max-w-[120px]">
                      {a.users?.full_name?.split(' ')[0] || 'Unknown'}
                    </span>
                    <span className="text-xs text-slate-500">{getActionText(a.action)}</span>
                    {a.case_id && (
                      <Link href={`/cases/${a.case_id}`} className="text-xs font-bold text-accent hover:underline truncate max-w-[150px]">
                        #{a.case_id.slice(0, 8)}
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="flex items-center gap-1">
                      {ACTION_ICONS[a.action] || <Clock size={12} className="text-slate-300" />}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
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
