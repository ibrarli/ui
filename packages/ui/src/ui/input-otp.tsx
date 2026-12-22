"use client"

import * as React from "react"
import { Dash } from "apen-icons"

import { cn } from "@/lib/utils"

const patterns = {
  digits: /[0-9]/,
  alphanumeric: /[a-zA-Z0-9]/,
}

type InputOTPContextValue = {
  value: string
  maxLength: number
  focused: boolean
}

const InputOTPContext = React.createContext<InputOTPContextValue | null>(null)

/**
 * A one-time code field drawn as separate boxes. Underneath it is one real input, so typing, pasting,
 * deleting and the code your phone suggests (`autocomplete="one-time-code"`) all work as usual.
 */
function InputOTP({
  maxLength = 6,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  pattern = "digits",
  className,
  containerClassName,
  children,
  onFocus,
  onBlur,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "pattern" | "maxLength"> & {
  maxLength?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called once every box is filled. */
  onComplete?: (value: string) => void
  /** Which characters are kept. Anything else, such as the dash in a pasted "123-456", is dropped. */
  pattern?: keyof typeof patterns | RegExp
  containerClassName?: string
}) {
  const [internal, setInternal] = React.useState(defaultValue)
  const [focused, setFocused] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const value = (valueProp ?? internal).slice(0, maxLength)
  const allowed = typeof pattern === "string" ? patterns[pattern] : pattern

  // Keep the caret at the end, so the next character always fills the next box.
  const moveCaretToEnd = () => {
    const input = inputRef.current
    if (input && document.activeElement === input) {
      input.setSelectionRange(input.value.length, input.value.length)
    }
  }

  React.useLayoutEffect(moveCaretToEnd, [value])

  return (
    <InputOTPContext.Provider value={{ value, maxLength, focused }}>
      <div
        data-slot="input-otp"
        className={cn(
          "group/otp relative flex w-fit items-center gap-2 has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
          containerClassName
        )}
      >
        {children}
        <input
          ref={inputRef}
          type="text"
          inputMode={pattern === "digits" ? "numeric" : "text"}
          autoComplete="one-time-code"
          spellCheck={false}
          value={value}
          onChange={(event) => {
            const next = [...event.target.value]
              .filter((char) => allowed.test(char))
              .join("")
              .slice(0, maxLength)
            if (valueProp === undefined) setInternal(next)
            onValueChange?.(next)
            if (next.length === maxLength && value.length !== maxLength) onComplete?.(next)
          }}
          onFocus={(event) => {
            setFocused(true)
            onFocus?.(event)
            requestAnimationFrame(moveCaretToEnd)
          }}
          onBlur={(event) => {
            setFocused(false)
            onBlur?.(event)
          }}
          onSelect={moveCaretToEnd}
          onPointerUp={moveCaretToEnd}
          data-slot="input-otp-input"
          className={cn(
            "absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed",
            className
          )}
          {...props}
        />
      </div>
    </InputOTPContext.Provider>
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

/** One box. `index` counts from 0. */
function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & { index: number }) {
  const context = React.useContext(InputOTPContext)
  if (!context) throw new Error("InputOTPSlot must be used within an InputOTP.")

  const char = context.value[index]
  const activeIndex = Math.min(context.value.length, context.maxLength - 1)
  const isActive = context.focused && index === activeIndex

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive || undefined}
      data-filled={char ? true : undefined}
      aria-hidden="true"
      className={cn(
        "relative flex size-11 items-center justify-center rounded-2xl border border-input bg-card font-heading text-lg font-bold transition-[border-color,box-shadow]",
        "data-[active]:border-primary data-[active]:ring-4 data-[active]:ring-ring/15",
        "group-has-[input[aria-invalid=true]]/otp:border-destructive group-has-[input[aria-invalid=true]]/otp:ring-destructive/15",
        className
      )}
      {...props}
    >
      {char}
      {isActive && !char && (
        <span className="h-5 w-0.5 animate-pulse rounded-full bg-foreground motion-reduce:animate-none" />
      )}
    </div>
  )
}

function InputOTPSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      aria-hidden="true"
      className={cn("flex items-center text-muted-foreground [&_svg]:size-4", className)}
      {...props}
    >
      <Dash />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot }
