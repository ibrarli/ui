import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// On its own tint a status colour is too light to read as small text (amber is under 2:1 in light mode). Mixed half and
// half with the text colour it passes WCAG AA (4.5:1) in both themes, and it still follows your theme's colours.
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "bg-primary/12 text-[color:color-mix(in_oklab,var(--primary)_50%,var(--foreground))]",
        solid: "bg-primary text-primary-foreground",
        brand: "bg-brand-gradient text-white",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border border-border text-foreground",
        success:
          "bg-success/12 text-[color:color-mix(in_oklab,var(--success)_50%,var(--foreground))]",
        warning:
          "bg-warning/15 text-[color:color-mix(in_oklab,var(--warning)_50%,var(--foreground))]",
        destructive:
          "bg-destructive/12 text-[color:color-mix(in_oklab,var(--destructive)_50%,var(--foreground))]",
        info:
          "bg-info/12 text-[color:color-mix(in_oklab,var(--info)_50%,var(--foreground))]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
