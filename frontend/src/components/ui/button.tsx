import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"
import { ProfessionalLoader } from "./ProfessionalLoader"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-bold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] select-none gap-2",
  {
    variants: {
      variant: {
        default: "bg-slate-950 text-white shadow-premium hover:shadow-premium-hover hover:bg-slate-900",
        destructive:
          "bg-rose-500 text-white hover:bg-rose-600 shadow-glow-danger",
        outline:
          "border border-slate-200/60 bg-white/40 backdrop-blur-md hover:bg-white hover:border-slate-300 hover:shadow-premium text-slate-600 hover:text-slate-950",
        secondary:
          "bg-slate-100/80 text-slate-900 hover:bg-slate-200 backdrop-blur-sm",
        ghost: "hover:bg-slate-100/50 hover:text-slate-950 text-slate-500",
        accent: "bg-blue-600 text-white hover:bg-blue-700 shadow-glow hover:shadow-blue-500/40",
        link: "text-slate-900 underline-offset-4 hover:underline",
        premium: "bg-slate-950 text-white font-black uppercase tracking-widest text-[9px] shadow-premium hover:shadow-premium-hover hover:-translate-y-0.5 active:translate-y-0",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-lg px-4 text-xs",
        lg: "h-12 rounded-xl px-10 text-base",
        xl: "h-14 rounded-2xl px-12 text-lg font-black tracking-tight",
        icon: "h-11 w-11",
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
            {Icon && <Icon size={18} strokeWidth={2.5} className="shrink-0" />}
            {children}
            {IconRight && <IconRight size={18} strokeWidth={2.5} className="shrink-0" />}
          </>
        )}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }

