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
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        "cursor-grab active:cursor-grabbing mb-3 group hover:border-accent/50 transition-all shadow-sm select-none",
        isDragging && "opacity-50 ring-2 ring-accent"
      )}
    >
      <CardContent className="p-4 space-y-3">
        <div className="flex justify-between items-start gap-2">
          <h4 className="text-sm font-semibold text-slate-900 leading-snug group-hover:text-accent transition-colors">
            {task.title}
          </h4>
          <Badge variant={task.priority === 'URGENT' ? 'destructive' : 'secondary'} className="uppercase text-[9px] px-1.5 py-0">
            {task.priority.toLowerCase()}
          </Badge>
        </div>

        {task.description && (
          <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-50 mt-2">
          <div className="flex items-center gap-2 text-slate-400">
            {task.due_date && (
              <div className="flex items-center gap-1 text-[10px] font-medium">
                <Calendar size={10} />
                {format(new Date(task.due_date), 'MMM d')}
              </div>
            )}
            <div className="flex items-center gap-1 text-[10px]">
              <MessageSquare size={10} />
              <span>{task.feedback ? 1 : 0}</span>
            </div>
          </div>
          <div className="w-5 h-5 rounded-full bg-slate-100 border border-white flex items-center justify-center text-[10px] font-bold text-slate-500">
            {task.assignee_id ? 'JD' : <User size={10} />}
          </div>
        </div>
      </CardContent>
    </Card>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 min-h-[600px]">
          {COLUMNS.map(col => (
            <div key={col.id} className="flex flex-col bg-slate-50/50 rounded-xl border border-slate-100 p-4">
              <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <span className={cn(
                    "w-2 h-2 rounded-full",
                    col.id === 'TODO' && "bg-slate-300",
                    col.id === 'IN_PROGRESS' && "bg-blue-400",
                    col.id === 'REVIEW' && "bg-amber-400",
                    col.id === 'COMPLETED' && "bg-emerald-400"
                  )} />
                  {col.label}
                </h3>
                <Badge variant="outline" className="bg-white text-slate-400 border-slate-200">
                  {tasks.filter(t => t.status === col.id).length}
                </Badge>
              </div>

              <SortableContext 
                id={col.id}
                items={tasks.filter(t => t.status === col.id).map(t => t.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex-1">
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
            styles: { active: { opacity: '0.5' } }
          })
        }}>
          {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
        </DragOverlay>
      </DndContext>

      {/* Task Detail Drawer */}
      <Drawer open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
        <DrawerContent className="max-w-2xl mx-auto h-[80vh]">
          {selectedTask && (
            <div className="mx-auto w-full max-w-xl">
              <DrawerHeader className="border-b pb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="uppercase text-[10px] tracking-widest px-2 font-bold">
                    {selectedTask.type}
                  </Badge>
                  <Badge variant={selectedTask.priority === 'URGENT' ? 'destructive' : 'outline'} className="uppercase text-[10px] tracking-widest px-2 font-bold">
                    {selectedTask.priority.toLowerCase()}
                  </Badge>
                </div>
                <DrawerTitle className="text-2xl font-bold text-slate-900 tracking-tight">
                  {selectedTask.title}
                </DrawerTitle>
                <DrawerDescription className="flex items-center gap-4 mt-2">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Clock size={14} className="text-accent" />
                    Due {selectedTask.due_date ? format(new Date(selectedTask.due_date), 'PPP') : 'No deadline'}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <User size={14} className="text-accent" />
                    Assigned to JD
                  </span>
                </DrawerDescription>
              </DrawerHeader>
              
              <div className="p-6 space-y-8 overflow-y-auto">
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <AlignLeft size={14} /> Description
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border">
                    {selectedTask.description || 'No additional details provided for this task.'}
                  </p>
                </div>

                {selectedTask.feedback && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 text-blue-600">
                      <ShieldCheck size={14} /> Lawyer Feedback
                    </h4>
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg text-sm text-blue-800 italic">
                      "{selectedTask.feedback}"
                    </div>
                  </div>
                )}
              </div>

              <DrawerFooter className="border-t pt-4 bg-slate-50/50">
                <div className="flex gap-3 justify-end w-full">
                  <DrawerClose asChild>
                    <Button variant="outline">Close Detail</Button>
                  </DrawerClose>
                  <Button className="bg-accent text-primary-foreground">Edit Task</Button>
                </div>
              </DrawerFooter>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
