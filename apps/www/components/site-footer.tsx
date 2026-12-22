import Link from "next/link"

import { categories } from "@/lib/registry"
import { gettingStarted, siteConfig } from "@/lib/site"
import { CopyButton } from "@/components/ui/copy-button"
import { GitHubIcon } from "@/components/icons"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"

type FooterLink = { href: string; label: string; external?: boolean }

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Documentation",
    links: gettingStarted.filter((page) => page.href !== "/themes").map(({ href, label }) => ({ href, label })),
  },
  {
    title: "Components",
    links: [
      ...categories.map((category) => ({ href: `/docs/components#${category.id}`, label: category.label })),
      { href: "/docs/components", label: "All components" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/themes", label: "Theme customizer" },
      { href: "/dashboard", label: "Dashboard example" },
      { href: "/r/index.json", label: "Registry JSON", external: true },
      { href: siteConfig.links.npm, label: "npm package", external: true },
      { href: siteConfig.links.issues, label: "Report an issue", external: true },
    ],
  },
  {
    title: "Apen Apps",
    links: [
      { href: siteConfig.links.apenApps, label: "apenapps.com", external: true },
      { href: siteConfig.links.brand, label: "Brand", external: true },
      { href: siteConfig.links.createApen, label: "create-apen", external: true },
      { href: siteConfig.links.apenIcons, label: "apen-icons", external: true },
    ],
  },
]

const linkClassName =
  "rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25"

export function SiteFooter() {
  return (
    <footer className="px-4 pt-8 pb-6 md:px-6">
      <div className="overflow-hidden rounded-3xl bg-card shadow-soft">
        <div className="grid gap-10 px-6 py-10 md:px-10 lg:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))] lg:gap-8">
          <div className="flex max-w-sm flex-col gap-5">
            <Link href="/" aria-label={`${siteConfig.name} home`} className="w-fit">
              <Logo className="text-2xl" />
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Rounded, accessible React components for dashboards and products. Copy them into your project and own
              the code.
            </p>
            <div className="flex items-center gap-2 rounded-full bg-muted/70 py-1 pr-1 pl-4">
              <code className="min-w-0 flex-1 truncate font-mono text-xs">npx apen-ui@latest init</code>
              <CopyButton value="npx apen-ui@latest init" label="Copy install command" />
            </div>
            <div className="flex items-center gap-1">
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <GitHubIcon className="size-4" />
              </a>
              <a
                href={siteConfig.links.npm}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 items-center rounded-full px-3 font-mono text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                npm
              </a>
              <ThemeToggle />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:contents">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
                <h2 className="text-sm font-bold">{column.title}</h2>
                <ul className="flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      {link.external ? (
                        <a href={link.href} target={link.href.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className={linkClassName}>
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={linkClassName}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border px-6 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-10">
          <p>
            © {new Date().getFullYear()} Apen Apps · MIT licence · v{siteConfig.version}
          </p>
          <a
            href={siteConfig.links.apenApps}
            target="_blank"
            rel="noreferrer"
            className="flex w-fit items-center gap-2.5 rounded-full transition-opacity hover:opacity-80"
          >
            <span>Made by</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- the official SVG logo, shown as it is */}
            <img src="/brand/horizontal_color_light.svg" alt="Apen Apps" width={113} height={21} className="h-5 w-auto dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/horizontal_color_dark.svg" alt="Apen Apps" width={113} height={21} className="hidden h-5 w-auto dark:block" />
          </a>
        </div>
      </div>
    </footer>
  )
}
