import * as React from "react"

import { cn } from "@/lib/utils"

type UsageSegment = {
  label: string
  value: number
  /** Any CSS colour. Segments take the chart colours in order unless you set one. */
  color?: string
}

/**
 * One bar split into parts, such as what fills a storage plan, with a legend that carries the numbers.
 * Without `max` the parts fill the whole bar.
 */
function UsageBar({
  label,
  segments,
  max,
  formatValue = (value) => value.toLocaleString("en-US"),
  remainingLabel = "Free",
  hideLegend = false,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: string
  segments: UsageSegment[]
  /** The size of the whole bar, such as the limit of a plan. */
  max?: number
  formatValue?: (value: number) => string
  /** What the unused part is called in the legend. */
  remainingLabel?: string
  hideLegend?: boolean
}) {
  const parts = segments.map((segment, index) => ({
    ...segment,
    value: Number.isFinite(segment.value) ? Math.max(segment.value, 0) : 0,
    color: segment.color ?? `var(--chart-${(index % 5) + 1})`,
  }))
  const used = parts.reduce((sum, part) => sum + part.value, 0)
  const over = max !== undefined && used > max
  const whole = Math.max(max ?? 0, used) || 1
  const summary = max === undefined ? formatValue(used) : `${formatValue(used)} of ${formatValue(max)}`

  return (
    <div
      data-slot="usage-bar"
      data-over={over || undefined}
      role="group"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 text-sm">
        <span className="font-semibold">{label}</span>
        <span
          className={cn(
            "text-muted-foreground tabular-nums",
            over && "font-semibold text-[color:color-mix(in_oklab,var(--destructive)_75%,var(--foreground))]"
          )}
        >
          {summary}
        </span>
      </div>
      <div
        data-slot="usage-bar-track"
        role={hideLegend ? "img" : undefined}
        aria-label={hideLegend ? parts.map((part) => `${part.label} ${formatValue(part.value)}`).join(", ") : undefined}
        aria-hidden={hideLegend ? undefined : true}
        className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
      >
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <span
              key={part.label}
              data-slot="usage-bar-segment"
              className="h-full min-w-1 rounded-xs transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${(part.value / whole) * 100}%`, backgroundColor: part.color }}
            />
          ))}
      </div>
      {!hideLegend && (
        <ul role="list" data-slot="usage-bar-legend" className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
          {parts.map((part) => (
            <li key={part.label} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: part.color }} />
              <span className="text-muted-foreground">{part.label}</span>
              <span className="font-semibold tabular-nums">{formatValue(part.value)}</span>
            </li>
          ))}
          {max !== undefined && !over && (
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full border border-input bg-muted" />
              <span className="text-muted-foreground">{remainingLabel}</span>
              <span className="font-semibold tabular-nums">{formatValue(max - used)}</span>
            </li>
          )}
        </ul>
      )}
    </div>
  )
}

export { UsageBar, type UsageSegment }
