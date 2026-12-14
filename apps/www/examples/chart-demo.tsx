"use client"

import * as React from "react"

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AreaChart, BarChart, DonutChart, Sparkline } from "@/components/ui/chart"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const revenue = [
  { month: "Jan", subscriptions: 18200, services: 9400 },
  { month: "Feb", subscriptions: 21400, services: 8800 },
  { month: "Mar", subscriptions: 20100, services: 11200 },
  { month: "Apr", subscriptions: 25600, services: 10400 },
  { month: "May", subscriptions: 28900, services: 12600 },
  { month: "Jun", subscriptions: 27300, services: 14800 },
  { month: "Jul", subscriptions: 33100, services: 13900 },
  { month: "Aug", subscriptions: 36400, services: 15200 },
]

const signups = [
  { day: "Mon", web: 42, mobile: 31, api: 8 },
  { day: "Tue", web: 51, mobile: 36, api: 12 },
  { day: "Wed", web: 48, mobile: 44, api: 9 },
  { day: "Thu", web: 63, mobile: 41, api: 15 },
  { day: "Fri", web: 57, mobile: 52, api: 11 },
]

const plans = [
  { label: "Enterprise", value: 18400 },
  { label: "Growth", value: 12900 },
  { label: "Starter", value: 5100 },
]

const dollars = (value: number) => `$${value.toLocaleString("en-US")}`

export default function ChartDemo() {
  const [view, setView] = React.useState<"chart" | "table">("chart")

  return (
    <div className="grid w-full min-w-0 gap-4 xl:grid-cols-2">
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Revenue</CardTitle>
          <CardDescription>By source, this year</CardDescription>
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
            label="Revenue by source"
            data={revenue}
            index="month"
            series={[
              { key: "subscriptions", label: "Subscriptions" },
              { key: "services", label: "Services" },
            ]}
            formatValue={dollars}
            formatTick={(value) => `$${value / 1000}K`}
            view={view}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sign-ups</CardTitle>
          <CardDescription>By platform, this week</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChart
            stacked
            label="Sign-ups by platform"
            data={signups}
            index="day"
            series={[
              { key: "web", label: "Web" },
              { key: "mobile", label: "Mobile" },
              { key: "api", label: "API" },
            ]}
            height={220}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plans</CardTitle>
          <CardDescription>Share of monthly revenue</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <DonutChart label="Monthly revenue by plan" data={plans} formatValue={dollars} size={160} />
          <div className="flex items-center gap-4 rounded-2xl bg-background px-4 py-3">
            <div className="shrink-0 text-sm">
              <p className="font-semibold">Active users</p>
              <p className="text-muted-foreground">2,184 today</p>
            </div>
            <Sparkline data={[12, 14, 13, 17, 16, 19, 18, 22, 21, 26]} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
