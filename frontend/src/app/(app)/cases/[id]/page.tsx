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
  Scale, 
  Clock, 
  Users, 
  Archive, 
  CheckSquare, 
  Info, 
  History, 
  FileText, 
  Gavel, 
  StickyNote,
  User as UserIcon,
  ChevronRight,
  ShieldCheck,
  Building2,
  ExternalLink,
  MoreVertical,
  Activity,
  CheckCircle2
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
    <div className="py-20 text-center flex flex-col items-center gap-4">
      <Activity size={40} className="text-accent animate-pulse" />
      <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Initializing Legal Workspace...</p>
    </div>
  );
  
  if (!c) return (
    <div className="py-32 text-center max-w-md mx-auto">
      <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
        <Scale size={40} className="text-red-200" />
      </div>
      <h3 className="text-xl font-black text-slate-900 tracking-tight">Matter Registry Failure</h3>
      <p className="text-slate-500 mt-2 font-medium leading-relaxed">We could not locate the requested case file. It may have been permanently archived or deleted.</p>
      <Button onClick={() => router.push('/cases')} variant="outline" className="mt-8">Return to Registry</Button>
    </div>
  );

  return (
    <div className="flex flex-col xl:flex-row gap-8 animate-fade-in max-w-[1600px] mx-auto pb-12">
      <div className="flex-1 min-w-0 space-y-8">
        {/* Modern Header Section */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-slate-900 text-[10px] font-black font-mono text-accent tracking-[0.2em] uppercase shadow-lg shadow-slate-200 ring-4 ring-white/50">
                  {c.case_number}
                </span>
                <StatusBadge status={c.status} className="h-6 shadow-sm border-none" />
                <PriorityBadge priority={c.priority} className="h-6 shadow-sm border-none" />
              </div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none truncate pr-4">
                {c.title}
              </h1>
              <div className="flex flex-wrap items-center gap-6 pt-1">
                {c.court && (
                  <span className="flex items-center gap-2 text-[11px] font-black text-slate-400 uppercase tracking-widest bg-white px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm">
                    <MapPin size={14} className="text-accent" /> {c.court}
                  </span>
                )}
                <span className="flex items-center gap-2 text-[11px] font-black text-slate-400 uppercase tracking-widest bg-white px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm">
                  <Calendar size={14} className="text-accent" /> Opened {format(new Date(c.opened_at), 'MMM d, yyyy')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Active Duration</span>
                <span className="text-lg font-black text-slate-900 tracking-tighter leading-none mt-1">{activeDays} Days</span>
              </div>
              <PermissionGate permission="case:update_status">
                <div className="bg-white p-1 rounded-2xl border border-slate-100 shadow-premium flex items-center">
                  <div className="px-4 py-2 hidden lg:block border-r border-slate-50">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Workflow</span>
                  </div>
                  <select
                    id="workflow"
                    value={c.status}
                    onChange={e => updateStatus({ variables: { input: { id, status: e.target.value } } })}
                    className="h-10 px-4 pr-10 text-xs font-black uppercase tracking-widest bg-transparent border-none focus:ring-0 cursor-pointer appearance-none text-slate-700"
                  >
                    {STATUS_FLOW.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </PermissionGate>
            </div>
          </div>

          {/* Quick Lifecycle Progress Bar */}
          <div className="grid grid-cols-7 gap-1 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            {STATUS_FLOW.map((s, i) => {
              const currentIndex = STATUS_FLOW.findIndex(sf => sf.value === c.status);
              const isActive = i <= currentIndex;
              return (
                <div 
                  key={s.value} 
                  className={cn(
                    "h-full transition-all duration-500",
                    isActive ? "bg-accent shadow-[0_0_10px_rgba(201,162,39,0.4)]" : "bg-slate-200"
                  )} 
                />
              );
            })}
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full space-y-8">
          <div className="p-1 bg-white border border-slate-100 rounded-2xl shadow-premium inline-flex overflow-hidden">
            <TabsList className="bg-transparent h-11 p-0 gap-1 flex">
              {[
                { value: 'overview', icon: Info, label: 'Workspace' },
                { value: 'tasks', icon: CheckSquare, label: 'Task Board', count: tasks.length },
                { value: 'documents', icon: FileText, label: 'Vault' },
                { value: 'hearings', icon: Gavel, label: 'Hearings' },
                { value: 'timeline', icon: History, label: 'Audit Trail' },
              ].map(t => (
                <TabsTrigger 
                  key={t.value}
                  value={t.value} 
                  className="px-6 h-9 rounded-xl font-bold text-[11px] uppercase tracking-widest data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all shadow-none flex items-center gap-2"
                >
                  <t.icon size={14} className={cn("transition-colors", t.value === 'overview' && "text-accent")} /> 
                  {t.label}
                  {t.count !== undefined && t.count > 0 && <span className="ml-1 opacity-50">{t.count}</span>}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="min-h-[600px]">
            <TabsContent value="overview" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <CaseOverview case={c} tasks={tasks} hearings={hearings} />
            </TabsContent>
            
            <TabsContent value="tasks" className="mt-0 outline-none">
              <div className="bg-slate-50/40 p-8 rounded-[3rem] border border-slate-100/50 shadow-inner">
                <MemoizedTaskKanban tasks={tasks} />
              </div>
            </TabsContent>

            <TabsContent value="documents" className="mt-0 outline-none">
              <Card className="border-none shadow-premium rounded-[2.5rem] overflow-hidden">
                <MemoizedDocumentsTable documents={docsData?.caseDocuments ?? []} caseId={id} />
              </Card>
            </TabsContent>

            <TabsContent value="hearings" className="mt-0 outline-none">
              <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex items-center justify-between px-2">
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Judicial Calendar</h3>
                    <p className="text-xs text-slate-400 font-medium">Scheduled court appearances and formal sessions.</p>
                  </div>
                  <Button onClick={() => setIsHearingModalOpen(true)} size="sm" variant="accent" className="h-10 rounded-xl px-5 font-black uppercase text-[10px] tracking-widest shadow-xl">
                    <Plus size={16} className="mr-2" /> New Schedule
                  </Button>
                </div>
                <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
                  <MemoizedHearingsList hearings={hearings} />
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="mt-0 outline-none">
              <div className="max-w-2xl mx-auto py-8">
                <MemoizedCaseTimeline caseId={id} />
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Side Intelligence Panel */}
      <div className="w-full xl:w-96 shrink-0 space-y-8">
        {/* Quick Actions Panel */}
        <Card className="border-none shadow-premium rounded-[2.5rem] bg-white overflow-hidden p-2">
          <div className="p-6 space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2 flex items-center gap-2">
              <Activity size={14} className="text-accent" /> Control Center
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <PermissionGate permission="hearing:create">
                <Button 
                  onClick={() => setIsHearingModalOpen(true)}
                  className="w-full justify-between h-14 bg-slate-900 text-white rounded-2xl font-bold shadow-xl hover:shadow-slate-200 group pr-6"
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                      <Gavel size={18} className="text-accent" />
                    </div>
                    <span className="text-xs uppercase tracking-widest font-black">Schedule Hearing</span>
                  </div>
                  <ChevronRight size={16} className="opacity-30" />
                </Button>
              </PermissionGate>
              <PermissionGate permission="task:create">
                <Button 
                  onClick={() => setIsTaskModalOpen(true)}
                  variant="outline"
                  className="w-full justify-between h-14 border-slate-100 hover:bg-slate-50 transition-all rounded-2xl group pr-6"
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                      <CheckSquare size={18} className="text-slate-400" />
                    </div>
                    <span className="text-xs uppercase tracking-widest font-black text-slate-700">Delegate Task</span>
                  </div>
                  <ChevronRight size={16} className="opacity-30" />
                </Button>
              </PermissionGate>
              <PermissionGate permission="document:upload">
                <Button 
                  onClick={() => setIsUploadModalOpen(true)}
                  variant="outline"
                  className="w-full justify-between h-14 border-slate-100 hover:bg-slate-50 transition-all rounded-2xl group pr-6"
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                      <FileUp size={18} className="text-slate-400" />
                    </div>
                    <span className="text-xs uppercase tracking-widest font-black text-slate-700">File Document</span>
                  </div>
                  <ChevronRight size={16} className="opacity-30" />
                </Button>
              </PermissionGate>
              
              <div className="pt-4 mt-2 border-t border-slate-50">
                <PermissionGate permission="case:archive">
                  <Button 
                    onClick={handleArchive}
                    disabled={archiving}
                    variant="ghost" 
                    className="w-full justify-start h-12 text-red-500/60 hover:text-red-600 hover:bg-red-50 font-black uppercase text-[10px] tracking-[0.2em] rounded-2xl"
                  >
                    <Archive size={16} className="mr-3" /> 
                    {archiving ? 'Archiving...' : 'Archive Matter'}
                  </Button>
                </PermissionGate>
              </div>
            </div>
          </div>
        </Card>

        {/* Dynamic Personnel & Metrics Panel */}
        <Card className="border-none shadow-premium rounded-[2.5rem] bg-white overflow-hidden p-2">
          <CardHeader className="p-6 pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Users size={14} className="text-accent" /> Intelligence
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-4 space-y-8">
            {/* Lead Counsel */}
            <div className="space-y-4">
              <p className="text-[9px] text-slate-300 uppercase font-black tracking-widest px-1">Assigned Legal Lead</p>
              <div className="flex items-center gap-4 p-4 rounded-3xl bg-slate-50 border border-slate-100/50 group hover:border-accent/30 transition-all">
                <Avatar className="h-12 w-12 border-4 border-white shadow-sm rounded-2xl">
                  <AvatarImage src={c.assigned_lawyer?.avatar_url} className="rounded-2xl" />
                  <AvatarFallback className="bg-slate-900 text-accent font-black text-xs rounded-2xl">
                    {c.assigned_lawyer?.full_name?.slice(0, 2).toUpperCase() || '??'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-900 truncate tracking-tight">{c.assigned_lawyer?.full_name || 'Unassigned Counsel'}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                    {c.assigned_lawyer?.role?.replace('_', ' ') || 'Legal Strategy'}
                  </p>
                </div>
              </div>
            </div>

            {/* Client Context */}
            <div className="space-y-4">
              <p className="text-[9px] text-slate-300 uppercase font-black tracking-widest px-1">Client Profile</p>
              <div className="flex items-center gap-4 p-4 rounded-3xl bg-slate-50 border border-slate-100/50 group hover:border-blue-200 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center shrink-0">
                  <Building2 size={20} className="text-blue-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-900 truncate tracking-tight">{c.client?.full_name || 'Personal Matter'}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 truncate">
                    {c.client?.company || 'Non-Corporate'}
                  </p>
                </div>
                {c.client?.id && (
                  <Link href={`/clients`} className="ml-auto p-2 text-slate-300 hover:text-blue-500 transition-colors">
                    <ExternalLink size={14} />
                  </Link>
                )}
              </div>
            </div>

            {/* Workflow Progress */}
            <div className="space-y-4 pt-2">
              <p className="text-[9px] text-slate-300 uppercase font-black tracking-widest px-1">Matter Progress</p>
              <div className="flex items-end justify-between px-1">
                <span className="text-2xl font-black text-slate-900 tracking-tighter">
                  {Math.round((completedTasksCount / (tasks.length || 1)) * 100)}%
                </span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{completedTasksCount} / {tasks.length} Completed</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-all duration-1000" 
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
        title="Schedule Hearing"
        description={`Set up a new court date for: ${c.title}`}
      >
        <HearingForm onSuccess={() => setIsHearingModalOpen(false)} onCancel={() => setIsHearingModalOpen(false)} />
      </Modal>

      <Modal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        title="Upload Document"
        description="Upload a document, filing, or proof of service."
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
        title="Assign New Task"
        description={`Create a new assignment for: ${c.title}`}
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="space-y-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <History size={14} className="text-accent" /> Recent Events
            </h3>
            <Badge variant="outline" className="text-[9px] font-black tracking-widest uppercase border-slate-100">Live Feed</Badge>
          </div>
          <div className="bg-white p-2 rounded-[2.5rem] border border-slate-100/50 shadow-premium">
            <MemoizedCaseTimeline caseId={c.id} />
          </div>
        </div>
      </div>
      
      <div className="space-y-10">
        <div className="space-y-6">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
            <Gavel size={14} className="text-accent" /> Strategic Milestone
          </h3>
          {hearings.length > 0 ? (
            <Card className="bg-slate-900 border-none shadow-2xl p-8 rounded-[2.5rem] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-accent/20 transition-all" />
              <div className="flex items-center justify-between mb-6 relative z-10">
                <Badge variant="warning" className="font-black h-6 px-3 shadow-lg shadow-accent/20">NEXT HEARING</Badge>
                <span className="text-[11px] font-black font-mono text-slate-400 uppercase tracking-widest">{format(new Date(hearings[0].scheduled_at), 'HH:mm')}</span>
              </div>
              <p className="text-2xl font-black text-white leading-tight relative z-10 group-hover:text-accent transition-colors">{hearings[0].title}</p>
              <div className="flex items-center gap-3 mt-4 relative z-10 bg-white/5 p-3 rounded-2xl border border-white/5">
                <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
                  <MapPin size={14} className="text-accent" />
                </div>
                <p className="text-xs font-bold text-slate-300 truncate">{hearings[0].court}</p>
              </div>
              <div className="mt-8 pt-6 border-t border-white/5 relative z-10">
                <p className="text-sm font-black text-white flex items-center gap-2">
                  <Calendar size={16} className="text-accent" />
                  {format(new Date(hearings[0].scheduled_at), 'EEEE, MMMM d, yyyy')}
                </p>
              </div>
            </Card>
          ) : (
            <div className="py-16 text-center border-2 border-dashed border-slate-100 rounded-[2.5rem] bg-slate-50/30">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-premium flex items-center justify-center mx-auto mb-4">
                <Calendar size={24} className="text-slate-200" />
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Hearings Scheduled</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <ShieldCheck size={14} className="text-accent" /> Critical Action Items
            </h3>
            <Badge variant="outline" className="text-[9px] font-black text-accent uppercase tracking-widest border-accent/20 bg-accent/5">Priority</Badge>
          </div>
          <div className="space-y-3">
            {tasks.filter((t: any) => t.status !== 'COMPLETED').slice(0, 4).map((t: any) => (
              <Card key={t.id} className="p-5 border-none shadow-premium hover:shadow-xl hover:-translate-y-0.5 transition-all group cursor-pointer bg-white rounded-2xl">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <p className="text-sm font-black text-slate-900 group-hover:text-accent transition-colors truncate">{t.title}</p>
                    <div className="flex items-center gap-3">
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-1.5">
                        <Scale size={10} className="text-accent/40" /> {t.type || 'LITIGATION'}
                      </p>
                      {t.due_date && (
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-1.5">
                          <Clock size={10} className="text-accent/40" /> {format(new Date(t.due_date), 'MMM d')}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={t.priority === 'URGENT' ? 'destructive' : 'outline'} className="text-[9px] px-2 font-black uppercase shadow-none h-6 border-slate-100">
                    {t.priority.toLowerCase()}
                  </Badge>
                </div>
              </Card>
            ))}
            {tasks.filter((t: any) => t.status !== 'COMPLETED').length === 0 && (
              <div className="py-12 text-center border-2 border-dashed border-slate-100 rounded-[2.5rem] bg-slate-50/30">
                <CheckCircle2 size={32} className="mx-auto text-emerald-200 mb-2" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">All Clear — No Pending Tasks</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

CaseOverview.displayName = 'CaseOverview';
