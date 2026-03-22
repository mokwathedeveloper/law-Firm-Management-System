import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-slate-900 text-slate-50 shadow-sm",
        secondary:
          "border-transparent bg-slate-100 text-slate-900",
        destructive:
          "border-transparent bg-red-50 text-red-700 border-red-100",
        outline: "text-slate-600 border-slate-200 bg-white",
        success: "border-transparent bg-emerald-50 text-emerald-700 border-emerald-100",
        warning: "border-transparent bg-amber-50 text-amber-700 border-amber-100",
        info: "border-transparent bg-blue-50 text-blue-700 border-blue-100",
        muted: "border-transparent bg-slate-50 text-slate-400 border-slate-100",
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
    <Badge variant={variant} className={cn("px-2", className)}>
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
    <Badge variant={variant} className={cn("px-2", className)}>
      {priority}
    </Badge>
  );
}

export function RoleBadge({ role, className }: { role: Role; className?: string }) {
  const meta = ROLE_META[role];
  if (!meta) return null;
  
  // meta.color might contain background/text classes from Tailwind directly
  return (
    <Badge 
      variant="default" 
      className={cn('capitalize whitespace-nowrap shadow-sm border-none', meta.color, className)} 
      title={meta.description}
    >
      {meta.label}
    </Badge>
  );
}

export { Badge, badgeVariants }
