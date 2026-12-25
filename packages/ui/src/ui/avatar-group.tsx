import * as React from "react"

import { cn } from "@/lib/utils"

const sizes = {
  sm: "[--avatar-group-size:--spacing(8)] [&_[data-slot=avatar-fallback]]:text-xs",
  default: "[--avatar-group-size:--spacing(10)]",
  lg: "[--avatar-group-size:--spacing(12)] [&_[data-slot=avatar-fallback]]:text-base",
}

/**
 * Overlapping avatars with a "+3" for the ones that don't fit. Name it with `aria-label`, such as "Assignees".
 * The ring takes the page colour; on a card, set `ringColor="var(--card)"`.
 */
function AvatarGroup({
  max,
  total,
  size = "default",
  ringColor = "var(--background)",
  getMoreLabel = (count) => `${count} more`,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"ul"> & {
  /** The most avatars to show before the count. */
  max?: number
  /** How many people there are, when you only pass some of them. */
  total?: number
  size?: keyof typeof sizes
  ringColor?: string
  /** What screen readers hear instead of "+3". */
  getMoreLabel?: (count: number) => string
}) {
  const avatars = React.Children.toArray(children)
  const shown = max === undefined ? avatars : avatars.slice(0, Math.max(max, 0))
  const hidden = Math.max(total ?? 0, avatars.length) - shown.length
  const item =
    "relative flex rounded-full ring-2 ring-(--avatar-group-ring) not-first:-ml-[calc(var(--avatar-group-size)*0.2)] *:data-[slot=avatar]:size-(--avatar-group-size)"

  return (
    <ul
      data-slot="avatar-group"
      role="list"
      className={cn("flex w-fit items-center", sizes[size], className)}
      style={{ "--avatar-group-ring": ringColor, ...style } as React.CSSProperties}
      {...props}
    >
      {shown.map((avatar, index) => (
        <li key={index} data-slot="avatar-group-item" className={item}>
          {avatar}
        </li>
      ))}
      {hidden > 0 && (
        <li data-slot="avatar-group-more" className={item}>
          <span
            aria-hidden="true"
            className="flex h-(--avatar-group-size) min-w-(--avatar-group-size) items-center justify-center rounded-full bg-secondary px-1.5 text-xs font-semibold text-secondary-foreground tabular-nums"
          >
            +{hidden}
          </span>
          <span className="sr-only">{getMoreLabel(hidden)}</span>
        </li>
      )}
    </ul>
  )
}

export { AvatarGroup }
