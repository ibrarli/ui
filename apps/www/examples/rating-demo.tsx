"use client"

import * as React from "react"

import { Rating } from "@/components/ui/rating"

const words = ["No rating", "Poor", "Fair", "Good", "Very good", "Excellent"]

export default function RatingDemo() {
  const [value, setValue] = React.useState(4)

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <p id="rating-label" className="text-sm font-semibold">
          How was your onboarding call?
        </p>
        <Rating aria-labelledby="rating-label" value={value} onValueChange={setValue} size="lg" />
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {words[value]}
        </p>
      </div>
      <div className="flex items-center gap-2 rounded-full bg-card px-4 py-2 shadow-soft">
        <Rating readOnly value={4.6} size="sm" />
        <span className="text-sm font-semibold tabular-nums">4.6</span>
        <span className="text-xs text-muted-foreground">from 212 reviews</span>
      </div>
    </div>
  )
}
