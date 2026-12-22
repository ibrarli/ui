"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const strokes = {
  brand: undefined,
  primary: "var(--primary)",
  success: "var(--success)",
  warning: "var(--warning)",
  destructive: "var(--destructive)",
  info: "var(--info)",
} as const

/**
 * Circular progress for goals and quotas. Shows the percentage in the middle unless you pass children.
 * Give it a name with `aria-label`, such as "Monthly goal".
 */
function ProgressRing({
  value,
  max = 100,
  size = 96,
  thickness = 8,
  variant = "brand",
  className,
  children,
  style,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  value: number | null
  max?: number
  /** Width and height in pixels. */
  size?: number
  /** Width of the ring in pixels. */
  thickness?: number
  variant?: keyof typeof strokes
  children?: React.ReactNode
}) {
  const gradientId = `progress-ring-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const maximum = Number.isFinite(max) && max > 0 ? max : 100
  const current =
    typeof value === "number" && Number.isFinite(value)
      ? Math.min(Math.max(value, 0), maximum)
      : null
  const ratio = current === null ? 0 : current / maximum
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  const stroke = strokes[variant] ?? `url(#${gradientId})`

  return (
    <div
      data-slot="progress-ring"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={maximum}
      aria-valuenow={current ?? undefined}
      data-state={current === null ? "indeterminate" : current === maximum ? "complete" : "loading"}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
        className={cn("-rotate-90", current === null && "animate-spin motion-reduce:animate-none")}
      >
        {variant === "brand" && (
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--brand-orange)" />
              <stop offset="100%" stopColor="var(--brand-blue)" />
            </linearGradient>
          </defs>
        )}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={thickness}
          className="stroke-muted"
        />
        <circle
          data-slot="progress-ring-indicator"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - (current === null ? 0.25 : ratio))}
          opacity={current === 0 ? 0 : 1}
          className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
        />
      </svg>
      <div
        data-slot="progress-ring-label"
        className="absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        {children ??
          (current !== null && (
            <span
              className="font-heading font-bold tabular-nums"
              style={{ fontSize: Math.max(12, size * 0.22) }}
            >
              {Math.round(ratio * 100)}%
            </span>
          ))}
      </div>
    </div>
  )
}

export { ProgressRing }
