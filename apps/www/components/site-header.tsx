"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import type { NavGroup, SearchItem } from "@/lib/registry"
import { gettingStarted, mainNav, siteConfig } from "@/lib/site"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarContent,
  NavbarLink,
  NavbarMobileMenu,
  NavbarToggle,
} from "@/components/ui/navbar"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { GitHubIcon } from "@/components/icons"
import { Logo } from "@/components/logo"
import { SiteSearch } from "@/components/site-search"
import { ThemeToggle } from "@/components/theme-toggle"

export function SiteHeader({ search, componentGroups }: { search: SearchItem[]; componentGroups: NavGroup[] }) {
  const pathname = usePathname()
  const inComponents = pathname.startsWith("/docs/components")
  const inDocs = pathname.startsWith("/docs") && !inComponents
  const isActive = (href: string) =>
    href === "/docs" ? inDocs : href === "/docs/components" ? inComponents : pathname.startsWith(href)

  return (
    <Navbar>
      <div className="flex items-center gap-2">
        <NavbarBrand asChild>
          <Link href="/" aria-label={`${siteConfig.name} home`}>
            <Logo />
          </Link>
        </NavbarBrand>
        <Badge asChild variant="secondary" className="hidden font-mono sm:inline-flex">
          <Link href="/docs/changelog" aria-label={`Version ${siteConfig.version}, see the changelog`}>
            v{siteConfig.version}
          </Link>
        </Badge>
      </div>

      <NavbarContent className="overflow-visible">
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger data-active={inDocs || undefined}>Docs</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[34rem] grid-cols-2 gap-1">
                  {gettingStarted.map((page) => (
                    <li key={page.href}>
                      <NavigationMenuLink asChild active={pathname === page.href}>
                        <Link href={page.href}>
                          <span className="font-semibold">{page.label}</span>
                          <span className="text-xs leading-snug text-muted-foreground">{page.description}</span>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger data-active={inComponents || undefined}>Components</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="grid w-[40rem] grid-cols-3 gap-1">
                  {componentGroups.map((group) => (
                    <NavigationMenuLink key={group.id} asChild>
                      <Link href={`/docs/components#${group.id}`}>
                        <span className="flex items-center justify-between font-semibold">
                          {group.label}
                          <span className="text-xs font-medium text-muted-foreground tabular-nums">{group.items.length}</span>
                        </span>
                        <span className="line-clamp-2 text-xs leading-snug text-muted-foreground">
                          {group.items
                            .slice(0, 4)
                            .map((item) => item.label)
                            .join(", ")}
                          …
                        </span>
                      </Link>
                    </NavigationMenuLink>
                  ))}
                  <NavigationMenuLink asChild className="col-span-3 mt-1 flex-row items-center justify-between bg-muted/70">
                    <Link href="/docs/components">
                      <span className="font-semibold">Browse all {componentGroups.reduce((sum, g) => sum + g.items.length, 0)} components</span>
                      <span className="text-xs text-muted-foreground">Search, filter and preview →</span>
                    </Link>
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {mainNav.slice(2).map((item) => (
              <NavigationMenuItem key={item.href}>
                <NavigationMenuLink asChild active={isActive(item.href)} className={`${navigationMenuTriggerStyle()} py-0`}>
                  <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
                    {item.label}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
      </NavbarContent>

      <NavbarActions>
        <SiteSearch items={search} className="w-10 justify-center px-0 lg:w-60 lg:justify-start lg:pr-2 lg:pl-4" />
        <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
          <a href={siteConfig.links.github} target="_blank" rel="noreferrer" aria-label="Apen UI on GitHub">
            <GitHubIcon className="size-4" />
          </a>
        </Button>
        <ThemeToggle />
        <Button variant="brand" size="sm" asChild className="hidden xl:inline-flex">
          <Link href="/docs/installation">Get started</Link>
        </Button>
        <NavbarToggle />
      </NavbarActions>

      <NavbarMobileMenu>
        {mainNav.map((item) => (
          <NavbarLink key={item.href} asChild active={isActive(item.href)}>
            <Link href={item.href}>{item.label}</Link>
          </NavbarLink>
        ))}
        <NavbarLink asChild active={pathname === "/docs/changelog"}>
          <Link href="/docs/changelog">Changelog</Link>
        </NavbarLink>
        <NavbarLink asChild>
          <a href={siteConfig.links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </NavbarLink>
        <Button variant="brand" asChild className="mt-1">
          <Link href="/docs/installation">Get started</Link>
        </Button>
      </NavbarMobileMenu>
    </Navbar>
  )
}
