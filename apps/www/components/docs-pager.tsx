"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronLeft, ChevronRight } from "apen-icons"

import type { NavGroup } from "@/lib/registry"

/** Previous and next page, in the order of the docs sidebar. */
export function DocsPager({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname()
  const pages = groups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })))
  const index = pages.findIndex((page) => page.href === pathname)
  if (index === -1) return null
  const previous = pages[index - 1]
  const next = pages[index + 1]

  const cardClassName =
    "group flex min-w-0 flex-1 flex-col gap-1 rounded-3xl bg-card p-5 shadow-soft transition-colors outline-none hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/25"

  return (
    <nav aria-label="Previous and next page" className="mt-16 flex flex-col gap-3 sm:flex-row">
      {previous ? (
        <Link href={previous.href} data-slot="docs-pager-link" className={cardClassName}>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" /> Previous
          </span>
          <span className="truncate font-heading font-bold">{previous.label}</span>
        </Link>
      ) : (
        <span className="hidden flex-1 sm:block" />
      )}
      {next && (
        <Link href={next.href} data-slot="docs-pager-link" className={`${cardClassName} items-end text-right`}>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            Next <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="truncate font-heading font-bold">{next.label}</span>
        </Link>
      )}
    </nav>
  )
}
