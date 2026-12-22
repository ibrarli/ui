"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

type FieldContextValue = {
  controlId: string
  descriptionId: string
  errorId: string
  invalid: boolean
  disabled: boolean
  required: boolean
  hasDescription: boolean
  hasError: boolean
  setPart: (part: "description" | "error", present: boolean) => void
}

const FieldContext = React.createContext<FieldContextValue | null>(null)

function useField() {
  const context = React.useContext(FieldContext)
  if (!context) throw new Error("Field parts must be used within a Field.")
  return context
}

/**
 * One form control with its label, help text and error. FieldControl gets the id, `aria-describedby`,
 * `aria-invalid` and `aria-required` it needs, so screen readers read the help and the error with it.
 */
function Field({
  className,
  id,
  invalid = false,
  disabled = false,
  required = false,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & {
  /** The id given to the control. One is made up when you leave it out. */
  id?: string
  invalid?: boolean
  disabled?: boolean
  required?: boolean
  /** Horizontal puts the label beside the control, for switches and checkboxes. */
  orientation?: "vertical" | "horizontal"
}) {
  const generated = React.useId()
  const controlId = id ?? `field-${generated}`
  const [parts, setParts] = React.useState({ description: false, error: false })

  const setPart = React.useCallback((part: "description" | "error", present: boolean) => {
    setParts((current) => (current[part] === present ? current : { ...current, [part]: present }))
  }, [])

  return (
    <FieldContext.Provider
      value={{
        controlId,
        descriptionId: `${controlId}-description`,
        errorId: `${controlId}-error`,
        invalid,
        disabled,
        required,
        hasDescription: parts.description,
        hasError: parts.error,
        setPart,
      }}
    >
      <div
        data-slot="field"
        data-orientation={orientation}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        className={cn(
          "group/field flex min-w-0 gap-2",
          orientation === "vertical"
            ? "flex-col"
            : "flex-row flex-wrap items-center justify-between [&>[data-slot=field-description]]:basis-full [&>[data-slot=field-error]]:basis-full",
          className
        )}
        {...props}
      />
    </FieldContext.Provider>
  )
}

function FieldLabel({ className, children, ...props }: React.ComponentProps<typeof Label>) {
  const { controlId, required, disabled } = useField()

  return (
    <Label
      data-slot="field-label"
      htmlFor={controlId}
      className={cn(
        "group-data-[invalid]/field:text-[color:color-mix(in_oklab,var(--destructive)_60%,var(--foreground))]",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="-ml-1 text-muted-foreground">
          *
        </span>
      )}
    </Label>
  )
}

/** Wraps your control (Input, Select trigger, Switch...) and wires it to the label, help and error. */
function FieldControl(props: React.ComponentProps<typeof Slot.Root> & { disabled?: boolean }) {
  const { controlId, descriptionId, errorId, invalid, disabled, required, hasDescription, hasError } = useField()
  const describedBy =
    [hasDescription && descriptionId, hasError && errorId].filter(Boolean).join(" ") || undefined

  return (
    <Slot.Root
      data-slot="field-control"
      // Slot passes every prop on to your control; HTMLAttributes just does not list `disabled`.
      {...({ disabled: disabled || undefined } as React.HTMLAttributes<HTMLElement>)}
      id={controlId}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { descriptionId, setPart } = useField()

  React.useEffect(() => {
    setPart("description", true)
    return () => setPart("description", false)
  }, [setPart])

  return (
    <p
      data-slot="field-description"
      id={descriptionId}
      className={cn("text-xs leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Says what is wrong and how to fix it. Shown only while the Field is invalid. */
function FieldError({ className, children, ...props }: React.ComponentProps<"p">) {
  const { errorId, invalid, setPart } = useField()
  const shown = invalid && children !== undefined && children !== null && children !== false && children !== ""

  React.useEffect(() => {
    setPart("error", shown)
    return () => setPart("error", false)
  }, [setPart, shown])

  if (!shown) return null

  return (
    <p
      data-slot="field-error"
      id={errorId}
      className={cn(
        "text-xs font-medium text-[color:color-mix(in_oklab,var(--destructive)_60%,var(--foreground))]",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/** Groups related fields, such as an address or a list of checkboxes, under one legend. */
function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn("flex min-w-0 flex-col gap-4 disabled:opacity-50", className)}
      {...props}
    />
  )
}

function FieldLegend({ className, ...props }: React.ComponentProps<"legend">) {
  return (
    <legend
      data-slot="field-legend"
      className={cn("mb-1 font-heading text-base font-bold", className)}
      {...props}
    />
  )
}

export {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  useField,
}
