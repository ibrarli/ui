"use client"

import * as React from "react"
import { Star } from "apen-icons"

import { cn } from "@/lib/utils"

const sizes = {
  sm: "[&_svg]:size-4",
  default: "[&_svg]:size-5",
  lg: "[&_svg]:size-7",
}

// Amber mixed with the text colour stays visible against both themes (3:1 or better for graphics).
const filled = "fill-current text-[color:color-mix(in_oklab,var(--warning)_80%,var(--foreground))]"
const empty = "text-muted-foreground/45"

/**
 * Stars to pick a score, built on native radio buttons, so arrow keys and forms work as usual.
 * With `readOnly` it shows a score, fractions included, and reads as "Rated 4.5 out of 5".
 */
function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  readOnly = false,
  disabled = false,
  allowClear = true,
  size = "default",
  name,
  className,
  getLabel = (value, max) => `${value} of ${max} stars`,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  max?: number
  readOnly?: boolean
  disabled?: boolean
  /** Choosing the current score again clears it. */
  allowClear?: boolean
  size?: keyof typeof sizes
  name?: string
  getLabel?: (value: number, max: number) => string
}) {
  const [internal, setInternal] = React.useState(defaultValue)
  const [hovered, setHovered] = React.useState<number | null>(null)
  const generatedName = React.useId()
  const value = valueProp ?? internal
  const stars = Array.from({ length: max }, (_, index) => index + 1)

  if (readOnly) {
    return (
      <div
        data-slot="rating"
        data-readonly=""
        role="img"
        aria-label={`Rated ${Math.round(value * 10) / 10} out of ${max}`}
        className={cn("inline-flex items-center gap-0.5", sizes[size], className)}
        {...props}
      >
        {stars.map((star) => {
          const fill = Math.min(Math.max(value - star + 1, 0), 1)
          return (
            <span key={star} className="relative inline-flex" aria-hidden="true">
              <Star className={empty} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={filled} />
              </span>
            </span>
          )
        })}
      </div>
    )
  }

  const shown = hovered ?? value

  const select = (next: number) => {
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
  }

  return (
    <div
      data-slot="rating"
      role="radiogroup"
      aria-disabled={disabled || undefined}
      onPointerLeave={() => setHovered(null)}
      className={cn(
        "inline-flex items-center",
        disabled && "pointer-events-none opacity-50",
        sizes[size],
        className
      )}
      {...props}
    >
      {stars.map((star) => (
        <label
          key={star}
          data-slot="rating-item"
          data-filled={star <= shown || undefined}
          onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(star)}
          className="relative flex cursor-pointer items-center justify-center rounded-full p-0.5 transition-transform has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/25 active:scale-90 motion-reduce:transition-none"
        >
          <input
            type="radio"
            name={name ?? generatedName}
            value={star}
            checked={value === star}
            disabled={disabled}
            aria-label={getLabel(star, max)}
            onChange={() => select(star)}
            onClick={() => {
              if (allowClear && value === star) select(0)
            }}
            className="sr-only"
          />
          <Star className={cn("transition-colors duration-150", star <= shown ? filled : empty)} />
        </label>
      ))}
    </div>
  )
}

export { Rating }
