import { cn } from '@/lib/utils';
import { Card, CardContent } from './card';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div 
      className={cn(
        'relative overflow-hidden bg-slate-100/80 rounded-xl',
        'before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent',
        className
      )} 
    />
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="border border-slate-200/40 shadow-none rounded-[2rem] bg-slate-50/20">
      <CardContent className="p-7">
        <div className="flex items-center justify-between">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <Skeleton className="h-5 w-5 rounded-full" />
        </div>
        <div className="mt-6 space-y-4">
          <Skeleton className="h-10 w-20 rounded-xl" />
          <Skeleton className="h-3 w-32 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-premium">
      <div className="border-b border-slate-50 bg-slate-50/30 px-8 py-5 flex items-center justify-between">
        <Skeleton className="h-4 w-64 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-xl" />
      </div>
      <div className="p-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-6 px-6 py-5 border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors">
            <Skeleton className="h-4 w-32 rounded-lg" />
            <Skeleton className="h-4 flex-1 rounded-lg" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
