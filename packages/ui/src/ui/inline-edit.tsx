"use client"

import * as React from "react"
import { Pen } from "apen-icons"

import { cn } from "@/lib/utils"

/**
 * Text that turns into a field when you press it. Enter or leaving the field saves, Escape puts the old text
 * back. `label` names it for screen readers, such as "Project name". It takes the font of the text around it.
 */
function InlineEdit({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  label,
  validate,
  placeholder = "Add text",
  disabled = false,
  maxLength,
  name,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  label: string
  value?: string
  defaultValue?: string
  /** Called with the trimmed text when it is saved and differs from before. */
  onValueChange?: (value: string) => void
  /** Return a message to refuse the text and keep the field open. */
  validate?: (value: string) => string | undefined
  placeholder?: string
  disabled?: boolean
  maxLength?: number
  name?: string
}) {
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal
  const [draft, setDraft] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string>()
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const restoreFocus = React.useRef(false)
  const errorId = React.useId()
  const editing = draft !== null

  // The button only exists again after the field closes. Leaving with Tab or a click keeps the new focus.
  React.useEffect(() => {
    if (editing || !restoreFocus.current) return
    restoreFocus.current = false
    buttonRef.current?.focus()
  }, [editing])

  const close = (focusButton: boolean) => {
    restoreFocus.current = focusButton
    setDraft(null)
    setError(undefined)
  }

  const save = (focusButton: boolean) => {
    if (draft === null) return
    const next = draft.trim()
    if (next !== value) {
      const message = validate?.(next)
      if (message) {
        setError(message)
        return
      }
      if (valueProp === undefined) setInternal(next)
      onValueChange?.(next)
    }
    close(focusButton)
  }

  const box = "-mx-2.5 rounded-xl border px-2.5 py-1"

  return (
    <div data-slot="inline-edit" data-editing={editing || undefined} className={cn("min-w-0", className)} {...props}>
      {editing ? (
        <input
          data-slot="inline-edit-field"
          type="text"
          autoFocus
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          value={draft}
          placeholder={placeholder}
          maxLength={maxLength}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            setDraft(event.target.value)
            setError(undefined)
          }}
          onBlur={() => save(false)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === "Enter") {
              event.preventDefault()
              save(true)
            } else if (event.key === "Escape") {
              // Inside a dialog, Escape should only close the field.
              event.preventDefault()
              event.stopPropagation()
              close(true)
            }
          }}
          className={cn(
            box,
            "block w-[calc(100%+--spacing(5))] border-primary bg-card ring-4 ring-ring/15 outline-none [font:inherit] [letter-spacing:inherit] placeholder:text-muted-foreground aria-invalid:border-destructive aria-invalid:ring-destructive/15"
          )}
        />
      ) : (
        <button
          ref={buttonRef}
          type="button"
          data-slot="inline-edit-trigger"
          disabled={disabled}
          aria-label={`${label}: ${value || placeholder}. Edit`}
          onClick={() => setDraft(value)}
          className={cn(
            box,
            "group/inline-edit flex max-w-[calc(100%+--spacing(5))] min-w-0 items-center gap-2 border-transparent text-left transition-colors outline-none [font:inherit] [letter-spacing:inherit] hover:bg-accent focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/25 disabled:pointer-events-none"
          )}
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>{value || placeholder}</span>
          {!disabled && (
            <Pen
              aria-hidden="true"
              className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/inline-edit:opacity-100 group-focus-visible/inline-edit:opacity-100 pointer-coarse:opacity-100"
            />
          )}
        </button>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 font-sans text-xs font-medium tracking-normal text-[color:color-mix(in_oklab,var(--destructive)_75%,var(--foreground))]"
        >
          {error}
        </p>
      )}
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  )
}

export { InlineEdit }
