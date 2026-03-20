'use client';
import { useQuery } from '@apollo/client';
import { useState } from 'react';
import { GET_UPCOMING_HEARINGS } from '@/lib/graphql';
import { HearingsList } from '@/components/dashboard/HearingsList';
import { Calendar as CalendarIcon, Plus, ChevronLeft, ChevronRight, MapPin, Clock } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';
import { HearingForm } from '@/components/forms/HearingForm';
import { PermissionGate } from '@/components/shared/PermissionGate';

export default function CalendarPage() {
  const { data, loading } = useQuery(GET_UPCOMING_HEARINGS);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(new Date());

  const hearings = data?.upcomingHearings ?? [];

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const selectedDayHearings = hearings.filter((h: any) => 
    selectedDay && isSameDay(new Date(h.scheduled_at), selectedDay)
  );

  return (
    <div className="space-y-6 max-w-[1200px] animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-primary tracking-tight flex items-center gap-2">
            <CalendarIcon className="text-accent" size={24} /> Firm Calendar
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage court dates, mentions, and client meetings.</p>
        </div>
        <PermissionGate permission="hearing:create">
          <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2 shadow-md">
            <Plus size={16} /> Schedule Hearing
          </button>
        </PermissionGate>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 card p-0 overflow-hidden border-none shadow-elevated bg-white">
          <div className="p-4 border-b flex items-center justify-between bg-slate-50/50">
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex items-center gap-1">
              <button onClick={prevMonth} className="p-1.5 hover:bg-white rounded-md border border-transparent hover:border-slate-200 transition-all">
                <ChevronLeft size={18} className="text-slate-600" />
              </button>
              <button onClick={() => setCurrentMonth(new Date())} className="px-3 py-1 text-xs font-bold text-slate-500 hover:text-accent transition-colors">
                TODAY
              </button>
              <button onClick={nextMonth} className="p-1.5 hover:bg-white rounded-md border border-transparent hover:border-slate-200 transition-all">
                <ChevronRight size={18} className="text-slate-600" />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-7 border-b bg-slate-50/30">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-2 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-r last:border-r-0">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {/* Pad the beginning of the month */}
            {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
              <div key={`pad-${i}`} className="aspect-square border-r border-b border-slate-50 bg-slate-50/10" />
            ))}
            
            {days.map(day => {
              const dayHearings = hearings.filter((h: any) => isSameDay(new Date(h.scheduled_at), day));
              const isSel = selectedDay && isSameDay(day, selectedDay);
              
              return (
                <button
                  key={day.toString()}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    'aspect-square border-r border-b border-slate-50 p-1.5 flex flex-col items-center justify-start gap-1 transition-all relative group overflow-hidden',
                    !isSameMonth(day, currentMonth) ? 'text-slate-300' : 'text-slate-700',
                    isToday(day) && 'bg-accent/5',
                    isSel ? 'bg-accent/10' : 'hover:bg-slate-50'
                  )}
                >
                  <span className={cn(
                    'text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full transition-colors',
                    isToday(day) ? 'bg-accent text-primary' : '',
                    isSel && !isToday(day) ? 'text-accent' : ''
                  )}>
                    {format(day, 'd')}
                  </span>
                  
                  <div className="flex flex-wrap justify-center gap-0.5 mt-1">
                    {dayHearings.slice(0, 3).map((h: any, i: number) => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_4px_rgba(201,162,39,0.5)]" />
                    ))}
                    {dayHearings.length > 3 && (
                      <span className="text-[8px] font-bold text-slate-400">+{dayHearings.length - 3}</span>
                    )}
                  </div>

                  {isSel && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-accent" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar: Selected Day Details */}
        <div className="space-y-4">
          <div className="card shadow-md border-none bg-primary text-white p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-between">
              <span>Agenda</span>
              <span className="text-accent">{selectedDay ? format(selectedDay, 'MMM d, yyyy') : 'Select a date'}</span>
            </h3>
            
            <div className="space-y-4">
              {selectedDayHearings.length > 0 ? (
                selectedDayHearings.map((h: any) => (
                  <div key={h.id} className="group relative pl-4 border-l-2 border-accent/30 hover:border-accent transition-colors py-1">
                    <p className="text-[10px] font-bold text-accent uppercase tracking-tight flex items-center gap-1">
                      <Clock size={10} /> {format(new Date(h.scheduled_at), 'HH:mm')}
                    </p>
                    <p className="text-sm font-bold mt-0.5 group-hover:text-accent transition-colors">{h.title}</p>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                      <MapPin size={10} /> {h.court || 'Court not specified'}
                    </p>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center">
                  <CalendarIcon size={32} className="mx-auto mb-2 text-slate-600 opacity-20" />
                  <p className="text-xs text-slate-500">No events scheduled for this day.</p>
                </div>
              )}
            </div>
          </div>

          <div className="card shadow-elevated border-none p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Upcoming List</h3>
            <div className="max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
              <HearingsList hearings={hearings.slice(0, 10)} />
            </div>
          </div>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Schedule Hearing"
        description="Book a new court registry date or mention."
      >
        <HearingForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}
