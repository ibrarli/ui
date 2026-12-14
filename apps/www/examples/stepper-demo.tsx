"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"

const steps = [
  { title: "Account", description: "Your details", body: "Tell us who you are and where to send receipts." },
  { title: "Workspace", description: "Name and team", body: "Name your workspace and invite the people you work with." },
  { title: "Billing", description: "Plan and card", body: "Pick a plan. You can change it at any time." },
]

export default function StepperDemo() {
  const [step, setStep] = React.useState(2)
  const isDone = step > steps.length

  return (
    <Stepper value={step} onValueChange={setStep} linear className="max-w-xl">
      <StepperList aria-label="Set up your account">
        {steps.map((item, index) => (
          <StepperItem key={item.title} step={index + 1}>
            <StepperTrigger>
              <StepperTitle>{item.title}</StepperTitle>
              <StepperDescription>{item.description}</StepperDescription>
            </StepperTrigger>
            {index < steps.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
      </StepperList>

      <div className="rounded-3xl bg-card p-6 shadow-soft">
        {steps.map((item, index) => (
          <StepperContent key={item.title} step={index + 1}>
            <h3 className="font-heading text-lg font-bold">{item.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
          </StepperContent>
        ))}
        {isDone && <p className="font-heading text-lg font-bold">You are all set.</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" disabled={step === 1} onClick={() => setStep(step - 1)}>
            Back
          </Button>
          <Button disabled={isDone} onClick={() => setStep(step + 1)}>
            {step === steps.length ? "Finish" : "Continue"}
          </Button>
        </div>
      </div>
    </Stepper>
  )
}
