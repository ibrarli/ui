"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Search, X } from "apen-icons"

import { cn } from "@/lib/utils"
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/components/ui/empty-state"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type GalleryItem = { name: string; title: string; description?: string; isNew: boolean }
type GalleryGroup = { id: string; label: string; description: string; items: GalleryItem[] }

/** Every component, filtered by text and category. */
export function ComponentsGallery({ groups }: { groups: GalleryGroup[] }) {
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState("all")
  const total = groups.reduce((sum, group) => sum + group.items.length, 0)
  const needle = query.trim().toLowerCase()

  const visible = groups
    .filter((group) => category === "all" || group.id === category)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        needle === "" ? true : `${item.title} ${item.name} ${item.description ?? ""}`.toLowerCase().includes(needle)
      ),
    }))
    .filter((group) => group.items.length > 0)
  const shown = visible.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <InputGroup className="md:max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter components"
            aria-label="Filter components"
          />
          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton aria-label="Clear filter" onClick={() => setQuery("")}>
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        <ToggleGroup
          type="single"
          value={category}
          onValueChange={(value) => setCategory(value || "all")}
          aria-label="Category"
          className="scrollbar-soft max-w-full flex-wrap"
        >
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          {groups.map((group) => (
            <ToggleGroupItem key={group.id} value={group.id}>
              {group.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p aria-live="polite" className="text-sm text-muted-foreground md:ml-auto">
          {shown === total ? `${total} components` : `${shown} of ${total}`}
        </p>
      </div>

      {visible.length === 0 ? (
        <EmptyState variant="muted">
          <EmptyStateTitle>No components match “{query}”</EmptyStateTitle>
          <EmptyStateDescription>Try a shorter word, or look in every category.</EmptyStateDescription>
          <EmptyStateActions>
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("")
                setCategory("all")
              }}
            >
              Clear filters
            </Button>
          </EmptyStateActions>
        </EmptyState>
      ) : (
        visible.map((group) => (
          <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="scroll-mt-28">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id={`${group.id}-heading`} className="m-0! text-2xl font-bold tracking-tight">
                {group.label}
              </h2>
              <p className="m-0! text-sm text-muted-foreground">{group.description}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {group.items.map((item) => (
                <Link
                  key={item.name}
                  href={`/docs/components/${item.name}`}
                  data-slot="component-link"
                  className={cn(
                    "group relative flex flex-col gap-1.5 rounded-3xl bg-card p-5 shadow-soft transition-[background-color,transform] outline-none hover:-translate-y-0.5 hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/25 motion-reduce:hover:translate-y-0"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-heading font-bold">{item.title}</span>
                    {item.isNew && (
                      <span className="rounded-full bg-info/12 px-1.5 py-px text-[10px] font-bold text-[color:color-mix(in_oklab,var(--info)_50%,var(--foreground))] uppercase">
                        New
                      </span>
                    )}
                    <ArrowRight className="ml-auto size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{item.description}</span>
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
