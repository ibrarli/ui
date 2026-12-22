"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { List } from "apen-icons"

import type { NavGroup } from "@/lib/registry"
import { Button } from "@/components/ui/button"
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { DocsNav } from "@/components/docs-nav"

/** The docs sidebar for screens narrower than `lg`, in a sheet. */
export function DocsMobileNav({ groups }: { groups: NavGroup[] }) {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()
  const current = groups.flatMap((group) => group.items).find((item) => item.href === pathname)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="secondary" size="sm" className="lg:hidden">
          <List /> {current ? current.label : "Menu"}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(20rem,calc(100vw-2rem))]">
        <SheetHeader>
          <SheetTitle>Documentation</SheetTitle>
          <SheetDescription className="sr-only">Pages and components</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <DocsNav groups={groups} onNavigate={() => setOpen(false)} />
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
