import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"
import { ProfessionalLoader } from "./ProfessionalLoader"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-[1.25rem] text-[10px] font-black uppercase tracking-[0.25em] ring-offset-background transition-all duration-500 focus-visible:outline-none focus-visible:ring-[12px] focus-visible:ring-slate-950/5 disabled:pointer-events-none disabled:opacity-30 active:scale-[0.96] select-none gap-3 overflow-hidden relative group",
  {
    variants: {
      variant: {
        default: "bg-slate-950 text-white shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.4)] hover:-translate-y-1 active:translate-y-0",
        destructive:
          "bg-rose-600 text-white hover:bg-rose-700 shadow-[0_15px_30px_-5px_rgba(225,29,72,0.3)] hover:-translate-y-1 active:translate-y-0",
        outline:
          "border border-slate-200 bg-white/60 backdrop-blur-2xl hover:bg-white hover:border-slate-300 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] text-slate-500 hover:text-slate-950 ring-1 ring-black/5 hover:-translate-y-0.5",
        secondary:
          "bg-slate-100/60 text-slate-900 hover:bg-slate-200/80 backdrop-blur-md border border-slate-200/50 hover:-translate-y-0.5 shadow-sm ring-1 ring-black/5",
        ghost: "hover:bg-slate-100/50 hover:text-slate-950 text-slate-400 font-bold transition-all",
        accent: "bg-blue-600 text-white hover:bg-blue-700 shadow-[0_20px_40px_-10px_rgba(37,99,235,0.3)] hover:-translate-y-1 active:translate-y-0",
        link: "text-slate-950 underline-offset-8 hover:underline normal-case tracking-tight font-black text-sm",
        premium: "bg-slate-950 text-white shadow-[0_30px_60px_-15px_rgba(0,0,0,0.4)] hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] hover:-translate-y-1.5 active:translate-y-0 border border-white/10 ring-1 ring-black/20",
      },
      size: {
        default: "h-14 px-10",
        sm: "h-11 rounded-[1rem] px-6 text-[9px]",
        lg: "h-16 rounded-[2rem] px-12 text-xs",
        xl: "h-20 rounded-[2.5rem] px-14 text-sm tracking-[0.3em]",
        icon: "h-14 w-14 rounded-[1.25rem]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
  icon?: LucideIcon
  iconRight?: LucideIcon
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, icon: Icon, iconRight: IconRight, children, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Slot>
      )
    }

    return (
      <button
        className={cn(buttonVariants({ variant, size, className }), loading && "opacity-80")}
        ref={ref}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading ? (
          <ProfessionalLoader variant="spinner" size="sm" className={cn(variant === 'default' || variant === 'accent' || variant === 'premium' ? "invert brightness-0" : "")} />
        ) : (
          <>
            {Icon && <Icon size={18} strokeWidth={3} className="shrink-0 transition-transform group-hover:rotate-12" />}
            <span className="relative z-10">{children}</span>
            {IconRight && <IconRight size={18} strokeWidth={3} className="shrink-0 transition-transform group-hover:translate-x-1" />}
          </>
        )}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
