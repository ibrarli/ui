"use client"

import { CopyButton } from "@/components/ui/copy-button"
import { toast, Toaster } from "@/components/ui/toast"

export default function CopyButtonDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex w-full items-center gap-2 rounded-full bg-card py-1.5 pr-1.5 pl-5 shadow-soft">
        <code data-raw="" className="min-w-0 flex-1 truncate font-mono text-sm">npx apen-ui@latest add copy-button</code>
        <CopyButton value="npx apen-ui@latest add copy-button" label="Copy command" />
      </div>
      <CopyButton
        variant="outline"
        value="https://app.example.com/invite/7f3a"
        onCopy={() => toast.success("Invite link copied")}
      >
        Copy invite link
      </CopyButton>
      <Toaster />
    </div>
  )
}
