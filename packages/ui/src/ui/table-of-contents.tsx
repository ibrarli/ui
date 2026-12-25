"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type TableOfContentsItem = {
  /** The id of the heading. */
  id: string
  label: string
  /** 1 for a section, 2 for a part of it, and so on. */
  level?: number
}

/**
 * The id of the heading being read: the last one above `offset` pixels from the top of the page, or of `container`.
 * The returned function marks a heading as current until the reader scrolls again.
 */
function useActiveHeading(ids: string[], offset = 96, container?: React.RefObject<HTMLElement | null>) {
  const [active, setActive] = React.useState<string | undefined>(ids[0])
  const pinned = React.useRef(false)
  const key = ids.join("\n")

  React.useEffect(() => {
    const list = key.split("\n")
    const root = container?.current ?? null
    const target: HTMLElement | Window = root ?? window

    const update = () => {
      if (pinned.current) return
      const top = root?.getBoundingClientRect().top ?? 0
      const scroller = root ?? document.documentElement
      const scrollable = scroller.scrollHeight > scroller.clientHeight + 1
      // The last sections may be too short to ever reach the top.
      if (scrollable && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
        setActive(list[list.length - 1])
        return
      }
      let current = list[0]
      for (const id of list) {
        const heading = document.getElementById(id)
        if (heading && heading.getBoundingClientRect().top - top <= offset) current = id
      }
      setActive(current)
    }
    const release = () => {
      pinned.current = false
    }

    update()
    const gestures = ["wheel", "touchmove", "pointerdown", "keydown"] as const
    target.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    gestures.forEach((name) => window.addEventListener(name, release, { passive: true, capture: true }))
    return () => {
      target.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      gestures.forEach((name) => window.removeEventListener(name, release, { capture: true }))
    }
  }, [key, offset, container])

  const pin = React.useCallback((id: string) => {
    pinned.current = true
    setActive(id)
  }, [])

  return [active, pin] as const
}

/**
 * Links to the headings of a page, with the one being read marked. Give the headings matching ids, and
 * `scroll-mt-24` or similar if a fixed header covers them.
 */
function TableOfContents({
  items,
  title = "On this page",
  offset,
  container,
  className,
  ...props
}: Omit<React.ComponentProps<"nav">, "children" | "title"> & {
  items: TableOfContentsItem[]
  title?: string
  /** How far below the top a heading counts as being read, in pixels. */
  offset?: number
  /** The scrolling element, when it isn't the page. */
  container?: React.RefObject<HTMLElement | null>
}) {
  const titleId = React.useId()
  const [active, pin] = useActiveHeading(items.map((item) => item.id), offset, container)

  return (
    <nav
      data-slot="table-of-contents"
      aria-labelledby={titleId}
      className={cn("flex min-w-0 flex-col gap-3 text-sm", className)}
      {...props}
    >
      <p id={titleId} className="font-heading font-semibold">
        {title}
      </p>
      <ul role="list" className="flex flex-col border-l-2">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              data-slot="table-of-contents-link"
              aria-current={item.id === active ? "location" : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                pin(item.id)
                const root = container?.current
                const heading = document.getElementById(item.id)
                if (!root || !heading) return
                // Following the link would scroll the page as well as the container.
                event.preventDefault()
                const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                const top = heading.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop
                const margin = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0
                root.scrollTo({ top: top - margin, behavior: still ? "auto" : "smooth" })
              }}
              className="-ml-0.5 block border-l-2 border-transparent py-1.5 pr-2 break-words text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:rounded-r-lg focus-visible:ring-3 focus-visible:ring-ring/40 aria-[current=location]:border-primary aria-[current=location]:font-semibold aria-[current=location]:text-foreground"
              style={{ paddingLeft: `${1 + ((item.level ?? 1) - 1) * 0.875}rem` }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export { TableOfContents, useActiveHeading, type TableOfContentsItem }
