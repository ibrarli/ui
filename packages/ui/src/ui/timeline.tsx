import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/** A list of events in order, such as an activity feed or the history of an order. */
function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="timeline"
      className={cn("flex min-w-0 flex-col", className)}
      {...props}
    />
  )
}

function TimelineItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="timeline-item"
      className={cn(
        "relative flex min-w-0 gap-4 pb-7 last:pb-0",
        // The line that joins this event to the next one.
        "before:absolute before:top-10 before:bottom-2 before:left-[15px] before:w-0.5 before:rounded-full before:bg-border last:before:hidden",
        className
      )}
      {...props}
    />
  )
}

// Status tints keep their icon readable by mixing the colour with the text colour, as Badge does.
const timelineIndicatorVariants = cva(
  "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-muted text-muted-foreground",
        primary:
          "bg-primary/12 text-[color:color-mix(in_oklab,var(--primary)_50%,var(--foreground))]",
        brand: "bg-brand-gradient text-white",
        success:
          "bg-success/12 text-[color:color-mix(in_oklab,var(--success)_50%,var(--foreground))]",
        warning:
          "bg-warning/15 text-[color:color-mix(in_oklab,var(--warning)_50%,var(--foreground))]",
        destructive:
          "bg-destructive/12 text-[color:color-mix(in_oklab,var(--destructive)_50%,var(--foreground))]",
        info: "bg-info/12 text-[color:color-mix(in_oklab,var(--info)_50%,var(--foreground))]",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/** The dot beside an event. Put an icon inside, or leave it empty for a small dot. */
function TimelineIndicator({
  className,
  variant,
  children,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof timelineIndicatorVariants>) {
  return (
    <div
      data-slot="timeline-indicator"
      aria-hidden="true"
      className={cn(timelineIndicatorVariants({ variant }), className)}
      {...props}
    >
      {children ?? <span className="size-2.5 rounded-full bg-current" />}
    </div>
  )
}

function TimelineContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-1 pt-1", className)}
      {...props}
    />
  )
}

function TimelineHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-header"
      className={cn("flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5", className)}
      {...props}
    />
  )
}

function TimelineTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-title"
      className={cn("min-w-0 text-sm font-semibold break-words", className)}
      {...props}
    />
  )
}

function TimelineTime({ className, ...props }: React.ComponentProps<"time">) {
  return (
    <time
      data-slot="timeline-time"
      className={cn("shrink-0 text-xs text-muted-foreground tabular-nums", className)}
      {...props}
    />
  )
}

function TimelineDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-description"
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
  timelineIndicatorVariants,
}
