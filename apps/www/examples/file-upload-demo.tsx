"use client"

import { FileUpload } from "@/components/ui/file-upload"

export default function FileUploadDemo() {
  return (
    <FileUpload
      multiple
      accept="image/*,.pdf"
      maxFiles={3}
      maxSize={2 * 1024 * 1024}
      description="Images or PDF, up to 2 MB each. 3 files at most."
      className="max-w-md"
    />
  )
}
