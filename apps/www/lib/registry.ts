import fs from "node:fs"
import path from "node:path"

import { gettingStarted, newComponents } from "@/lib/site"

// The JSON registry is generated from packages/ui before dev and build.
const REGISTRY_DIR = path.join(process.cwd(), "public/r")
const EXAMPLES_DIR = path.join(process.cwd(), "examples")

export type RegistryFile = { path: string; type: string; content: string }

export type RegistryItem = {
  name: string
  type: string
  title: string
  description?: string
  category?: string
  dependencies: string[]
  registryDependencies: string[]
  files: RegistryFile[]
}

export const categories = [
  { id: "dashboard", label: "Dashboard", description: "Sidebar, charts, stat cards, tables and timelines." },
  { id: "forms", label: "Forms", description: "Inputs, pickers and controls with labels and errors wired up." },
  { id: "display", label: "Display", description: "Cards, badges, avatars, carousels and other ways to show content." },
  { id: "feedback", label: "Feedback", description: "Alerts, toasts, banners, spinners and empty states." },
  { id: "overlay", label: "Overlays", description: "Dialogs, sheets, menus and popovers above the page." },
  { id: "navigation", label: "Navigation", description: "Command palette, tabs, menus, breadcrumbs and steps." },
]

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(REGISTRY_DIR, file), "utf8")) as T
}

export function getComponents() {
  return readJson<Omit<RegistryItem, "files">[]>("index.json").filter((item) => item.type === "registry:ui")
}

export function getComponent(name: string) {
  if (!fs.existsSync(path.join(REGISTRY_DIR, `${name}.json`))) return null
  return readJson<RegistryItem>(`${name}.json`)
}

export function getComponentGroups() {
  const components = getComponents()
  return categories
    .map((category) => ({
      ...category,
      items: components.filter((item) => item.category === category.id),
    }))
    .filter((group) => group.items.length > 0)
}

/** Source of the docs example, with the registry alias the user will also have. */
export function getExampleSource(name: string) {
  const file = path.join(EXAMPLES_DIR, `${name}-demo.tsx`)
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim() : null
}

export type NavItem = { href: string; label: string; badge?: string }
export type NavGroup = { id: string; label: string; items: NavItem[] }

/** Every docs page in reading order, grouped as the sidebar shows them. */
export function getDocsNav(): NavGroup[] {
  return [
    {
      id: "getting-started",
      label: "Getting started",
      items: [
        ...gettingStarted.map(({ href, label }) => ({ href, label })),
        { href: "/docs/components", label: "All components" },
      ],
    },
    ...getComponentGroups().map((group) => ({
      id: group.id,
      label: group.label,
      items: group.items.map((item) => ({
        href: `/docs/components/${item.name}`,
        label: item.title,
        badge: newComponents.has(item.name) ? "New" : undefined,
      })),
    })),
  ]
}

export type SearchItem = { href: string; label: string; group: string; description?: string }

/** What the ⌘K search can open. */
export function getSearchItems(): SearchItem[] {
  return [
    ...gettingStarted.map((page) => ({ ...page, group: "Getting started" })),
    { href: "/docs/components", label: "All components", group: "Getting started", description: "Browse every component." },
    { href: "/dashboard", label: "Dashboard example", group: "Getting started", description: "A full dashboard built with Apen UI." },
    ...getComponentGroups().flatMap((group) =>
      group.items.map((item) => ({
        href: `/docs/components/${item.name}`,
        label: item.title,
        group: group.label,
        description: item.description,
      }))
    ),
  ]
}

/** The names a component file exports, for the usage example. */
export function getExportNames(item: RegistryItem) {
  const source = item.files[0]?.content ?? ""
  const match = source.match(/export\s*\{([^}]+)\}/)
  if (!match) return []
  return match[1]
    .split(",")
    .map((name) => name.trim().replace(/^type\s+/, ""))
    .filter((name) => /^[A-Z]/.test(name))
}
