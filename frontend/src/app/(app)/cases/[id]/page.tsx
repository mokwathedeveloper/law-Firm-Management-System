'use client';
import { useQuery, useMutation } from '@apollo/client';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useMemo, memo } from 'react';
import { GET_CASE, GET_CASE_DOCUMENTS, GET_CASE_TASKS, UPDATE_CASE_STATUS, GET_CASE_HEARINGS, ARCHIVE_CASE } from '@/lib/graphql';
import { StatusBadge, PriorityBadge } from '@/components/ui/badge';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { CaseTimeline } from '@/components/cases/CaseTimeline';
import { DocumentsTable } from '@/components/documents/DocumentsTable';
import { PermissionGate } from '@/components/shared/PermissionGate';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { cn } from '@/lib/utils';
import { format, differenceInDays } from 'date-fns';
import { 
  Calendar, 
  MapPin, 
  Plus, 
  FileUp, 
  Briefcase, 
  Clock, 
  Users, 
  Archive, 
  CheckSquare, 
  Info, 
  History, 
  FileText, 
  Gavel, 
  ChevronRight,
  ShieldCheck,
  Building2,
  ExternalLink,
  Activity,
  CheckCircle2,
  Sparkles,
  Scale,
  ArrowLeft,
  Settings2,
  ArrowRight
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { HearingForm } from '@/components/forms/HearingForm';
import { ServiceProofForm } from '@/components/forms/ServiceProofForm';
import { TaskForm } from '@/components/forms/TaskForm';
import { HearingsList } from '@/components/dashboard/HearingsList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';

const STATUS_FLOW = [
  { value: 'INTAKE', label: 'Intake' },
  { value: 'DRAFTING', label: 'Drafting' },
  { value: 'FILING', label: 'Filing' },
  { value: 'SERVICE', label: 'Service' },
  { value: 'HEARING', label: 'Hearing' },
  { value: 'JUDGMENT', label: 'Judgment' },
  { value: 'CLOSED', label: 'Closed' },
];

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

export default function CaseWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user: currentUser, can, loading: userLoading } = useCurrentUser();

  const { data: caseData, loading: caseLoading } = useQuery(GET_CASE, { 
    variables: { id },
    skip: userLoading || !currentUser
  });
  const { data: docsData } = useQuery(GET_CASE_DOCUMENTS, { 
    variables: { caseId: id },
    skip: userLoading || !currentUser
  });
  const { data: tasksData } = useQuery(GET_CASE_TASKS, { 
    variables: { caseId: id },
    skip: userLoading || !currentUser
  });
  const { data: hearingsData } = useQuery(GET_CASE_HEARINGS, { 
    variables: { caseId: id },
    skip: userLoading || !currentUser
  });
  
  const [updateStatus] = useMutation(UPDATE_CASE_STATUS, { 
    refetchQueries: [GET_CASE],
    onCompleted: () => toast.success('Matter phase updated in registry'),
  });

  const [archiveCase, { loading: archiving }] = useMutation(ARCHIVE_CASE, {
    onCompleted: () => {
      toast.success('Matter retired to legacy registry');
      router.push('/archive');
    },
    onError: (err) => toast.error(`Retirement failed: ${err.message}`),
  });

  const handleArchive = async () => {
    if (!confirm('Retire this matter to the legacy registry? It will become read-only.')) return;
    await archiveCase({ variables: { input: { case_id: id, reason: 'Manual archival from workspace' } } });
  };

  const [isHearingModalOpen, setIsHearingModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const c = caseData?.case;
  const tasks = useMemo(() => tasksData?.caseTasks ?? [], [tasksData?.caseTasks]);
  const hearings = useMemo(() => hearingsData?.caseHearings ?? [], [hearingsData?.caseHearings]);
  const completedTasks = tasks.filter((t: any) => t.status === 'COMPLETED').length;
  const progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  if (caseLoading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
        <Scale size={24} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
      </div>
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Decrypting Matter Profile...</p>
    </div>
  );
  
  if (!c) return (
    <div className="py-32 text-center max-w-md mx-auto">
      <div className="w-24 h-24 bg-red-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner border border-red-100">
        <Scale size={48} className="text-red-200" />
      </div>
      <h3 className="text-3xl font-black text-slate-900 tracking-tight font-serif-organic italic">Registry Failure</h3>
      <p className="text-slate-500 mt-4 font-medium leading-relaxed">The requested matter index could not be located in the secure firm directory.</p>
      <Button onClick={() => router.push('/cases')} className="button-organic mt-10">
        Return to Registry
      </Button>
    </div>
  );

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12 pt-4 space-y-12"
    >
      {/* Workspace Navigation */}
      <motion.div variants={item} className="flex items-center justify-between border-b border-slate-100 pb-8">
        <button onClick={() => router.push('/cases')} className="flex items-center gap-3 group text-slate-400 hover:text-slate-900 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:bg-white transition-colors">
             <ArrowLeft size={18} strokeWidth={3} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">Matter Index</span>
        </button>
        
        <div className="flex items-center gap-6">
          <div className="flex -space-x-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-10 h-10 rounded-xl border-4 border-white bg-slate-100 overflow-hidden shadow-sm" />
            ))}
            <div className="w-10 h-10 rounded-xl border-4 border-white bg-slate-950 flex items-center justify-center text-[10px] text-white font-black shadow-sm">
              +12
            </div>
          </div>
          <div className="h-8 w-px bg-slate-100 mx-2" />
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-slate-400 hover:text-slate-900">
             <Settings2 size={18} />
          </Button>
        </div>
      </motion.div>

      <div className="flex flex-col xl:flex-row gap-16">
        {/* Primary Content Area */}
        <div className="flex-1 min-w-0 space-y-16">
          <motion.div variants={item} className="space-y-6">
            <div className="flex items-center gap-4">
               <Badge className="badge-organic bg-blue-50 border-blue-100 text-blue-600">Active Matter</Badge>
               <span className="text-[10px] font-mono font-black text-slate-300 uppercase tracking-widest">{c.case_number}</span>
            </div>
            <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] font-serif-organic italic">
              {c.title}
            </h1>
            <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-2xl">
              {c.court || 'Jurisdiction Pending'} • Initiated {format(new Date(c.opened_at), 'MMMM yyyy')} • Under direct supervision of Lead Counsel.
            </p>
          </motion.div>

          {/* Workflow Timeline */}
          <motion.div variants={item} className="card-organic p-10 bg-organic-mesh border-slate-200">
             <div className="flex items-center justify-between mb-10">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Registry Lifecycle</h3>
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{c.status}</span>
             </div>
             
             <div className="relative">
                <div className="absolute top-1/2 left-0 w-full h-px bg-slate-100 -translate-y-1/2" />
                <div className="relative flex justify-between">
                   {STATUS_FLOW.map((s, i) => {
                     const currentIndex = STATUS_FLOW.findIndex(sf => sf.value === c.status);
                     const isActive = i <= currentIndex;
                     const isCurrent = s.value === c.status;
                     
                     return (
                       <button 
                        key={s.value}
                        onClick={() => updateStatus({ variables: { input: { id, status: s.value } } })}
                        className="flex flex-col items-center gap-4 group relative z-10"
                       >
                         <div className={cn(
                           "w-10 h-10 rounded-xl border-4 border-white transition-all duration-500 flex items-center justify-center shadow-lg",
                           isCurrent ? "bg-blue-600 scale-125 rotate-3 shadow-blue-500/20" : 
                           isActive ? "bg-slate-900" : "bg-slate-200"
                         )}>
                            {isActive && <CheckCircle2 size={16} className="text-white" />}
                         </div>
                         <span className={cn(
                           "text-[9px] font-black uppercase tracking-widest transition-colors",
                           isCurrent ? "text-blue-600" : isActive ? "text-slate-900" : "text-slate-300"
                         )}>
                           {s.label}
                         </span>
                       </button>
                     );
                   })}
                </div>
             </div>
          </motion.div>

          {/* Functional Tabs */}
          <motion.div variants={item} className="space-y-10">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="bg-slate-100/50 p-1.5 rounded-2xl h-14 w-fit mb-12">
                {[
                  { value: 'overview', label: 'Intelligence', icon: Info },
                  { value: 'tasks', label: 'Docket', icon: CheckSquare, count: tasks.length },
                  { value: 'documents', label: 'Vault', icon: FileText },
                  { value: 'hearings', label: 'Calendar', icon: Gavel },
                  { value: 'timeline', label: 'Audit', icon: History },
                ].map(t => (
                  <TabsTrigger 
                    key={t.value} 
                    value={t.value}
                    className="h-11 rounded-xl px-8 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm transition-all flex items-center gap-3"
                  >
                    <t.icon size={14} strokeWidth={2.5} /> {t.label}
                    {t.count !== undefined && t.count > 0 && <span className="opacity-30">{t.count}</span>}
                  </TabsTrigger>
                ))}
              </TabsList>

              <div className="min-h-[500px]">
                <TabsContent value="overview" className="outline-none space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="card-organic p-8 space-y-8">
                       <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Sparkles size={18} className="text-blue-500" /> Executive Briefing
                       </h3>
                       <p className="text-sm text-slate-500 font-medium leading-relaxed">
                          This matter has been active for {differenceInDays(new Date(), new Date(c.opened_at))} days. 
                          Lead counsel has identified {tasks.filter((t:any) => t.priority === 'URGENT').length} urgent docket items requiring immediate resolution.
                       </p>
                       <div className="grid grid-cols-2 gap-6 pt-4">
                          <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 shadow-inner">
                             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Resolution</p>
                             <p className="text-2xl font-black text-slate-900 tracking-tighter">{progress}%</p>
                          </div>
                          <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 shadow-inner">
                             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Docket Items</p>
                             <p className="text-2xl font-black text-slate-900 tracking-tighter">{tasks.length}</p>
                          </div>
                       </div>
                    </div>
                    
                    <div className="card-organic p-8 space-y-8 bg-slate-950 text-white border-none relative overflow-hidden">
                       <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                       <h3 className="text-sm font-black text-white tracking-tight flex items-center gap-3 relative z-10">
                        <Gavel size={18} className="text-blue-400" /> Next Milestone
                       </h3>
                       {hearings.length > 0 ? (
                         <div className="space-y-4 relative z-10">
                            <p className="text-xl font-black text-blue-400 font-serif-organic italic">{hearings[0].title}</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                               <Calendar size={12} /> {format(new Date(hearings[0].scheduled_at), 'MMMM d, yyyy • HH:mm')}
                            </p>
                            <p className="text-xs text-slate-300 font-medium leading-relaxed mt-4">
                               Registry confirmed for {hearings[0].court || 'Primary Court'}.
                            </p>
                         </div>
                       ) : (
                         <p className="text-xs text-slate-400 font-medium italic relative z-10">No judicial sessions currently indexed.</p>
                       )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="tasks" className="outline-none">
                   <div className="bg-slate-50/50 p-1.5 rounded-[3rem] border border-slate-100 shadow-inner">
                      <div className="card-organic p-10 min-h-[600px] border-none bg-white/70">
                         <TaskKanban tasks={tasks} />
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="documents" className="outline-none">
                  <div className="card-organic overflow-hidden border-slate-100">
                    <DocumentsTable documents={docsData?.caseDocuments ?? []} caseId={id} />
                  </div>
                </TabsContent>

                <TabsContent value="hearings" className="outline-none space-y-8">
                  <div className="flex justify-end">
                     <Button onClick={() => setIsHearingModalOpen(true)} className="button-organic">
                        <Plus size={18} strokeWidth={3} className="mr-2" /> Schedule Session
                     </Button>
                  </div>
                  <div className="card-organic overflow-hidden border-slate-100">
                     <HearingsList hearings={hearings} />
                  </div>
                </TabsContent>

                <TabsContent value="timeline" className="outline-none">
                  <div className="max-w-2xl mx-auto py-8">
                    <CaseTimeline caseId={id} />
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </motion.div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="w-full xl:w-[400px] shrink-0 space-y-12">
          {/* Action Center */}
          <motion.div variants={item} className="card-organic p-10 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden group">
             <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-600/10 rounded-full blur-[80px] transition-transform duration-1000 group-hover:scale-150" />
             <div className="relative z-10 space-y-10">
                <div className="space-y-2">
                   <h3 className="text-2xl font-black tracking-tighter leading-none">Command Center</h3>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Operational Protocol</p>
                </div>
                
                <div className="space-y-4">
                   <PermissionGate permission="task:create">
                     <Button onClick={() => setIsTaskModalOpen(true)} className="w-full h-14 bg-white text-slate-950 hover:bg-slate-50 transition-all rounded-2xl font-black uppercase text-[10px] tracking-widest flex justify-between px-8">
                        Assign Task <ArrowRight size={16} strokeWidth={3} />
                     </Button>
                   </PermissionGate>
                   <PermissionGate permission="document:upload">
                     <Button onClick={() => setIsUploadModalOpen(true)} variant="outline" className="w-full h-14 border-white/10 text-white hover:bg-white/5 rounded-2xl font-black uppercase text-[10px] tracking-widest flex justify-between px-8">
                        File Instrument <ArrowRight size={16} strokeWidth={3} />
                     </Button>
                   </PermissionGate>
                </div>
                
                <div className="pt-8 border-t border-white/5">
                   <PermissionGate permission="case:archive">
                      <Button onClick={handleArchive} disabled={archiving} variant="ghost" className="w-full justify-start text-rose-500/60 hover:text-rose-400 hover:bg-rose-500/5 h-10 font-black uppercase text-[10px] tracking-widest gap-4">
                        <Archive size={18} /> {archiving ? 'Retiring...' : 'Retire Matter'}
                      </Button>
                   </PermissionGate>
                </div>
             </div>
          </motion.div>

          {/* Stakeholders Profile */}
          <motion.div variants={item} className="space-y-8">
             <div className="flex items-center gap-3 px-2">
                <Users size={18} className="text-blue-600" />
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Stakeholders</h3>
             </div>
             
             <div className="space-y-4">
                {/* Lead Counsel */}
                <div className="card-organic p-6 flex items-center gap-5 group hover:border-blue-100 transition-all duration-500">
                   <Avatar className="h-14 w-14 rounded-2xl border-4 border-white shadow-md group-hover:scale-110 transition-transform">
                      <AvatarImage src={c.assigned_lawyer?.avatar_url} />
                      <AvatarFallback className="bg-slate-950 text-blue-500 font-black text-xs">
                         {c.assigned_lawyer?.full_name?.slice(0, 2).toUpperCase() || '??'}
                      </AvatarFallback>
                   </Avatar>
                   <div>
                      <p className="text-base font-black text-slate-900 tracking-tight">{c.assigned_lawyer?.full_name || 'Counsel Unassigned'}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                        <ShieldCheck size={12} className="text-blue-500" /> Lead Strategist
                      </p>
                   </div>
                </div>

                {/* Primary Client */}
                <div className="card-organic p-6 flex items-center gap-5 group hover:border-blue-100 transition-all duration-500 bg-slate-50/50">
                   <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-blue-600 shadow-sm group-hover:rotate-6 transition-transform">
                      <Building2 size={24} strokeWidth={2.5} />
                   </div>
                   <div className="min-w-0 flex-1">
                      <p className="text-base font-black text-slate-900 tracking-tight truncate">{c.client?.full_name || 'Individual Petitioner'}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5 truncate">
                         {c.client?.company || 'Authenticated Client'}
                      </p>
                   </div>
                   <Link href="/clients" className="text-slate-300 hover:text-blue-600 transition-colors">
                      <ExternalLink size={18} />
                   </Link>
                </div>
             </div>
          </motion.div>
        </div>
      </div>

      {/* Registry Modals */}
      <Modal 
        isOpen={isHearingModalOpen} 
        onClose={() => setIsHearingModalOpen(false)} 
        title="Schedule Judicial Session"
        description="Integrate a new court date or formal hearing into the matter index."
        size="lg"
      >
        <HearingForm onSuccess={() => setIsHearingModalOpen(false)} onCancel={() => setIsHearingModalOpen(false)} />
      </Modal>

      <Modal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        title="Vault Operation: File Instrument"
        description="Synchronize a new legal document or proof of service with the matter vault."
        size="lg"
      >
        <ServiceProofForm 
          initialCaseId={id} 
          onSuccess={() => setIsUploadModalOpen(false)} 
          onCancel={() => setIsUploadModalOpen(false)} 
        />
      </Modal>

      <Modal 
        isOpen={isTaskModalOpen} 
        onClose={() => setIsTaskModalOpen(false)} 
        title="Docket Entry: Assign Responsibility"
        description="Initialize a new task assignment within the matter docket."
        size="lg"
      >
        <TaskForm 
          initialCaseId={id} 
          onSuccess={() => setIsTaskModalOpen(false)} 
          onCancel={() => setIsTaskModalOpen(false)} 
        />
      </Modal>
    </motion.div>
  );
}
