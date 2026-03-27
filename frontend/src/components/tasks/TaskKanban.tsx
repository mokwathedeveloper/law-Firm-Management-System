'use client';
import { useState, useEffect } from 'react';
import { useMutation } from '@apollo/client';
import { 
  DndContext, 
  DragEndEvent, 
  closestCenter, 
  DragOverlay, 
  useSensor, 
  useSensors, 
  PointerSensor,
  KeyboardSensor,
  defaultDropAnimationSideEffects,
  DragStartEvent
} from '@dnd-kit/core';
import { 
  SortableContext, 
  verticalListSortingStrategy, 
  useSortable,
  sortableKeyboardCoordinates 
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, TaskStatus } from '@/types';
import { UPDATE_TASK_STATUS, GET_TASKS } from '@/lib/graphql';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Calendar, User, MessageSquare, Clock, AlignLeft, ShieldCheck } from 'lucide-react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'TODO', label: 'To Do' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'REVIEW', label: 'Review' },
  { id: 'COMPLETED', label: 'Completed' },
];

function TaskCard({ task, isDragging, onClick }: { task: Task; isDragging?: boolean; onClick?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ 
    id: task.id,
    data: { type: 'Task', task }
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        "bg-white rounded-xl border border-slate-200 p-4 mb-3 shadow-sm hover:shadow-premium transition-all duration-300 cursor-grab active:cursor-grabbing select-none group",
        isDragging && "opacity-50 ring-2 ring-slate-900/5 border-slate-400"
      )}
    >
      <div className="space-y-3">
        <div className="flex justify-between items-start gap-2">
          <h4 className="text-[13px] font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors tracking-tight">
            {task.title}
          </h4>
          <Badge 
            variant={task.priority === 'URGENT' ? 'destructive' : 'secondary'} 
            className="shrink-0 h-4.5 px-1.5 text-[8px] border-none font-bold uppercase tracking-wider"
          >
            {task.priority.toLowerCase()}
          </Badge>
        </div>

        {task.description && (
          <p className="text-[11px] text-slate-500 font-medium line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-slate-50 mt-1">
          <div className="flex items-center gap-3">
            {task.due_date && (
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                <Calendar size={11} className="text-blue-500/60" strokeWidth={2} />
                {format(new Date(task.due_date), 'MMM d')}
              </div>
            )}
            <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-slate-300">
              <MessageSquare size={11} strokeWidth={2} />
              <span>{task.feedback ? 1 : 0}</span>
            </div>
          </div>
          <div className="flex">
             <Avatar className="h-6 w-6 border border-white shadow-sm rounded-lg">
                <AvatarImage src={task.assigned_to?.avatar_url} className="rounded-lg" />
                <AvatarFallback className="bg-slate-900 text-white text-[8px] font-bold rounded-lg">
                  {task.assigned_to?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??'}
                </AvatarFallback>
             </Avatar>
          </div>
        </div>
      </div>
    </div>
  );
}


export function TaskKanban({ tasks: propTasks }: { tasks: Task[] }) {
  const [tasks, setTasks] = useState<Task[]>(propTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [updateStatus] = useMutation(UPDATE_TASK_STATUS, {
    refetchQueries: [{ query: GET_TASKS }]
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => { setTasks(propTasks); }, [propTasks]);

  const handleDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === 'Task') {
      setActiveTask(event.active.data.current.task);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const overColumn = COLUMNS.find(c => c.id === overId);
    const targetStatus = overColumn 
      ? overColumn.id 
      : tasks.find(t => t.id === overId)?.status;

    if (!targetStatus || active.data.current?.task.status === targetStatus) return;

    setTasks(prev => prev.map(t => 
      t.id === activeId ? { ...t, status: targetStatus as TaskStatus } : t
    ));

    await updateStatus({ 
      variables: { input: { id: activeId, status: targetStatus } } 
    });
  };

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 min-h-[500px]">
          {COLUMNS.map(col => (
            <div key={col.id} className="flex flex-col bg-slate-50/40 rounded-2xl border border-slate-100/80 p-3.5">
              <div className="flex items-center justify-between mb-4 px-1.5">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full shadow-sm",
                    col.id === 'TODO' && "bg-slate-300",
                    col.id === 'IN_PROGRESS' && "bg-blue-500",
                    col.id === 'REVIEW' && "bg-amber-500",
                    col.id === 'COMPLETED' && "bg-emerald-500"
                  )} />
                  {col.label}
                </h3>
                <Badge variant="outline" className="bg-white/80 text-slate-400 border-slate-100 text-[10px] h-5">
                  {tasks.filter(t => t.status === col.id).length}
                </Badge>
              </div>

              <SortableContext 
                id={col.id}
                items={tasks.filter(t => t.status === col.id).map(t => t.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex-1 min-h-[100px]">
                  {tasks.filter(t => t.status === col.id).map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      onClick={() => setSelectedTask(task)} 
                    />
                  ))}
                </div>
              </SortableContext>
            </div>
          ))}
        </div>

        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: { active: { opacity: '0.4' } }
          })
        }}>
          {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
        </DragOverlay>
      </DndContext>

      {/* Task Detail Drawer */}
      <Drawer open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
        <DrawerContent className="max-w-xl mx-auto h-[75vh] rounded-t-3xl border-slate-200">
          {selectedTask && (
            <div className="mx-auto w-full max-w-lg">
              <DrawerHeader className="border-b border-slate-100 pb-5 pt-8">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="secondary" className="uppercase text-[10px] tracking-widest px-2 py-0.5 font-bold border-none bg-slate-100 text-slate-600">
                    {selectedTask.type}
                  </Badge>
                  <Badge variant={selectedTask.priority === 'URGENT' ? 'destructive' : 'outline'} className="uppercase text-[10px] tracking-widest px-2 py-0.5 font-bold">
                    {selectedTask.priority.toLowerCase()}
                  </Badge>
                </div>
                <DrawerTitle className="text-xl font-bold text-slate-900 tracking-tight leading-tight">
                  {selectedTask.title}
                </DrawerTitle>
                <DrawerDescription className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-3">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <Clock size={13} className="text-blue-500/70" />
                    Due {selectedTask.due_date ? format(new Date(selectedTask.due_date), 'PPP') : 'No deadline'}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <User size={13} className="text-blue-500/70" />
                    Assigned to <span className="text-slate-900">{selectedTask.assigned_to?.full_name || 'Unassigned'}</span>
                  </span>
                </DrawerDescription>
              </DrawerHeader>
              
              <div className="p-6 space-y-8 overflow-y-auto">
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <AlignLeft size={12} /> Description
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-5 rounded-xl border border-slate-100">
                    {selectedTask.description || 'No additional details provided for this task.'}
                  </p>
                </div>

                {selectedTask.feedback && (
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 text-blue-600/70">
                      <ShieldCheck size={12} /> Lawyer Feedback
                    </h4>
                    <div className="bg-blue-50/50 border border-blue-100/50 p-5 rounded-xl text-sm text-blue-800 font-medium leading-relaxed">
                      "{selectedTask.feedback}"
                    </div>
                  </div>
                )}
              </div>

              <DrawerFooter className="border-t border-slate-100 pt-4 pb-8 px-6 bg-slate-50/30">
                <div className="flex gap-3 justify-end w-full">
                  <DrawerClose asChild>
                    <Button variant="ghost" className="text-[11px] uppercase tracking-widest font-bold text-slate-400">Close Detail</Button>
                  </DrawerClose>
                  <Button className="bg-slate-900 h-10 px-6 text-[11px] uppercase tracking-widest font-bold">Edit Task</Button>
                </div>
              </DrawerFooter>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
