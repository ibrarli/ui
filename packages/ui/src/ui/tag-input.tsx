"use client"

import * as React from "react"
import { X } from "apen-icons"

import { cn } from "@/lib/utils"

/**
 * A field that turns what you type into tags. Enter or a comma adds one, Backspace in the empty field removes
 * the last, and pasting "a, b, c" adds three. Each tag has its own remove button.
 */
function TagInput({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  max,
  allowDuplicates = false,
  validate,
  name,
  placeholder,
  disabled,
  className,
  onKeyDown,
  onBlur,
  onPaste,
  removeLabel = (tag) => `Remove ${tag}`,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange"> & {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** The most tags allowed. The field hides once it is full. */
  max?: number
  allowDuplicates?: boolean
  /** Return false to refuse a tag, for example one that is not an email address. */
  validate?: (tag: string) => boolean
  removeLabel?: (tag: string) => string
}) {
  const [internal, setInternal] = React.useState<string[]>(defaultValue)
  const tags = valueProp ?? internal
  const [text, setText] = React.useState("")
  const [announcement, setAnnouncement] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const full = max !== undefined && tags.length >= max

  const update = (next: string[], message: string) => {
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
    setAnnouncement(message)
  }

  /** Adds what it can and returns the tags that failed `validate`, so they can stay in the field. */
  const add = (raw: string[]) => {
    const next = [...tags]
    const invalid: string[] = []
    for (const candidate of raw.map((tag) => tag.trim()).filter(Boolean)) {
      if (max !== undefined && next.length >= max) break
      if (!allowDuplicates && next.some((tag) => tag.toLowerCase() === candidate.toLowerCase())) continue
      if (validate && !validate(candidate)) {
        invalid.push(candidate)
        continue
      }
      next.push(candidate)
    }
    const added = next.slice(tags.length)
    if (added.length > 0) update(next, `Added ${added.join(", ")}`)
    if (invalid.length > 0) setAnnouncement(`Not added: ${invalid.join(", ")}`)
    return invalid
  }

  const remove = (index: number) => {
    const tag = tags[index]
    update(tags.filter((_, i) => i !== index), `Removed ${tag}`)
  }

  return (
    <div
      data-slot="tag-input"
      data-disabled={disabled || undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) inputRef.current?.focus()
      }}
      className={cn(
        "flex min-h-10 w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 rounded-3xl border border-input bg-card py-1.5 pr-1.5 pl-3 text-sm transition-[color,box-shadow,border-color]",
        "focus-within:border-primary focus-within:ring-4 focus-within:ring-ring/15",
        "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-destructive/15",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className
      )}
    >
      {tags.length > 0 && (
        <ul className="contents" aria-label="Tags">
          {tags.map((tag, index) => (
            <li
              key={`${tag}-${index}`}
              data-slot="tag-input-tag"
              className="inline-flex h-7 max-w-full min-w-0 items-center gap-1 rounded-full bg-secondary pr-1 pl-3 text-xs font-semibold text-secondary-foreground"
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                disabled={disabled}
                aria-label={removeLabel(tag)}
                onClick={() => {
                  remove(index)
                  inputRef.current?.focus()
                }}
                className="flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 [&_svg]:size-3"
              >
                <X />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={inputRef}
        data-slot="tag-input-field"
        type="text"
        disabled={disabled}
        hidden={full}
        value={text}
        placeholder={tags.length === 0 ? placeholder : undefined}
        enterKeyHint="enter"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.nativeEvent.isComposing) return
          if (event.key === "Enter" || event.key === ",") {
            if (text.trim() === "") {
              if (event.key === ",") event.preventDefault()
              return
            }
            event.preventDefault()
            setText(add([text]).join(", "))
          } else if (event.key === "Backspace" && text === "" && tags.length > 0) {
            event.preventDefault()
            remove(tags.length - 1)
          }
        }}
        onPaste={(event) => {
          onPaste?.(event)
          const pasted = event.clipboardData.getData("text")
          if (event.defaultPrevented || !/[,\n]/.test(pasted)) return
          event.preventDefault()
          setText(add([text, ...pasted.split(/[,\n]/)]).join(", "))
        }}
        onBlur={(event) => {
          onBlur?.(event)
          if (text.trim()) setText(add([text]).join(", "))
        }}
        className="h-7 min-w-24 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        {...props}
      />
      <span role="status" className="sr-only">
        {announcement}
      </span>
      {name && tags.map((tag, index) => <input key={`${tag}-${index}`} type="hidden" name={name} value={tag} />)}
    </div>
  )
}

export { TagInput }
