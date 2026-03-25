'use client';
import { cn } from '@/lib/utils';
import { Loader2, Scale } from 'lucide-react';

export function Spinner({ className, size = 24 }: { className?: string; size?: number }) {
  return <Loader2 className={cn('animate-spin text-blue-600', className)} size={size} />;
}

export function FullPageLoading() {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-md z-[100] flex flex-col items-center justify-center animate-in fade-in duration-500">
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/20 animate-bounce">
          <Scale className="text-blue-600" size={32} />
        </div>
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:-0.3s]" />
          <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:-0.15s]" />
          <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" />
        </div>
      </div>
      <p className="mt-12 text-xs font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">
        Initializing Workspace
      </p>
    </div>
  );
}

export function LineLoader() {
  return (
    <div className="h-1 w-full bg-slate-100 overflow-hidden rounded-full">
      <div className="h-full bg-accent animate-progress w-full origin-left" />
    </div>
  );
}

export function CardLoading({ title }: { title?: string }) {
  return (
    <div className="p-8 border rounded-2xl bg-white shadow-sm flex flex-col items-center justify-center space-y-4 min-h-[200px]">
      <Spinner size={32} />
      {title && <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</p>}
    </div>
  );
}
