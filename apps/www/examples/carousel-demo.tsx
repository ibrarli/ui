import { Bolt, PieChart, Shield, Sparkle, User } from "apen-icons"

import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

const slides = [
  { icon: PieChart, title: "Revenue reports", body: "See income by month, plan and region." },
  { icon: User, title: "Customer profiles", body: "Every invoice, note and call in one place." },
  { icon: Bolt, title: "Automations", body: "Send reminders when an invoice is late." },
  { icon: Shield, title: "Roles", body: "Choose who can see and change each record." },
  { icon: Sparkle, title: "Themes", body: "Make it yours with one CSS variable." },
]

export default function CarouselDemo() {
  return (
    <Carousel aria-label="Features" className="w-full max-w-xl">
      <CarouselContent>
        {slides.map((slide, index) => (
          <CarouselItem key={slide.title} aria-label={`${index + 1} of ${slides.length}`} className="basis-4/5 sm:basis-1/2">
            <div className="flex h-44 flex-col justify-between rounded-3xl bg-card p-6 shadow-soft">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <slide.icon className="size-5" />
              </span>
              <div>
                <p className="font-heading font-bold">{slide.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{slide.body}</p>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="flex items-center justify-between">
        <CarouselDots />
        <div className="flex gap-2">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </div>
    </Carousel>
  )
}
