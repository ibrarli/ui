"use client"

import * as React from "react"
import { Eye, EyeClosed } from "apen-icons"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"

/** A password field with a button that shows and hides what was typed. Other props go to the input. */
function PasswordInput({
  className,
  inputClassName,
  disabled,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & { inputClassName?: string }) {
  const [visible, setVisible] = React.useState(false)

  return (
    <div data-slot="password-input" className={cn("relative w-full min-w-0", className)}>
      <Input
        type={visible ? "text" : "password"}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled}
        className={cn("pr-12", inputClassName)}
        {...props}
      />
      <button
        type="button"
        data-slot="password-input-toggle"
        aria-label="Show password"
        aria-pressed={visible}
        aria-controls={props.id}
        disabled={disabled}
        onClick={() => setVisible((current) => !current)}
        className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25 disabled:pointer-events-none [&_svg]:size-4"
      >
        {visible ? <EyeClosed /> : <Eye />}
      </button>
    </div>
  )
}

const strengthLabels = ["Too short", "Weak", "Fair", "Good", "Strong"] as const

/** A rough score from 0 to 4 for length and variety. It is a hint for people, not a security check. */
function scorePassword(password: string) {
  if (password.length < 8) return 0
  let score = 1
  if (password.length >= 12) score++
  const kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((kind) => kind.test(password)).length
  if (kinds >= 3) score++
  if (password.length >= 16 || (kinds === 4 && password.length >= 12)) score++
  return Math.min(score, 4)
}

const barColors = ["bg-destructive", "bg-destructive", "bg-warning", "bg-success", "bg-success"]

/** Four bars and a word that say how strong a new password is. */
function PasswordStrength({
  value,
  className,
  ...props
}: React.ComponentProps<"div"> & { value: string }) {
  const score = scorePassword(value)

  return (
    <div
      data-slot="password-strength"
      data-score={score}
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      <div className="flex flex-1 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className={cn(
              "h-1.5 flex-1 rounded-full bg-muted transition-colors duration-300",
              value && bar <= Math.max(score, 1) && barColors[score]
            )}
          />
        ))}
      </div>
      <span aria-live="polite" className="w-16 shrink-0 text-right text-xs font-semibold text-muted-foreground">
        {value ? strengthLabels[score] : ""}
      </span>
    </div>
  )
}

export { PasswordInput, PasswordStrength, scorePassword }
