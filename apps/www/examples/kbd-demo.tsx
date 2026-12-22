import { Kbd, KbdGroup } from "@/components/ui/kbd"

export default function KbdDemo() {
  return (
    <div className="flex flex-col items-center gap-4 text-sm text-muted-foreground">
      <p className="flex items-center gap-2">
        Search with
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </p>
      <p className="flex flex-wrap items-center justify-center gap-2">
        Move with <Kbd>↑</Kbd> <Kbd>↓</Kbd>, open with <Kbd>Enter</Kbd> and close with <Kbd>Esc</Kbd>
      </p>
    </div>
  )
}
