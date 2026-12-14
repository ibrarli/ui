"use client"

import * as React from "react"

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AreaChart } from "@/components/ui/chart"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const revenue = [
  { month: "Jan", current: 24100, previous: 18300 },
  { month: "Feb", current: 28400, previous: 19100 },
  { month: "Mar", current: 26900, previous: 21800 },
  { month: "Apr", current: 31200, previous: 20900 },
  { month: "May", current: 34800, previous: 23600 },
  { month: "Jun", current: 33100, previous: 25200 },
  { month: "Jul", current: 38600, previous: 24700 },
  { month: "Aug", current: 37900, previous: 27300 },
  { month: "Sep", current: 42960, previous: 29800 },
  { month: "Oct", current: 48290, previous: 31400 },
]

export function RevenueCard({ className }: { className?: string }) {
  const [view, setView] = React.useState<"chart" | "table">("chart")

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Revenue</CardTitle>
        <CardDescription>Monthly recurring revenue</CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            size="sm"
            value={view}
            onValueChange={(value) => value && setView(value as typeof view)}
            aria-label="Revenue view"
          >
            <ToggleGroupItem value="chart">Chart</ToggleGroupItem>
            <ToggleGroupItem value="table">Table</ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent>
        <AreaChart
          label="Monthly recurring revenue, 2026 and 2025"
          data={revenue}
          index="month"
          series={[
            { key: "current", label: "2026" },
            { key: "previous", label: "2025" },
          ]}
          formatValue={(value) => `$${value.toLocaleString("en-US")}`}
          formatTick={(value) => `$${value / 1000}K`}
          view={view}
        />
      </CardContent>
    </Card>
  )
}
