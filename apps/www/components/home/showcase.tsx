"use client"

import * as React from "react"
import { Check, Mail, PieChart, User, UserPlus } from "apen-icons"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AreaChart } from "@/components/ui/chart"
import { ProgressRing } from "@/components/ui/progress-ring"
import { Rating } from "@/components/ui/rating"
import {
  StatCard,
  StatCardFooter,
  StatCardHeader,
  StatCardIcon,
  StatCardLabel,
  StatCardTrend,
  StatCardValue,
} from "@/components/ui/stat-card"
import { TagInput } from "@/components/ui/tag-input"
import {
  Timeline,
  TimelineContent,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline"
import { toast, Toaster } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const revenue = {
  "6m": [
    { month: "Mar", revenue: 25600 },
    { month: "Apr", revenue: 28900 },
    { month: "May", revenue: 27300 },
    { month: "Jun", revenue: 33100 },
    { month: "Jul", revenue: 36400 },
    { month: "Aug", revenue: 41800 },
  ],
  "12m": [
    { month: "Sep", revenue: 14100 },
    { month: "Oct", revenue: 15900 },
    { month: "Nov", revenue: 18200 },
    { month: "Dec", revenue: 17400 },
    { month: "Jan", revenue: 21400 },
    { month: "Feb", revenue: 20100 },
    { month: "Mar", revenue: 25600 },
    { month: "Apr", revenue: 28900 },
    { month: "May", revenue: 27300 },
    { month: "Jun", revenue: 33100 },
    { month: "Jul", revenue: 36400 },
    { month: "Aug", revenue: 41800 },
  ],
}

const dollars = (value: number) => `$${value.toLocaleString("en-US")}`
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

/** The home page preview: a small dashboard made only of Apen UI components, all of them working. */
export function Showcase() {
  const [range, setRange] = React.useState<"6m" | "12m">("6m")
  const [invites, setInvites] = React.useState(["amara@example.com"])
  const [sending, setSending] = React.useState(false)
  const [rating, setRating] = React.useState(4)

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
      <StatCard className="lg:col-span-4">
        <StatCardHeader>
          <StatCardLabel>Monthly revenue</StatCardLabel>
          <StatCardIcon variant="brand">
            <PieChart />
          </StatCardIcon>
        </StatCardHeader>
        <StatCardValue>$41,800</StatCardValue>
        <StatCardFooter>
          <StatCardTrend trend="up">14.8%</StatCardTrend> vs July
        </StatCardFooter>
      </StatCard>
      <StatCard className="lg:col-span-4">
        <StatCardHeader>
          <StatCardLabel>Active customers</StatCardLabel>
          <StatCardIcon variant="info">
            <User />
          </StatCardIcon>
        </StatCardHeader>
        <StatCardValue>2,184</StatCardValue>
        <StatCardFooter>
          <StatCardTrend trend="up">4.2%</StatCardTrend> vs July
        </StatCardFooter>
      </StatCard>
      <Card className="flex-row items-center gap-5 px-6 md:col-span-2 lg:col-span-4">
        <ProgressRing value={84} size={92} thickness={9} aria-label="Quarterly goal" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-heading text-lg font-bold">Quarterly goal</p>
          <p className="text-sm text-muted-foreground">$105,000 of $125,000. Three weeks to go.</p>
        </div>
      </Card>

      <Card className="gap-4 md:col-span-2 lg:col-span-8">
        <CardHeader>
          <CardTitle>Revenue</CardTitle>
          <CardDescription>Total revenue by month</CardDescription>
          <CardAction>
            <ToggleGroup
              type="single"
              value={range}
              onValueChange={(value) => value && setRange(value as "6m" | "12m")}
              aria-label="Range"
            >
              <ToggleGroupItem value="6m">6 months</ToggleGroupItem>
              <ToggleGroupItem value="12m">12 months</ToggleGroupItem>
            </ToggleGroup>
          </CardAction>
        </CardHeader>
        <CardContent>
          <AreaChart
            label="Revenue by month"
            data={revenue[range]}
            index="month"
            series={[{ key: "revenue", label: "Revenue" }]}
            formatValue={dollars}
            height={220}
          />
        </CardContent>
      </Card>

      <Card className="gap-5 md:col-span-1 lg:col-span-4">
        <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>Northwind account</CardDescription>
        </CardHeader>
        <CardContent>
          <Timeline>
            <TimelineItem className="pb-5">
              <TimelineIndicator variant="success">
                <Check />
              </TimelineIndicator>
              <TimelineContent>
                <TimelineHeader>
                  <TimelineTitle>Invoice paid</TimelineTitle>
                  <TimelineTime>09:41</TimelineTime>
                </TimelineHeader>
              </TimelineContent>
            </TimelineItem>
            <TimelineItem className="pb-5">
              <TimelineIndicator variant="info">
                <Mail />
              </TimelineIndicator>
              <TimelineContent>
                <TimelineHeader>
                  <TimelineTitle>Reminder sent</TimelineTitle>
                  <TimelineTime>Yesterday</TimelineTime>
                </TimelineHeader>
              </TimelineContent>
            </TimelineItem>
            <TimelineItem>
              <TimelineIndicator variant="primary">
                <UserPlus />
              </TimelineIndicator>
              <TimelineContent>
                <TimelineHeader>
                  <TimelineTitle>Customer added</TimelineTitle>
                  <TimelineTime>Dec 12</TimelineTime>
                </TimelineHeader>
              </TimelineContent>
            </TimelineItem>
          </Timeline>
        </CardContent>
      </Card>

      <Card className="gap-4 md:col-span-1 lg:col-span-7">
        <CardHeader>
          <CardTitle>Invite your team</CardTitle>
          <CardDescription>Press Enter after each email address.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <TagInput
            aria-label="Email addresses"
            value={invites}
            onValueChange={setInvites}
            validate={isEmail}
            placeholder="name@company.com"
            className="flex-1"
          />
          <Button
            loading={sending}
            disabled={invites.length === 0}
            onClick={() => {
              setSending(true)
              setTimeout(() => {
                setSending(false)
                toast.success(`${invites.length} ${invites.length === 1 ? "invite" : "invites"} ready`, {
                  description: "This is a demo, so no email was sent.",
                })
                setInvites([])
              }, 900)
            }}
          >
            Send invites
          </Button>
        </CardContent>
      </Card>

      <Card className="gap-4 md:col-span-2 lg:col-span-5">
        <CardHeader>
          <CardTitle>How was onboarding?</CardTitle>
          <CardDescription>Pick a score from one to five.</CardDescription>
          <CardAction>
            <Badge variant="info">New</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <Rating aria-label="Onboarding rating" value={rating} onValueChange={setRating} size="lg" />
          <span aria-live="polite" className="text-sm font-semibold text-muted-foreground">
            {rating === 0 ? "Not rated" : `${rating} of 5`}
          </span>
        </CardContent>
      </Card>
      <Toaster />
    </div>
  )
}
