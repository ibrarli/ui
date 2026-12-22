"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "apen-icons"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type CarouselContextValue = {
  viewportRef: React.RefObject<HTMLDivElement | null>
  index: number
  count: number
  canPrevious: boolean
  canNext: boolean
  scrollTo: (index: number) => void
  scrollPrevious: () => void
  scrollNext: () => void
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context) throw new Error("useCarousel must be used within a Carousel.")
  return context
}

/** The scroll positions the viewport can stop at: one per item, minus those that cannot reach the start. */
function snapPoints(viewport: HTMLDivElement) {
  const items = [...viewport.querySelectorAll<HTMLElement>(":scope > [data-slot=carousel-item]")]
  const maxScroll = viewport.scrollWidth - viewport.clientWidth
  const points: number[] = []
  for (const item of items) {
    const point = Math.min(item.offsetLeft - items[0].offsetLeft, maxScroll)
    if (points.length === 0 || point - points[points.length - 1] > 1) points.push(point)
  }
  return points.length > 0 ? points : [0]
}

/**
 * Slides that scroll sideways with native scroll snapping: swipe, trackpad, buttons, dots and the arrow keys
 * all work, with no carousel library. Show several at once by giving CarouselItem a basis, such as `basis-1/3`.
 */
function Carousel({
  className,
  onIndexChange,
  onKeyDown,
  children,
  ...props
}: React.ComponentProps<"div"> & { onIndexChange?: (index: number) => void }) {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const [state, setState] = React.useState({ index: 0, count: 1, canPrevious: false, canNext: false })
  const reportedIndex = React.useRef(0)

  React.useEffect(() => {
    if (reportedIndex.current === state.index) return
    reportedIndex.current = state.index
    onIndexChange?.(state.index)
  }, [state.index, onIndexChange])

  const measure = React.useCallback(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const points = snapPoints(viewport)
    const left = viewport.scrollLeft
    let index = 0
    points.forEach((point, i) => {
      if (Math.abs(point - left) < Math.abs(points[index] - left)) index = i
    })
    setState((current) => {
      const next = {
        index,
        count: points.length,
        canPrevious: left > 1,
        canNext: left < viewport.scrollWidth - viewport.clientWidth - 1,
      }
      return current.index === next.index &&
        current.count === next.count &&
        current.canPrevious === next.canPrevious &&
        current.canNext === next.canNext
        ? current
        : next
    })
  }, [])

  React.useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    measure()
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    viewport.addEventListener("scroll", onScroll, { passive: true })
    const resize = new ResizeObserver(measure)
    resize.observe(viewport)
    const mutations = new MutationObserver(measure)
    mutations.observe(viewport, { childList: true })
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener("scroll", onScroll)
      resize.disconnect()
      mutations.disconnect()
    }
  }, [measure])

  const scrollTo = React.useCallback((target: number) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const points = snapPoints(viewport)
    const clamped = Math.min(Math.max(target, 0), points.length - 1)
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    viewport.scrollTo({ left: points[clamped], behavior: reduceMotion ? "auto" : "smooth" })
  }, [])

  const scrollPrevious = React.useCallback(() => scrollTo(state.index - 1), [scrollTo, state.index])
  const scrollNext = React.useCallback(() => scrollTo(state.index + 1), [scrollTo, state.index])

  return (
    <CarouselContext.Provider value={{ viewportRef, ...state, scrollTo, scrollPrevious, scrollNext }}>
      <div
        data-slot="carousel"
        role="region"
        aria-roledescription="carousel"
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          const target = event.target as HTMLElement
          if (target.closest("input, textarea, select, [contenteditable=true]")) return
          if (event.key === "ArrowLeft") {
            event.preventDefault()
            scrollPrevious()
          } else if (event.key === "ArrowRight") {
            event.preventDefault()
            scrollNext()
          }
        }}
        className={cn("relative flex min-w-0 flex-col gap-4", className)}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

/** The scrolling row. Name it for keyboard users with `aria-label` if the carousel has none. */
function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { viewportRef } = useCarousel()

  return (
    <div
      ref={viewportRef}
      data-slot="carousel-content"
      tabIndex={0}
      className={cn(
        "relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-3xl outline-none [scrollbar-width:none] focus-visible:ring-4 focus-visible:ring-ring/25 [&::-webkit-scrollbar]:hidden",
        className
      )}
      {...props}
    />
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="carousel-item"
      role="group"
      aria-roledescription="slide"
      className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", className)}
      {...props}
    />
  )
}

function CarouselPrevious({
  className,
  variant = "secondary",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { canPrevious, scrollPrevious } = useCarousel()

  return (
    <Button
      data-slot="carousel-previous"
      type="button"
      variant={variant}
      size={size}
      disabled={!canPrevious}
      onClick={scrollPrevious}
      aria-label="Previous slide"
      className={className}
      {...props}
    >
      <ChevronLeft />
    </Button>
  )
}

function CarouselNext({
  className,
  variant = "secondary",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { canNext, scrollNext } = useCarousel()

  return (
    <Button
      data-slot="carousel-next"
      type="button"
      variant={variant}
      size={size}
      disabled={!canNext}
      onClick={scrollNext}
      aria-label="Next slide"
      className={className}
      {...props}
    >
      <ChevronRight />
    </Button>
  )
}

/** One dot per stop. The current one is wider and marked with `aria-current`. */
function CarouselDots({ className, ...props }: React.ComponentProps<"div">) {
  const { count, index, scrollTo } = useCarousel()
  if (count < 2) return null

  return (
    <div
      data-slot="carousel-dots"
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      {Array.from({ length: count }, (_, dot) => (
        <button
          key={dot}
          type="button"
          aria-label={`Go to slide ${dot + 1} of ${count}`}
          aria-current={dot === index || undefined}
          onClick={() => scrollTo(dot)}
          className="group/dot flex h-6 min-w-6 items-center justify-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
        >
          <span
            className={cn(
              "h-2 rounded-full transition-all duration-300 motion-reduce:transition-none",
              dot === index ? "w-6 bg-primary" : "w-2 bg-muted-foreground/40 group-hover/dot:bg-muted-foreground/70"
            )}
          />
        </button>
      ))}
    </div>
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
}
