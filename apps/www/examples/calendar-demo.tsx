"use client"

import * as React from "react"

import { Calendar, type DateRange } from "@/components/ui/calendar"

export default function CalendarDemo() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 10))
  const [range, setRange] = React.useState<DateRange>({
    from: new Date(2026, 11, 8),
    to: new Date(2026, 11, 17),
  })

  return (
    <div className="flex flex-wrap items-start justify-center gap-5">
      <div className="rounded-3xl bg-card p-4 shadow-soft">
        <Calendar aria-label="Delivery date" selected={date} onSelect={setDate} captionLayout="dropdown" />
      </div>
      <div className="rounded-3xl bg-card p-4 shadow-soft">
        <Calendar
          aria-label="Booking dates"
          mode="range"
          weekStartsOn={1}
          selected={range}
          onSelect={setRange}
          disabledDate={(day) => day.getDay() === 0}
        />
      </div>
    </div>
  )
}
