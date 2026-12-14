"use client"

import * as React from "react"
import { Calendar as CalendarIcon } from "apen-icons"

import { cn } from "@/lib/utils"
import { Calendar, type CalendarProps, type DateRange } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type CalendarOptions = Pick<
  CalendarProps,
  | "defaultMonth"
  | "numberOfMonths"
  | "min"
  | "max"
  | "disabledDate"
  | "weekStartsOn"
  | "captionLayout"
  | "locale"
>

type TriggerProps = Omit<
  React.ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "type"
>

/** YYYY-MM-DD in local time, the format native date inputs submit. */
function toISODate(date?: Date) {
  if (!date) return ""
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

function DatePickerTrigger({
  className,
  children,
  isEmpty,
  ...props
}: React.ComponentProps<"button"> & { isEmpty: boolean }) {
  return (
    <PopoverTrigger asChild>
      <button
        type="button"
        data-slot="date-picker-trigger"
        data-placeholder={isEmpty ? "" : undefined}
        className={cn(
          "flex h-10 w-full min-w-0 items-center gap-2.5 rounded-full border border-input bg-card px-4 text-left text-sm transition-[color,box-shadow,border-color] outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[placeholder]:text-muted-foreground",
          className
        )}
        {...props}
      >
        <CalendarIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate">{children}</span>
      </button>
    </PopoverTrigger>
  )
}

function DatePickerContent({
  label,
  className,
  ...props
}: React.ComponentProps<typeof PopoverContent> & { label: string }) {
  return (
    <PopoverContent
      align="start"
      sideOffset={6}
      aria-label={label}
      onOpenAutoFocus={(event) => {
        // Start on the selected day instead of the previous month button.
        const day = (event.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>(
          '[data-slot="calendar-day"][tabindex="0"]'
        )
        if (!day) return
        event.preventDefault()
        day.focus()
      }}
      className={cn("w-auto p-4", className)}
      {...props}
    />
  )
}

function DatePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  placeholder = "Pick a date",
  formatOptions = { dateStyle: "medium" },
  name,
  defaultMonth,
  numberOfMonths,
  min,
  max,
  disabledDate,
  weekStartsOn,
  captionLayout,
  locale = "en-US",
  ...props
}: TriggerProps &
  CalendarOptions & {
    /** Pass null when the controlled value is empty. */
    value?: Date | null
    defaultValue?: Date
    onValueChange?: (date: Date) => void
    placeholder?: string
    formatOptions?: Intl.DateTimeFormatOptions
  }) {
  const [open, setOpen] = React.useState(false)
  const [internal, setInternal] = React.useState<Date | undefined>(defaultValue)
  const value = valueProp === undefined ? internal : (valueProp ?? undefined)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <DatePickerTrigger isEmpty={!value} {...props}>
        {value ? value.toLocaleDateString(locale, formatOptions) : placeholder}
      </DatePickerTrigger>
      {name && <input type="hidden" name={name} value={toISODate(value)} />}
      <DatePickerContent label={placeholder}>
        <Calendar
          selected={value}
          onSelect={(date) => {
            if (valueProp === undefined) setInternal(date)
            onValueChange?.(date)
            setOpen(false)
          }}
          defaultMonth={value ?? defaultMonth}
          {...{ numberOfMonths, min, max, disabledDate, weekStartsOn, captionLayout, locale }}
        />
      </DatePickerContent>
    </Popover>
  )
}

type DateRangePreset = { label: string; range: DateRange }

function DateRangePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  presets,
  placeholder = "Pick a date range",
  formatOptions = { dateStyle: "medium" },
  name,
  defaultMonth,
  numberOfMonths = 2,
  min,
  max,
  disabledDate,
  weekStartsOn,
  captionLayout,
  locale = "en-US",
  ...props
}: TriggerProps &
  CalendarOptions & {
    value?: DateRange
    defaultValue?: DateRange
    /** Called with { from } after the first click and { from, to } after the second. */
    onValueChange?: (range: DateRange) => void
    /** Shortcuts listed beside the calendar, like "Last 7 days". */
    presets?: readonly DateRangePreset[]
    placeholder?: string
    formatOptions?: Intl.DateTimeFormatOptions
  }) {
  const [open, setOpen] = React.useState(false)
  const [internal, setInternal] = React.useState<DateRange>(defaultValue ?? {})
  const value = valueProp ?? internal
  const format = (date: Date) => date.toLocaleDateString(locale, formatOptions)

  const commit = (range: DateRange) => {
    if (valueProp === undefined) setInternal(range)
    onValueChange?.(range)
    if (range.from && range.to) setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <DatePickerTrigger isEmpty={!value.from} {...props}>
        {value.from ? `${format(value.from)} – ${value.to ? format(value.to) : "…"}` : placeholder}
      </DatePickerTrigger>
      {name && (
        <>
          <input type="hidden" name={`${name}-from`} value={toISODate(value.from)} />
          <input type="hidden" name={`${name}-to`} value={toISODate(value.to)} />
        </>
      )}
      <DatePickerContent label={placeholder}>
        <div className="flex flex-col gap-4 sm:flex-row">
          {presets && presets.length > 0 && (
            <div
              data-slot="date-picker-presets"
              className="flex flex-wrap gap-1 sm:w-36 sm:flex-col sm:border-r sm:pr-4"
            >
              {presets.map((preset) => {
                const isActive =
                  toISODate(preset.range.from) === toISODate(value.from) &&
                  toISODate(preset.range.to) === toISODate(value.to)
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => commit(preset.range)}
                    className="h-9 rounded-full px-3 text-left text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25 aria-pressed:bg-primary/10 aria-pressed:font-semibold aria-pressed:text-primary"
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          )}
          <Calendar
            mode="range"
            selected={value}
            onSelect={commit}
            defaultMonth={value.from ?? defaultMonth}
            className="mx-auto"
            {...{ numberOfMonths, min, max, disabledDate, weekStartsOn, captionLayout, locale }}
          />
        </div>
      </DatePickerContent>
    </Popover>
  )
}

export { DatePicker, DateRangePicker, type DateRangePreset }
