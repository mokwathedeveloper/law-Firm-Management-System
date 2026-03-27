"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion, HTMLMotionProps } from "framer-motion"

interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {}

const Timeline = React.forwardRef<HTMLDivElement, TimelineProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("relative space-y-16 left-8 border-l-2 border-slate-100 pb-16", className)}
      {...props}
    />
  )
)
Timeline.displayName = "Timeline"

interface TimelineItemProps extends Omit<HTMLMotionProps<"div">, "children"> {
  icon?: React.ReactNode
  active?: boolean
  index?: number
  children?: React.ReactNode
}

const TimelineItem = React.forwardRef<HTMLDivElement, TimelineItemProps>(
  ({ className, icon, active, children, index = 0, ...props }, ref) => (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={cn("relative pl-16 group", className)}
      {...props}
    >
      <div className={cn(
        "absolute -left-[27px] top-0 flex h-12 w-12 items-center justify-center rounded-[1.25rem] border-4 border-white transition-all duration-700 shadow-[0_15px_30px_-5px_rgba(0,0,0,0.1)] ring-1 ring-black/5",
        active ? "bg-slate-950 scale-125 rotate-6 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)]" : "bg-white grayscale group-hover:grayscale-0 group-hover:scale-110"
      )}>
        <div className={cn("scale-90 transition-all duration-500", active ? "text-blue-400" : "text-slate-300 group-hover:text-slate-950")}>
           {icon || <div className="h-2 w-2 rounded-full bg-current" />}
        </div>
      </div>
      <div className="pt-2 transition-all duration-700 group-hover:translate-x-4">
        {children}
      </div>
    </motion.div>
  )
)
TimelineItem.displayName = "TimelineItem"

const TimelineHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex flex-col space-y-3", className)}
    {...props}
  />
)
TimelineHeader.displayName = "TimelineHeader"

const TimelineTitle = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn("text-2xl font-black leading-tight text-slate-950 tracking-tight font-serif-organic italic", className)}
    {...props}
  />
)
TimelineTitle.displayName = "TimelineTitle"

const TimelineDescription = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn("text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-1", className)}
    {...props}
  />
)
TimelineDescription.displayName = "TimelineDescription"

const TimelineContent = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("mt-6 text-sm text-slate-500 font-bold leading-relaxed max-w-2xl p-8 rounded-[2.5rem] bg-white/50 backdrop-blur-xl border border-white/40 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] ring-1 ring-black/5", className)}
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
