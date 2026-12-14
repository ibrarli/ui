"use client"

import * as React from "react"
import { Check } from "apen-icons"

import { cn } from "@/lib/utils"

type StepperContextValue = {
  id: string
  value: number
  setValue: (value: number) => void
  orientation: "horizontal" | "vertical"
  linear: boolean
}

const StepperContext = React.createContext<StepperContextValue | null>(null)
const StepperItemContext = React.createContext<{
  step: number
  state: "complete" | "current" | "upcoming"
  disabled: boolean
} | null>(null)

function useStepper() {
  const context = React.useContext(StepperContext)
  if (!context) throw new Error("useStepper must be used within a Stepper.")
  return context
}

function useStepperItem() {
  const context = React.useContext(StepperItemContext)
  if (!context) throw new Error("Stepper parts must be used within a StepperItem.")
  return context
}

function Stepper({
  value: valueProp,
  defaultValue = 1,
  onValueChange,
  orientation = "horizontal",
  linear = false,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue"> & {
  /** The current step, counted from 1. One past the last step means everything is done. */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  orientation?: "horizontal" | "vertical"
  /** Steps after the current one cannot be opened by clicking them. */
  linear?: boolean
}) {
  const id = React.useId()
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal

  const setValue = (next: number) => {
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
  }

  return (
    <StepperContext.Provider value={{ id, value, setValue, orientation, linear }}>
      <div
        data-slot="stepper"
        data-orientation={orientation}
        className={cn("group/stepper flex w-full min-w-0 flex-col gap-6", className)}
        {...props}
      />
    </StepperContext.Provider>
  )
}

function StepperList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="stepper-list"
      className={cn(
        "flex min-w-0 gap-2 group-data-[orientation=vertical]/stepper:flex-col group-data-[orientation=vertical]/stepper:gap-0",
        className
      )}
      {...props}
    />
  )
}

function StepperItem({
  step,
  disabled = false,
  className,
  children,
  ...props
}: React.ComponentProps<"li"> & {
  step: number
  disabled?: boolean
}) {
  const { value } = useStepper()
  const state = step < value ? "complete" : step === value ? "current" : "upcoming"

  return (
    <StepperItemContext.Provider value={{ step, state, disabled }}>
      <li
        data-slot="stepper-item"
        data-state={state}
        className={cn(
          "group/step relative flex min-w-9 flex-1 flex-col last:flex-none max-sm:data-[state=current]:flex-auto group-data-[orientation=vertical]/stepper:flex-none group-data-[orientation=vertical]/stepper:pb-8 group-data-[orientation=vertical]/stepper:last:pb-0",
          className
        )}
        {...props}
      >
        {children}
      </li>
    </StepperItemContext.Provider>
  )
}

function StepperTrigger({
  className,
  children,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  const { id, setValue, linear } = useStepper()
  const { step, state, disabled } = useStepperItem()

  return (
    <button
      type="button"
      id={`${id}-trigger-${step}`}
      data-slot="stepper-trigger"
      aria-current={state === "current" ? "step" : undefined}
      disabled={disabled || (linear && state === "upcoming")}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) setValue(step)
      }}
      className={cn(
        "relative z-10 flex w-fit max-w-full min-w-0 items-center gap-3 rounded-full pr-3 text-left transition-opacity outline-none focus-visible:ring-4 focus-visible:ring-ring/25 disabled:cursor-not-allowed",
        className
      )}
      {...props}
    >
      <StepperIndicator />
      <span className="grid min-w-0 max-sm:group-data-[orientation=horizontal]/stepper:group-data-[state=complete]/step:sr-only max-sm:group-data-[orientation=horizontal]/stepper:group-data-[state=upcoming]/step:sr-only">
        {children}
      </span>
    </button>
  )
}

function StepperIndicator({ className, ...props }: React.ComponentProps<"span">) {
  const { step, state } = useStepperItem()

  return (
    <span
      data-slot="stepper-indicator"
      data-state={state}
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full border border-input bg-card text-sm font-bold text-muted-foreground tabular-nums transition-colors data-[state=complete]:border-transparent data-[state=complete]:bg-primary/12 data-[state=complete]:text-primary data-[state=current]:border-transparent data-[state=current]:bg-primary data-[state=current]:text-primary-foreground",
        className
      )}
      {...props}
    >
      {state === "complete" ? (
        <>
          <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
          <span className="sr-only">Completed</span>
        </>
      ) : (
        step
      )}
    </span>
  )
}

function StepperTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="stepper-title"
      className={cn(
        "truncate text-sm font-semibold transition-colors group-data-[state=upcoming]/step:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function StepperDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="stepper-description"
      className={cn("truncate text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

/** The line to the next step. Leave it out of the last item. */
function StepperSeparator({ className, ...props }: React.ComponentProps<"span">) {
  const { orientation } = useStepper()
  const { state } = useStepperItem()

  return (
    <span
      data-slot="stepper-separator"
      data-state={state}
      aria-hidden="true"
      className={cn(
        "rounded-full bg-border transition-colors data-[state=complete]:bg-primary/40",
        orientation === "horizontal"
          ? "mt-3 h-1 w-full"
          : "absolute top-11 bottom-2 left-[calc(1.125rem-1px)] w-0.5",
        className
      )}
      {...props}
    />
  )
}

/** Content for one step. Only the current step is rendered. */
function StepperContent({
  step,
  className,
  ...props
}: React.ComponentProps<"div"> & { step: number }) {
  const { id, value } = useStepper()
  if (value !== step) return null

  return (
    <div
      role="group"
      aria-labelledby={`${id}-trigger-${step}`}
      data-slot="stepper-content"
      className={cn("min-w-0 animate-in duration-200 fade-in-0 motion-reduce:animate-none", className)}
      {...props}
    />
  )
}

export {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  useStepper,
}
