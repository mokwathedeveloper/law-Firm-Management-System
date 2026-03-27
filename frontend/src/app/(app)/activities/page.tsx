'use client';
import { useQuery } from '@apollo/client';
import { GET_RECENT_ACTIVITIES } from '@/lib/graphql.activities';
import { 
  History, 
  Search, 
  Filter, 
  Clock, 
  User as UserIcon, 
  Briefcase, 
  ShieldCheck, 
  Activity,
  FileText,
  Gavel,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  ExternalLink,
  Download,
  Zap
} from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { motion } from 'framer-motion';

const ACTION_ICONS: Record<string, any> = {
  'case.created': <Briefcase size={14} className="text-blue-500" />,
  'case.status_changed': <Activity size={14} className="text-amber-500" />,
  'case.archived': <ShieldCheck size={14} className="text-red-500" />,
  'document.uploaded': <FileText size={14} className="text-emerald-500" />,
  'hearing.scheduled': <Gavel size={14} className="text-purple-500" />,
  'task.created': <CheckCircle2 size={14} className="text-indigo-500" />,
  'task.status_changed': <Activity size={14} className="text-blue-400" />,
};

function getActionText(action: string) {
  const map: Record<string, string> = {
    'case.created': 'initiated new matter',
    'case.status_changed': 'transitioned status for',
    'case.archived': 'retired matter to archives',
    'document.uploaded': 'filed document in',
    'hearing.scheduled': 'docketed hearing for',
    'task.created': 'assigned responsibility in',
    'task.status_changed': 'updated workflow for',
    'client.created': 'onboarded new entity',
  };
  return map[action] || action.replace('.', ' ');
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
};

export default function ActivitiesPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const { data, loading } = useQuery(GET_RECENT_ACTIVITIES, { 
    variables: { limit: 50 },
    fetchPolicy: 'network-only',
    skip: userLoading || !user
  });
  const activities = data?.recentActivities ?? [];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-16 pb-24 pt-4 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto"
    >
      {/* Editorial Header */}
      <motion.div variants={item} className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-12 bg-slate-300" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Intelligence Log</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Audit Trail</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">registry updates.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Immutable registry of all litigation updates, document filings, and system-wide modifications.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <Button className="button-organic min-w-[200px]">
            <Download size={18} strokeWidth={3} className="mr-2" />
            Export Records
          </Button>
        </div>
      </motion.div>

      {/* Security Banner */}
      <motion.div variants={item}>
        <div className="card-organic p-10 bg-slate-900 text-white relative overflow-hidden group border-none shadow-2xl">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[120px] -mr-48 -mt-48 group-hover:bg-blue-600/10 transition-all duration-1000" />
          <div className="flex flex-col md:flex-row items-start md:items-center gap-10 relative z-10">
            <div className="w-20 h-20 rounded-[2rem] bg-white/10 flex items-center justify-center text-blue-400 shrink-0 border border-white/10 shadow-inner group-hover:rotate-6 transition-transform duration-500">
              <ShieldCheck size={40} strokeWidth={2.5} />
            </div>
            <div className="space-y-3 flex-1">
              <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                Integrity Verified <Badge variant="outline" className="badge-organic border-blue-500/30 text-blue-400">AES-256</Badge>
              </h3>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-3xl">
                This log tracks every modification within your firm's workspace. All entries are cryptographically linked to authorized personnel to ensure full accountability and non-repudiation of legal records.
              </p>
            </div>
            <div className="hidden lg:block text-right shrink-0">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] leading-none mb-2">System Status</p>
              <div className="flex items-center gap-3 justify-end">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-sm font-black text-white uppercase tracking-widest">Live Syncing</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Activity Timeline */}
      <motion.div variants={item}>
        <div className="card-organic bg-white overflow-hidden border-slate-100 shadow-premium">
          {loading ? (
            <div className="p-16 space-y-12">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex gap-8 animate-pulse">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 shrink-0" />
                  <div className="flex-1 space-y-4 pt-2">
                    <div className="h-5 bg-slate-50 rounded w-1/3" />
                    <div className="h-3 bg-slate-50/50 rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="py-40 text-center">
              <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-slate-100 shadow-inner">
                <Zap size={48} className="text-slate-200" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight font-serif-organic italic">Registry is Clear</h3>
              <p className="text-slate-500 mt-3 font-medium">No activity has been indexed in this firm registry yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {activities.map((a: any) => (
                <motion.div 
                  key={a.id} 
                  whileHover={{ x: 10, backgroundColor: 'rgba(248, 250, 252, 0.5)' }}
                  className="p-10 flex items-start gap-8 transition-all duration-500 group relative"
                >
                  <div className="absolute left-0 top-0 w-1.5 h-full bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <Avatar className="h-14 w-14 border-4 border-white shadow-premium shrink-0 rounded-[1.25rem] transition-transform group-hover:scale-110">
                    <AvatarImage src={a.users?.avatar_url} />
                    <AvatarFallback className="bg-slate-900 text-xs font-black text-blue-500">
                      {a.users?.full_name?.slice(0, 2).toUpperCase() || '??'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0 pt-1.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xl font-black text-slate-900 tracking-tighter">
                        {a.users?.full_name || 'System Identity'}
                      </span>
                      <span className="text-base text-slate-500 font-medium">
                        {getActionText(a.action)}
                      </span>
                      {a.case_id && (
                        <Link 
                          href={`/cases/${a.case_id}`} 
                          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-black text-blue-600 hover:border-blue-200 hover:bg-white transition-all group/link"
                        >
                          <Briefcase size={12} className="opacity-50" />
                          MATTER #{a.case_id.slice(0, 8).toUpperCase()}
                          <ExternalLink size={12} className="opacity-0 group-hover/link:opacity-100 transition-opacity" />
                        </Link>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-8 mt-5">
                      <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white border border-slate-100 shadow-sm group-hover:border-blue-100 transition-colors">
                        <span className="p-1.5 bg-slate-50 rounded-lg">
                          {ACTION_ICONS[a.action] || <Clock size={14} className="text-slate-300" />}
                        </span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                          {a.action.replace('.', ' ')}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">
                        <Clock size={16} className="text-slate-300" strokeWidth={2.5} />
                        {format(new Date(a.created_at), 'MMMM d, yyyy • h:mm a')}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-4">
                    <Badge variant="outline" className="badge-organic border-slate-100 text-slate-400 bg-slate-50/50">
                      ID: {a.id.slice(0, 6)}
                    </Badge>
                    <Button variant="ghost" size="icon" className="h-12 w-12 text-slate-300 hover:text-slate-900 hover:bg-white rounded-xl transition-all">
                      <MoreVertical size={20} />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
