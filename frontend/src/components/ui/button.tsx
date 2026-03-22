import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-2xl text-[11px] font-black uppercase tracking-[0.15em] ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.96]",
  {
    variants: {
      variant: {
        default: "bg-slate-900 text-white shadow-[0_10px_20px_-5px_rgba(15,23,42,0.3)] hover:bg-slate-800 hover:shadow-[0_15px_30px_-5px_rgba(15,23,42,0.4)]",
        destructive: "bg-red-500 text-white shadow-[0_10px_20px_-5px_rgba(239,68,68,0.3)] hover:bg-red-600",
        outline: "border-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900",
        secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
        ghost: "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
        accent: "bg-[#C9A227] text-white shadow-[0_10px_20px_-5px_rgba(201,162,39,0.3)] hover:bg-[#B08E22] hover:shadow-[0_15px_30px_-5px_rgba(201,162,39,0.4)]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-8 py-2",
        sm: "h-10 rounded-xl px-4 text-[10px]",
        lg: "h-14 rounded-[1.25rem] px-10 text-xs",
        icon: "h-11 w-11 rounded-xl",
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
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
