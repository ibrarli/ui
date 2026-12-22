import { ChevronDown, ChevronLeft, ChevronRight, Plus } from "apen-icons"

import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"

export default function ButtonGroupDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <ButtonGroup aria-label="Pages">
        <Button variant="outline" size="icon" aria-label="Previous page">
          <ChevronLeft />
        </Button>
        <Button variant="outline">Page 3 of 12</Button>
        <Button variant="outline" size="icon" aria-label="Next page">
          <ChevronRight />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Create">
        <Button>
          <Plus /> New invoice
        </Button>
        <ButtonGroupSeparator className="bg-primary-foreground/30" />
        <Button size="icon" aria-label="More ways to create">
          <ChevronDown />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Workspace address" className="w-full">
        <ButtonGroupText>https://</ButtonGroupText>
        <Input aria-label="Workspace address" placeholder="acme" />
        <ButtonGroupText>.apenapps.com</ButtonGroupText>
      </ButtonGroup>
    </div>
  )
}
