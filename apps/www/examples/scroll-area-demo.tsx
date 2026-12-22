import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

const releases = Array.from({ length: 24 }, (_, index) => `v1.${24 - index}.0`)

export default function ScrollAreaDemo() {
  return (
    <ScrollArea
      className="h-72 w-56 rounded-3xl bg-card shadow-soft"
      viewportProps={{ tabIndex: 0, "aria-label": "Releases" }}
    >
      <div className="p-5">
        <p className="mb-3 font-heading text-sm font-bold">Releases</p>
        {releases.map((release, index) => (
          <div key={release}>
            <p className="py-2 text-sm tabular-nums">{release}</p>
            {index < releases.length - 1 && <Separator />}
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
