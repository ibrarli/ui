"use client"

import * as React from "react"
import { ChevronRight } from "apen-icons"

import { cn } from "@/lib/utils"

type TreeViewItem = {
  id: string
  label: string
  icon?: React.ReactNode
  /** Shown at the end of the row, such as a count. */
  meta?: React.ReactNode
  disabled?: boolean
  children?: TreeViewItem[]
}

type VisibleItem = { item: TreeViewItem; parent: string | null }

function flatten(items: TreeViewItem[], expanded: Set<string>, parent: string | null = null): VisibleItem[] {
  return items.flatMap((item) => [
    { item, parent },
    ...(item.children && expanded.has(item.id) ? flatten(item.children, expanded, item.id) : []),
  ])
}

/**
 * Nested items such as files and folders. Up and Down move, Right opens, Left closes or goes to the parent,
 * Enter chooses, and typing jumps to a name. Name it with `aria-label`.
 */
function TreeView({
  items,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  className,
  ...props
}: Omit<React.ComponentProps<"ul">, "children"> & {
  items: TreeViewItem[]
  selected?: string | null
  defaultSelected?: string | null
  onSelectedChange?: (id: string) => void
  /** Ids of the open items. */
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (ids: string[]) => void
}) {
  const baseId = React.useId()
  const treeRef = React.useRef<HTMLUListElement>(null)
  const typed = React.useRef({ text: "", at: 0 })
  const [internalSelected, setInternalSelected] = React.useState(defaultSelected)
  const [internalExpanded, setInternalExpanded] = React.useState(defaultExpanded)
  const [active, setActive] = React.useState<string | null>(null)
  const selected = selectedProp === undefined ? internalSelected : selectedProp
  const expanded = new Set(expandedProp ?? internalExpanded)
  const visible = flatten(items, expanded)
  const isVisible = (id: string | null) => id !== null && visible.some((entry) => entry.item.id === id)
  const tabStop = isVisible(active) ? active : isVisible(selected) ? selected : visible[0]?.item.id

  const toggle = (id: string, open: boolean) => {
    const next = open ? [...expanded, id] : [...expanded].filter((other) => other !== id)
    if (expandedProp === undefined) setInternalExpanded(next)
    onExpandedChange?.(next)
  }

  const choose = (item: TreeViewItem) => {
    if (item.disabled) return
    if (selectedProp === undefined) setInternalSelected(item.id)
    onSelectedChange?.(item.id)
  }

  const activate = (item: TreeViewItem) => {
    if (item.disabled) return
    choose(item)
    if (item.children) toggle(item.id, !expanded.has(item.id))
  }

  const focusItem = (id?: string | null) => {
    if (!id) return
    const nodes = treeRef.current?.querySelectorAll<HTMLElement>('[role="treeitem"]')
    ;[...(nodes ?? [])].find((node) => node.dataset.id === id)?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent, { item, parent }: VisibleItem) => {
    // Every open parent hears its children's keys too, so only the focused item answers.
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return
    const index = visible.findIndex((entry) => entry.item.id === item.id)
    const open = expanded.has(item.id)
    const keys: Record<string, () => void> = {
      ArrowDown: () => focusItem(visible[index + 1]?.item.id),
      ArrowUp: () => focusItem(visible[index - 1]?.item.id),
      Home: () => focusItem(visible[0].item.id),
      End: () => focusItem(visible[visible.length - 1].item.id),
      ArrowRight: () => {
        if (!item.children || item.disabled) return
        if (open) focusItem(item.children[0]?.id)
        else toggle(item.id, true)
      },
      ArrowLeft: () => {
        if (item.children && open && !item.disabled) toggle(item.id, false)
        else focusItem(parent)
      },
      Enter: () => activate(item),
      " ": () => choose(item),
    }
    if (keys[event.key]) {
      event.preventDefault()
      keys[event.key]()
      return
    }
    if (event.key.length !== 1) return
    const now = event.timeStamp
    const text = (now - typed.current.at < 600 ? typed.current.text : "") + event.key.toLowerCase()
    typed.current = { text, at: now }
    // One letter moves on to the next match; more letters may stay on this one.
    const start = text.length === 1 ? index + 1 : index
    const order = [...visible.slice(start), ...visible.slice(0, start)]
    focusItem(order.find((entry) => entry.item.label.toLowerCase().startsWith(text))?.item.id)
  }

  const renderItems = (list: TreeViewItem[], parent: string | null, level: number): React.ReactNode =>
    list.map((item, index) => {
      const open = Boolean(item.children) && expanded.has(item.id)
      const labelId = `${baseId}-${item.id}`
      return (
        <li
          key={item.id}
          role="treeitem"
          data-slot="tree-view-item"
          data-id={item.id}
          aria-labelledby={labelId}
          aria-level={level}
          aria-posinset={index + 1}
          aria-setsize={list.length}
          aria-expanded={item.children ? open : undefined}
          aria-selected={item.id === selected}
          aria-disabled={item.disabled || undefined}
          tabIndex={item.id === tabStop ? 0 : -1}
          onFocus={(event) => event.target === event.currentTarget && setActive(item.id)}
          onKeyDown={(event) => handleKeyDown(event, { item, parent })}
          className="min-w-0 outline-none focus-visible:*:data-[slot=tree-view-row]:ring-3 focus-visible:*:data-[slot=tree-view-row]:ring-ring/40"
        >
          <div
            data-slot="tree-view-row"
            data-selected={item.id === selected || undefined}
            onClick={() => activate(item)}
            className={cn(
              "flex h-9 min-w-0 cursor-pointer items-center gap-2 rounded-full pr-3 pl-2 transition-colors select-none hover:bg-accent",
              "data-[selected]:bg-primary/12 data-[selected]:font-semibold data-[selected]:text-[color:color-mix(in_oklab,var(--primary)_50%,var(--foreground))]",
              "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              item.disabled && "pointer-events-none opacity-50"
            )}
          >
            <ChevronRight
              aria-hidden="true"
              className={cn(
                "size-3.5 text-muted-foreground transition-transform motion-reduce:transition-none",
                open && "rotate-90",
                !item.children && "invisible"
              )}
            />
            {item.icon && (
              <span aria-hidden="true" className="flex shrink-0 text-muted-foreground in-data-[selected]:text-current">
                {item.icon}
              </span>
            )}
            <span id={labelId} className="min-w-0 truncate">
              {item.label}
            </span>
            {item.meta !== undefined && (
              <span className="ml-auto shrink-0 pl-2 text-xs font-medium text-muted-foreground tabular-nums">{item.meta}</span>
            )}
          </div>
          {open && (
            <ul role="group" className="mt-0.5 ml-[15px] flex flex-col gap-0.5 border-l pl-2">
              {renderItems(item.children ?? [], item.id, level + 1)}
            </ul>
          )}
        </li>
      )
    })

  return (
    <ul
      ref={treeRef}
      role="tree"
      data-slot="tree-view"
      className={cn("flex w-full min-w-0 flex-col gap-0.5 text-sm", className)}
      {...props}
    >
      {renderItems(items, null, 1)}
    </ul>
  )
}

export { TreeView, type TreeViewItem }
