"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import type { NavGroup } from "@/lib/registry"
import { cn } from "@/lib/utils"

export function DocsNav({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Docs" className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.id} className="flex flex-col gap-0.5">
          <p className="flex items-center justify-between px-3 pb-1.5 text-xs font-bold tracking-wide text-foreground uppercase">
            {group.label}
            {group.id !== "getting-started" && (
              <span className="font-medium text-muted-foreground tabular-nums">{group.items.length}</span>
            )}
          </p>
          {group.items.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25",
                  active && "bg-primary/10 font-semibold text-foreground hover:bg-primary/15"
                )}
              >
                <span className="truncate">{item.label}</span>
                {item.badge && (
                  <span className="shrink-0 rounded-full bg-info/12 px-1.5 py-px text-[10px] font-bold text-[color:color-mix(in_oklab,var(--info)_50%,var(--foreground))] uppercase">
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
