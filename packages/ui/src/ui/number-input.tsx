"use client"

import * as React from "react"
import { Minus, Plus } from "apen-icons"

import { cn } from "@/lib/utils"

function decimalsOf(step: number) {
  const text = String(step)
  return text.includes(".") ? text.split(".")[1].length : 0
}

/**
 * A number field with − and + buttons. Arrow keys change it by `step`, Page Up and Page Down by ten steps,
 * Home and End jump to `min` and `max`. Typed values are checked when you press Enter or leave the field.
 */
function NumberInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  formatOptions,
  locale,
  name,
  disabled,
  className,
  onFocus,
  onBlur,
  onKeyDown,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "type"> & {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  /** How the value is shown while the field is not being edited, for example as a currency. */
  formatOptions?: Intl.NumberFormatOptions
  locale?: string
  decrementLabel?: string
  incrementLabel?: string
}) {
  const [internal, setInternal] = React.useState<number | null>(defaultValue)
  const value = valueProp === undefined ? internal : valueProp
  const [draft, setDraft] = React.useState<string | null>(null)
  const [focused, setFocused] = React.useState(false)
  const decimals = decimalsOf(step)

  const formatter = React.useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 20, ...formatOptions }),
    [locale, decimals, formatOptions]
  )

  const commit = (next: number | null) => {
    const clean =
      next === null || Number.isNaN(next)
        ? null
        : Number(Math.min(Math.max(next, min), max).toFixed(decimals))
    if (valueProp === undefined) setInternal(clean)
    if (clean !== value) onValueChange?.(clean)
    setDraft(null)
  }

  const parse = (text: string) => {
    const cleaned = text.replace(/[^0-9.\-]/g, "")
    return cleaned === "" || cleaned === "-" ? null : Number(cleaned)
  }

  const stepBy = (amount: number) => {
    const base = draft !== null ? parse(draft) : value
    const start = base ?? (min > Number.NEGATIVE_INFINITY ? min : 0)
    commit(base === null ? start : start + amount)
  }

  // While editing, show the plain number so it can be typed over; otherwise the formatted one.
  const display = draft ?? (value === null ? "" : focused ? String(value) : formatter.format(value))
  const canDecrement = !disabled && (value === null || value > min)
  const canIncrement = !disabled && (value === null || value < max)

  return (
    <div
      data-slot="number-input"
      className={cn(
        "flex h-10 w-full min-w-0 items-center rounded-full border border-input bg-card p-1 transition-[color,box-shadow,border-color]",
        "focus-within:border-primary focus-within:ring-4 focus-within:ring-ring/15",
        "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-destructive/15",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={decrementLabel}
        disabled={!canDecrement}
        onClick={() => stepBy(-step)}
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"
      >
        <Minus />
      </button>
      <input
        type="text"
        inputMode={decimals > 0 || min < 0 ? "decimal" : "numeric"}
        role="spinbutton"
        aria-valuenow={value ?? undefined}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={value === null ? undefined : formatter.format(value)}
        autoComplete="off"
        disabled={disabled}
        data-slot="number-input-field"
        value={display}
        onChange={(event) => setDraft(event.target.value)}
        onFocus={(event) => {
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          if (draft !== null) commit(parse(draft))
          onBlur?.(event)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          const keys: Record<string, () => void> = {
            ArrowUp: () => stepBy(step),
            ArrowDown: () => stepBy(-step),
            PageUp: () => stepBy(step * 10),
            PageDown: () => stepBy(-step * 10),
            Home: () => Number.isFinite(min) && commit(min),
            End: () => Number.isFinite(max) && commit(max),
            Enter: () => draft !== null && commit(parse(draft)),
          }
          const action = keys[event.key]
          if (!action) return
          if (event.key !== "Enter") event.preventDefault()
          action()
        }}
        className="h-full w-full min-w-0 flex-1 bg-transparent px-1 text-center text-sm font-semibold tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground disabled:cursor-not-allowed"
        {...props}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={incrementLabel}
        disabled={!canIncrement}
        onClick={() => stepBy(step)}
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"
      >
        <Plus />
      </button>
      {name && <input type="hidden" name={name} value={value ?? ""} />}
    </div>
  )
}

export { NumberInput }
