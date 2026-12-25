"use client"

import * as React from "react"
import { Star, User } from "apen-icons"

import {
  ChoiceCard,
  ChoiceCardContent,
  ChoiceCardDescription,
  ChoiceCardGroup,
  ChoiceCardIcon,
  ChoiceCardTitle,
} from "@/components/ui/choice-card"

const plans = [
  { value: "solo", title: "Solo", description: "One seat and three projects.", icon: User },
  { value: "team", title: "Team", description: "Up to 20 seats and shared dashboards.", icon: Star },
]

const addOns = [
  { value: "backups", title: "Daily backups", description: "$4 a month" },
  { value: "support", title: "Priority support", description: "$12 a month" },
  { value: "sso", title: "Single sign-on", description: "Enterprise plan only", disabled: true },
]

export default function ChoiceCardDemo() {
  const [plan, setPlan] = React.useState("team")

  return (
    <div className="grid w-full max-w-lg gap-6">
      <ChoiceCardGroup aria-label="Plan" value={plan} onValueChange={setPlan} className="sm:grid-cols-2">
        {plans.map((item) => (
          <ChoiceCard key={item.value} value={item.value}>
            <ChoiceCardIcon>
              <item.icon />
            </ChoiceCardIcon>
            <ChoiceCardContent>
              <ChoiceCardTitle>{item.title}</ChoiceCardTitle>
              <ChoiceCardDescription>{item.description}</ChoiceCardDescription>
            </ChoiceCardContent>
          </ChoiceCard>
        ))}
      </ChoiceCardGroup>
      <ChoiceCardGroup type="multiple" aria-label="Add-ons" defaultValue={["backups"]} className="gap-2">
        {addOns.map((item) => (
          <ChoiceCard key={item.value} value={item.value} disabled={item.disabled} className="py-3">
            <ChoiceCardContent className="sm:flex-row sm:items-center sm:gap-3">
              <ChoiceCardTitle>{item.title}</ChoiceCardTitle>
              <ChoiceCardDescription>{item.description}</ChoiceCardDescription>
            </ChoiceCardContent>
          </ChoiceCard>
        ))}
      </ChoiceCardGroup>
    </div>
  )
}
