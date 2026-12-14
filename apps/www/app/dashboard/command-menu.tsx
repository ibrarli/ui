"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Brush, Folder, Home, Mail, PieChart, Search } from "apen-icons"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { toast } from "@/components/ui/toast"

const pages = [
  { label: "Home", href: "/", icon: Home },
  { label: "Components", href: "/docs/components", icon: Folder },
  { label: "Theme customizer", href: "/themes", icon: Brush },
]

export function CommandMenu() {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)

  const run = (action: () => void) => {
    setOpen(false)
    action()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex size-10 shrink-0 items-center justify-center gap-3 rounded-full text-sm text-muted-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/25 lg:w-56 lg:justify-start lg:border lg:border-input lg:bg-card lg:px-4"
      >
        <Search aria-hidden="true" className="size-4 shrink-0" />
        <span className="max-lg:sr-only">Search...</span>
        <kbd className="ml-auto hidden font-sans text-xs font-semibold lg:inline">⌘K</kbd>
      </button>
      <CommandDialog shortcut="k" open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search pages and actions..." />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Go to">
            {pages.map((page) => (
              <CommandItem key={page.href} onSelect={() => run(() => router.push(page.href))}>
                <page.icon /> {page.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => run(() => toast.success("Report sent to your inbox"))}>
              <PieChart /> Email the October report
            </CommandItem>
            <CommandItem onSelect={() => run(() => toast("All messages marked as read"))}>
              <Mail /> Mark messages as read
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
