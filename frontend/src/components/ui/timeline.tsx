"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {}

const Timeline = React.forwardRef<HTMLDivElement, TimelineProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("relative space-y-4 left-4 border-l-2 border-muted pb-4", className)}
      {...props}
    />
  )
)
Timeline.displayName = "Timeline"

interface TimelineItemProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  active?: boolean
}

const TimelineItem = React.forwardRef<HTMLDivElement, TimelineItemProps>(
  ({ className, icon, active, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("relative pl-8 pb-4 last:pb-0", className)}
      {...props}
    >
      <div className={cn(
        "absolute -left-[11px] top-0 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-background shadow-sm",
        active ? "border-accent text-blue-600" : "border-muted text-muted-foreground"
      )}>
        {icon || <div className="h-1.5 w-1.5 rounded-full bg-current" />}
      </div>
      {children}
    </div>
  )
)
TimelineItem.displayName = "TimelineItem"

const TimelineHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex flex-col space-y-0.5", className)}
    {...props}
  />
)
TimelineHeader.displayName = "TimelineHeader"

const TimelineTitle = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn("text-sm font-bold leading-none text-primary tracking-tight", className)}
    {...props}
  />
)
TimelineTitle.displayName = "TimelineTitle"

const TimelineDescription = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn("text-[11px] text-muted-foreground font-medium", className)}
    {...props}
  />
)
TimelineDescription.displayName = "TimelineDescription"

const TimelineContent = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("mt-2 text-xs text-slate-600 leading-relaxed", className)}
    {...props}
  />
)
TimelineContent.displayName = "TimelineContent"

export {
  Timeline,
  TimelineItem,
  TimelineHeader,
  TimelineTitle,
  TimelineDescription,
  TimelineContent,
}
