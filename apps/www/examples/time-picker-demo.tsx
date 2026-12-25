"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { TimePicker } from "@/components/ui/time-picker"

export default function TimePickerDemo() {
  const [start, setStart] = React.useState("09:30")

  return (
    <div className="grid w-full max-w-xs gap-5">
      <div className="grid gap-2">
        <Label htmlFor="start">Meeting starts</Label>
        <TimePicker id="start" name="start" value={start} onValueChange={setStart} min="08:00" max="18:00" minuteStep={15} />
        <p className="text-xs text-muted-foreground">Between 8 AM and 6 PM, in steps of 15 minutes.</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="report">Daily report</Label>
        <TimePicker id="report" name="report" hourCycle={24} />
      </div>
    </div>
  )
}
