"use client"

import * as React from "react"
import { Check } from "apen-icons"

import { cn } from "@/lib/utils"

type ChoiceCardContextValue = {
  type: "single" | "multiple"
  name: string
  selected: string[]
  disabled: boolean
  choose: (value: string, checked: boolean) => void
}

const ChoiceCardContext = React.createContext<ChoiceCardContextValue | null>(null)
const ChoiceCardIdContext = React.createContext<string>("")

type ChoiceCardGroupProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  name?: string
  disabled?: boolean
} & (
    | {
        /** One choice, on native radio buttons. */
        type?: "single"
        value?: string
        defaultValue?: string
        onValueChange?: (value: string) => void
      }
    | {
        /** Any number of choices, on native checkboxes. */
        type: "multiple"
        value?: string[]
        defaultValue?: string[]
        onValueChange?: (value: string[]) => void
      }
  )

/**
 * Large cards to choose one or many options from, such as plans or add-ons. They are native radio buttons or
 * checkboxes, so arrow keys and forms work as usual. Name the group with `aria-label` or `aria-labelledby`.
 */
function ChoiceCardGroup({
  type = "single",
  value,
  defaultValue,
  onValueChange,
  name,
  disabled = false,
  className,
  ...props
}: ChoiceCardGroupProps) {
  const generatedName = React.useId()
  const toList = (input?: string | string[]) => (input === undefined || input === "" ? [] : [input].flat())
  const [internal, setInternal] = React.useState<string[]>(() => toList(defaultValue))
  const selected = value === undefined ? internal : toList(value)

  const choose = (choice: string, checked: boolean) => {
    if (type === "single") {
      if (value === undefined) setInternal([choice])
      ;(onValueChange as ((value: string) => void) | undefined)?.(choice)
      return
    }
    const next = checked ? [...selected, choice] : selected.filter((item) => item !== choice)
    if (value === undefined) setInternal(next)
    ;(onValueChange as ((value: string[]) => void) | undefined)?.(next)
  }

  return (
    <ChoiceCardContext.Provider value={{ type, name: name ?? generatedName, selected, disabled, choose }}>
      <div
        data-slot="choice-card-group"
        role={type === "single" ? "radiogroup" : "group"}
        aria-disabled={disabled || undefined}
        className={cn("grid w-full gap-3", className)}
        {...props}
      />
    </ChoiceCardContext.Provider>
  )
}

function ChoiceCard({
  value,
  disabled: disabledProp = false,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"label">, "htmlFor"> & { value: string; disabled?: boolean }) {
  const context = React.useContext(ChoiceCardContext)
  if (!context) throw new Error("ChoiceCard must be used inside ChoiceCardGroup")
  const id = React.useId()
  const single = context.type === "single"
  const checked = context.selected.includes(value)
  const disabled = disabledProp || context.disabled

  return (
    <ChoiceCardIdContext.Provider value={id}>
      <label
        data-slot="choice-card"
        data-state={checked ? "checked" : "unchecked"}
        data-disabled={disabled || undefined}
        className={cn(
          "relative flex min-w-0 cursor-pointer items-start gap-3.5 rounded-3xl border border-input bg-card p-4 text-left text-card-foreground transition-[color,background-color,border-color,box-shadow]",
          "hover:border-muted-foreground/50 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/25",
          "data-[state=checked]:border-primary data-[state=checked]:bg-[color-mix(in_oklab,var(--primary)_6%,var(--card))] data-[state=checked]:shadow-[inset_0_0_0_1px_var(--primary)]",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:border-input",
          className
        )}
        {...props}
      >
        <input
          type={single ? "radio" : "checkbox"}
          name={context.name}
          value={value}
          checked={checked}
          disabled={disabled}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description`}
          onChange={(event) => context.choose(value, event.target.checked)}
          className="absolute size-px opacity-0"
        />
        {children}
        <span
          data-slot="choice-card-indicator"
          aria-hidden="true"
          className={cn(
            "ml-auto flex size-5 shrink-0 items-center justify-center border transition-colors",
            single ? "rounded-full" : "rounded-md",
            checked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card"
          )}
        >
          {checked &&
            (single ? <span className="size-2 rounded-full bg-current" /> : <Check strokeWidth={3} className="size-3.5" />)}
        </span>
      </label>
    </ChoiceCardIdContext.Provider>
  )
}

function ChoiceCardIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="choice-card-icon"
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground transition-colors [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5",
        "in-data-[state=checked]:bg-primary/12 in-data-[state=checked]:text-[color:color-mix(in_oklab,var(--primary)_60%,var(--foreground))]",
        className
      )}
      {...props}
    />
  )
}

function ChoiceCardContent({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="choice-card-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-1", className)}
      {...props}
    />
  )
}

function ChoiceCardTitle({ className, ...props }: React.ComponentProps<"span">) {
  const id = React.useContext(ChoiceCardIdContext)
  return (
    <span
      id={`${id}-title`}
      data-slot="choice-card-title"
      className={cn("text-sm leading-5 font-semibold break-words", className)}
      {...props}
    />
  )
}

function ChoiceCardDescription({ className, ...props }: React.ComponentProps<"span">) {
  const id = React.useContext(ChoiceCardIdContext)
  return (
    <span
      id={`${id}-description`}
      data-slot="choice-card-description"
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  ChoiceCard,
  ChoiceCardContent,
  ChoiceCardDescription,
  ChoiceCardGroup,
  ChoiceCardIcon,
  ChoiceCardTitle,
}
