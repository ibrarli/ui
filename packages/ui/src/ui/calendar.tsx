"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "apen-icons"

import { cn } from "@/lib/utils"

type DateRange = { from?: Date; to?: Date }

type CalendarBaseProps = Omit<React.ComponentProps<"div">, "onSelect" | "children"> & {
  /** The first month shown. Pass it with onMonthChange to control the month. */
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  numberOfMonths?: number
  /** The first and last dates that can be picked. */
  min?: Date
  max?: Date
  /** Return true for dates that cannot be picked. */
  disabledDate?: (date: Date) => boolean
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** "dropdown" adds month and year menus, for dates that are far away. */
  captionLayout?: "label" | "dropdown"
  locale?: string
}

type CalendarSingleProps = {
  mode?: "single"
  selected?: Date
  defaultSelected?: Date
  onSelect?: (date: Date) => void
}

type CalendarRangeProps = {
  mode: "range"
  selected?: DateRange
  defaultSelected?: DateRange
  onSelect?: (range: DateRange) => void
}

type CalendarProps = CalendarBaseProps & (CalendarSingleProps | CalendarRangeProps)

const WEEKS = 6

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
}

/** Keeps the day when the target month has it, so Jan 31 plus one month is Feb 28. */
function addMonths(date: Date, amount: number) {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay))
}

function monthsBetween(from: Date, to: Date) {
  return (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth()
}

function isSameDay(a?: Date, b?: Date) {
  return !!a && !!b && startOfDay(a).getTime() === startOfDay(b).getTime()
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

const subscribeToNothing = () => () => {}

/** Today is only known in the browser, so it is left out of the server HTML. */
function useTodayKey() {
  return React.useSyncExternalStore(
    subscribeToNothing,
    () => dayKey(new Date()),
    () => null
  )
}

function Calendar(props: CalendarProps) {
  const {
    mode = "single",
    selected: selectedProp,
    defaultSelected,
    onSelect,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    numberOfMonths = 1,
    min,
    max,
    disabledDate,
    weekStartsOn = 0,
    captionLayout = "label",
    locale = "en-US",
    className,
    ...rest
  } = props

  // Which type it takes follows from the mode, which TypeScript cannot see here.
  const emitSelect = onSelect as ((value: Date | DateRange) => void) | undefined

  // `selected={undefined}` still means controlled, so an empty value can be controlled too.
  const isControlled = "selected" in props
  const [internalSelected, setInternalSelected] = React.useState<Date | DateRange | undefined>(defaultSelected)
  const selected = isControlled ? selectedProp : internalSelected
  const range: DateRange =
    selected instanceof Date ? { from: selected, to: selected } : (selected ?? {})

  const [internalMonth, setInternalMonth] = React.useState(() =>
    startOfMonth(monthProp ?? defaultMonth ?? range.from ?? new Date())
  )
  const firstMonth = monthProp ? startOfMonth(monthProp) : internalMonth
  const [focusedDate, setFocusedDate] = React.useState<Date | null>(null)
  const [hoveredDate, setHoveredDate] = React.useState<Date | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const shouldFocusRef = React.useRef(false)
  const captionId = React.useId()
  const todayKey = useTodayKey()

  const minTime = min ? startOfDay(min).getTime() : -Infinity
  const maxTime = max ? startOfDay(max).getTime() : Infinity

  const isDisabled = (date: Date) =>
    date.getTime() < minTime || date.getTime() > maxTime || !!disabledDate?.(date)
  const isVisible = (date: Date) => {
    const offset = monthsBetween(firstMonth, date)
    return offset >= 0 && offset < numberOfMonths
  }

  const months = Array.from({ length: numberOfMonths }, (_, index) => addMonths(firstMonth, index))
  const canGoBack = addDays(firstMonth, -1).getTime() >= minTime
  const canGoForward = addMonths(firstMonth, numberOfMonths).getTime() <= maxTime

  // One day is reachable with Tab. The arrow keys move from there.
  const firstEnabled = () => {
    for (let index = 0; index < numberOfMonths * 31; index++) {
      const date = addDays(firstMonth, index)
      if (isVisible(date) && !isDisabled(date)) return date
    }
    return firstMonth
  }
  const today = todayKey ? startOfDay(new Date()) : null
  const tabStop =
    [focusedDate, range.from, range.to, today].find((date) => date && isVisible(date) && !isDisabled(startOfDay(date))) ??
    firstEnabled()

  const goToMonth = (month: Date) => {
    let next = startOfMonth(month)
    if (max && next > max) next = startOfMonth(max)
    if (min && monthsBetween(min, next) < 0) next = startOfMonth(min)
    if (!monthProp) setInternalMonth(next)
    onMonthChange?.(next)
  }

  React.useEffect(() => {
    if (!shouldFocusRef.current) return
    shouldFocusRef.current = false
    rootRef.current?.querySelector<HTMLElement>('[data-slot="calendar-day"][tabindex="0"]')?.focus()
  }, [focusedDate, firstMonth])

  const moveFocus = (target: Date) => {
    const clamped = new Date(Math.min(Math.max(target.getTime(), minTime), maxTime))
    shouldFocusRef.current = true
    setFocusedDate(clamped)
    const offset = monthsBetween(firstMonth, clamped)
    if (offset < 0) goToMonth(clamped)
    else if (offset >= numberOfMonths) goToMonth(addMonths(startOfMonth(clamped), 1 - numberOfMonths))
  }

  const handleKeyDown = (event: React.KeyboardEvent, date: Date) => {
    const weekday = (date.getDay() - weekStartsOn + 7) % 7
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(date, isRtl ? 1 : -1),
      ArrowRight: () => addDays(date, isRtl ? -1 : 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -weekday),
      End: () => addDays(date, 6 - weekday),
      PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(date, event.shiftKey ? 12 : 1),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    moveFocus(move())
  }

  const handleSelect = (date: Date) => {
    if (isDisabled(date)) return
    setFocusedDate(date)
    let next: Date | DateRange = date
    if (mode === "range") {
      next =
        !range.from || range.to
          ? { from: date }
          : date < range.from
            ? { from: date, to: range.from }
            : { from: range.from, to: date }
    }
    if (!isControlled) setInternalSelected(next)
    emitSelect?.(next)
  }

  // While the second date is open, the range follows the pointer.
  const previewEnd = mode === "range" && range.from && !range.to ? hoveredDate : null
  const [rangeStart, rangeEnd] = [range.from, range.to ?? previewEnd ?? range.from]
    .filter((date): date is Date => !!date)
    .map(startOfDay)
    .sort((a, b) => a.getTime() - b.getTime())

  const weekdays = Array.from({ length: 7 }, (_, index) => {
    // 2023-01-01 was a Sunday.
    const date = new Date(2023, 0, 1 + weekStartsOn + index)
    return {
      short: date.toLocaleDateString(locale, { weekday: "short" }).slice(0, 2),
      long: date.toLocaleDateString(locale, { weekday: "long" }),
    }
  })

  return (
    <div
      ref={rootRef}
      data-slot="calendar"
      data-mode={mode}
      className={cn("relative flex w-fit max-w-full flex-col gap-6 sm:flex-row", className)}
      {...rest}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-9 items-center justify-between">
        <CalendarNavButton
          aria-label="Previous month"
          disabled={!canGoBack}
          onClick={() => goToMonth(addMonths(firstMonth, -1))}
        >
          <ChevronLeft />
        </CalendarNavButton>
        <CalendarNavButton
          aria-label="Next month"
          disabled={!canGoForward}
          onClick={() => goToMonth(addMonths(firstMonth, 1))}
        >
          <ChevronRight />
        </CalendarNavButton>
      </div>

      {months.map((month, monthIndex) => {
        const label = month.toLocaleDateString(locale, { month: "long", year: "numeric" })
        const leading = (month.getDay() - weekStartsOn + 7) % 7
        const firstCell = addDays(month, -leading)

        return (
          <div key={dayKey(month)} data-slot="calendar-month" className="flex min-w-0 flex-col gap-2">
            <div className="flex h-9 items-center justify-center px-10">
              {captionLayout === "dropdown" ? (
                <CalendarCaptionMenus
                  month={month}
                  min={min}
                  max={max}
                  locale={locale}
                  onChange={(next) => goToMonth(addMonths(next, -monthIndex))}
                />
              ) : null}
              <span
                id={`${captionId}-${monthIndex}`}
                aria-live="polite"
                className={cn("font-heading text-sm font-bold", captionLayout === "dropdown" && "sr-only")}
              >
                {label}
              </span>
            </div>
            <table role="grid" aria-labelledby={`${captionId}-${monthIndex}`} className="border-collapse">
              <thead>
                <tr>
                  {weekdays.map((weekday) => (
                    <th
                      key={weekday.long}
                      scope="col"
                      abbr={weekday.long}
                      className="size-9 text-center text-xs font-semibold text-muted-foreground"
                    >
                      {weekday.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody onPointerLeave={() => setHoveredDate(null)}>
                {Array.from({ length: WEEKS }, (_, week) => (
                  <tr key={week}>
                    {Array.from({ length: 7 }, (_, weekday) => {
                      const date = addDays(firstCell, week * 7 + weekday)
                      if (date.getMonth() !== month.getMonth()) {
                        return (
                          <td key={weekday} className="p-0 pb-1">
                            <span
                              aria-hidden="true"
                              className="flex size-9 items-center justify-center text-sm text-muted-foreground/40 tabular-nums"
                            >
                              {date.getDate()}
                            </span>
                          </td>
                        )
                      }

                      const disabled = isDisabled(date)
                      const isStart = isSameDay(date, rangeStart)
                      const isEnd = isSameDay(date, rangeEnd)
                      const inRange =
                        mode === "range" && !!rangeStart && !!rangeEnd && date >= rangeStart && date <= rangeEnd
                      const isSelected = isSameDay(date, range.from) || isSameDay(date, range.to)
                      const isToday = dayKey(date) === todayKey

                      return (
                        <td
                          key={weekday}
                          role="gridcell"
                          aria-selected={isSelected || (inRange && !!range.to)}
                          className="p-0 pb-1"
                        >
                          <div
                            className={cn(
                              "flex",
                              inRange && !(isStart && isEnd) && "bg-primary/10",
                              (isStart || weekday === 0) && "rounded-l-full",
                              (isEnd || weekday === 6) && "rounded-r-full"
                            )}
                          >
                            <button
                              type="button"
                              data-slot="calendar-day"
                              data-selected={isSelected || undefined}
                              data-today={isToday || undefined}
                              aria-label={date.toLocaleDateString(locale, { dateStyle: "full" })}
                              aria-current={isToday ? "date" : undefined}
                              aria-disabled={disabled || undefined}
                              tabIndex={isSameDay(date, tabStop) ? 0 : -1}
                              onClick={() => handleSelect(date)}
                              onKeyDown={(event) => handleKeyDown(event, date)}
                              onFocus={() => setHoveredDate(date)}
                              onPointerEnter={() => setHoveredDate(date)}
                              className={cn(
                                "relative flex size-9 items-center justify-center rounded-full text-sm font-medium tabular-nums transition-colors outline-none hover:bg-accent focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-ring/25 aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/50 aria-disabled:line-through aria-disabled:hover:bg-transparent",
                                "data-today:font-bold data-today:text-primary data-today:after:absolute data-today:after:bottom-1 data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-current",
                                inRange && !isSelected && "hover:bg-primary/15",
                                isSelected &&
                                  "bg-primary font-semibold text-primary-foreground hover:bg-primary data-today:text-primary-foreground"
                              )}
                            >
                              {date.getDate()}
                            </button>
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </div>
  )
}

function CalendarNavButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="calendar-nav"
      className={cn(
        "pointer-events-auto inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25 disabled:pointer-events-none disabled:opacity-40 rtl:rotate-180 [&_svg]:size-3.5",
        className
      )}
      {...props}
    />
  )
}

function CalendarCaptionMenus({
  month,
  min,
  max,
  locale,
  onChange,
}: {
  month: Date
  min?: Date
  max?: Date
  locale: string
  onChange: (month: Date) => void
}) {
  const year = month.getFullYear()
  const firstYear = min?.getFullYear() ?? year - 100
  const lastYear = max?.getFullYear() ?? year + 10
  const years = Array.from({ length: Math.max(lastYear - firstYear + 1, 1) }, (_, index) => firstYear + index)
  const selectClassName =
    "h-8 cursor-pointer rounded-full bg-transparent px-2 font-heading text-sm font-bold transition-colors outline-none hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/25 [&>option]:bg-popover [&>option]:text-popover-foreground"

  return (
    <div className="flex items-center gap-0.5">
      <select
        aria-label="Month"
        value={month.getMonth()}
        onChange={(event) => onChange(new Date(year, Number(event.target.value), 1))}
        className={selectClassName}
      >
        {Array.from({ length: 12 }, (_, index) => (
          <option key={index} value={index}>
            {new Date(2023, index, 1).toLocaleDateString(locale, { month: "short" })}
          </option>
        ))}
      </select>
      <select
        aria-label="Year"
        value={year}
        onChange={(event) => onChange(new Date(Number(event.target.value), month.getMonth(), 1))}
        className={selectClassName}
      >
        {years.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  )
}

export { Calendar, type CalendarProps, type DateRange }
