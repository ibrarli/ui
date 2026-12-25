import { UsageBar } from "@/components/ui/usage-bar"

const gigabytes = (value: number) => `${value} GB`

export default function UsageBarDemo() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="rounded-3xl bg-card p-6 shadow-soft">
        <UsageBar
          label="Storage"
          max={100}
          formatValue={gigabytes}
          segments={[
            { label: "Images", value: 38 },
            { label: "Videos", value: 21 },
            { label: "Documents", value: 9 },
          ]}
        />
      </div>
      <div className="rounded-3xl bg-card p-6 shadow-soft">
        <UsageBar
          label="Emails this month"
          max={5000}
          segments={[
            { label: "Receipts", value: 3900, color: "var(--info)" },
            { label: "Newsletters", value: 1450, color: "var(--destructive)" },
          ]}
        />
      </div>
    </div>
  )
}
