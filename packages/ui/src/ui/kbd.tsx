import * as React from "react"

import { cn } from "@/lib/utils"

/** A key on the keyboard, for shortcuts and instructions. */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-6 w-fit min-w-6 items-center justify-center gap-1 rounded-lg bg-muted px-1.5 font-sans text-xs font-semibold text-muted-foreground shadow-[inset_0_-1px_0_var(--input)] select-none [&_svg:not([class*='size-'])]:size-3",
        "[[data-slot=tooltip-content]_&]:bg-background/20 [[data-slot=tooltip-content]_&]:text-background [[data-slot=tooltip-content]_&]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

/** Keys pressed together, such as ⌘ and K. */
function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
