'use client';
import { useQuery } from '@apollo/client';
import { GET_RECENT_ACTIVITIES } from '@/lib/graphql.activities';
import { format } from 'date-fns';
import { Clock, Briefcase, FileText, Calendar, User, ShieldAlert, Zap, Activity, ExternalLink } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const ACTION_ICONS: Record<string, React.ReactNode> = {
  'case.created':       <Briefcase size={12} strokeWidth={2.5} className="text-blue-500" />,
  'case.status_changed':<Activity size={12} strokeWidth={2.5} className="text-amber-500" />,
  'document.uploaded':  <FileText size={12} strokeWidth={2.5} className="text-emerald-500" />,
  'hearing.scheduled':  <Calendar size={12} strokeWidth={2.5} className="text-purple-500" />,
  'task.created':       <Zap size={12} strokeWidth={2.5} className="text-indigo-400" />,
  'client.created':     <User size={12} strokeWidth={2.5} className="text-teal-500" />,
};

export function FirmActivities() {
  const { data, loading } = useQuery(GET_RECENT_ACTIVITIES, { variables: { limit: 8 } });
  const activities = data?.recentActivities ?? [];

  return (
    <div className="w-full">
      {loading ? (
        <div className="p-8 space-y-8">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex gap-6 animate-pulse">
              <div className="w-12 h-12 rounded-2xl bg-slate-50" />
              <div className="flex-1 space-y-4 pt-1">
                <div className="h-4 bg-slate-50 rounded w-3/4" />
                <div className="h-2 bg-slate-50/50 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="p-20 text-center bg-slate-50/30 rounded-[2.5rem] border border-dashed border-slate-200">
          <div className="w-20 h-20 rounded-3xl bg-white border border-slate-100 flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Clock size={32} strokeWidth={1.5} className="text-slate-200" />
          </div>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Registry Silent</p>
          <p className="text-sm text-slate-500 font-medium mt-3 tracking-tight">No activity has been indexed in the firm log yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-50">
          {activities.map((a: any, i: number) => (
            <motion.div 
              key={a.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ x: 5, backgroundColor: 'rgba(248, 250, 252, 0.5)' }}
              className="p-6 flex gap-6 transition-all duration-500 group cursor-default relative overflow-hidden"
            >
              <div className="absolute left-0 top-0 w-1 h-full bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="relative shrink-0">
                <Avatar className="h-12 w-12 border-2 border-white shadow-premium rounded-[1.25rem] group-hover:scale-110 transition-all duration-500">
                  <AvatarImage src={a.users?.avatar_url} />
                  <AvatarFallback className="bg-slate-900 text-[10px] font-black text-blue-500">
                    {a.users?.full_name?.slice(0, 2).toUpperCase() || '??'}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-xl shadow-premium border border-slate-100 flex items-center justify-center z-10 group-hover:rotate-12 transition-transform">
                  {ACTION_ICONS[a.action] || <Clock size={12} className="text-slate-300" />}
                </div>
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <span className="text-base font-black text-slate-950 tracking-tighter uppercase">
                    {a.users?.full_name || 'System Identity'}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium lowercase italic font-serif-organic">{getActionText(a.action)}</span>
                  {a.case_id && (
                    <Link href={`/cases/${a.case_id}`} className="inline-flex items-center gap-1.5 text-[9px] font-black text-blue-600 bg-blue-50/50 px-2.5 py-1 rounded-lg border border-blue-100/50 hover:bg-blue-600 hover:text-white transition-all uppercase tracking-widest group/link">
                      Matter Index
                      <ExternalLink size={10} className="opacity-0 group-hover/link:opacity-100 transition-opacity" />
                    </Link>
                  )}
                </div>
                
                <div className="flex items-center gap-6 mt-4">
                  <div className="flex items-center px-3 py-1 rounded-xl bg-white border border-slate-100 shadow-sm group-hover:border-blue-100 transition-colors">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                      {a.action.replace('.', ' ')}
                    </span>
                  </div>
                  <span className="text-[10px] font-black text-slate-300 flex items-center gap-2 uppercase tracking-widest">
                    <Clock size={12} strokeWidth={2.5} className="opacity-50" />
                    {format(new Date(a.created_at), 'h:mm a')}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function getActionText(action: string): string {
  const map: Record<string, string> = {
    'case.created': 'initiated new matter',
    'case.status_changed': 'transitioned phase for',
    'document.uploaded': 'filed instrument in',
    'hearing.scheduled': 'docketed session for',
    'task.created': 'assigned responsibility in',
    'task.status_changed': 'updated workflow for',
    'client.created': 'onboarded entity',
  };
  return map[action] || action.replace('.', ' ');
}
