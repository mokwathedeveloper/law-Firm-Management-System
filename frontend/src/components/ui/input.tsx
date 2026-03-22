import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-[1.25rem] border-2 border-slate-100 bg-slate-50/30 px-5 py-2 text-sm font-bold text-slate-900 shadow-sm transition-all duration-300",
          "placeholder:text-slate-300 placeholder:font-medium",
          "hover:border-slate-200 hover:bg-slate-50/50",
          "focus-visible:outline-none focus-visible:border-accent focus-visible:bg-white focus-visible:ring-8 focus-visible:ring-accent/5 focus-visible:shadow-xl",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
