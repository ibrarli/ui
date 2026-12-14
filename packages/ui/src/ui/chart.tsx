"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// The fallbacks keep charts coloured in projects set up before the chart tokens existed.
// Fixed order, never cycled: neighbouring colours stay distinct for colour-blind readers.
const CHART_COLORS = [
  "var(--chart-1, #f15a29)",
  "var(--chart-2, #0090c9)",
  "var(--chart-3, #7c3aed)",
  "var(--chart-4, #16a34a)",
  "var(--chart-5, #d6408f)",
]
const OTHER_COLOR = "var(--muted-foreground)"

const MARGIN = { top: 10, right: 8, bottom: 26 }
const MAX_BAR_WIDTH = 24
const BAR_GAP = 2
const BAR_RADIUS = 4

type ChartSeries<T> = {
  key: keyof T & string
  label: string
  /** Any CSS colour. Defaults to the theme's chart colours, in order. */
  color?: string
}

type CartesianChartProps<T extends object> = Omit<React.ComponentProps<"div">, "children"> & {
  data: readonly T[]
  /** The key of the labels along the horizontal axis. */
  index: keyof T & string
  /** Up to five series. Combine the rest, or use more than one chart. */
  series: readonly ChartSeries<T>[]
  /** Describes the chart for screen readers. */
  label: string
  height?: number
  /** Formats values in the tooltip and the table. */
  formatValue?: (value: number) => string
  /** Formats the vertical axis. Large numbers are shortened by default. */
  formatTick?: (value: number) => string
  /** "table" shows the same numbers as a table. */
  view?: "chart" | "table"
  locale?: string
}

function seriesColor(color: string | undefined, index: number) {
  return color ?? CHART_COLORS[index] ?? OTHER_COLOR
}

function toNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

/** Round axis steps (1, 2, 2.5, 5, 10...) that cover the data and always include zero. */
function niceTicks(min: number, max: number, count: number) {
  const low = Math.min(0, min)
  const high = Math.max(0, max)
  const rawStep = (high - low || 1) / count
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const step = ([1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= rawStep) ?? 10) * magnitude
  const first = Math.floor(low / step)
  const last = Math.max(Math.ceil(high / step), first + 1)
  // toPrecision removes floating point noise like 0.30000000000000004.
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)))
}

type Point = { x: number; y: number }

/** A smooth line that never rises above or falls below the points it joins. */
function smoothPath(points: Point[]) {
  const count = points.length
  if (count < 3) return points.map(({ x, y }, i) => `${i ? "L" : "M"}${x},${y}`).join("")

  const slopes = points.slice(1).map((point, i) => (point.y - points[i].y) / (point.x - points[i].x))
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0]
    if (i === count - 1) return slopes[count - 2]
    const [before, after] = [slopes[i - 1], slopes[i]]
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })

  return points.reduce((path, point, i) => {
    if (i === 0) return `M${point.x},${point.y}`
    const previous = points[i - 1]
    const third = (point.x - previous.x) / 3
    return `${path}C${previous.x + third},${previous.y + tangents[i - 1] * third} ${point.x - third},${
      point.y - tangents[i] * third
    } ${point.x},${point.y}`
  }, "")
}

/** A bar with a rounded end and a square base. */
function barPath(x: number, width: number, base: number, end: number, rounded: boolean) {
  const height = Math.abs(end - base)
  const radius = rounded ? Math.min(BAR_RADIUS, width / 2, height) : 0
  const direction = end <= base ? 1 : -1
  const shoulder = end + radius * direction
  return `M${x},${base}V${shoulder}Q${x},${end} ${x + radius},${end}H${x + width - radius}Q${x + width},${end} ${
    x + width
  },${shoulder}V${base}Z`
}

function useElementWidth() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)

  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, width] as const
}

function CartesianChart<T extends object>({
  kind,
  stacked = false,
  data,
  index,
  series,
  label,
  height = 260,
  formatValue,
  formatTick,
  view = "chart",
  locale = "en-US",
  className,
  ...props
}: CartesianChartProps<T> & { kind: "area" | "line" | "bar"; stacked?: boolean }) {
  const [ref, width] = useElementWidth()
  const [hiddenKeys, setHiddenKeys] = React.useState<string[]>([])
  const [active, setActive] = React.useState<{ index: number; byKeyboard: boolean } | null>(null)

  // Colours are assigned before filtering, so hiding a series never recolours the others.
  const allSeries = series.map((item, i) => ({ ...item, color: seriesColor(item.color, i) }))
  const visible = allSeries.filter((item) => !hiddenKeys.includes(item.key))
  const format = formatValue ?? ((value: number) => value.toLocaleString(locale))
  const names = data.map((row) => String(row[index] ?? ""))

  const totals = data.flatMap((row) => {
    const values = visible.map((item) => toNumber(row[item.key]) ?? 0)
    if (!stacked) return values
    return [
      values.filter((value) => value > 0).reduce((sum, value) => sum + value, 0),
      values.filter((value) => value < 0).reduce((sum, value) => sum + value, 0),
    ]
  })
  const ticks = niceTicks(Math.min(0, ...totals), Math.max(0, ...totals), height < 180 ? 2 : 4)
  const [low, high] = [ticks[0], ticks[ticks.length - 1]]
  const isCompact = Math.max(Math.abs(low), high) >= 10_000
  const tickLabels = ticks.map(
    formatTick ??
      ((value) =>
        value.toLocaleString(locale, isCompact ? { notation: "compact", maximumFractionDigits: 1 } : undefined))
  )

  const left = Math.max(...tickLabels.map((text) => text.length)) * 6.5 + 12
  const plotWidth = Math.max(width - left - MARGIN.right, 0)
  const plotHeight = height - MARGIN.top - MARGIN.bottom
  const band = data.length > 0 ? plotWidth / data.length : 0
  const center = (i: number) => left + band * (i + 0.5)
  const scale = (value: number) => MARGIN.top + plotHeight * (1 - (value - low) / (high - low))
  const baseline = scale(0)

  // Skip labels that would run into each other.
  const longest = Math.max(0, ...names.map((name) => name.length)) * 6.5 + 14
  const labelStep = band > 0 ? Math.max(Math.ceil(longest / band), 1) : 1

  const activeIndex = active && active.index >= 0 && active.index < data.length ? active.index : null
  const describe = (i: number) =>
    `${names[i]}: ${visible
      .map((item) => {
        const value = toNumber(data[i][item.key])
        return `${item.label} ${value === null ? "no data" : format(value)}`
      })
      .join(", ")}`

  const handlePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (band === 0) return
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left - left
    setActive({ index: Math.min(Math.max(Math.floor(x / band), 0), data.length - 1), byKeyboard: false })
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const last = data.length - 1
    const current = activeIndex ?? last
    const targets: Record<string, number | null> = {
      ArrowLeft: Math.max(current - 1, 0),
      ArrowRight: Math.min(current + 1, last),
      Home: 0,
      End: last,
      Escape: null,
    }
    if (last < 0 || !(event.key in targets)) return
    const target = targets[event.key]
    if (target !== null) event.preventDefault()
    setActive(target === null ? null : { index: target, byKeyboard: true })
  }

  const toggleSeries = (key: string) => {
    const next = hiddenKeys.includes(key) ? hiddenKeys.filter((item) => item !== key) : [...hiddenKeys, key]
    // The last visible series stays on.
    if (next.length < series.length) setHiddenKeys(next)
  }

  const renderBars = (row: T, i: number) => {
    const columns = stacked ? 1 : visible.length
    const barWidth = Math.max(
      Math.min((band * 0.72 - BAR_GAP * (columns - 1)) / Math.max(columns, 1), MAX_BAR_WIDTH),
      1
    )
    const start = center(i) - (barWidth * columns + BAR_GAP * (columns - 1)) / 2
    const values = visible.map((item) => toNumber(row[item.key]) ?? 0)

    return visible.map((item, position) => {
      const value = values[position]
      if (value === 0) return null
      if (!stacked) {
        const x = start + position * (barWidth + BAR_GAP)
        return <path key={item.key} d={barPath(x, barWidth, baseline, scale(value), true)} fill={item.color} />
      }
      const sameSide = (other: number) => Math.sign(other) === Math.sign(value)
      const before = values.slice(0, position).filter(sameSide).reduce((sum, other) => sum + other, 0)
      const isEnd = !values.slice(position + 1).some(sameSide)
      const base = scale(before) - (before === 0 ? 0 : BAR_GAP * Math.sign(value))
      const end = scale(before + value)
      // A segment thinner than the gap still gets a sliver, so it is not lost.
      const safeEnd = value > 0 ? Math.min(end, base - 1) : Math.max(end, base + 1)
      return <path key={item.key} d={barPath(start, barWidth, base, safeEnd, isEnd)} fill={item.color} />
    })
  }

  const renderLine = (item: (typeof allSeries)[number]) => {
    // Missing values leave a gap instead of a line to zero.
    const segments: Point[][] = [[]]
    data.forEach((row, i) => {
      const value = toNumber(row[item.key])
      if (value === null) segments.push([])
      else segments[segments.length - 1].push({ x: center(i), y: scale(value) })
    })

    return (
      <g key={item.key}>
        {segments
          .filter((points) => points.length > 0)
          .map((points, i) => {
            if (points.length === 1) return <circle key={i} cx={points[0].x} cy={points[0].y} r={3} fill={item.color} />
            const path = smoothPath(points)
            return (
              <React.Fragment key={i}>
                {kind === "area" && (
                  <path
                    d={`${path}L${points[points.length - 1].x},${baseline}L${points[0].x},${baseline}Z`}
                    fill={item.color}
                    fillOpacity={0.1}
                  />
                )}
                <path
                  d={path}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </React.Fragment>
            )
          })}
      </g>
    )
  }

  return (
    <div
      data-slot="chart"
      data-kind={kind}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
      {...props}
    >
      {series.length > 1 && view === "chart" && (
        <div data-slot="chart-legend" role="group" aria-label="Series" className="flex flex-wrap gap-1">
          {allSeries.map((item) => {
            const isOn = !hiddenKeys.includes(item.key)
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={isOn}
                onClick={() => toggleSeries(item.key)}
                className="inline-flex h-7 items-center gap-2 rounded-full px-2.5 text-xs font-semibold text-foreground transition-[color,background-color,opacity] outline-none hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/25 aria-[pressed=false]:opacity-45"
              >
                <span
                  aria-hidden="true"
                  className={cn("shrink-0", kind === "line" ? "h-0.5 w-3.5 rounded-full" : "size-2.5 rounded-[3px]")}
                  style={{ background: item.color }}
                />
                {item.label}
              </button>
            )
          })}
        </div>
      )}

      {view === "chart" && (
        <div ref={ref} className="relative w-full min-w-0" style={{ height }}>
          <div
            role="img"
            aria-label={`${label}. Use the arrow keys to read the values.`}
            data-slot="chart-plot"
            tabIndex={0}
            onPointerMove={handlePointer}
            onPointerDown={handlePointer}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive((current) => current ?? { index: data.length - 1, byKeyboard: true })}
            onBlur={() => setActive(null)}
            onKeyDown={handleKeyDown}
            className="size-full touch-pan-y rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
          >
            {width > 0 && (
              <svg width={width} height={height} aria-hidden="true" className="block overflow-visible">
                {activeIndex !== null && kind === "bar" && (
                  <rect
                    x={center(activeIndex) - band / 2}
                    y={MARGIN.top}
                    width={band}
                    height={plotHeight}
                    rx={8}
                    fill="var(--muted)"
                  />
                )}
                {ticks.map((tick, i) => (
                  <g key={tick}>
                    <line
                      x1={left}
                      x2={width - MARGIN.right}
                      y1={scale(tick)}
                      y2={scale(tick)}
                      stroke={tick === 0 ? "var(--input)" : "var(--border)"}
                    />
                    <text
                      x={left - 8}
                      y={scale(tick)}
                      dy="0.32em"
                      textAnchor="end"
                      className="fill-muted-foreground text-[11px] font-medium tabular-nums"
                    >
                      {tickLabels[i]}
                    </text>
                  </g>
                ))}
                {names.map((name, i) =>
                  i % labelStep === 0 ? (
                    <text
                      key={i}
                      x={center(i)}
                      y={height - 6}
                      textAnchor="middle"
                      className="fill-muted-foreground text-[11px] font-medium"
                    >
                      {name}
                    </text>
                  ) : null
                )}
                {activeIndex !== null && kind !== "bar" && (
                  <line
                    x1={center(activeIndex)}
                    x2={center(activeIndex)}
                    y1={MARGIN.top}
                    y2={MARGIN.top + plotHeight}
                    stroke="var(--input)"
                  />
                )}
                {kind === "bar"
                  ? data.map((row, i) => <g key={i}>{renderBars(row, i)}</g>)
                  : visible.map((item) => renderLine(item))}
                {activeIndex !== null &&
                  kind !== "bar" &&
                  visible.map((item) => {
                    const value = toNumber(data[activeIndex][item.key])
                    return value === null ? null : (
                      <circle
                        key={item.key}
                        cx={center(activeIndex)}
                        cy={scale(value)}
                        r={5}
                        fill={item.color}
                        stroke="var(--card)"
                        strokeWidth={2}
                      />
                    )
                  })}
              </svg>
            )}
          </div>

          {activeIndex !== null && width > 0 && (
            <ChartTooltip
              title={names[activeIndex]}
              x={center(activeIndex)}
              containerWidth={width}
              items={visible.map((item) => {
                const value = toNumber(data[activeIndex][item.key])
                return { label: item.label, color: item.color, value: value === null ? "–" : format(value) }
              })}
            />
          )}
          <p role="status" className="sr-only">
            {active?.byKeyboard && activeIndex !== null ? describe(activeIndex) : ""}
          </p>
        </div>
      )}

      <div
        className={view === "table" ? "scrollbar-soft overflow-auto rounded-2xl" : "sr-only"}
        style={view === "table" ? { maxHeight: height } : undefined}
      >
        <table data-slot="chart-table" className="w-full text-sm">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <td className="p-2" />
              {series.map((item) => (
                <th key={item.key} scope="col" className="p-2 text-right font-semibold">
                  {item.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="border-t">
                <th scope="row" className="p-2 text-left font-medium">
                  {names[i]}
                </th>
                {series.map((item) => {
                  const value = toNumber(row[item.key])
                  return (
                    <td key={item.key} className="p-2 text-right tabular-nums">
                      {value === null ? "–" : format(value)}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ChartTooltip({
  title,
  items,
  x,
  containerWidth,
}: {
  title: string
  items: { label: string; value: string; color: string }[]
  x: number
  containerWidth: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  // Sits beside the active point, on the side with more room, and never leaves the chart.
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const { offsetWidth } = element
    const left = x > containerWidth / 2 ? x - 12 - offsetWidth : x + 12
    element.style.left = `${Math.max(Math.min(left, containerWidth - offsetWidth), 0)}px`
  })

  return (
    <div
      ref={ref}
      data-slot="chart-tooltip"
      aria-hidden="true"
      className="pointer-events-none absolute top-2 z-10 grid min-w-32 gap-1.5 rounded-2xl border bg-popover px-3.5 py-2.5 text-xs text-popover-foreground shadow-xl"
    >
      <span className="font-semibold text-muted-foreground">{title}</span>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-2 whitespace-nowrap">
          <span className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: item.color }} />
          <span className="text-sm font-bold tabular-nums">{item.value}</span>
          <span className="text-muted-foreground">{item.label}</span>
        </span>
      ))}
    </div>
  )
}

/** Change over time, with a soft fill under each line. */
function AreaChart<T extends object>(props: CartesianChartProps<T>) {
  return <CartesianChart kind="area" {...props} />
}

/** Change over time, for series that cross each other. */
function LineChart<T extends object>(props: CartesianChartProps<T>) {
  return <CartesianChart kind="line" {...props} />
}

/** Compares categories, side by side or stacked. */
function BarChart<T extends object>(props: CartesianChartProps<T> & { stacked?: boolean }) {
  return <CartesianChart kind="bar" {...props} />
}

type DonutSlice = { label: string; value: number; color?: string }

/** Parts of a whole. After five slices, the smallest are combined into "Other". */
function DonutChart({
  data,
  label,
  centerLabel = "Total",
  otherLabel = "Other",
  size = 176,
  formatValue,
  locale = "en-US",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  data: readonly DonutSlice[]
  /** Describes the chart for screen readers. */
  label: string
  centerLabel?: string
  otherLabel?: string
  size?: number
  formatValue?: (value: number) => string
  locale?: string
}) {
  const [active, setActive] = React.useState<number | null>(null)
  const format = formatValue ?? ((value: number) => value.toLocaleString(locale))

  const positive = data.filter((slice) => slice.value > 0)
  let slices = positive.map((slice, i) => ({ ...slice, color: seriesColor(slice.color, i) }))
  if (positive.length > CHART_COLORS.length) {
    const largest = new Set([...positive].sort((a, b) => b.value - a.value).slice(0, CHART_COLORS.length - 1))
    const rest = positive.filter((slice) => !largest.has(slice)).reduce((sum, slice) => sum + slice.value, 0)
    slices = positive
      .filter((slice) => largest.has(slice))
      .map((slice, i) => ({ ...slice, color: seriesColor(slice.color, i) }))
    slices.push({ label: otherLabel, value: rest, color: OTHER_COLOR })
  }

  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  const percent = (value: number) =>
    (value / total).toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 })
  const thickness = 20
  const radius = (size - thickness) / 2 - 2
  const circumference = 2 * Math.PI * radius
  const gap = slices.length > 1 ? 2 : 0
  const current = active !== null ? slices[active] : undefined

  return (
    <div
      data-slot="donut-chart"
      role="group"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-wrap items-center justify-center gap-x-8 gap-y-5", className)}
      {...props}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} aria-hidden="true" className="-rotate-90">
          {total === 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--muted)"
              strokeWidth={thickness}
            />
          )}
          {slices.map((slice, i) => {
            const before = slices.slice(0, i).reduce((sum, item) => sum + item.value, 0)
            const length = Math.max((slice.value / total) * circumference - gap, 1)
            return (
              <circle
                key={slice.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={active === i ? thickness + 4 : thickness}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-(before / total) * circumference}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                className="transition-[stroke-width] duration-150 motion-reduce:transition-none"
              />
            )
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-8 text-center">
          <span className="text-xl leading-tight font-bold">{format(current?.value ?? total)}</span>
          <span className="max-w-full truncate text-xs text-muted-foreground">{current?.label ?? centerLabel}</span>
        </div>
      </div>

      <ul data-slot="chart-legend" className="grid min-w-[min(15rem,100%)] flex-1 gap-0.5">
        {slices.map((slice, i) => (
          <li
            key={slice.label}
            data-active={active === i || undefined}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            className="flex items-center gap-2.5 rounded-full px-3 py-1.5 text-sm transition-colors data-active:bg-accent"
          >
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-[3px]"
              style={{ background: slice.color }}
            />
            <span className="min-w-0 truncate font-medium">{slice.label}</span>
            <span className="ml-auto pl-3 font-semibold tabular-nums">{format(slice.value)}</span>
            <span className="w-12 text-right text-xs text-muted-foreground tabular-nums">{percent(slice.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A small trend line for stat cards and tables. */
function Sparkline({
  data,
  label,
  color = CHART_COLORS[0],
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & {
  data: readonly number[]
  /** Describes the trend. Leave it out when nearby text already does. */
  label?: string
  color?: string
}) {
  const low = Math.min(...data)
  const spread = Math.max(...data) - low || 1
  const points = data.map((value, i) => ({
    x: data.length > 1 ? (i / (data.length - 1)) * 100 : 50,
    y: 29 - ((value - low) / spread) * 26,
  }))
  const path = smoothPath(points)

  return (
    <svg
      data-slot="sparkline"
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("h-10 w-full overflow-visible", className)}
      {...props}
    >
      {points.length > 1 && (
        <>
          <path d={`${path}L100,32L0,32Z`} fill={color} fillOpacity={0.1} />
          <path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}
    </svg>
  )
}

export {
  AreaChart,
  BarChart,
  DonutChart,
  LineChart,
  Sparkline,
  type ChartSeries,
  type DonutSlice,
}
