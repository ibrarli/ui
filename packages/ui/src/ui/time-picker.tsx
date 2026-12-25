"use client"

import * as React from "react"
import { Clock } from "apen-icons"

import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const pad = (part: number) => String(part).padStart(2, "0")

/** Minutes since midnight for "HH:mm", or null when it isn't a time. */
function toMinutes(time?: string | null) {
  const match = time?.match(/^(\d{1,2}):(\d{2})/)
  if (!match) return null
  const [hours, minutes] = [Number(match[1]), Number(match[2])]
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null
}

const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

function formatTime(minutes: number, hourCycle: 12 | 24) {
  if (hourCycle === 24) return toTime(minutes)
  const hours = Math.floor(minutes / 60)
  return `${hours % 12 || 12}:${pad(minutes % 60)} ${hours < 12 ? "AM" : "PM"}`
}

type TimeOption = { value: number; label: string; disabled: boolean }

function TimeColumn({
  label,
  options,
  selected,
  onSelect,
  onDone,
}: {
  label: string
  options: TimeOption[]
  selected: number | null
  onSelect: (value: number) => void
  onDone: () => void
}) {
  const listRef = React.useRef<HTMLDivElement>(null)

  // Open with the chosen value in the middle, without scrolling the page.
  React.useEffect(() => {
    const list = listRef.current
    const option = list?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (list && option) list.scrollTop = option.offsetTop - list.clientHeight / 2 + option.offsetHeight / 2
  }, [])

  const enabled = options.filter((option) => !option.disabled)
  const tabStop = enabled.some((option) => option.value === selected) ? selected : enabled[0]?.value

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      data-slot="time-picker-column"
      onKeyDown={(event) => {
        const list = event.currentTarget
        const buttons = [...list.querySelectorAll<HTMLButtonElement>("[role=option]:not(:disabled)")]
        const index = buttons.indexOf(event.target as HTMLButtonElement)
        const go: Record<string, number> = {
          ArrowDown: (index + 1) % buttons.length,
          ArrowUp: (index - 1 + buttons.length) % buttons.length,
          Home: 0,
          End: buttons.length - 1,
        }
        if (event.key in go) {
          event.preventDefault()
          const next = buttons[go[event.key]]
          next?.focus()
          next?.click()
        } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault()
          const sibling = event.key === "ArrowRight" ? list.nextElementSibling : list.previousElementSibling
          sibling?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
        } else if (event.key === "Enter") {
          event.preventDefault()
          ;(event.target as HTMLElement).click()
          onDone()
        }
      }}
      className="scrollbar-soft relative flex max-h-56 w-16 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="option"
          aria-selected={option.value === selected}
          disabled={option.disabled}
          tabIndex={option.value === tabStop ? 0 : -1}
          onClick={() => onSelect(option.value)}
          className="flex h-9 shrink-0 items-center justify-center rounded-full text-sm font-medium tabular-nums transition-colors outline-none hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/25 disabled:pointer-events-none disabled:opacity-35 aria-selected:bg-primary aria-selected:font-semibold aria-selected:text-primary-foreground"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/**
 * Pick a time from columns of hours and minutes. Values are "HH:mm" in 24-hour time, like native time inputs,
 * whichever way they are shown. Up and Down change a column, Left and Right move between them.
 */
function TimePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  min,
  max,
  minuteStep = 5,
  hourCycle = 12,
  placeholder = "Pick a time",
  name,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children" | "type"> & {
  /** "HH:mm". Pass null when the controlled value is empty. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The earliest time, as "HH:mm". */
  min?: string
  /** The latest time, as "HH:mm". */
  max?: string
  minuteStep?: number
  hourCycle?: 12 | 24
  placeholder?: string
}) {
  const [open, setOpen] = React.useState(false)
  const [internal, setInternal] = React.useState(defaultValue)
  const time = toMinutes(valueProp === undefined ? internal : valueProp)
  const from = toMinutes(min) ?? 0
  const to = toMinutes(max) ?? 24 * 60 - 1

  const hour = time === null ? null : Math.floor(time / 60)
  const minute = time === null ? null : time % 60
  const afternoon = (hour ?? Math.floor(from / 60)) >= 12
  const step = Math.min(Math.max(Math.floor(minuteStep), 1), 60)

  const minuteValues = Array.from({ length: Math.ceil(60 / step) }, (_, index) => index * step)
  // Keep a time that falls between two steps in the list.
  if (minute !== null && !minuteValues.includes(minute)) minuteValues.push(minute)
  minuteValues.sort((a, b) => a - b)

  const fits = (minutes: number) => minutes >= from && minutes <= to
  const fitsHour = (value: number) => minuteValues.some((part) => fits(value * 60 + part))

  const select = (nextHour: number, nextMinute: number) => {
    // A new hour may leave the minutes out of range: take the nearest ones that fit.
    const minutes = minuteValues
      .filter((part) => fits(nextHour * 60 + part))
      .sort((a, b) => Math.abs(a - nextMinute) - Math.abs(b - nextMinute))[0]
    if (minutes === undefined) return
    const next = toTime(nextHour * 60 + minutes)
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
  }

  const hourValues =
    hourCycle === 24
      ? Array.from({ length: 24 }, (_, index) => index)
      : Array.from({ length: 12 }, (_, index) => index + (afternoon ? 12 : 0))
  const defaultHour = hourValues.find(fitsHour) ?? 0

  const selectPeriod = (period: number) => {
    const wanted = ((hour ?? defaultHour) % 12) + period * 12
    const candidates = Array.from({ length: 12 }, (_, index) => index + period * 12).filter(fitsHour)
    const nearest = candidates.sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0]
    if (nearest !== undefined) select(nearest, minute ?? 0)
  }

  const done = () => setOpen(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="time-picker-trigger"
          data-placeholder={time === null ? "" : undefined}
          className={cn(
            "flex h-10 w-full min-w-0 items-center gap-2.5 rounded-full border border-input bg-card px-4 text-left text-sm tabular-nums transition-[color,box-shadow,border-color] outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[placeholder]:text-muted-foreground",
            className
          )}
          {...props}
        >
          <Clock aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{time === null ? placeholder : formatTime(time, hourCycle)}</span>
        </button>
      </PopoverTrigger>
      {name && <input type="hidden" name={name} value={time === null ? "" : toTime(time)} />}
      <PopoverContent
        align="start"
        sideOffset={6}
        aria-label={placeholder}
        onOpenAutoFocus={(event) => {
          const option = (event.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>('[tabindex="0"]')
          if (!option) return
          event.preventDefault()
          option.focus({ preventScroll: true })
        }}
        className="flex w-auto gap-1 overflow-hidden p-2"
      >
        <TimeColumn
          label="Hour"
          selected={hour}
          onSelect={(next) => select(next, minute ?? 0)}
          onDone={done}
          options={hourValues.map((value) => ({
            value,
            label: hourCycle === 24 ? pad(value) : String(value % 12 || 12),
            disabled: !fitsHour(value),
          }))}
        />
        <TimeColumn
          label="Minute"
          selected={minute}
          onSelect={(next) => select(hour ?? defaultHour, next)}
          onDone={done}
          options={minuteValues.map((value) => ({
            value,
            label: pad(value),
            disabled: !fits((hour ?? defaultHour) * 60 + value),
          }))}
        />
        {hourCycle === 12 && (
          <TimeColumn
            label="AM or PM"
            selected={hour === null ? null : Number(afternoon)}
            onSelect={selectPeriod}
            onDone={done}
            options={["AM", "PM"].map((label, period) => ({
              value: period,
              label,
              disabled: !Array.from({ length: 12 }, (_, index) => index + period * 12).some(fitsHour),
            }))}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}

export { TimePicker }
