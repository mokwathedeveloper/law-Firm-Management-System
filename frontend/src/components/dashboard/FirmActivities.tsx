'use client';
import { useQuery } from '@apollo/client';
import { GET_RECENT_ACTIVITIES } from '@/lib/graphql.activities';
import { format } from 'date-fns';
import { Clock, Briefcase, FileText, Calendar, User, ShieldAlert, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { motion } from 'framer-motion';

const ACTION_ICONS: Record<string, React.ReactNode> = {
  'case.created':       <Briefcase size={12} strokeWidth={2.5} className="text-blue-500" />,
  'case.status_changed':<ShieldAlert size={12} strokeWidth={2.5} className="text-amber-500" />,
  'document.uploaded':  <FileText size={12} strokeWidth={2.5} className="text-emerald-500" />,
  'hearing.scheduled':  <Calendar size={12} strokeWidth={2.5} className="text-purple-500" />,
  'task.created':       <Zap size={12} strokeWidth={2.5} className="text-indigo-400" />,
  'client.created':     <User size={12} strokeWidth={2.5} className="text-teal-500" />,
};

export function FirmActivities() {
  const { data, loading } = useQuery(GET_RECENT_ACTIVITIES, { variables: { limit: 6 } });
  const activities = data?.recentActivities ?? [];

  return (
    <Card className="border-none shadow-premium bg-white/70 backdrop-blur-xl rounded-2xl overflow-hidden group border border-white/40">
      <CardHeader className="pb-4 pt-6 px-6 border-b border-slate-100/50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-[9px] font-black text-slate-400 uppercase tracking-[0.25em] flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
              <Clock size={16} className="text-white" />
            </div>
            Firm Audit Trail
          </CardTitle>
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-glow" />
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-8 space-y-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex gap-6 animate-pulse">
                <div className="w-14 h-14 rounded-2xl bg-slate-100" />
                <div className="flex-1 space-y-4 pt-1">
                  <div className="h-4 bg-slate-100 rounded-lg w-3/4" />
                  <div className="h-3 bg-slate-50 rounded-lg w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="p-20 text-center">
            <div className="w-20 h-20 rounded-[2.5rem] bg-slate-50 flex items-center justify-center mx-auto mb-6 border border-slate-100 shadow-inner">
              <Clock size={32} strokeWidth={1} className="text-slate-200" />
            </div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Registry Silent</p>
            <p className="text-sm text-slate-500 font-bold mt-2 tracking-tight">No activities recorded in the firm log.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100/30">
            {activities.map((a: any, i: number) => (
              <motion.div 
                key={a.id} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-5 flex gap-4 hover:bg-slate-50/50 transition-all duration-300 group/item cursor-default"
              >
                <div className="relative shrink-0">
                  <Avatar className="h-11 w-11 border-2 border-white shadow-sm rounded-xl group-hover/item:scale-110 group-hover/item:rotate-3 transition-all duration-500">
                    <AvatarImage src={a.users?.avatar_url} className="rounded-xl" />
                    <AvatarFallback className="bg-slate-900 text-[10px] font-black text-white rounded-xl">
                      {a.users?.full_name?.slice(0, 2).toUpperCase() || '??'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-md shadow-sm border border-slate-100 flex items-center justify-center z-10 group-hover/item:scale-110 transition-transform">
                    {ACTION_ICONS[a.action] || <Clock size={10} className="text-slate-300" />}
                  </div>
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-sm font-black text-slate-900 truncate tracking-tight">
                      {a.users?.full_name || 'System'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-bold lowercase tracking-tight">{getActionText(a.action)}</span>
                    {a.case_id && (
                      <Link href={`/cases/${a.case_id}`} className="text-[8px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100/50 hover:bg-blue-600 hover:text-white transition-all uppercase tracking-widest">
                        MAT-{a.case_id.slice(0, 4).toUpperCase()}
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-white/50 border border-slate-100 shadow-sm group-hover/item:border-slate-300 transition-colors">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">
                        {a.action.split('.')[0]}
                      </span>
                    </div>
                    <span className="text-[9px] font-black text-slate-300 flex items-center gap-1.5">
                      <Clock size={12} strokeWidth={2.5} className="opacity-50" />
                      {format(new Date(a.created_at), 'h:mm a')}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getActionText(action: string): string {
  const map: Record<string, string> = {
    'case.created': 'opened new matter',
    'case.status_changed': 'updated workflow for',
    'document.uploaded': 'filed document in',
    'hearing.scheduled': 'scheduled hearing for',
    'task.created': 'assigned task in',
    'task.status_changed': 'updated task in',
    'client.created': 'registered new client',
  };
  return map[action] || action.replace('.', ' ');
}
