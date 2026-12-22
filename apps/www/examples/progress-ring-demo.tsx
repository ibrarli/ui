import { ProgressRing } from "@/components/ui/progress-ring"

export default function ProgressRingDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-card p-6 shadow-soft">
        <ProgressRing value={72} size={120} thickness={10} aria-label="Monthly revenue goal" />
        <div className="text-center">
          <p className="text-sm font-semibold">Monthly goal</p>
          <p className="text-xs text-muted-foreground">$36,000 of $50,000</p>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-soft">
        {[
          { label: "Storage", value: 68, variant: "info" },
          { label: "Seats", value: 9, max: 10, variant: "warning" },
          { label: "Onboarding", value: 100, variant: "success" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <ProgressRing value={item.value} max={item.max} size={44} thickness={5} variant={item.variant as "info"} aria-label={item.label} />
            <span className="text-sm font-semibold">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
