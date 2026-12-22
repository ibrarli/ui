"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { NumberInput } from "@/components/ui/number-input"

const currency = { style: "currency", currency: "USD" } as const

export default function NumberInputDemo() {
  const [seats, setSeats] = React.useState<number | null>(5)

  return (
    <div className="grid w-full max-w-xs gap-5">
      <div className="grid gap-2">
        <Label htmlFor="seats">Seats</Label>
        <NumberInput id="seats" value={seats} onValueChange={setSeats} min={1} max={50} />
        <p className="text-xs text-muted-foreground">
          {seats ?? 0} × $12 = <span className="font-semibold text-foreground">${(seats ?? 0) * 12}</span> a month
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="budget">Budget</Label>
        <NumberInput id="budget" defaultValue={2500} min={0} step={0.01} formatOptions={currency} />
      </div>
    </div>
  )
}
