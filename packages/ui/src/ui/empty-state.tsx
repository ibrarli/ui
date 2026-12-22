import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const emptyStateVariants = cva(
  "flex w-full min-w-0 flex-col items-center justify-center gap-4 rounded-3xl p-8 text-center text-balance sm:p-12",
  {
    variants: {
      variant: {
        default: "",
        muted: "bg-muted/60",
        card: "bg-card shadow-soft",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/** What will appear here, and the first thing to do. Use it for empty lists, no search results and first runs. */
function EmptyState({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyStateVariants>) {
  return (
    <div
      data-slot="empty-state"
      className={cn(emptyStateVariants({ variant }), className)}
      {...props}
    />
  )
}

const emptyStateIconVariants = cva(
  "mb-1 flex size-14 shrink-0 items-center justify-center rounded-2xl [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-6",
  {
    variants: {
      variant: {
        default: "bg-muted text-muted-foreground",
        primary:
          "bg-primary/12 text-[color:color-mix(in_oklab,var(--primary)_50%,var(--foreground))]",
        brand: "bg-brand-gradient text-white shadow-lg shadow-primary/20",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function EmptyStateIcon({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyStateIconVariants>) {
  return (
    <div
      data-slot="empty-state-icon"
      aria-hidden="true"
      className={cn(emptyStateIconVariants({ variant }), className)}
      {...props}
    />
  )
}

function EmptyStateTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-title"
      className={cn("font-heading text-lg leading-tight font-bold tracking-tight", className)}
      {...props}
    />
  )
}

function EmptyStateDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-state-description"
      className={cn("-mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

function EmptyStateActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-actions"
      className={cn("mt-2 flex flex-wrap items-center justify-center gap-2", className)}
      {...props}
    />
  )
}

export {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
  emptyStateVariants,
}
