"use client"

import * as React from "react"

import { DatePicker, DateRangePicker } from "@/components/ui/date-picker"
import { Label } from "@/components/ui/label"

const presets = [
  { label: "First week", range: { from: new Date(2026, 10, 1), to: new Date(2026, 10, 7) } },
  { label: "All November", range: { from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) } },
  { label: "Last quarter", range: { from: new Date(2026, 6, 1), to: new Date(2026, 8, 30) } },
]

export default function DatePickerDemo() {
  const dueId = React.useId()
  const periodId = React.useId()

  return (
    <div className="grid w-full max-w-sm gap-5">
      <div className="grid gap-2">
        <Label htmlFor={dueId}>Due date</Label>
        <DatePicker id={dueId} name="due" defaultMonth={new Date(2026, 11, 1)} min={new Date(2026, 11, 1)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={periodId}>Report period</Label>
        <DateRangePicker id={periodId} name="period" defaultValue={presets[0].range} presets={presets} />
      </div>
    </div>
  )
}
