import { getDocsNav } from "@/lib/registry"
import { DocsMobileNav } from "@/components/docs-mobile-nav"
import { DocsNav } from "@/components/docs-nav"
import { DocsPager } from "@/components/docs-pager"

export default function DocsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const groups = getDocsNav()

  return (
    <div className="flex w-full gap-10 px-4 py-8 md:px-6 lg:py-10">
      <aside className="scrollbar-soft sticky top-24 hidden h-[calc(100svh-7rem)] w-60 shrink-0 overflow-y-auto rounded-3xl bg-card p-3 shadow-soft lg:block">
        <DocsNav groups={groups} />
      </aside>
      <main className="prose-docs min-w-0 flex-1 pb-8">
        <div className="mb-6 lg:hidden">
          <DocsMobileNav groups={groups} />
        </div>
        <div className="mx-auto w-full max-w-6xl">
          {children}
          <DocsPager groups={groups} />
        </div>
      </main>
    </div>
  )
}
