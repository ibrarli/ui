import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const spinnerVariants = cva(
  "relative inline-block shrink-0 animate-spin rounded-full",
  {
    variants: {
      variant: {
        default: "border-current border-r-transparent text-muted-foreground",
        primary: "border-current border-r-transparent text-primary",
        current: "border-current border-r-transparent",
        // A ring that fades from orange to blue.
        brand:
          "bg-[conic-gradient(from_90deg,transparent_10%,var(--brand-orange),var(--brand-blue))] [mask-image:radial-gradient(farthest-side,transparent_calc(100%_-_var(--spinner-width)),#000_calc(100%_-_var(--spinner-width)_+_0.5px))]",
      },
      size: {
        sm: "size-4 border-2 [--spinner-width:2px]",
        default: "size-6 border-[2.5px] [--spinner-width:2.5px]",
        lg: "size-10 border-[3.5px] [--spinner-width:3.5px]",
      },
    },
    compoundVariants: [{ variant: "brand", className: "border-0" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/**
 * A spinning ring for work in progress. Screen readers hear `label`.
 * Pass `label=""` when text next to it already says what is loading.
 */
function Spinner({
  className,
  variant,
  size,
  label = "Loading",
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof spinnerVariants> & { label?: string }) {
  return (
    <span
      data-slot="spinner"
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
      className={cn(spinnerVariants({ variant, size }), className)}
      {...props}
    >
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}

export { Spinner, spinnerVariants }
