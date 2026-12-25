"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type HeatmapDay = {
  /** YYYY-MM-DD */
  date: string
  value: number
}

const DAY = 86_400_000
// Days are counted in UTC, so a change to summer time never skips or repeats one.
const toDay = (date: string) => Math.floor(Date.parse(`${date}T00:00:00Z`) / DAY)
const toDate = (day: number) => new Date(day * DAY)
const toISO = (day: number) => toDate(day).toISOString().slice(0, 10)

// How much of the colour each level shows over the empty cell.
const strengths = [0, 30, 52, 76, 100]

/**
 * A square for every day, darker for higher values: activity, orders or sign-ups over months. Point at a day or
 * move with the arrow keys to read it. Name it with `label`; it ends on the last day in `data` unless you set `endDate`.
 */
function Heatmap({
  label,
  data,
  weeks = 26,
  endDate,
  max: maxProp,
  color = "var(--primary)",
  weekStartsOn = 1,
  locale = "en-US",
  formatValue = (value) => value.toLocaleString("en-US"),
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "color"> & {
  label: string
  data: HeatmapDay[]
  weeks?: number
  /** The last day to show, as YYYY-MM-DD. */
  endDate?: string
  /** The value that gets the strongest colour. Defaults to the highest one shown. */
  max?: number
  color?: string
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: string
  /** How a value reads, for example `(value) => value + " orders"`. */
  formatValue?: (value: number) => string
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const tableRef = React.useRef<HTMLTableElement>(null)
  const [focused, setFocused] = React.useState<number | null>(null)
  const [reading, setReading] = React.useState<number | null>(null)

  // On a narrow screen, start at the most recent weeks.
  React.useEffect(() => {
    const box = scrollRef.current
    if (box) box.scrollLeft = box.scrollWidth
  }, [weeks])

  const lastData = data.reduce((latest, day) => (day.date > latest ? day.date : latest), "")
  const last = toDay(endDate ?? (lastData || "1970-01-01"))
  const lastRow = (toDate(last).getUTCDay() - weekStartsOn + 7) % 7
  const first = last - lastRow - (weeks - 1) * 7
  const values = new Map(data.map((day) => [toDay(day.date), day.value]))
  const shown = [...values].filter(([day]) => day >= first && day <= last).map(([, value]) => value)
  const max = maxProp ?? Math.max(...shown, 0)
  const total = shown.reduce((sum, value) => sum + value, 0)
  const tabStop = focused !== null && focused >= first && focused <= last ? focused : last

  const format = (day: number, options: Intl.DateTimeFormatOptions) =>
    toDate(day).toLocaleDateString(locale, { timeZone: "UTC", ...options })
  const read = (day: number) =>
    `${formatValue(values.get(day) ?? 0)} on ${format(day, { month: "short", day: "numeric", year: "numeric" })}`
  const levelOf = (value: number) => (value <= 0 || max <= 0 ? 0 : Math.min(Math.ceil((value / max) * 4), 4))
  const fill = (level: number) => `color-mix(in oklab, ${color} ${strengths[level]}%, var(--muted))`

  // Consecutive weeks that start in the same month share one heading.
  const months: { day: number; span: number }[] = []
  for (let week = 0; week < weeks; week++) {
    const day = first + week * 7
    const current = months[months.length - 1]
    if (current && toDate(current.day).getUTCMonth() === toDate(day).getUTCMonth()) current.span++
    else months.push({ day, span: 1 })
  }

  const handleKeyDown = (event: React.KeyboardEvent, day: number) => {
    const row = (day - first) % 7
    const target: Record<string, number> = {
      ArrowLeft: day - 7,
      ArrowRight: day + 7,
      ArrowUp: row === 0 ? day : day - 1,
      ArrowDown: row === 6 ? day : day + 1,
      Home: first + row,
      End: last - ((((last - first) % 7) - row + 7) % 7),
    }
    if (!(event.key in target)) return
    event.preventDefault()
    const next = target[event.key]
    if (next < first || next > last) return
    tableRef.current?.querySelector<HTMLElement>(`[data-date="${toISO(next)}"]`)?.focus()
  }

  return (
    <div data-slot="heatmap" className={cn("flex w-full min-w-0 flex-col gap-3", className)} {...props}>
      <div ref={scrollRef} className="scrollbar-soft -m-1 overflow-x-auto p-1 pb-2">
        <table
          ref={tableRef}
          role="grid"
          aria-label={label}
          aria-readonly="true"
          onPointerLeave={() => setReading(null)}
          className="border-separate border-spacing-[3px] text-xs text-muted-foreground"
        >
          <thead>
            <tr>
              <td className="w-8" />
              {months.map((month) => (
                <th key={month.day} scope="colgroup" colSpan={month.span} className="h-5 p-0 text-left font-medium">
                  {/* A month with a single week has no room for its name. */}
                  <span className={cn("block w-0 whitespace-nowrap", month.span < 2 && "sr-only")}>
                    {format(month.day, { month: "short" })}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 7 }, (_, row) => (
              <tr key={row}>
                <th scope="row" className="h-3.5 p-0 pr-2 text-left leading-none font-medium">
                  <span className={cn(row % 2 === 1 && "sr-only")}>{format(first + row, { weekday: "short" })}</span>
                </th>
                {Array.from({ length: weeks }, (_, week) => {
                  const day = first + week * 7 + row
                  if (day > last) return <td key={day} />
                  const level = levelOf(values.get(day) ?? 0)
                  return (
                    <td
                      key={day}
                      role="gridcell"
                      data-slot="heatmap-day"
                      data-date={toISO(day)}
                      data-level={level}
                      aria-label={read(day)}
                      tabIndex={day === tabStop ? 0 : -1}
                      onFocus={() => {
                        setFocused(day)
                        setReading(day)
                      }}
                      onBlur={() => setReading(null)}
                      onPointerEnter={() => setReading(day)}
                      onKeyDown={(event) => handleKeyDown(event, day)}
                      className="size-3.5 min-w-3.5 rounded-[4px] p-0 outline-none hover:ring-2 hover:ring-foreground/40 focus-visible:ring-2 focus-visible:ring-foreground"
                      style={{ backgroundColor: fill(level) }}
                    />
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span data-slot="heatmap-reading" className="font-medium tabular-nums">
          {reading === null ? `${formatValue(total)} in ${weeks} weeks` : read(reading)}
        </span>
        <span aria-hidden="true" className="flex items-center gap-1">
          <span className="mr-1">Less</span>
          {strengths.map((strength, level) => (
            <span key={strength} className="size-3 rounded-[4px]" style={{ backgroundColor: fill(level) }} />
          ))}
          <span className="ml-1">More</span>
        </span>
      </div>
    </div>
  )
}

export { Heatmap, type HeatmapDay }
