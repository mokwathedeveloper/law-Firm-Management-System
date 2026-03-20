'use client';
import { useQuery, useMutation } from '@apollo/client';
import { useParams, useRouter } from 'next/navigation';
import { useState, useMemo, memo } from 'react';
import { GET_CASE, GET_CASE_DOCUMENTS, GET_CASE_TASKS, UPDATE_CASE_STATUS, GET_CASE_HEARINGS, ARCHIVE_CASE } from '@/lib/graphql';
import { StatusBadge, PriorityBadge } from '@/components/ui/badge';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { CaseTimeline } from '@/components/cases/CaseTimeline';
import { DocumentsTable } from '@/components/documents/DocumentsTable';
import { PermissionGate } from '@/components/shared/PermissionGate';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar, MapPin, Plus, FileUp, Scale, Clock, Users, Archive, CheckSquare, Info, History, FileText, Gavel, StickyNote } from 'lucide-react';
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

const STATUS_FLOW = [
  { value: 'INTAKE', label: 'Intake' },
  { value: 'DRAFTING', label: 'Document Drafting' },
  { value: 'FILING', label: 'Court Filing' },
  { value: 'SERVICE', label: 'Service of Process' },
  { value: 'HEARING', label: 'Hearing / Mention' },
  { value: 'JUDGMENT', label: 'Judgment / Ruling' },
  { value: 'CLOSED', label: 'Closed / Archived' },
];

// Memoize sub-components
const MemoizedTaskKanban = memo(TaskKanban);
const MemoizedCaseTimeline = memo(CaseTimeline);
const MemoizedDocumentsTable = memo(DocumentsTable);
const MemoizedHearingsList = memo(HearingsList);

export default function CaseWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { can } = useCurrentUser();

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

  if (caseLoading) return <div className="py-20 text-center text-slate-400 animate-pulse">Loading case workspace...</div>;
  if (!c) return <div className="card py-16 text-center text-red-500 font-bold">Case not found.</div>;

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-fade-in max-w-[1600px] mx-auto">
      <div className="flex-1 min-w-0 space-y-6">
        {/* Header Card */}
        <Card className="border-none shadow-elevated overflow-hidden bg-white">
          <div className="p-8 bg-slate-50/50 border-b relative">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded bg-primary text-[10px] font-black font-mono text-white tracking-[0.2em] uppercase shadow-sm">
                    {c.case_number}
                  </span>
                  <StatusBadge status={c.status} className="h-6" />
                  <PriorityBadge priority={c.priority} className="h-6" />
                </div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
                  {c.title}
                </h1>
                <div className="flex items-center gap-6 pt-1">
                  {c.court && (
                    <span className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      <MapPin size={14} className="text-accent" /> {c.court}
                    </span>
                  )}
                  <span className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <Calendar size={14} className="text-accent" /> {format(new Date(c.opened_at), 'MMM d, yyyy')}
                  </span>
                </div>
              </div>

              <PermissionGate permission="case:update_status">
                <div className="bg-white p-4 rounded-xl border shadow-sm space-y-2 min-w-[220px]">
                  <Label htmlFor="workflow" className="text-[9px] text-slate-400 uppercase font-black">Update Case Lifecycle</Label>
                  <select
                    id="workflow"
                    value={c.status}
                    onChange={e => updateStatus({ variables: { input: { id, status: e.target.value } } })}
                    className="input h-9 text-xs font-bold bg-slate-50 border-transparent focus:bg-white transition-all"
                  >
                    {STATUS_FLOW.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </PermissionGate>
            </div>
          </div>

          <Tabs defaultValue="overview" className="w-full">
            <div className="px-8 border-b bg-white">
              <TabsList className="h-14 bg-transparent p-0 gap-8 justify-start">
                <TabsTrigger value="overview" className="tab-trigger h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent shadow-none"><Info size={14} className="mr-2" /> Overview</TabsTrigger>
                <TabsTrigger value="tasks" className="tab-trigger h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent shadow-none">
                  <CheckSquare size={14} className="mr-2" /> Tasks
                  {tasks.length > 0 && <span className="ml-2 px-1.5 py-0.5 rounded-full bg-slate-100 text-[10px]">{tasks.length}</span>}
                </TabsTrigger>
                <TabsTrigger value="documents" className="tab-trigger h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent shadow-none"><FileText size={14} className="mr-2" /> Documents</TabsTrigger>
                <TabsTrigger value="hearings" className="tab-trigger h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent shadow-none"><Gavel size={14} className="mr-2" /> Hearings</TabsTrigger>
                <TabsTrigger value="timeline" className="tab-trigger h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent shadow-none"><History size={14} className="mr-2" /> Audit Trail</TabsTrigger>
                <TabsTrigger value="notes" className="tab-trigger h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent shadow-none"><StickyNote size={14} className="mr-2" /> Notes</TabsTrigger>
              </TabsList>
            </div>

            <div className="p-8 min-h-[500px]">
              <TabsContent value="overview" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <CaseOverview case={c} tasks={tasks} hearings={hearings} />
              </TabsContent>
              
              <TabsContent value="tasks" className="mt-0">
                <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                  <MemoizedTaskKanban tasks={tasks} />
                </div>
              </TabsContent>

              <TabsContent value="documents" className="mt-0">
                <MemoizedDocumentsTable documents={docsData?.caseDocuments ?? []} caseId={id} />
              </TabsContent>

              <TabsContent value="hearings" className="mt-0">
                <div className="max-w-3xl mx-auto space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Scheduled Court Dates</h3>
                    <Button onClick={() => setIsHearingModalOpen(true)} size="sm" className="bg-accent text-primary-foreground">
                      <Plus size={14} className="mr-2" /> New Schedule
                    </Button>
                  </div>
                  <MemoizedHearingsList hearings={hearings} />
                </div>
              </TabsContent>

              <TabsContent value="timeline" className="mt-0">
                <div className="max-w-2xl mx-auto">
                  <MemoizedCaseTimeline caseId={id} />
                </div>
              </TabsContent>

              <TabsContent value="notes" className="mt-0 py-20 text-center border-2 border-dashed rounded-2xl">
                <StickyNote size={48} className="mx-auto text-slate-200 mb-4" />
                <p className="text-slate-400 font-medium">Internal workspace notes coming soon.</p>
              </TabsContent>
            </div>
          </Tabs>
        </Card>
      </div>

      {/* Side Action Panel */}
      <div className="w-full lg:w-80 shrink-0 space-y-6">
        <Card className="border-none shadow-elevated p-6 space-y-6">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Quick Actions</h3>
          <div className="grid grid-cols-1 gap-3">
            <PermissionGate permission="hearing:create">
              <Button 
                onClick={() => setIsHearingModalOpen(true)}
                className="w-full justify-start h-12 bg-accent text-primary-foreground font-bold shadow-md hover:translate-y-[-1px] transition-all"
              >
                <Calendar size={18} className="mr-3" /> Schedule Hearing
              </Button>
            </PermissionGate>
            <PermissionGate permission="task:create">
              <Button 
                onClick={() => setIsTaskModalOpen(true)}
                variant="outline"
                className="w-full justify-start h-12 font-bold border-slate-200 hover:bg-slate-50 transition-all"
              >
                <Plus size={18} className="mr-3 text-accent" /> Assign New Task
              </Button>
            </PermissionGate>
            <PermissionGate permission="document:upload">
              <Button 
                onClick={() => setIsUploadModalOpen(true)}
                variant="outline"
                className="w-full justify-start h-12 font-bold border-slate-200 hover:bg-slate-50 transition-all"
              >
                <FileUp size={18} className="mr-3 text-accent" /> Upload Document
              </Button>
            </PermissionGate>
            <div className="pt-4 mt-4 border-t">
              <PermissionGate permission="case:archive">
                <Button 
                  onClick={handleArchive}
                  disabled={archiving}
                  variant="ghost" 
                  className="w-full justify-start text-red-500 hover:bg-red-50 font-bold h-12"
                >
                  <Archive size={18} className="mr-3" /> 
                  {archiving ? 'Archiving...' : 'Archive Matter'}
                </Button>
              </PermissionGate>
            </div>
          </div>
        </Card>

        {/* Case Summary Panel */}
        <Card className="bg-primary border-none shadow-2xl text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -mr-16 -mt-16" />
          <CardHeader className="p-6 pb-2 relative">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Case Summary</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-4 space-y-6 relative">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-accent shadow-inner">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Duration</p>
                <p className="text-sm font-bold">14 Active Days</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-accent shadow-inner">
                <CheckSquare size={20} />
              </div>
              <div>
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Progress</p>
                <p className="text-sm font-bold">{completedTasksCount} / {tasks.length} Tasks</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-accent shadow-inner">
                <Users size={20} />
              </div>
              <div>
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Team</p>
                <p className="text-sm font-bold">Assigned Counsel</p>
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
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Latest Activity</h3>
          <MemoizedCaseTimeline caseId={c.id} />
        </div>
      </div>
      
      <div className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Next Hearing</h3>
          {hearings.length > 0 ? (
            <Card className="bg-accent/5 border-accent/20 shadow-none p-6">
              <div className="flex items-center justify-between mb-4">
                <Badge variant="warning" className="font-black">UPCOMING</Badge>
                <span className="text-[10px] font-mono font-bold text-slate-500">{format(new Date(hearings[0].scheduled_at), 'HH:mm')}</span>
              </div>
              <p className="text-lg font-black text-slate-900 leading-tight">{hearings[0].title}</p>
              <p className="text-xs font-bold text-slate-500 mt-2 flex items-center gap-2">
                <MapPin size={12} className="text-accent" /> {hearings[0].court}
              </p>
              <div className="mt-6 pt-4 border-t border-accent/10">
                <p className="text-sm font-black text-accent">{format(new Date(hearings[0].scheduled_at), 'EEEE, MMMM d, yyyy')}</p>
              </div>
            </Card>
          ) : (
            <div className="py-12 text-center border-2 border-dashed rounded-2xl bg-slate-50/50">
              <Calendar size={32} className="mx-auto text-slate-200 mb-2" />
              <p className="text-xs text-slate-400 font-medium">No hearings scheduled.</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Priority Tasks</h3>
            <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Active Only</span>
          </div>
          <div className="space-y-3">
            {tasks.filter((t: any) => t.status !== 'COMPLETED').slice(0, 4).map((t: any) => (
              <Card key={t.id} className="p-4 border-none shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-bold text-slate-800 group-hover:text-accent transition-colors">{t.title}</p>
                    <p className="text-[10px] text-slate-400 font-medium uppercase">{t.type}</p>
                  </div>
                  <Badge variant={t.priority === 'URGENT' ? 'destructive' : 'outline'} className="text-[9px] px-1.5 font-black uppercase">
                    {t.priority.toLowerCase()}
                  </Badge>
                </div>
              </Card>
            ))}
            {tasks.length === 0 && <p className="text-xs text-slate-400 italic">No tasks assigned.</p>}
          </div>
        </div>
      </div>
    </div>
  );
});

CaseOverview.displayName = 'CaseOverview';
