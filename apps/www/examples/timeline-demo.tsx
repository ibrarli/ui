import { Check, Mail, Pen, User } from "apen-icons"

import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline"

const events = [
  { icon: Check, variant: "success", title: "Invoice INV-1042 paid", time: "09:41", dateTime: "2026-12-22T09:41", body: "Northwind paid $2,400 by card." },
  { icon: Mail, variant: "info", title: "Reminder sent", time: "Yesterday", dateTime: "2026-12-21", body: "A payment reminder went to billing@northwind.example." },
  { icon: Pen, variant: "default", title: "Invoice edited", time: "Dec 18", dateTime: "2026-12-18", body: "Amara changed the due date to 22 December." },
  { icon: User, variant: "primary", title: "Customer added", time: "Dec 12", dateTime: "2026-12-12", body: "Northwind joined on the Enterprise plan." },
] as const

export default function TimelineDemo() {
  return (
    <Timeline className="w-full max-w-md rounded-3xl bg-card p-6 shadow-soft">
      {events.map((event) => (
        <TimelineItem key={event.title}>
          <TimelineIndicator variant={event.variant}>
            <event.icon />
          </TimelineIndicator>
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>{event.title}</TimelineTitle>
              <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
            </TimelineHeader>
            <TimelineDescription>{event.body}</TimelineDescription>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  )
}
