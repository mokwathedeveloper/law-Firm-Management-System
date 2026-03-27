import { cn } from '@/lib/utils';
import { Card, CardContent } from './card';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div 
      className={cn(
        'relative overflow-hidden bg-slate-100/50 rounded-2xl',
        'before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_3s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent',
        className
      )} 
    />
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="border border-white/40 bg-white/60 backdrop-blur-3xl shadow-none rounded-[3.5rem] ring-1 ring-black/5">
      <CardContent className="p-10">
        <div className="flex items-center justify-between">
          <Skeleton className="h-20 w-20 rounded-[1.75rem]" />
          <Skeleton className="h-8 w-16 rounded-full" />
        </div>
        <div className="mt-10 space-y-5">
          <Skeleton className="h-14 w-32 rounded-2xl" />
          <Skeleton className="h-4 w-48 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-[3.5rem] border border-white/50 bg-white/70 backdrop-blur-3xl shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
      <div className="border-b border-slate-100/50 bg-slate-50/20 px-12 py-10 flex items-center justify-between">
        <Skeleton className="h-6 w-96 rounded-2xl" />
        <Skeleton className="h-12 w-40 rounded-[1.5rem]" />
      </div>
      <div className="p-6">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-10 px-10 py-10 border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-all duration-500">
            <Skeleton className="h-16 w-16 rounded-[1.75rem]" />
            <div className="flex-1 space-y-4">
               <Skeleton className="h-6 w-3/4 rounded-xl" />
               <Skeleton className="h-4 w-1/4 rounded-lg" />
            </div>
            <Skeleton className="h-10 w-32 rounded-full" />
            <Skeleton className="h-14 w-14 rounded-2xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-20 animate-pulse px-4 sm:px-6 lg:px-10 pt-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
        <div className="space-y-8 flex-1">
          <Skeleton className="h-5 w-40 rounded-full" />
          <Skeleton className="h-24 w-full max-w-xl rounded-[2.5rem]" />
          <Skeleton className="h-12 w-full max-w-md rounded-[1.5rem]" />
        </div>
        <Skeleton className="h-16 w-64 rounded-[1.75rem]" />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {[1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8 space-y-16">
          <Skeleton className="h-[480px] w-full rounded-[4rem]" />
          <div className="space-y-8">
             <div className="flex justify-between items-center px-6">
                <Skeleton className="h-8 w-64 rounded-xl" />
                <Skeleton className="h-5 w-40 rounded-full" />
             </div>
             <div className="space-y-6">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full rounded-[3.5rem]" />)}
             </div>
          </div>
        </div>
        <div className="lg:col-span-4 space-y-16">
           <Skeleton className="h-[560px] w-full rounded-[4rem]" />
           <Skeleton className="h-[360px] w-full rounded-[4rem]" />
        </div>
      </div>
    </div>
  );
}
