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
  CalendarDays,
  Sparkles,
  Zap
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
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { motion } from 'framer-motion';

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

export default function CalendarPage() {
  const { user, loading: userLoading } = useCurrentUser();
  const { data, loading } = useQuery(GET_UPCOMING_HEARINGS, {
    skip: userLoading || !user
  });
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
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Judicial Coordination</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] flex flex-col">
            <span>Judicial</span>
            <span className="text-blue-600 font-serif-organic italic opacity-90">calendar sync.</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg">
            Centralized coordination for court appearances, registry filings, and high-stakes formal sessions.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           <PermissionGate permission="hearing:create">
             <Button 
              onClick={() => setIsModalOpen(true)}
              className="button-organic min-w-[220px]"
            >
              <Sparkles size={18} strokeWidth={3} className="mr-2 text-blue-400" />
              Schedule Session
            </Button>
           </PermissionGate>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Calendar Core */}
        <motion.div variants={item} className="lg:col-span-8 space-y-8">
          <div className="card-organic bg-white overflow-hidden shadow-premium">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-white/50 backdrop-blur-md">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] leading-none mb-2">Master Registry</span>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                  {format(currentMonth, 'MMMM yyyy')}
                </h2>
              </div>
              <div className="flex items-center gap-3 p-1.5 bg-slate-100/50 rounded-2xl border border-slate-200 shadow-inner">
                <Button variant="ghost" size="icon" onClick={prevMonth} className="h-10 w-10 rounded-xl hover:bg-white hover:shadow-sm transition-all">
                  <ChevronLeft size={20} strokeWidth={3} />
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setCurrentMonth(new Date())} 
                  className="h-10 px-6 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white hover:shadow-sm transition-all"
                >
                  Current
                </Button>
                <Button variant="ghost" size="icon" onClick={nextMonth} className="h-10 w-10 rounded-xl hover:bg-white hover:shadow-sm transition-all">
                  <ChevronRight size={20} strokeWidth={3} />
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 bg-slate-50/30 border-b border-slate-100">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 min-h-[600px]">
              {days.map((day, dayIdx) => {
                const dayHearings = hearings.filter((h: any) => isSameDay(new Date(h.scheduled_at), day));
                const isSel = selectedDay && isSameDay(day, selectedDay);
                const isCurrentMonth = isSameMonth(day, currentMonth);
                
                return (
                  <button
                    key={day.toString()}
                    onClick={() => setSelectedDay(day)}
                    className={cn(
                      'min-h-[120px] border-r border-b border-slate-100 p-3 flex flex-col items-center justify-start gap-2 transition-all relative group overflow-hidden',
                      !isCurrentMonth ? 'bg-slate-50/20 text-slate-300' : 'bg-white text-slate-700',
                      isToday(day) && 'bg-blue-50/30',
                      isSel ? 'bg-blue-50/50' : 'hover:bg-slate-50/50'
                    )}
                  >
                    <span className={cn(
                      'text-xs font-black w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-500',
                      isToday(day) ? 'bg-slate-950 text-white shadow-xl rotate-3' : '',
                      isSel && !isToday(day) ? 'bg-white text-blue-600 shadow-premium border border-blue-100' : '',
                      !isSel && !isToday(day) && isCurrentMonth ? 'text-slate-600 group-hover:text-slate-900' : ''
                    )}>
                      {format(day, 'd')}
                    </span>
                    
                    <div className="flex flex-col w-full gap-1.5 mt-3 px-1">
                      {dayHearings.slice(0, 3).map((h: any) => (
                        <div 
                          key={h.id} 
                          className="w-full h-1.5 rounded-full bg-blue-100 shadow-inner overflow-hidden"
                        >
                          <div className="h-full bg-blue-600 w-1/2" />
                        </div>
                      ))}
                      {dayHearings.length > 3 && (
                        <span className="text-[8px] font-black text-slate-400 uppercase text-center mt-1">+{dayHearings.length - 3} Sessions</span>
                      )}
                    </div>

                    {isSel && (
                      <motion.div 
                        layoutId="calIndicator"
                        className="absolute bottom-0 left-0 w-full h-1 bg-blue-600" 
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Sidebar Intelligence */}
        <div className="lg:col-span-4 space-y-12">
          {/* Daily Agenda */}
          <motion.div variants={item}>
            <div className="card-organic p-10 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-[80px] transition-transform duration-1000 group-hover:scale-150" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-10">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Agenda Brief</p>
                    <h3 className="text-2xl font-black text-white tracking-tighter">
                      {selectedDay ? format(selectedDay, 'MMMM do') : 'Select Date'}
                    </h3>
                  </div>
                  <div className="w-12 h-12 bg-white/10 rounded-[1.25rem] flex items-center justify-center border border-white/10 shadow-inner">
                    <Activity size={22} className="text-blue-400" />
                  </div>
                </div>
                
                <div className="space-y-6">
                  {selectedDayHearings.length > 0 ? (
                    selectedDayHearings.map((h: any) => (
                      <div key={h.id} className="group relative pl-6 border-l-2 border-white/10 hover:border-blue-500 transition-all py-1">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                            <Clock size={12} strokeWidth={3} /> {format(new Date(h.scheduled_at), 'HH:mm')}
                          </span>
                          <Badge variant="outline" className="badge-organic border-white/10 text-slate-500 bg-white/5">Indexed</Badge>
                        </div>
                        <p className="text-base font-black text-white leading-tight group-hover:text-blue-400 transition-colors font-serif-organic italic">{h.title}</p>
                        <p className="text-[10px] text-slate-400 mt-3 flex items-center gap-2 font-bold uppercase tracking-widest">
                          <MapPin size={12} className="text-white/20" /> {h.court || 'Milimani Registry'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="py-16 text-center border border-white/5 bg-white/[0.02] rounded-[2rem] border-dashed">
                      <CalendarIcon size={40} className="mx-auto mb-4 text-white/5" />
                      <p className="text-xs text-slate-500 font-medium italic px-8 leading-relaxed">No litigation sessions indexed for this date in the firm registry.</p>
                    </div>
                  )}
                </div>

                {selectedDayHearings.length > 0 && (
                  <Button variant="outline" className="w-full mt-10 border-white/10 text-white hover:bg-white hover:text-slate-950 rounded-xl h-12 text-[10px] font-black uppercase tracking-[0.2em] transition-all">
                    Access Case File
                  </Button>
                )}
              </div>
            </div>
          </motion.div>

          {/* Master List View */}
          <motion.div variants={item} className="space-y-8">
            <div className="flex items-center gap-3 px-2">
               <Gavel size={18} className="text-blue-600" />
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Upcoming Sessions</h3>
            </div>
            <div className="card-organic overflow-hidden border-slate-100 max-h-[500px] overflow-y-auto custom-scrollbar">
              <HearingsList hearings={hearings.slice(0, 15)} />
            </div>
            <div className="px-4">
               <p className="text-[10px] text-slate-400 font-medium italic text-center leading-relaxed">
                Displaying the priority confirmed sessions from the master firm registry.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Schedule Judicial Session"
        description="Integrate a new court date or formal hearing into the firm registry with high-priority tracking."
      >
        <div className="pt-2">
          <HearingForm onSuccess={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)} />
        </div>
      </Modal>
    </motion.div>
  );
}
