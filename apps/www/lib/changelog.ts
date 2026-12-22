import fs from "node:fs"
import path from "node:path"

export type Release = { version: string; date: string; notes: string[] }

/** Reads the repository's CHANGELOG.md at build time: "## 0.4.0 — 2026-12-22" headings with "- " notes. */
export function getReleases(): Release[] {
  const file = path.join(process.cwd(), "../../CHANGELOG.md")
  if (!fs.existsSync(file)) return []
  const releases: Release[] = []
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const heading = line.match(/^##\s+(\S+)\s+[—-]\s+(\S+)/)
    if (heading) {
      releases.push({ version: heading[1], date: heading[2], notes: [] })
    } else if (line.startsWith("- ") && releases.length > 0) {
      releases[releases.length - 1].notes.push(line.slice(2).trim())
    }
  }
  return releases
}
