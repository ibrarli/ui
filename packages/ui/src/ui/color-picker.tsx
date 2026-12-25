"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/** Hue 0–360, saturation and brightness 0–100. */
type HSV = { h: number; s: number; v: number }

/** "#abc", "abc" and "#aabbcc" become "#aabbcc"; anything else is null. */
function normalizeHex(text: string) {
  const digits = text.trim().replace(/^#/, "").toLowerCase()
  if (/^[0-9a-f]{3}$/.test(digits)) return `#${[...digits].map((digit) => digit + digit).join("")}`
  return /^[0-9a-f]{6}$/.test(digits) ? `#${digits}` : null
}

function hexToHsv(hex: string): HSV {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const range = max - Math.min(r, g, b)
  let h = 0
  if (range > 0) {
    if (max === r) h = ((g - b) / range + 6) % 6
    else if (max === g) h = (b - r) / range + 2
    else h = (r - g) / range + 4
  }
  return { h: h * 60, s: max === 0 ? 0 : (range / max) * 100, v: max * 100 }
}

function hsvToHex({ h, s, v }: HSV) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    const value = (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)))
    return Math.round(value * 255).toString(16).padStart(2, "0")
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 100)

const thumb =
  "[&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-(--hue) [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-(--hue) [&::-moz-range-thumb]:shadow-md"

/** The colour area, hue slider, hex field and swatches, without a popover. */
function ColorPickerPanel({
  value: valueProp,
  defaultValue = "#f15a29",
  onValueChange,
  swatches,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** A hex colour such as "#f15a29". */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Hex colours to offer below the field. */
  swatches?: readonly string[]
}) {
  const [internal, setInternal] = React.useState(defaultValue)
  const hex = normalizeHex(valueProp ?? internal) ?? "#000000"
  const [picked, setPicked] = React.useState<HSV>(() => hexToHsv(hex))
  const [draft, setDraft] = React.useState<string | null>(null)
  // Greys have no hue of their own, so keep the picked one for as long as it still gives this colour.
  const hsv = hsvToHex(picked) === hex ? picked : hexToHsv(hex)
  const invalid = draft !== null && normalizeHex(draft) === null

  const pick = (next: HSV) => {
    const nextHex = hsvToHex(next)
    setPicked(next)
    setDraft(null)
    if (nextHex === hex) return
    if (valueProp === undefined) setInternal(nextHex)
    onValueChange?.(nextHex)
  }

  const pickHex = (text: string) => {
    const next = normalizeHex(text)
    setDraft(null)
    if (next && next !== hex) pick(hexToHsv(next))
  }

  const pickAt = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    pick({
      h: hsv.h,
      s: clamp(((event.clientX - box.left) / box.width) * 100),
      v: clamp(100 - ((event.clientY - box.top) / box.height) * 100),
    })
  }

  return (
    <div data-slot="color-picker-panel" className={cn("flex w-60 max-w-full flex-col gap-3.5", className)} {...props}>
      <div
        data-slot="color-picker-area"
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.s)}
        aria-valuetext={`Saturation ${Math.round(hsv.s)}%, brightness ${Math.round(hsv.v)}%`}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          pickAt(event)
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) pickAt(event)
        }}
        onKeyDown={(event) => {
          const amount = event.shiftKey ? 10 : 1
          const moves: Record<string, [number, number]> = {
            ArrowLeft: [-amount, 0],
            ArrowRight: [amount, 0],
            ArrowUp: [0, amount],
            ArrowDown: [0, -amount],
          }
          const move = moves[event.key]
          if (!move) return
          event.preventDefault()
          pick({ h: hsv.h, s: clamp(hsv.s + move[0]), v: clamp(hsv.v + move[1]) })
        }}
        className="relative h-36 w-full cursor-crosshair touch-none rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-ring/35"
        style={{
          backgroundColor: `hsl(${hsv.h} 100% 50%)`,
          backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-md"
          style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, backgroundColor: hex }}
        />
      </div>
      <input
        type="range"
        data-slot="color-picker-hue"
        aria-label="Hue"
        min={0}
        max={359}
        value={Math.min(Math.round(hsv.h), 359)}
        aria-valuetext={`${Math.round(hsv.h)}°`}
        onChange={(event) => pick({ ...hsv, h: Number(event.target.value) })}
        className={cn(
          "h-3.5 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/35",
          thumb
        )}
        style={
          {
            "--hue": `hsl(${hsv.h} 100% 50%)`,
            backgroundImage: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
          } as React.CSSProperties
        }
      />
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-9 shrink-0 rounded-full border shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]"
          style={{ backgroundColor: hex }}
        />
        <input
          type="text"
          data-slot="color-picker-hex"
          aria-label="Hex colour"
          aria-invalid={invalid || undefined}
          spellCheck={false}
          autoComplete="off"
          value={draft ?? hex.toUpperCase()}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => draft !== null && pickHex(draft)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return
            event.preventDefault()
            if (draft !== null && !invalid) pickHex(draft)
          }}
          className="h-9 w-full min-w-0 rounded-full border border-input bg-card px-3.5 font-mono text-sm uppercase transition-[color,box-shadow,border-color] outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15 aria-invalid:border-destructive aria-invalid:ring-destructive/15"
        />
      </div>
      {swatches && swatches.length > 0 && (
        <div role="group" aria-label="Swatches" className="flex flex-wrap gap-2">
          {swatches.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={swatch.toUpperCase()}
              aria-pressed={normalizeHex(swatch) === hex}
              onClick={() => pickHex(swatch)}
              className="size-6 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] ring-offset-2 ring-offset-popover transition-transform outline-none hover:scale-110 focus-visible:ring-4 focus-visible:ring-ring/50 aria-pressed:ring-2 aria-pressed:ring-foreground motion-reduce:transition-none"
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/** A field that shows the colour and opens the panel. Values are hex colours such as "#f15a29". */
function ColorPicker({
  value: valueProp,
  defaultValue = "#f15a29",
  onValueChange,
  swatches,
  name,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children" | "type"> &
  Pick<React.ComponentProps<typeof ColorPickerPanel>, "value" | "defaultValue" | "onValueChange" | "swatches">) {
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="color-picker-trigger"
          className={cn(
            "flex h-10 w-full min-w-0 items-center gap-2.5 rounded-full border border-input bg-card pr-4 pl-2 text-left text-sm transition-[color,box-shadow,border-color] outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
            className
          )}
          {...props}
        >
          <span
            aria-hidden="true"
            className="size-6 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]"
            style={{ backgroundColor: value }}
          />
          <span className="truncate font-mono uppercase">{value}</span>
        </button>
      </PopoverTrigger>
      {name && <input type="hidden" name={name} value={value} />}
      <PopoverContent align="start" sideOffset={6} aria-label="Pick a colour" className="w-auto p-4">
        <ColorPickerPanel
          value={value}
          swatches={swatches}
          onValueChange={(next) => {
            if (valueProp === undefined) setInternal(next)
            onValueChange?.(next)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export { ColorPicker, ColorPickerPanel }
