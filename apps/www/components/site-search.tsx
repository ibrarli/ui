"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { ArrowRight, Search } from "apen-icons"

import type { SearchItem } from "@/lib/registry"
import { cn } from "@/lib/utils"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

/**
 * Names beat categories, and categories beat descriptions, so "tag" finds Tag Input first.
 * cmdk's default fuzzy match would also rank "Installation" (t…a…g) above it.
 */
function score(_value: string, search: string, keywords?: string[]) {
  const [label = "", group = "", description = ""] = (keywords ?? []).map((word) => word.toLowerCase())
  const query = search.trim().toLowerCase()
  if (!query) return 1
  if (label === query) return 1
  if (label.startsWith(query)) return 0.9
  if (label.split(/[\s-]+/).some((word) => word.startsWith(query))) return 0.8
  if (label.includes(query)) return 0.6
  if (group.startsWith(query)) return 0.4
  if (description.includes(query)) return 0.2
  return 0
}

/** The search field in the header and the ⌘K dialog it opens. */
export function SiteSearch({ items, className }: { items: SearchItem[]; className?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  // The command palette's own page demonstrates ⌘K, so the site search leaves the shortcut to it there.
  const ownsShortcut = pathname !== "/docs/components/command"
  const [open, setOpen] = React.useState(false)
  const [isMac, setIsMac] = React.useState(true)

  React.useEffect(() => {
    // The platform is only known in the browser, so this runs once after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMac(/Mac|iPhone|iPad/.test(navigator.userAgent))
  }, [])

  React.useEffect(() => {
    if (!ownsShortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [ownsShortcut])

  const groups = React.useMemo(() => {
    const map = new Map<string, SearchItem[]>()
    for (const item of items) map.set(item.group, [...(map.get(item.group) ?? []), item])
    return [...map]
  }, [items])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full bg-muted/80 pr-2 pl-4 text-sm text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25",
          className
        )}
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden flex-1 text-left lg:inline">Search docs…</span>
        <span className="sr-only lg:hidden">Search docs</span>
        <KbdGroup className={ownsShortcut ? "hidden lg:inline-flex" : "hidden"}>
          <Kbd className="bg-card">{isMac ? "⌘" : "Ctrl"}</Kbd>
          <Kbd className="bg-card">K</Kbd>
        </KbdGroup>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-[12%] flex max-h-[76dvh] translate-y-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
        >
          <DialogTitle className="sr-only">Search the docs</DialogTitle>
          <DialogDescription className="sr-only">Find a page or a component.</DialogDescription>
          <Command label="Search the docs" filter={score}>
            <CommandInput placeholder="Search components and pages…" />
            <CommandList className="max-h-[min(28rem,60dvh)]">
              <CommandEmpty>Nothing matches. Try a component name, such as “table”.</CommandEmpty>
              {groups.map(([group, groupItems]) => (
                <CommandGroup key={group} heading={group}>
                  {groupItems.map((item) => (
                    <CommandItem
                      key={item.href}
                      value={item.href}
                      keywords={[item.label, item.group, item.description ?? ""]}
                      onSelect={() => {
                        setOpen(false)
                        router.push(item.href)
                      }}
                      className="group"
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="font-semibold">{item.label}</span>
                        {item.description && (
                          <span className="truncate text-xs text-muted-foreground">{item.description}</span>
                        )}
                      </span>
                      <ArrowRight className="size-3.5 opacity-0 group-data-[selected=true]:opacity-100" />
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  )
}
