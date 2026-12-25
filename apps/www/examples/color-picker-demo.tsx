"use client"

import * as React from "react"

import { ColorPicker, ColorPickerPanel } from "@/components/ui/color-picker"
import { Label } from "@/components/ui/label"

const swatches = ["#f15a29", "#f59e0b", "#16a34a", "#00aeef", "#7c3aed", "#d6408f", "#111827"]

export default function ColorPickerDemo() {
  const [color, setColor] = React.useState("#7c3aed")

  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-8">
      <div className="rounded-3xl bg-card p-5 shadow-soft">
        <ColorPickerPanel value={color} onValueChange={setColor} swatches={swatches} />
      </div>
      <div className="grid w-full max-w-44 gap-2">
        <Label htmlFor="accent">Accent colour</Label>
        <ColorPicker id="accent" name="accent" value={color} onValueChange={setColor} swatches={swatches} />
        <p className="text-xs text-muted-foreground">Both controls share one value.</p>
      </div>
    </div>
  )
}
