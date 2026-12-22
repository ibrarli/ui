import { getDocsNav, getSearchItems } from "@/lib/registry"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#content"
        className="sr-only z-50 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <SiteHeader search={getSearchItems()} componentGroups={getDocsNav().slice(1)} />
      <div id="content" className="flex-1">
        {children}
      </div>
      <SiteFooter />
    </div>
  )
}
