import cliPackage from "../../../packages/cli/package.json"

export const siteConfig = {
  name: "Apen UI",
  url: "https://ui.apenapps.com",
  version: cliPackage.version,
  description:
    "Rounded, dashboard-ready React components by Apen Apps. Copy them into your project with one command and make them your own.",
  links: {
    github: "https://github.com/ibrarli/ui",
    issues: "https://github.com/ibrarli/ui/issues",
    source: "https://github.com/ibrarli/ui/blob/main/packages/ui/src/ui",
    npm: "https://www.npmjs.com/package/apen-ui",
    apenApps: "https://www.apenapps.com",
    brand: "https://www.apenapps.com/brand",
    createApen: "https://www.npmjs.com/package/create-apen",
    apenIcons: "https://www.npmjs.com/package/apen-icons",
  },
}

export const mainNav = [
  { href: "/docs", label: "Docs" },
  { href: "/docs/components", label: "Components" },
  { href: "/themes", label: "Themes" },
  { href: "/dashboard", label: "Dashboard" },
]

/** The pages under "Getting started", in reading order. */
export const gettingStarted = [
  { href: "/docs", label: "Introduction", description: "What Apen UI is and how it works." },
  { href: "/docs/installation", label: "Installation", description: "Set up a project and add your first component." },
  { href: "/docs/theming", label: "Theming", description: "Colours, radius and fonts as CSS variables." },
  { href: "/themes", label: "Theme customizer", description: "Pick colours and fonts, then copy the CSS." },
  { href: "/docs/cli", label: "CLI", description: "Every command and option of apen-ui." },
  { href: "/docs/changelog", label: "Changelog", description: "What changed in each release." },
]

/** Components added in the latest release, marked "New" in the docs. */
export const newComponents = new Set([
  "banner",
  "button-group",
  "carousel",
  "copy-button",
  "empty-state",
  "field",
  "hover-card",
  "input-group",
  "input-otp",
  "kbd",
  "menubar",
  "navigation-menu",
  "number-input",
  "password-input",
  "progress-ring",
  "rating",
  "scroll-area",
  "spinner",
  "tag-input",
  "timeline",
])
