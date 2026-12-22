import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function SpinnerDemo() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-6">
        <Spinner size="sm" />
        <Spinner />
        <Spinner variant="primary" />
        <Spinner variant="brand" size="lg" label="Loading reports" />
      </div>
      <div className="flex items-center gap-3 rounded-full bg-card px-5 py-3 text-sm font-medium shadow-soft">
        <Spinner size="sm" label="" />
        Syncing 128 invoices
      </div>
      <Button variant="outline" disabled>
        <Spinner size="sm" variant="current" label="" />
        Saving
      </Button>
    </div>
  )
}
