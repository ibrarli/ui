"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "apen-icons"

import { cn } from "@/lib/utils"

const BannerContext = React.createContext<{ dismiss: () => void } | null>(null)

// Tinted banners mix the status colour into the text colour, so even amber passes WCAG AA as small text.
const bannerVariants = cva(
  "flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-sm sm:flex-nowrap [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground shadow-soft",
        inverse: "bg-foreground text-background",
        primary:
          "bg-primary/12 text-[color:color-mix(in_oklab,var(--primary)_35%,var(--foreground))]",
        info: "bg-info/12 text-[color:color-mix(in_oklab,var(--info)_35%,var(--foreground))]",
        success:
          "bg-success/12 text-[color:color-mix(in_oklab,var(--success)_35%,var(--foreground))]",
        warning:
          "bg-warning/15 text-[color:color-mix(in_oklab,var(--warning)_35%,var(--foreground))]",
        destructive:
          "bg-destructive/12 text-[color:color-mix(in_oklab,var(--destructive)_35%,var(--foreground))]",
      },
      inset: {
        true: "rounded-none",
        false: "rounded-2xl",
      },
    },
    defaultVariants: { variant: "default", inset: false },
  }
)

/**
 * A one-line notice across the top of a page or section: a release, maintenance, a trial ending.
 * Add BannerClose to let people dismiss it. Use Alert for messages about the content beside it.
 */
function Banner({
  className,
  variant,
  inset,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof bannerVariants> & {
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
  }) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = openProp ?? internal

  const dismiss = React.useCallback(() => {
    if (openProp === undefined) setInternal(false)
    onOpenChange?.(false)
  }, [onOpenChange, openProp])

  if (!open) return null

  return (
    <BannerContext.Provider value={{ dismiss }}>
      <div
        data-slot="banner"
        role="region"
        aria-label={props["aria-label"] ?? "Announcement"}
        className={cn(bannerVariants({ variant, inset }), className)}
        {...props}
      />
    </BannerContext.Provider>
  )
}

function BannerContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="banner-content"
      className={cn("flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}
      {...props}
    />
  )
}

function BannerTitle({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="banner-title" className={cn("font-semibold", className)} {...props} />
}

function BannerDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="banner-description" className={cn("opacity-85", className)} {...props} />
}

function BannerActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="banner-actions"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  )
}

function BannerClose({
  className,
  onClick,
  "aria-label": ariaLabel = "Dismiss",
  ...props
}: React.ComponentProps<"button">) {
  const context = React.useContext(BannerContext)

  return (
    <button
      type="button"
      data-slot="banner-close"
      aria-label={ariaLabel}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) context?.dismiss()
      }}
      className={cn(
        "-my-1 -mr-1 ml-auto flex size-8 shrink-0 items-center justify-center rounded-full opacity-70 transition-[opacity,background-color] outline-none hover:bg-current/10 hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-4 focus-visible:ring-ring/25 sm:ml-0 [&_svg]:size-4",
        className
      )}
      {...props}
    >
      <X />
    </button>
  )
}

export {
  Banner,
  BannerActions,
  BannerClose,
  BannerContent,
  BannerDescription,
  BannerTitle,
  bannerVariants,
}
