"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "radix-ui"
import { CircleAlert, CircleCheck, CircleX, TriangleAlert, X } from "apen-icons"

import { cn } from "@/lib/utils"

type ToastVariant = "default" | "success" | "error" | "warning" | "info" | "loading"

type ToastOptions = {
  /** Reuse an id to update a toast that is already on screen. */
  id?: string
  description?: React.ReactNode
  variant?: ToastVariant
  /** Milliseconds before it closes. Use Infinity to keep it open. */
  duration?: number
  action?: { label: string; onClick: () => void }
}

type ToastRecord = ToastOptions & {
  id: string
  title: React.ReactNode
  open: boolean
  revision: number
}

const DEFAULT_DURATION = 5000
// Long enough for the exit animation to finish.
const REMOVE_DELAY = 400

const EMPTY: ToastRecord[] = []
let toasts: ToastRecord[] = EMPTY
let counter = 0
const listeners = new Set<() => void>()

function update(next: ToastRecord[]) {
  toasts = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function showToast(title: React.ReactNode, options: ToastOptions = {}) {
  const id = options.id ?? `toast-${++counter}`
  const current = toasts.find((item) => item.id === id)
  const record: ToastRecord = {
    ...options,
    id,
    title,
    open: true,
    revision: (current?.revision ?? 0) + 1,
  }
  update(current ? toasts.map((item) => (item.id === id ? record : item)) : [...toasts, record])
  return id
}

/** Closes one toast, or every toast when no id is given. */
function dismissToast(id?: string) {
  const closing = new Map(
    toasts.filter((item) => item.open && (id === undefined || item.id === id)).map((item) => [item.id, item.revision])
  )
  if (closing.size === 0) return
  update(toasts.map((item) => (closing.has(item.id) ? { ...item, open: false } : item)))
  setTimeout(() => {
    // Keep a toast that was shown again with the same id while it was closing.
    update(toasts.filter((item) => item.open || closing.get(item.id) !== item.revision))
  }, REMOVE_DELAY)
}

type ToastMessage<T> = React.ReactNode | ((value: T) => React.ReactNode)

function resolveMessage<T>(message: ToastMessage<T>, value: T) {
  return typeof message === "function" ? message(value) : message
}

function withVariant(variant: ToastVariant) {
  return (title: React.ReactNode, options?: Omit<ToastOptions, "variant">) =>
    showToast(title, { ...options, variant })
}

const toast = Object.assign(showToast, {
  success: withVariant("success"),
  error: withVariant("error"),
  warning: withVariant("warning"),
  info: withVariant("info"),
  loading: withVariant("loading"),
  dismiss: dismissToast,
  /** Shows a loading toast that turns into a success or an error. Returns the promise. */
  promise<T>(
    promise: Promise<T>,
    messages: {
      loading: React.ReactNode
      success: ToastMessage<T>
      error: ToastMessage<unknown>
    }
  ) {
    const id = showToast(messages.loading, { variant: "loading" })
    promise.then(
      (value) => showToast(resolveMessage(messages.success, value), { id, variant: "success" }),
      (error: unknown) => showToast(resolveMessage(messages.error, error), { id, variant: "error" })
    )
    return promise
  },
})

const positions = {
  "top-left": { swipe: "left", className: "top-0 left-0 flex-col-reverse" },
  "top-center": { swipe: "up", className: "top-0 left-1/2 -translate-x-1/2 flex-col-reverse" },
  "top-right": { swipe: "right", className: "top-0 right-0 flex-col-reverse" },
  "bottom-left": { swipe: "left", className: "bottom-0 left-0 flex-col" },
  "bottom-center": { swipe: "down", className: "bottom-0 left-1/2 -translate-x-1/2 flex-col" },
  "bottom-right": { swipe: "right", className: "right-0 bottom-0 flex-col" },
} as const

const icons: Partial<Record<ToastVariant, React.ReactNode>> = {
  success: <CircleCheck className="text-success" />,
  error: <CircleX className="text-destructive" />,
  warning: <TriangleAlert className="text-warning" />,
  info: <CircleAlert className="text-info" />,
  loading: (
    <span className="block size-4.5 animate-spin rounded-full border-2 border-primary border-r-transparent" />
  ),
}

/** Renders the toasts. Add it once, near the root of your app. */
function Toaster({
  position = "bottom-right",
  duration = DEFAULT_DURATION,
  limit = 4,
  label = "Notification",
  className,
}: {
  position?: keyof typeof positions
  duration?: number
  /** Older toasts close when more than this many are open. */
  limit?: number
  label?: string
  className?: string
}) {
  const items = React.useSyncExternalStore(
    subscribe,
    () => toasts,
    () => EMPTY
  )
  const { swipe, className: positionClassName } = positions[position]

  React.useEffect(() => {
    const open = items.filter((item) => item.open)
    if (open.length > limit) open.slice(0, open.length - limit).forEach((item) => dismissToast(item.id))
  }, [items, limit])

  return (
    <ToastPrimitive.Provider duration={duration} swipeDirection={swipe} label={label}>
      {items.map((item) => {
        const icon = icons[item.variant ?? "default"]
        return (
          <ToastPrimitive.Root
            // A new revision remounts the toast, so it is announced and timed again.
            key={`${item.id}:${item.revision}`}
            data-slot="toast"
            data-variant={item.variant ?? "default"}
            type={item.variant === "error" || item.variant === "warning" ? "foreground" : "background"}
            duration={item.duration ?? (item.variant === "loading" ? Infinity : duration)}
            open={item.open}
            onOpenChange={(open) => {
              if (!open) dismissToast(item.id)
            }}
            className="pointer-events-auto relative flex w-full items-start gap-3 rounded-2xl border bg-popover p-4 pr-11 text-popover-foreground shadow-xl outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[swipe=cancel]:translate-0 data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x) data-[swipe=end]:translate-y-(--radix-toast-swipe-end-y) data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=move]:translate-y-(--radix-toast-swipe-move-y) data-[swipe=move]:transition-none motion-reduce:animate-none"
          >
            {icon && (
              <span aria-hidden="true" className="mt-px shrink-0 [&_svg]:size-4.5">
                {icon}
              </span>
            )}
            <div className="grid min-w-0 flex-1 gap-1">
              <ToastPrimitive.Title
                data-slot="toast-title"
                className="text-sm leading-5 font-semibold [overflow-wrap:anywhere]"
              >
                {item.title}
              </ToastPrimitive.Title>
              {item.description && (
                <ToastPrimitive.Description
                  data-slot="toast-description"
                  className="text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {item.description}
                </ToastPrimitive.Description>
              )}
              {item.action && (
                <ToastPrimitive.Action
                  data-slot="toast-action"
                  altText={item.action.label}
                  onClick={item.action.onClick}
                  className="mt-1.5 inline-flex h-8 w-fit items-center rounded-full bg-secondary px-3.5 text-xs font-semibold text-secondary-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/25"
                >
                  {item.action.label}
                </ToastPrimitive.Action>
              )}
            </div>
            <ToastPrimitive.Close
              data-slot="toast-close"
              aria-label="Dismiss"
              className="absolute top-2.5 right-2.5 inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25 [&_svg]:size-3"
            >
              <X />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        )
      })}
      <ToastPrimitive.Viewport
        data-slot="toaster"
        data-position={position}
        className={cn(
          "pointer-events-none fixed z-100 flex max-h-dvh w-full max-w-md gap-2 p-4 outline-none sm:p-6",
          positionClassName,
          className
        )}
      />
    </ToastPrimitive.Provider>
  )
}

export { toast, Toaster, type ToastOptions, type ToastVariant }
