import { Heatmap } from "@/components/ui/heatmap"

// Made-up orders: busier on weekdays, with a slow climb towards the end of the year.
const orders = Array.from({ length: 182 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 6, 1 + index))
  const weekend = date.getUTCDay() % 6 === 0
  const wave = (Math.sin(index * 1.7) + Math.sin(index * 0.61) + 2) / 4
  return {
    date: date.toISOString().slice(0, 10),
    value: Math.round(wave * (weekend ? 5 : 16) * (0.6 + index / 300)),
  }
})

export default function HeatmapDemo() {
  return (
    <div className="w-full max-w-lg rounded-3xl bg-card p-6 shadow-soft">
      <p className="mb-4 font-heading font-semibold">Orders</p>
      <Heatmap label="Orders per day" data={orders} endDate="2026-12-25" weeks={24} />
    </div>
  )
}
