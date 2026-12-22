import { Megaphone, TriangleAlert } from "apen-icons"

import { Banner, BannerActions, BannerClose, BannerContent, BannerDescription, BannerTitle } from "@/components/ui/banner"
import { Button } from "@/components/ui/button"

export default function BannerDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-3">
      <Banner variant="inverse" aria-label="Release">
        <Megaphone />
        <BannerContent>
          <BannerTitle>Apen UI 0.4 is out.</BannerTitle>
          <BannerDescription>20 new components, from tag inputs to carousels.</BannerDescription>
        </BannerContent>
        <BannerActions>
          <Button size="sm" variant="secondary">
            Read more
          </Button>
        </BannerActions>
        <BannerClose />
      </Banner>
      <Banner variant="warning" aria-label="Maintenance">
        <TriangleAlert />
        <BannerContent>
          <BannerTitle>Planned maintenance</BannerTitle>
          <BannerDescription>Sunday 02:00 to 03:00 UTC. Exports will be paused.</BannerDescription>
        </BannerContent>
        <BannerClose />
      </Banner>
      <Banner variant="primary" aria-label="Trial">
        <BannerContent>
          <BannerTitle>Your trial ends in 3 days.</BannerTitle>
        </BannerContent>
        <BannerActions>
          <Button size="sm">Choose a plan</Button>
        </BannerActions>
      </Banner>
    </div>
  )
}
