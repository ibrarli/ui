"use client"

import * as React from "react"
import { Check, ChevronDown } from "apen-icons"

import { cn } from "@/lib/utils"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type ComboboxOption = {
  value: string
  label: string
  description?: string
  /** Options with the same group are listed together under its name. */
  group?: string
  /** Extra words that find this option. */
  keywords?: readonly string[]
  disabled?: boolean
}

type ComboboxBaseProps = Omit<
  React.ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "type"
> & {
  options: readonly ComboboxOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: React.ReactNode
  /** Number of selected labels to show before the rest become "+2". */
  maxVisible?: number
  contentClassName?: string
}

type ComboboxProps = ComboboxBaseProps &
  (
    | {
        multiple?: false
        value?: string
        defaultValue?: string
        onValueChange?: (value: string) => void
      }
    | {
        multiple: true
        value?: string[]
        defaultValue?: string[]
        onValueChange?: (value: string[]) => void
      }
  )

function toArray(value: string | string[] | undefined) {
  if (value === undefined || value === "") return []
  return Array.isArray(value) ? value : [value]
}

function Combobox({
  options,
  multiple,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select an option",
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  maxVisible = 2,
  name,
  className,
  contentClassName,
  ...props
}: ComboboxProps) {
  const listId = React.useId()
  const [open, setOpen] = React.useState(false)
  const [internal, setInternal] = React.useState(() => toArray(defaultValue))
  const selected = value === undefined ? internal : toArray(value)

  const commit = (next: string[]) => {
    if (value === undefined) setInternal(next)
    if (multiple) onValueChange?.(next)
    else onValueChange?.(next[0] ?? "")
  }

  const handleSelect = (option: string) => {
    if (!multiple) {
      commit([option])
      setOpen(false)
      return
    }
    commit(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option])
  }

  const groups = new Map<string, ComboboxOption[]>()
  for (const option of options) {
    const group = option.group ?? ""
    groups.set(group, [...(groups.get(group) ?? []), option])
  }

  const labels = selected.map((item) => options.find((option) => option.value === item)?.label ?? item)
  const hidden = labels.length - maxVisible

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          data-slot="combobox-trigger"
          aria-controls={listId}
          aria-expanded={open}
          data-placeholder={labels.length === 0 ? "" : undefined}
          className={cn(
            "flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-full border border-input bg-card px-4 text-left text-sm transition-[color,box-shadow,border-color] outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[placeholder]:text-muted-foreground",
            multiple && labels.length > 0 && "pl-1.5",
            className
          )}
          {...props}
        >
          {labels.length === 0 ? (
            <span className="truncate">{placeholder}</span>
          ) : multiple ? (
            <span className="flex min-w-0 items-center gap-1">
              {labels.slice(0, maxVisible).map((label, index) => (
                <span
                  key={selected[index]}
                  className="min-w-0 truncate rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
                >
                  {label}
                </span>
              ))}
              {hidden > 0 && (
                <span className="shrink-0 px-1 text-xs font-semibold text-muted-foreground">+{hidden}</span>
              )}
            </span>
          ) : (
            <span className="truncate">{labels[0]}</span>
          )}
          <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      {name && selected.map((item) => <input key={item} type="hidden" name={name} value={item} />)}
      <PopoverContent
        align="start"
        sideOffset={6}
        className={cn(
          "flex w-(--radix-popover-trigger-width) min-w-56 flex-col overflow-hidden rounded-2xl p-0",
          contentClassName
        )}
      >
        <Command label={searchPlaceholder} defaultValue={selected[0]} className="rounded-none">
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList id={listId} aria-multiselectable={multiple || undefined} className="max-h-64">
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            {[...groups].map(([group, items]) => (
              <CommandGroup key={group} heading={group || undefined}>
                {items.map((option) => {
                  const isSelected = selected.includes(option.value)
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      keywords={[option.label, ...(option.keywords ?? [])]}
                      disabled={option.disabled}
                      data-checked={isSelected}
                      onSelect={() => handleSelect(option.value)}
                    >
                      <span className="grid min-w-0 flex-1">
                        <span className="truncate">{option.label}</span>
                        {option.description && (
                          <span className="truncate text-xs font-normal text-muted-foreground">
                            {option.description}
                          </span>
                        )}
                      </span>
                      {isSelected && (
                        <>
                          <Check aria-hidden="true" className="size-3.5 text-primary" strokeWidth={2.5} />
                          <span className="sr-only">Selected</span>
                        </>
                      )}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            ))}
          </CommandList>
          {multiple && selected.length > 0 && (
            <div className="flex shrink-0 items-center justify-between gap-2 border-t py-1.5 pr-1.5 pl-4 text-xs text-muted-foreground">
              <span>{selected.length} selected</span>
              <button
                type="button"
                data-slot="combobox-clear"
                onClick={() => commit([])}
                className="h-8 rounded-full px-3 font-semibold transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25"
              >
                Clear
              </button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export { Combobox, type ComboboxOption, type ComboboxProps }
