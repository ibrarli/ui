import type { MetadataRoute } from "next"

import { getComponents } from "@/lib/registry"
import { gettingStarted, siteConfig } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", ...gettingStarted.map((page) => page.href), "/docs/components", "/dashboard"]
  return [
    ...pages.map((page) => ({
      url: `${siteConfig.url}${page === "/" ? "" : page}`,
      changeFrequency: "weekly" as const,
      priority: page === "/" ? 1 : 0.8,
    })),
    ...getComponents().map((item) => ({
      url: `${siteConfig.url}/docs/components/${item.name}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]
}
