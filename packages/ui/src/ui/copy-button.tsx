"use client"

import * as React from "react"
import { Check } from "apen-icons"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// Two overlapping sheets, drawn on the apen-icons grid (24px, 2px rounded stroke).
function CopyIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect width="13" height="13" x="9" y="9" rx="3" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

async function writeToClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  // Pages served over plain http have no clipboard API.
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand("copy")
  textarea.remove()
  if (!copied) throw new Error("Copy failed")
}

/**
 * Copies `value` to the clipboard and shows a tick for a moment. With no children it is an icon button,
 * named by `label`. Screen readers hear "Copied" when it works.
 */
function CopyButton({
  value,
  onCopy,
  onCopyError,
  timeout = 2000,
  label = "Copy",
  copiedLabel = "Copied",
  variant = "ghost",
  size,
  className,
  children,
  onClick,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "value" | "onCopy" | "asChild"> & {
  /** The text to copy, or a function that returns it when the button is pressed. */
  value: string | (() => string)
  onCopy?: (value: string) => void
  onCopyError?: (error: unknown) => void
  /** How long the tick shows, in milliseconds. */
  timeout?: number
  label?: string
  copiedLabel?: string
}) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const iconOnly = children === undefined

  return (
    <Button
      type="button"
      data-slot="copy-button"
      data-copied={copied || undefined}
      variant={variant}
      size={size ?? (iconOnly ? "icon-sm" : "sm")}
      aria-label={iconOnly ? label : undefined}
      className={cn("data-[copied]:text-foreground", className)}
      onClick={async (event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        const text = typeof value === "function" ? value() : value
        try {
          await writeToClipboard(text)
          setCopied(true)
          onCopy?.(text)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setCopied(false), timeout)
        } catch (error) {
          onCopyError?.(error)
        }
      }}
      {...props}
    >
      {copied ? (
        <Check strokeWidth={2.5} className="animate-in zoom-in-50 motion-reduce:animate-none" />
      ) : (
        <CopyIcon />
      )}
      {children}
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </Button>
  )
}

export { CopyButton }
