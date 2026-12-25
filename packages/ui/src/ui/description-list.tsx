import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Names and values, such as the details of an order. `rows` puts them side by side with a line between,
 * `stacked` puts the name above the value; add `sm:grid-cols-2` to lay a stacked list out in columns.
 */
function DescriptionList({
  layout = "rows",
  className,
  ...props
}: React.ComponentProps<"dl"> & { layout?: "rows" | "stacked" }) {
  return (
    <dl
      data-slot="description-list"
      data-layout={layout}
      className={cn(
        "group/description-list grid w-full min-w-0 text-sm",
        layout === "rows" ? "divide-y" : "gap-x-6 gap-y-5",
        className
      )}
      {...props}
    />
  )
}

function DescriptionItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="description-item"
      className={cn(
        "flex min-w-0",
        "group-data-[layout=rows]/description-list:items-center group-data-[layout=rows]/description-list:justify-between group-data-[layout=rows]/description-list:gap-6 group-data-[layout=rows]/description-list:py-3 group-data-[layout=rows]/description-list:first:pt-0 group-data-[layout=rows]/description-list:last:pb-0",
        "group-data-[layout=stacked]/description-list:flex-col group-data-[layout=stacked]/description-list:gap-1",
        className
      )}
      {...props}
    />
  )
}

function DescriptionTerm({ className, ...props }: React.ComponentProps<"dt">) {
  return (
    <dt
      data-slot="description-term"
      className={cn(
        "flex shrink-0 items-center gap-2 text-muted-foreground group-data-[layout=stacked]/description-list:text-xs [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function DescriptionDetails({ className, ...props }: React.ComponentProps<"dd">) {
  return (
    <dd
      data-slot="description-details"
      className={cn(
        "min-w-0 font-semibold break-words group-data-[layout=rows]/description-list:text-right",
        className
      )}
      {...props}
    />
  )
}

export { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm }
