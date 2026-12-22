import { Sparkle } from "apen-icons"

import { getReleases } from "@/lib/changelog"
import { siteConfig } from "@/lib/site"
import { Badge } from "@/components/ui/badge"
import {
  Timeline,
  TimelineContent,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline"
import { PageHeader } from "../page-header"

export const metadata = {
  title: "Changelog",
  description: "What changed in each release of Apen UI.",
}

/** Turns `code` spans in a note into <code> elements. */
function Note({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, index) =>
        part.startsWith("`") ? <code key={index}>{part.slice(1, -1)}</code> : <span key={index}>{part}</span>
      )}
    </>
  )
}

export default function ChangelogPage() {
  const releases = getReleases()

  return (
    <>
      <PageHeader
        title="Changelog"
        description="Every release of the apen-ui CLI and its components. Run npx apen-ui@latest to get the newest."
      />
      <Timeline>
        {releases.map((release, index) => (
          <TimelineItem key={release.version}>
            <TimelineIndicator variant={index === 0 ? "brand" : "default"}>
              {index === 0 ? <Sparkle /> : undefined}
            </TimelineIndicator>
            <TimelineContent className="gap-3">
              <TimelineHeader className="justify-start">
                <TimelineTitle id={`v${release.version}`} className="font-heading text-xl font-bold">
                  {release.version}
                </TimelineTitle>
                {release.version === siteConfig.version && <Badge variant="success">Latest</Badge>}
                <TimelineTime dateTime={release.date} className="ml-auto">
                  {new Date(`${release.date}T00:00:00Z`).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </TimelineTime>
              </TimelineHeader>
              <ul className="m-0! flex flex-col gap-2 rounded-3xl bg-card p-5 shadow-soft">
                {release.notes.map((note) => (
                  <li key={note} className="ml-4 list-disc text-sm leading-relaxed text-muted-foreground">
                    <Note text={note} />
                  </li>
                ))}
              </ul>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </>
  )
}
