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
  Scale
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
import { PageHeader } from '@/components/shared/PageHeader';

const STATUS_FLOW = [
  { value: 'INTAKE', label: 'Intake' },
  { value: 'DRAFTING', label: 'Drafting' },
  { value: 'FILING', label: 'Filing' },
  { value: 'SERVICE', label: 'Service' },
  { value: 'HEARING', label: 'Hearing' },
  { value: 'JUDGMENT', label: 'Judgment' },
  { value: 'CLOSED', label: 'Closed' },
];

// Memoize sub-components
const MemoizedTaskKanban = memo(TaskKanban);
const MemoizedCaseTimeline = memo(CaseTimeline);
const MemoizedDocumentsTable = memo(DocumentsTable);
const MemoizedHearingsList = memo(HearingsList);

export default function CaseWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user: currentUser, can } = useCurrentUser();

  const { data: caseData, loading: caseLoading } = useQuery(GET_CASE, { variables: { id } });
  const { data: docsData } = useQuery(GET_CASE_DOCUMENTS, { variables: { caseId: id } });
  const { data: tasksData } = useQuery(GET_CASE_TASKS, { variables: { caseId: id } });
  const { data: hearingsData } = useQuery(GET_CASE_HEARINGS, { variables: { caseId: id } });
  
  const [updateStatus] = useMutation(UPDATE_CASE_STATUS, { 
    refetchQueries: [GET_CASE],
    onCompleted: () => toast.success('Workflow status updated'),
  });

  const [archiveCase, { loading: archiving }] = useMutation(ARCHIVE_CASE, {
    onCompleted: () => {
      toast.success('Case matter archived successfully');
      router.push('/archive');
    },
    onError: (err) => toast.error(`Archive failed: ${err.message}`),
  });

  const handleArchive = async () => {
    if (!confirm('Are you sure you want to archive this matter? It will become read-only and move to the archive registry.')) return;
    await archiveCase({ variables: { input: { case_id: id, reason: 'System archive from workspace' } } });
  };

  const [isHearingModalOpen, setIsHearingModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const c = caseData?.case;
  
  const tasks = useMemo(() => tasksData?.caseTasks ?? [], [tasksData?.caseTasks]);
  const hearings = useMemo(() => hearingsData?.caseHearings ?? [], [hearingsData?.caseHearings]);

  const completedTasksCount = useMemo(() => 
    tasks.filter((t: any) => t.status === 'COMPLETED').length,
    [tasks]
  );

  const activeDays = useMemo(() => {
    if (!c?.opened_at) return 0;
    return differenceInDays(new Date(), new Date(c.opened_at));
  }, [c?.opened_at]);

  if (caseLoading) return (
    <div className="py-40 text-center flex flex-col items-center gap-6">
      <div className="relative">
        <Activity size={48} className="text-blue-600 animate-pulse" />
        <div className="absolute inset-0 bg-blue-500/20 blur-2xl animate-pulse" />
      </div>
      <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-[10px]">Initializing Matter Workspace...</p>
    </div>
  );
  
  if (!c) return (
    <div className="py-32 text-center max-w-md mx-auto">
      <div className="w-24 h-24 bg-red-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
        <Scale size={48} className="text-red-200" />
      </div>
      <h3 className="text-2xl font-black text-slate-900 tracking-tight">Matter Registry Failure</h3>
      <p className="text-slate-500 mt-3 font-medium leading-relaxed">We could not locate the requested case file in the central registry. It may have been permanently archived or purged.</p>
      <Button onClick={() => router.push('/cases')} variant="outline" className="mt-10 rounded-2xl h-12 px-8 font-black uppercase tracking-widest text-[10px]">
        Return to Registry
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col xl:flex-row gap-12 animate-fade-in max-w-[1600px] mx-auto pb-24 px-6 sm:px-10 lg:px-12">
      <div className="flex-1 min-w-0 space-y-12">
        <PageHeader 
          title={c.title}
          subtitle={`Matter Workspace — ${c.case_number}`}
          description={`${c.court || 'Jurisdiction Pending'} • Active for ${activeDays} days in registry.`}
          icon={Briefcase}
          actions={
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Workflow Intensity</span>
                <span className="text-lg font-black text-slate-900 tracking-tighter leading-none mt-1">High Performance</span>
              </div>
              <PermissionGate permission="case:update_status">
                <div className="bg-white p-1 rounded-[1.25rem] border border-slate-200/60 shadow-premium flex items-center group">
                  <div className="px-4 py-2 hidden lg:block border-r border-slate-50">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Phase</span>
                  </div>
                  <select
                    id="workflow"
                    value={c.status}
                    onChange={e => updateStatus({ variables: { input: { id, status: e.target.value } } })}
                    className="h-10 px-4 pr-10 text-[10px] font-black uppercase tracking-widest bg-transparent border-none focus:ring-0 cursor-pointer appearance-none text-slate-700 hover:text-blue-600 transition-colors"
                  >
                    {STATUS_FLOW.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </PermissionGate>
            </div>
          }
        />

        {/* Quick Lifecycle Progress Bar */}
        <div className="space-y-4">
          <div className="grid grid-cols-7 gap-2 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            {STATUS_FLOW.map((s, i) => {
              const currentIndex = STATUS_FLOW.findIndex(sf => sf.value === c.status);
              const isActive = i <= currentIndex;
              return (
                <div 
                  key={s.value} 
                  title={s.label}
                  className={cn(
                    "h-full transition-all duration-700 ease-in-out",
                    isActive ? "bg-blue-600 shadow-glow" : "bg-slate-200"
                  )} 
                />
              );
            })}
          </div>
          <div className="flex justify-between px-1">
             {STATUS_FLOW.map((s, i) => (
               <span key={s.value} className={cn(
                 "text-[8px] font-black uppercase tracking-widest",
                 s.value === c.status ? "text-blue-600" : "text-slate-300"
               )}>
                 {s.label}
               </span>
             ))}
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full space-y-12">
          <div className="p-1.5 bg-white/50 backdrop-blur-md border border-slate-200/60 rounded-[1.5rem] shadow-premium inline-flex overflow-hidden">
            <TabsList className="bg-transparent h-12 p-0 gap-1 flex">
              {[
                { value: 'overview', icon: Info, label: 'Matter Intelligence' },
                { value: 'tasks', icon: CheckSquare, label: 'Active Docket', count: tasks.length },
                { value: 'documents', icon: FileText, label: 'Legal Vault' },
                { value: 'hearings', icon: Gavel, label: 'Court Schedule' },
                { value: 'timeline', icon: History, label: 'Audit Log' },
              ].map(t => (
                <TabsTrigger 
                  key={t.value}
                  value={t.value} 
                  className="px-8 h-9 rounded-2xl font-black text-[10px] uppercase tracking-[0.15em] data-[state=active]:bg-slate-950 data-[state=active]:text-white transition-all shadow-none flex items-center gap-3 border-none"
                >
                  <t.icon size={14} strokeWidth={2.5} className={cn("transition-colors", t.value === 'overview' && "text-blue-500")} /> 
                  {t.label}
                  {t.count !== undefined && t.count > 0 && <span className="ml-1 opacity-40 font-mono">{t.count}</span>}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="min-h-[600px]">
            <TabsContent value="overview" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-700 outline-none">
              <CaseOverview case={c} tasks={tasks} hearings={hearings} />
            </TabsContent>
            
            <TabsContent value="tasks" className="mt-0 outline-none">
              <div className="bg-slate-50/40 p-10 rounded-[3rem] border border-slate-100/50 shadow-inner">
                <MemoizedTaskKanban tasks={tasks} />
              </div>
            </TabsContent>

            <TabsContent value="documents" className="mt-0 outline-none">
              <Card className="border-none shadow-premium rounded-[3rem] overflow-hidden bg-white/50 backdrop-blur-sm">
                <MemoizedDocumentsTable documents={docsData?.caseDocuments ?? []} caseId={id} />
              </Card>
            </TabsContent>

            <TabsContent value="hearings" className="mt-0 outline-none">
              <div className="max-w-4xl mx-auto space-y-10">
                <div className="flex items-center justify-between px-2">
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                      <Gavel size={18} className="text-blue-600" /> Judicial Calendar
                    </h3>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Scheduled court appearances and formal sessions.</p>
                  </div>
                  <Button onClick={() => setIsHearingModalOpen(true)} variant="accent" className="h-12 rounded-2xl px-8 font-black uppercase text-[10px] tracking-widest shadow-2xl">
                    <Plus size={18} strokeWidth={3} className="mr-2" /> New Schedule
                  </Button>
                </div>
                <Card className="border-none shadow-premium bg-white rounded-[3rem] overflow-hidden">
                  <MemoizedHearingsList hearings={hearings} />
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="mt-0 outline-none">
              <div className="max-w-2xl mx-auto py-12">
                <MemoizedCaseTimeline caseId={id} />
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Side Intelligence Panel */}
      <div className="w-full xl:w-96 shrink-0 space-y-10">
        {/* Quick Actions Panel */}
        <Card className="border-none shadow-premium rounded-[3rem] bg-white overflow-hidden p-2">
          <div className="p-8 space-y-8">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2 flex items-center gap-3">
              <Activity size={16} className="text-blue-600" /> Control Center
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <PermissionGate permission="hearing:create">
                <Button 
                  onClick={() => setIsHearingModalOpen(true)}
                  className="w-full justify-between h-16 bg-slate-950 text-white rounded-[1.5rem] font-bold shadow-2xl hover:shadow-blue-900/20 group pr-8"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mr-5 group-hover:scale-110 transition-transform duration-500">
                      <Gavel size={20} className="text-blue-400" strokeWidth={2.5} />
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.2em] font-black">Schedule Hearing</span>
                  </div>
                  <ChevronRight size={18} className="opacity-30 group-hover:translate-x-1 transition-transform" />
                </Button>
              </PermissionGate>
              <PermissionGate permission="task:create">
                <Button 
                  onClick={() => setIsTaskModalOpen(true)}
                  variant="outline"
                  className="w-full justify-between h-16 border-slate-100 hover:bg-slate-50 transition-all rounded-[1.5rem] group pr-8 shadow-sm"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mr-5 group-hover:scale-110 transition-transform duration-500">
                      <CheckSquare size={20} className="text-slate-400" strokeWidth={2.5} />
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.2em] font-black text-slate-700">Delegate Task</span>
                  </div>
                  <ChevronRight size={18} className="opacity-30 group-hover:translate-x-1 transition-transform" />
                </Button>
              </PermissionGate>
              <PermissionGate permission="document:upload">
                <Button 
                  onClick={() => setIsUploadModalOpen(true)}
                  variant="outline"
                  className="w-full justify-between h-16 border-slate-100 hover:bg-slate-50 transition-all rounded-[1.5rem] group pr-8 shadow-sm"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mr-5 group-hover:scale-110 transition-transform duration-500">
                      <FileUp size={20} className="text-slate-400" strokeWidth={2.5} />
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.2em] font-black text-slate-700">File Document</span>
                  </div>
                  <ChevronRight size={18} className="opacity-30 group-hover:translate-x-1 transition-transform" />
                </Button>
              </PermissionGate>
              
              <div className="pt-6 mt-4 border-t border-slate-100">
                <PermissionGate permission="case:archive">
                  <Button 
                    onClick={handleArchive}
                    disabled={archiving}
                    variant="ghost" 
                    className="w-full justify-start h-12 text-rose-500/60 hover:text-rose-600 hover:bg-rose-50 font-black uppercase text-[10px] tracking-[0.25em] rounded-2xl gap-4"
                  >
                    <Archive size={18} strokeWidth={2.5} /> 
                    {archiving ? 'Archiving...' : 'Archive Matter'}
                  </Button>
                </PermissionGate>
              </div>
            </div>
          </div>
        </Card>

        {/* Dynamic Personnel & Metrics Panel */}
        <Card className="border-none shadow-premium rounded-[3rem] bg-white overflow-hidden p-2">
          <CardHeader className="p-8 pb-4">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
              <Users size={16} className="text-blue-600" /> Matter Intelligence
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 pt-4 space-y-10">
            {/* Lead Counsel */}
            <div className="space-y-5">
              <p className="text-[9px] text-slate-300 uppercase font-black tracking-widest px-1">Assigned Legal Lead</p>
              <div className="flex items-center gap-5 p-5 rounded-[2rem] bg-slate-50 border border-slate-100/50 group hover:border-blue-200 transition-all shadow-inner">
                <Avatar className="h-14 w-14 border-4 border-white shadow-premium rounded-[1.25rem]">
                  <AvatarImage src={c.assigned_lawyer?.avatar_url} className="rounded-[1.25rem]" />
                  <AvatarFallback className="bg-slate-950 text-blue-500 font-black text-xs rounded-[1.25rem]">
                    {c.assigned_lawyer?.full_name?.slice(0, 2).toUpperCase() || '??'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-base font-black text-slate-900 truncate tracking-tighter">{c.assigned_lawyer?.full_name || 'Unassigned Counsel'}</p>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1.5 flex items-center gap-2">
                    <ShieldCheck size={12} className="text-blue-500" />
                    {c.assigned_lawyer?.role?.replace('_', ' ') || 'Strategy'}
                  </p>
                </div>
              </div>
            </div>

            {/* Client Context */}
            <div className="space-y-5">
              <p className="text-[9px] text-slate-300 uppercase font-black tracking-widest px-1">Petitioner Profile</p>
              <div className="flex items-center gap-5 p-5 rounded-[2rem] bg-slate-50 border border-slate-100/50 group hover:border-blue-200 transition-all shadow-inner">
                <div className="w-14 h-14 rounded-[1.25rem] bg-white shadow-sm border border-slate-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <Building2 size={24} className="text-blue-600" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-black text-slate-900 truncate tracking-tighter">{c.client?.full_name || 'Personal Matter'}</p>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1.5 truncate">
                    {c.client?.company || 'Certified Private Client'}
                  </p>
                </div>
                {c.client?.id && (
                  <Link href={`/clients`} className="ml-auto p-2 text-slate-300 hover:text-blue-600 transition-colors">
                    <ExternalLink size={16} strokeWidth={2.5} />
                  </Link>
                )}
              </div>
            </div>

            {/* Workflow Progress */}
            <div className="space-y-5 pt-4">
              <div className="flex items-center justify-between px-1">
                <p className="text-[9px] text-slate-300 uppercase font-black tracking-widest">Matter Resolution</p>
                <Badge variant="outline" className="h-5 px-2 border-slate-100 text-[8px] font-black uppercase tracking-widest text-emerald-600">Syncing</Badge>
              </div>
              <div className="flex items-end justify-between px-1">
                <span className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
                  {Math.round((completedTasksCount / (tasks.length || 1)) * 100)}%
                </span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{completedTasksCount} / {tasks.length} Resolved</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden p-0.5">
                <div 
                  className="h-full bg-emerald-500 shadow-glow-success rounded-full transition-all duration-1000 ease-out" 
                  style={{ width: `${(completedTasksCount / (tasks.length || 1)) * 100}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <Modal 
        isOpen={isHearingModalOpen} 
        onClose={() => setIsHearingModalOpen(false)} 
        title="Registry Update: New Hearing"
        description={`Set up a new court appearance for matter: ${c.title}`}
        size="lg"
      >
        <HearingForm onSuccess={() => setIsHearingModalOpen(false)} onCancel={() => setIsHearingModalOpen(false)} />
      </Modal>

      <Modal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        title="Vault Operation: Upload Instrument"
        description="Synchronize a new legal document or proof of service with the matter registry."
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
        description={`Initialize a new task assignment for matter: ${c.title}`}
        size="lg"
      >
        <TaskForm 
          initialCaseId={id} 
          onSuccess={() => setIsTaskModalOpen(false)} 
          onCancel={() => setIsTaskModalOpen(false)} 
        />
      </Modal>
    </div>
  );
}

const CaseOverview = memo(({ case: c, tasks, hearings }: { case: any, tasks: any[], hearings: any[] }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      <div className="space-y-10">
        <div className="space-y-8">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
              <History size={18} className="text-blue-600" /> Recent Registry Events
            </h3>
            <Badge variant="outline" className="text-[9px] font-black tracking-widest uppercase border-slate-100 px-3">Live Index</Badge>
          </div>
          <div className="bg-white p-4 rounded-[3rem] border border-slate-100/50 shadow-premium">
            <MemoizedCaseTimeline caseId={c.id} />
          </div>
        </div>
      </div>
      
      <div className="space-y-12">
        <div className="space-y-8">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-1 flex items-center gap-3">
            <Sparkles size={18} className="text-blue-600" /> Next Strategic Milestone
          </h3>
          {hearings.length > 0 ? (
            <Card className="bg-slate-950 border-none shadow-2xl p-10 rounded-[3rem] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px] -mr-32 -mt-32 group-hover:bg-blue-600/20 transition-all duration-1000" />
              <div className="flex items-center justify-between mb-8 relative z-10">
                <Badge variant="warning" className="font-black h-7 px-4 shadow-2xl shadow-amber-900/20 text-[10px]">UPCOMING JUDICIAL SESSION</Badge>
                <span className="text-[12px] font-black font-mono text-slate-500 uppercase tracking-[0.2em]">{format(new Date(hearings[0].scheduled_at), 'HH:mm')}</span>
              </div>
              <p className="text-3xl font-black text-white leading-tight relative z-10 group-hover:text-blue-400 transition-colors tracking-tighter">{hearings[0].title}</p>
              <div className="flex items-center gap-4 mt-6 relative z-10 bg-white/5 backdrop-blur-md p-4 rounded-[1.5rem] border border-white/5">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center">
                  <MapPin size={18} className="text-blue-400" strokeWidth={2.5} />
                </div>
                <p className="text-sm font-bold text-slate-300 truncate">{hearings[0].court}</p>
              </div>
              <div className="mt-10 pt-8 border-t border-white/10 relative z-10">
                <p className="text-base font-black text-white flex items-center gap-3">
                  <Calendar size={20} className="text-blue-500" strokeWidth={2.5} />
                  {format(new Date(hearings[0].scheduled_at), 'EEEE, MMMM d, yyyy')}
                </p>
              </div>
            </Card>
          ) : (
            <div className="py-24 text-center border-2 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/30">
              <div className="w-20 h-20 bg-white rounded-[2rem] shadow-premium flex items-center justify-center mx-auto mb-6 border border-slate-50">
                <Calendar size={32} className="text-slate-200" strokeWidth={1.5} />
              </div>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">No Hearings Indexed</p>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
              <ShieldCheck size={18} className="text-blue-600" /> Pending Docket Items
            </h3>
            <Badge variant="outline" className="text-[9px] font-black text-blue-600 uppercase tracking-widest border-blue-100 bg-blue-50 px-3 h-6">Urgent Focus</Badge>
          </div>
          <div className="space-y-4">
            {tasks.filter((t: any) => t.status !== 'COMPLETED').slice(0, 4).map((t: any) => (
              <Card key={t.id} className="p-6 border-none shadow-premium hover:shadow-xl hover:-translate-y-1 transition-all duration-500 group cursor-pointer bg-white rounded-[1.5rem]">
                <div className="flex items-center justify-between gap-6">
                  <div className="flex flex-col gap-2 min-w-0">
                    <p className="text-base font-black text-slate-900 group-hover:text-blue-600 transition-colors truncate tracking-tight">{t.title}</p>
                    <div className="flex items-center gap-4">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2">
                        <Scale size={12} className="text-blue-500/40" strokeWidth={2.5} /> {t.type || 'LITIGATION'}
                      </p>
                      {t.due_date && (
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2">
                          <Clock size={12} className="text-blue-500/40" strokeWidth={2.5} /> {format(new Date(t.due_date), 'MMM d')}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={t.priority === 'URGENT' ? 'destructive' : 'outline'} className="text-[9px] px-3 font-black uppercase shadow-none h-7 border-slate-100 rounded-lg">
                    {t.priority.toLowerCase()}
                  </Badge>
                </div>
              </Card>
            ))}
            {tasks.filter((t: any) => t.status !== 'COMPLETED').length === 0 && (
              <div className="py-16 text-center border-2 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/30">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
                  <CheckCircle2 size={32} className="text-emerald-400" />
                </div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">All Docket Items Resolved</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

CaseOverview.displayName = 'CaseOverview';
