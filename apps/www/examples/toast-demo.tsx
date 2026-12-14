"use client"

import { Button } from "@/components/ui/button"
import { toast, Toaster } from "@/components/ui/toast"

function exportReport() {
  return new Promise<{ rows: number }>((resolve) => setTimeout(() => resolve({ rows: 1284 }), 1500))
}

export default function ToastDemo() {
  return (
    <div className="flex max-w-md flex-wrap justify-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast("Invoice archived", {
            description: "INV-1042 moved to the archive.",
            action: { label: "Undo", onClick: () => toast.success("Invoice restored") },
          })
        }
      >
        With action
      </Button>
      <Button variant="outline" onClick={() => toast.success("Changes saved")}>
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.error("Payment failed", { description: "The card was declined. Try another one." })}
      >
        Error
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Storage is almost full")}>
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.promise(exportReport(), {
            loading: "Exporting report...",
            success: (report) => `Exported ${report.rows.toLocaleString("en-US")} rows`,
            error: "The export failed",
          })
        }
      >
        Promise
      </Button>

      {/* Add this once, in your root layout. */}
      <Toaster />
    </div>
  )
}
