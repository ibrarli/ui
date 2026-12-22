import { Calendar } from "apen-icons"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

export default function HoverCardDemo() {
  return (
    <p className="text-sm text-muted-foreground">
      Assigned to{" "}
      <HoverCard>
        <HoverCardTrigger asChild>
          <a href="#amara" className="font-semibold text-foreground underline decoration-dotted underline-offset-4">
            @amara
          </a>
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex gap-4">
            <Avatar className="size-12">
              <AvatarFallback>AO</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <p className="font-heading font-bold">Amara Okafor</p>
              <p className="text-sm text-muted-foreground">Design lead. Owns the billing and onboarding flows.</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="size-3.5" /> Joined March 2024
              </p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </p>
  )
}
