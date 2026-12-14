import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// The status colours are too light to read on their own tint. Mixed half and half with the text colour they pass
// WCAG AA (4.5:1) in both themes and still follow your theme.
const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-2xl px-5 py-4 text-sm has-[>svg]:grid-cols-[1.25rem_1fr] has-[>svg]:gap-x-3 [&>svg]:size-5 [&>svg]:translate-y-px [&>svg]:text-current",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground shadow-soft",
        info:
          "bg-info/10 text-[color:color-mix(in_oklab,var(--info)_50%,var(--foreground))]",
        success:
          "bg-success/10 text-[color:color-mix(in_oklab,var(--success)_50%,var(--foreground))]",
        warning:
          "bg-warning/12 text-[color:color-mix(in_oklab,var(--warning)_50%,var(--foreground))]",
        destructive:
          "bg-destructive/10 text-[color:color-mix(in_oklab,var(--destructive)_50%,var(--foreground))]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 font-heading font-bold tracking-tight",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid gap-1 text-sm text-foreground/75 [&_p]:leading-relaxed",
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription }
