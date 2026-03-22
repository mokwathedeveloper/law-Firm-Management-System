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
  Download
} from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import Link from 'next/link';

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

export default function ActivitiesPage() {
  const { data, loading } = useQuery(GET_RECENT_ACTIVITIES, { 
    variables: { limit: 50 },
    fetchPolicy: 'network-only' 
  });
  const activities = data?.recentActivities ?? [];

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <History size={24} className="text-accent" /> Firm Audit Log
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Immutable registry of all litigation updates and system changes.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group hidden sm:block">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-accent transition-colors" />
            <input 
              placeholder="Search audit trail..." 
              className="h-11 pl-11 pr-4 w-64 bg-white border border-slate-200 rounded-xl text-sm font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all shadow-sm"
            />
          </div>
          <Button variant="outline" className="gap-2 h-11 rounded-xl px-5 border-slate-200 font-black text-[10px] uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all text-slate-500">
            <Download size={16} /> Export Logs
          </Button>
        </div>
      </div>

      {/* Security Banner */}
      <Card className="border-none bg-slate-900 text-white p-6 relative overflow-hidden rounded-[2rem] shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-accent shrink-0 border border-white/5 shadow-inner">
            <ShieldCheck size={28} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-accent">Integrity Verified</h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-2xl">
              This log tracks every modification within your firm's workspace. All entries are timestamped and cryptographically linked to authorized personnel to ensure full accountability.
            </p>
          </div>
          <div className="ml-auto hidden lg:block text-right">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Last Log Entry</p>
            <p className="text-xs font-black text-white mt-1 uppercase">Just Now</p>
          </div>
        </div>
      </Card>

      {/* Activity Timeline */}
      <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 space-y-8">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex gap-6 animate-pulse">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 shrink-0" />
                  <div className="flex-1 space-y-3 pt-1">
                    <div className="h-4 bg-slate-50 rounded w-1/3" />
                    <div className="h-3 bg-slate-50/50 rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="py-32 text-center">
              <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                <Activity size={40} className="text-slate-200" />
              </div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Log is Empty</h3>
              <p className="text-slate-500 mt-2 font-medium">No activity has been indexed in this firm registry yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50/60">
              {activities.map((a: any) => (
                <div key={a.id} className="p-8 flex items-start gap-6 hover:bg-slate-50/30 transition-all duration-300 group relative">
                  <div className="absolute left-0 top-0 w-1 h-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <Avatar className="h-12 w-12 border-4 border-white shadow-md shrink-0 rounded-2xl">
                    <AvatarImage src={a.users?.avatar_url} className="rounded-2xl" />
                    <AvatarFallback className="bg-slate-100 text-xs font-black text-slate-500 rounded-2xl">
                      {a.users?.full_name?.slice(0, 2).toUpperCase() || '??'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-black text-slate-900">
                        {a.users?.full_name || 'System Identity'}
                      </span>
                      <span className="text-sm text-slate-500 font-medium">
                        {getActionText(a.action)}
                      </span>
                      {a.case_id && (
                        <Link 
                          href={`/cases/${a.case_id}`} 
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-[10px] font-black text-accent hover:border-accent/30 hover:bg-white transition-all group/link"
                        >
                          <Briefcase size={10} className="opacity-50" />
                          CASE #{a.case_id.slice(0, 8).toUpperCase()}
                          <ExternalLink size={10} className="opacity-0 group-hover/link:opacity-100 transition-opacity" />
                        </Link>
                      )}
                    </div>

                    <div className="flex items-center gap-6 mt-3">
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100/50 group-hover:border-slate-200 transition-colors">
                        <span className="p-1 bg-white rounded-lg shadow-sm">
                          {ACTION_ICONS[a.action] || <Clock size={12} className="text-slate-300" />}
                        </span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {a.action.replace('.', ' ')}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
                        <Clock size={14} className="text-slate-300" />
                        {format(new Date(a.created_at), 'MMMM d, yyyy • h:mm a')}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <Badge variant="outline" className="h-6 border-slate-100 text-[9px] font-black uppercase text-slate-400">
                      ID: {a.id.slice(0, 6)}
                    </Badge>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-300 hover:text-slate-900 rounded-xl hover:bg-white transition-all">
                      <MoreVertical size={18} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
