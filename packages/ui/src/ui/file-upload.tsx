"use client"

import * as React from "react"
import { ArrowUp, Folder, X } from "apen-icons"

import { cn } from "@/lib/utils"

type FileRejection = { file: File; reason: "type" | "size" | "count"; message: string }

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  const units = ["KB", "MB", "GB", "TB"]
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${value >= 10 ? Math.round(value) : Math.round(value * 10) / 10} ${units[unit]}`
}

/** Follows the accept attribute: ".pdf", "image/*" and "image/png" all work. */
function matchesAccept(file: File, accept?: string) {
  const rules = accept?.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean) ?? []
  if (rules.length === 0) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule)
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1))
    return type === rule
  })
}

function isSameFile(a: File, b: File) {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
}

function syncInput(input: HTMLInputElement | null, files: File[]) {
  if (!input) return
  const transfer = new DataTransfer()
  files.forEach((file) => transfer.items.add(file))
  input.files = transfer.files
}

type FileUploadProps = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "children"
> & {
  value?: File[]
  onFilesChange?: (files: File[]) => void
  onFilesRejected?: (rejections: FileRejection[]) => void
  /** The largest file allowed, in bytes. */
  maxSize?: number
  maxFiles?: number
  title?: React.ReactNode
  /** Help text. Defaults to the size and count limits. */
  description?: React.ReactNode
  /** Extra content for each row, like a progress bar. */
  renderFile?: (file: File) => React.ReactNode
}

function FileUpload({
  value,
  onFilesChange,
  onFilesRejected,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  disabled,
  title = "Drop files here or browse",
  description,
  renderFile,
  className,
  ...props
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [internal, setInternal] = React.useState<File[]>([])
  const [rejections, setRejections] = React.useState<FileRejection[]>([])
  const [isDragging, setIsDragging] = React.useState(false)
  const descriptionId = React.useId()
  const files = value ?? internal
  const limit = multiple ? (maxFiles ?? Infinity) : 1

  // The input always holds the listed files, so a plain form submits dropped files
  // and never submits rejected ones.
  React.useEffect(() => syncInput(inputRef.current, files), [files])

  const commit = (next: File[]) => {
    if (value === undefined) setInternal(next)
    onFilesChange?.(next)
  }

  const addFiles = (incoming: File[]) => {
    if (disabled || incoming.length === 0) return
    const accepted: File[] = []
    const rejected: FileRejection[] = []

    for (const file of incoming) {
      if (!matchesAccept(file, accept)) {
        rejected.push({ file, reason: "type", message: "This file type is not accepted." })
      } else if (maxSize !== undefined && file.size > maxSize) {
        rejected.push({ file, reason: "size", message: `Larger than ${formatBytes(maxSize)}.` })
      } else if (!multiple) {
        // A new file replaces the old one.
        if (accepted.length === 0) accepted.push(file)
        else rejected.push({ file, reason: "count", message: "Only one file is allowed." })
      } else if (![...files, ...accepted].some((item) => isSameFile(item, file))) {
        if (files.length + accepted.length < limit) accepted.push(file)
        else rejected.push({ file, reason: "count", message: `Only ${limit} files are allowed.` })
      }
    }

    syncInput(inputRef.current, files)
    setRejections(rejected)
    if (rejected.length > 0) onFilesRejected?.(rejected)
    if (accepted.length > 0) commit(multiple ? [...files, ...accepted] : accepted)
  }

  const hints = [
    maxSize !== undefined && `Up to ${formatBytes(maxSize)} each`,
    multiple && maxFiles !== undefined && `${maxFiles} files at most`,
  ].filter(Boolean)
  const hint = description ?? (hints.length > 0 ? hints.join(" · ") : null)

  return (
    <div data-slot="file-upload" className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      <label
        data-slot="file-upload-dropzone"
        data-dragging={isDragging || undefined}
        data-disabled={disabled || undefined}
        onDragEnter={(event) => {
          event.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          addFiles([...event.dataTransfer.files])
        }}
        className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-input bg-card px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-primary/4 has-focus-visible:border-primary has-focus-visible:ring-4 has-focus-visible:ring-ring/15 has-aria-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50 data-dragging:border-primary data-dragging:bg-primary/8"
      >
        <input
          ref={inputRef}
          type="file"
          data-slot="file-upload-input"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-describedby={hint ? descriptionId : undefined}
          onChange={(event) => addFiles([...(event.target.files ?? [])])}
          className="sr-only"
          {...props}
        />
        <span
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"
        >
          <ArrowUp className="size-5" />
        </span>
        <span className="grid gap-1">
          <span className="text-sm font-semibold">{title}</span>
          {hint && (
            <span id={descriptionId} className="text-xs text-muted-foreground">
              {hint}
            </span>
          )}
        </span>
      </label>

      {rejections.length > 0 && (
        <ul role="alert" data-slot="file-upload-errors" className="grid gap-1 px-2 text-xs text-destructive">
          {rejections.map(({ file, message }, index) => (
            <li key={index} className="[overflow-wrap:anywhere]">
              <span className="font-semibold">{file.name}</span>: {message}
            </li>
          ))}
        </ul>
      )}

      {files.length > 0 && (
        <ul data-slot="file-upload-list" className="grid gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.lastModified}-${index}`}
              data-slot="file-upload-item"
              className="flex min-w-0 items-center gap-3 rounded-2xl bg-card p-3 shadow-soft"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground"
              >
                <Folder className="size-4.5" />
              </span>
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate text-sm font-semibold">{file.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{formatBytes(file.size)}</span>
                {renderFile?.(file)}
              </div>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                disabled={disabled}
                onClick={() => {
                  setRejections([])
                  commit(files.filter((_, position) => position !== index))
                }}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-3.5"
              >
                <X />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export { FileUpload, formatBytes, type FileRejection, type FileUploadProps }
