import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none shadow-sm",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-slate-950 text-white shadow-premium hover:shadow-premium-hover",
        secondary:
          "border-slate-200 bg-slate-100/50 text-slate-900 hover:bg-slate-100 backdrop-blur-sm",
        destructive:
          "border-rose-100 bg-rose-50 text-rose-600 hover:bg-rose-100/80 shadow-glow-danger",
        outline: "text-slate-600 border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-950",
        success: "border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 shadow-glow-success",
        warning: "border-amber-100 bg-amber-50 text-amber-700 hover:bg-amber-100 shadow-amber-100/20",
        info: "border-blue-100 bg-blue-50 text-blue-700 hover:bg-blue-100 shadow-glow",
        muted: "border-slate-100 bg-slate-50 text-slate-400 font-bold",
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
      className={cn('whitespace-nowrap font-black px-2.5', className)} 
      title={meta.description}
    >
      {meta.label}
    </Badge>
  );
}

export { Badge, badgeVariants }
