'use client';
import { useQuery } from '@apollo/client';
import { useState } from 'react';
import { GET_UPCOMING_HEARINGS } from '@/lib/graphql';
import { HearingsList } from '@/components/dashboard/HearingsList';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Clock,
  MoreVertical,
  Activity,
  Gavel,
  CheckCircle2,
  CalendarDays
} from 'lucide-react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday, 
  addMonths, 
  subMonths, 
  isSameDay,
  startOfWeek,
  endOfWeek
} from 'date-fns';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';
import { HearingForm } from '@/components/forms/HearingForm';
import { PermissionGate } from '@/components/shared/PermissionGate';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

export default function CalendarPage() {
  const { data, loading } = useQuery(GET_UPCOMING_HEARINGS);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(new Date());

  const hearings = data?.upcomingHearings ?? [];

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const selectedDayHearings = hearings.filter((h: any) => 
    selectedDay && isSameDay(new Date(h.scheduled_at), selectedDay)
  );

  return (
    <div className="space-y-8 animate-fade-in max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <CalendarDays className="text-accent" size={24} /> Judicial Calendar
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Coordinate court dates, registry filings, and formal sessions.</p>
        </div>
        <PermissionGate permission="hearing:create">
          <Button onClick={() => setIsModalOpen(true)} className="gap-2 shadow-xl bg-slate-900 text-white hover:bg-slate-800 h-11 rounded-xl px-6">
            <Plus size={18} />
            <span className="text-xs uppercase tracking-widest font-black">Schedule Session</span>
          </Button>
        </PermissionGate>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Calendar Core */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-white">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] leading-none">Firm Registry</span>
                <h2 className="text-xl font-black text-slate-900 mt-1">
                  {format(currentMonth, 'MMMM yyyy')}
                </h2>
              </div>
              <div className="flex items-center gap-2 p-1 bg-slate-50 rounded-2xl border border-slate-100">
                <Button variant="ghost" size="icon" onClick={prevMonth} className="h-9 w-9 rounded-xl hover:bg-white hover:shadow-sm">
                  <ChevronLeft size={18} />
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setCurrentMonth(new Date())} 
                  className="h-9 px-4 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:shadow-sm"
                >
                  Current
                </Button>
                <Button variant="ghost" size="icon" onClick={nextMonth} className="h-9 w-9 rounded-xl hover:bg-white hover:shadow-sm">
                  <ChevronRight size={18} />
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 bg-slate-50/30 border-b border-slate-50">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="py-3 text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 min-h-[500px]">
              {days.map((day, dayIdx) => {
                const dayHearings = hearings.filter((h: any) => isSameDay(new Date(h.scheduled_at), day));
                const isSel = selectedDay && isSameDay(day, selectedDay);
                const isCurrentMonth = isSameMonth(day, currentMonth);
                
                return (
                  <button
                    key={day.toString()}
                    onClick={() => setSelectedDay(day)}
                    className={cn(
                      'min-h-[100px] border-r border-b border-slate-50 p-2 flex flex-col items-center justify-start gap-1 transition-all relative group overflow-hidden',
                      !isCurrentMonth ? 'bg-slate-50/20 text-slate-300' : 'bg-white text-slate-700',
                      isToday(day) && 'bg-accent/[0.03]',
                      isSel ? 'bg-accent/[0.07]' : 'hover:bg-slate-50/50'
                    )}
                  >
                    <span className={cn(
                      'text-xs font-black w-7 h-7 flex items-center justify-center rounded-xl transition-all duration-300',
                      isToday(day) ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' : '',
                      isSel && !isToday(day) ? 'bg-white text-accent border border-accent/20 shadow-sm' : '',
                      !isSel && !isToday(day) && isCurrentMonth ? 'text-slate-600' : ''
                    )}>
                      {format(day, 'd')}
                    </span>
                    
                    <div className="flex flex-col w-full gap-1 mt-2">
                      {dayHearings.slice(0, 2).map((h: any) => (
                        <div 
                          key={h.id} 
                          className="w-full h-1.5 rounded-full bg-accent/30 shadow-[0_0_8px_rgba(201,162,39,0.2)] overflow-hidden"
                        >
                          <div className="h-full bg-accent w-1/3" />
                        </div>
                      ))}
                      {dayHearings.length > 2 && (
                        <span className="text-[8px] font-black text-slate-400 uppercase text-center mt-1">+{dayHearings.length - 2} Events</span>
                      )}
                    </div>

                    {isSel && <div className="absolute bottom-0 left-0 w-full h-1 bg-accent" />}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Sidebar Intelligence */}
        <div className="lg:col-span-4 space-y-8">
          {/* Daily Agenda */}
          <Card className="border-none shadow-premium bg-slate-900 text-white rounded-[2.5rem] overflow-hidden">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Agenda Brief</p>
                  <h3 className="text-lg font-black text-white">
                    {selectedDay ? format(selectedDay, 'MMMM do') : 'Select Date'}
                  </h3>
                </div>
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/5">
                  <Activity size={18} className="text-accent" />
                </div>
              </div>
              
              <div className="space-y-5">
                {selectedDayHearings.length > 0 ? (
                  selectedDayHearings.map((h: any) => (
                    <div key={h.id} className="group relative pl-5 border-l-2 border-accent/20 hover:border-accent transition-all py-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-black text-accent uppercase tracking-widest flex items-center gap-1.5">
                          <Clock size={12} className="opacity-60" /> {format(new Date(h.scheduled_at), 'HH:mm')}
                        </span>
                        <Badge variant="outline" className="text-[8px] border-white/10 text-slate-400 h-4">Active</Badge>
                      </div>
                      <p className="text-sm font-black text-white leading-tight group-hover:text-accent transition-colors">{h.title}</p>
                      <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5 font-medium">
                        <MapPin size={12} className="text-white/20" /> {h.court || 'Milimani Registry'}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center border border-white/5 bg-white/[0.02] rounded-3xl">
                    <CalendarIcon size={32} className="mx-auto mb-3 text-white/10" />
                    <p className="text-xs text-slate-500 font-medium italic px-8">No litigation sessions indexed for this date.</p>
                  </div>
                )}
              </div>

              {selectedDayHearings.length > 0 && (
                <Button variant="outline" className="w-full mt-8 border-white/10 text-white hover:bg-white/5 rounded-xl h-11 text-[10px] font-black uppercase tracking-widest">
                  View Full Dossier
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Master List View */}
          <Card className="border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
            <div className="p-8 border-b border-slate-50 bg-white">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Gavel size={14} className="text-accent" /> Upcoming Schedule
              </h3>
            </div>
            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
              <HearingsList hearings={hearings.slice(0, 10)} />
            </div>
            <div className="p-6 bg-slate-50/50 border-t border-slate-50">
              <p className="text-[10px] text-slate-400 font-medium italic text-center leading-relaxed">
                Displaying the next 10 confirmed sessions from the master firm registry.
              </p>
            </div>
          </Card>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Schedule Judicial Session"
        description="Integrate a new court date or formal hearing into the firm registry."
      >
        <div className="pt-2">
          <HearingForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
        </div>
      </Modal>
    </div>
  );
}
