import Link from "next/link"
import { Search } from "apen-icons"

import { getDocsNav, getSearchItems } from "@/lib/registry"
import { Button } from "@/components/ui/button"
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
} from "@/components/ui/empty-state"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader search={getSearchItems()} componentGroups={getDocsNav().slice(1)} />
      <main id="content" className="flex flex-1 items-center justify-center px-4 py-24">
        <EmptyState className="max-w-lg">
          <EmptyStateIcon variant="brand">
            <Search />
          </EmptyStateIcon>
          <p className="font-heading text-sm font-bold text-muted-foreground">404</p>
          <h1 className="-mt-2 text-3xl font-bold tracking-tight">This page doesn’t exist</h1>
          <EmptyStateDescription className="mt-0">
            The address may be mistyped, or the page has moved. Search the docs with ⌘K, or start from one of these.
          </EmptyStateDescription>
          <EmptyStateActions>
            <Button asChild>
              <Link href="/docs/components">Browse components</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/">Go to the home page</Link>
            </Button>
          </EmptyStateActions>
        </EmptyState>
      </main>
      <SiteFooter />
    </div>
  )
}
