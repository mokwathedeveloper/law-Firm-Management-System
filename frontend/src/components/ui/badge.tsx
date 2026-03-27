import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-4 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-500 focus:outline-none focus:ring-[10px] focus:ring-slate-950/5 select-none shadow-[0_4px_12px_-4px_rgba(0,0,0,0.1)] backdrop-blur-2xl ring-1 ring-black/5",
  {
    variants: {
      variant: {
        default:
          "border-white/20 bg-slate-950 text-white shadow-[0_10px_20px_-5px_rgba(0,0,0,0.3)] hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.4)] hover:-translate-y-0.5",
        secondary:
          "border-slate-200 bg-white/60 text-slate-900 hover:bg-white hover:border-slate-300",
        destructive:
          "border-rose-200/50 bg-rose-50/80 text-rose-600 hover:bg-rose-100/80 shadow-rose-100/50",
        outline: "text-slate-500 border-slate-200 bg-white/40 hover:bg-white hover:text-slate-950 hover:border-slate-300",
        success: "border-emerald-200/50 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100/80 shadow-emerald-100/50",
        warning: "border-amber-200/50 bg-amber-50/80 text-amber-700 hover:bg-amber-100/80 shadow-amber-100/50",
        info: "border-blue-200/50 bg-blue-50/80 text-blue-700 hover:bg-blue-100/80 shadow-blue-100/50",
        muted: "border-slate-100 bg-slate-50/80 text-slate-400 font-bold",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)


export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

// ─── Business Logic Badges ──────────────────────────────────────────────────

const STATUS_MAP: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
  intake: 'info',
  drafting: 'info',
  filing: 'secondary',
  service: 'warning',
  hearing: 'warning',
  judgment: 'success',
  closed: 'muted',
  todo: 'muted',
  in_progress: 'info',
  review: 'warning',
  completed: 'success',
  scheduled: 'info',
  active: 'success',
  pending: 'warning',
  suspended: 'destructive',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const variant = STATUS_MAP[status.toLowerCase()] || 'default';
  return (
    <Badge variant={variant} className={cn(className)}>
      {status.replace('_', ' ')}
    </Badge>
  );
}

const PRIORITY_MAP: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
  low: 'muted',
  medium: 'info',
  high: 'warning',
  urgent: 'destructive',
};

import { Role, ROLE_META } from '@/types';

export function PriorityBadge({ priority, className }: { priority: string; className?: string }) {
  const variant = PRIORITY_MAP[priority.toLowerCase()] || 'default';
  return (
    <Badge variant={variant} className={cn(className)}>
      {priority.toLowerCase()}
    </Badge>
  );
}

export function RoleBadge({ role, className }: { role: Role; className?: string }) {
  const meta = ROLE_META[role];
  if (!meta) return null;
  
  return (
    <Badge 
      variant="secondary" 
      className={cn('whitespace-nowrap font-black px-3 py-1', className)} 
      title={meta.description}
    >
      {meta.label}
    </Badge>
  );
}

export { Badge, badgeVariants }
