"use client"

import * as React from "react"
import {
  ArrowDown,
  ArrowUp,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
} from "apen-icons"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type DataTableValue = string | number | boolean | Date | null | undefined

type DataTableColumn<T> = {
  id: string
  /** Shown in the header and in the column menu. */
  header: string
  /** The raw value, used to sort, search and, without `cell`, to render. */
  value?: (row: T) => DataTableValue
  cell?: (row: T) => React.ReactNode
  /** Columns with a value can be sorted unless this is false. */
  sortable?: boolean
  /** Columns with a value are searched unless this is false. */
  searchable?: boolean
  /** Set to false to keep the column out of the column menu. */
  hideable?: boolean
  align?: "left" | "center" | "right"
  className?: string
}

type DataTableSort = { id: string; direction: "asc" | "desc" }

type DataTableProps<T> = {
  columns: readonly DataTableColumn<T>[]
  data: readonly T[]
  getRowId: (row: T) => string
  /** Names the table for screen readers. */
  label: string
  searchable?: boolean
  searchPlaceholder?: string
  defaultSort?: DataTableSort
  /** Adds a checkbox to every row. */
  selectable?: boolean
  selectedIds?: string[]
  defaultSelectedIds?: string[]
  onSelectedIdsChange?: (ids: string[]) => void
  /** Buttons for the bar that appears while rows are selected. */
  renderBulkActions?: (rows: T[], clear: () => void) => React.ReactNode
  /** Extra filters or buttons, next to the search field. */
  toolbar?: React.ReactNode
  /** Menu to show and hide columns. */
  columnMenu?: boolean
  pageSize?: number
  pageSizeOptions?: readonly number[]
  loading?: boolean
  empty?: React.ReactNode
  locale?: string
  className?: string
}

const alignment = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
}

function isEmptyValue(value: DataTableValue) {
  return value === null || value === undefined || value === ""
}

function compareValues(a: DataTableValue, b: DataTableValue, collator: Intl.Collator) {
  if (typeof a === "string" || typeof b === "string") return collator.compare(String(a), String(b))
  return Number(a) - Number(b)
}

function formatValue(value: DataTableValue, locale: string) {
  if (isEmptyValue(value)) return "–"
  if (value instanceof Date) return value.toLocaleDateString(locale, { dateStyle: "medium" })
  if (typeof value === "number") return value.toLocaleString(locale)
  return String(value)
}

function DataTable<T>({
  columns,
  data,
  getRowId,
  label,
  searchable = true,
  searchPlaceholder = "Search...",
  defaultSort,
  selectable = false,
  selectedIds: selectedIdsProp,
  defaultSelectedIds,
  onSelectedIdsChange,
  renderBulkActions,
  toolbar,
  columnMenu = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50],
  loading = false,
  empty = "No results found.",
  locale = "en-US",
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<DataTableSort | null>(defaultSort ?? null)
  const [hiddenIds, setHiddenIds] = React.useState<string[]>([])
  const [page, setPage] = React.useState(0)
  const [pageSize, setPageSize] = React.useState(initialPageSize)
  const [internalSelectedIds, setInternalSelectedIds] = React.useState(defaultSelectedIds ?? [])
  const selectedIds = selectedIdsProp ?? internalSelectedIds

  const rows = React.useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const searched = columns.filter((column) => column.value && column.searchable !== false)
    const filtered =
      words.length === 0
        ? data
        : data.filter((row) => {
            const text = searched
              .map((column) => formatValue(column.value!(row), locale))
              .join(" ")
              .toLowerCase()
            return words.every((word) => text.includes(word))
          })

    const getValue = sort && columns.find((column) => column.id === sort.id)?.value
    if (!getValue) return filtered
    const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" })
    const direction = sort.direction === "asc" ? 1 : -1
    return [...filtered].sort((a, b) => {
      const [first, second] = [getValue(a), getValue(b)]
      // Empty values stay at the bottom in both directions.
      if (isEmptyValue(first) || isEmptyValue(second)) {
        return Number(isEmptyValue(first)) - Number(isEmptyValue(second))
      }
      return compareValues(first, second, collator) * direction
    })
  }, [columns, data, query, sort, locale])

  const visibleColumns = columns.filter((column) => !hiddenIds.includes(column.id))
  const hideableColumns = columns.filter((column) => column.hideable !== false)
  const pageCount = Math.max(Math.ceil(rows.length / pageSize), 1)
  // The page can be out of range after a search or when rows are removed.
  const currentPage = Math.min(page, pageCount - 1)
  const pageRows = rows.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  const pageIds = pageRows.map(getRowId)
  const selectedSet = new Set(selectedIds)
  const selectedRows = selectable ? data.filter((row) => selectedSet.has(getRowId(row))) : []
  const selectedOnPage = pageIds.filter((id) => selectedSet.has(id)).length
  const sizes = [...new Set([...pageSizeOptions, initialPageSize])].sort((a, b) => a - b)

  const changeSelection = (ids: string[]) => {
    if (selectedIdsProp === undefined) setInternalSelectedIds(ids)
    onSelectedIdsChange?.(ids)
  }

  const toggleRow = (id: string, checked: boolean) => {
    changeSelection(checked ? [...selectedIds, id] : selectedIds.filter((item) => item !== id))
  }

  const togglePage = (checked: boolean) => {
    const others = selectedIds.filter((id) => !pageIds.includes(id))
    changeSelection(checked ? [...others, ...pageIds] : others)
  }

  const toggleSort = (id: string) => {
    setPage(0)
    if (sort?.id !== id) setSort({ id, direction: "asc" })
    else if (sort.direction === "asc") setSort({ id, direction: "desc" })
    else setSort(null)
  }

  const showBulkActions = !!renderBulkActions && selectedRows.length > 0
  const showToolbar = searchable || !!toolbar || (columnMenu && hideableColumns.length > 0)
  const firstRow = rows.length === 0 ? 0 : currentPage * pageSize + 1
  const lastRow = Math.min((currentPage + 1) * pageSize, rows.length)

  return (
    <div data-slot="data-table" className={cn("flex w-full min-w-0 flex-col gap-4", className)}>
      {showToolbar && (
        <div data-slot="data-table-toolbar" className="flex min-h-10 flex-wrap items-center gap-2">
          {searchable && (
            <div className="relative w-full min-w-0 sm:mr-auto sm:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={query}
                aria-label={`Search ${label}`}
                placeholder={searchPlaceholder}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(0)
                }}
                className="pl-10 [&::-webkit-search-cancel-button]:appearance-none"
              />
            </div>
          )}
          {toolbar}
          {columnMenu && hideableColumns.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Eye /> Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Show columns</DropdownMenuLabel>
                {hideableColumns.map((column) => {
                  const isVisible = !hiddenIds.includes(column.id)
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={isVisible}
                      // The last visible column cannot be hidden.
                      disabled={isVisible && visibleColumns.length === 1}
                      onSelect={(event) => event.preventDefault()}
                      onCheckedChange={(checked) =>
                        setHiddenIds(
                          checked ? hiddenIds.filter((id) => id !== column.id) : [...hiddenIds, column.id]
                        )
                      }
                    >
                      {column.header}
                    </DropdownMenuCheckboxItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}

      <Table aria-label={label} aria-busy={loading || undefined}>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {selectable && (
              <TableHead className="w-10 pr-0">
                <Checkbox
                  aria-label="Select all rows on this page"
                  disabled={loading || pageRows.length === 0}
                  checked={
                    selectedOnPage > 0 && (selectedOnPage === pageRows.length ? true : "indeterminate")
                  }
                  onCheckedChange={(checked) => togglePage(checked === true)}
                  className="align-middle"
                />
              </TableHead>
            )}
            {visibleColumns.map((column) => {
              const align = column.align ?? "left"
              const direction = sort?.id === column.id ? sort.direction : null
              if (!column.value || column.sortable === false) {
                return (
                  <TableHead key={column.id} className={cn(alignment[align], column.className)}>
                    {column.cell && !column.value ? <span className="sr-only">{column.header}</span> : column.header}
                  </TableHead>
                )
              }
              const SortIcon = direction === "desc" ? ArrowDown : ArrowUp
              return (
                <TableHead
                  key={column.id}
                  aria-sort={direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none"}
                  className={cn(alignment[align], column.className)}
                >
                  <button
                    type="button"
                    data-slot="data-table-sort"
                    onClick={() => toggleSort(column.id)}
                    className={cn(
                      "group/sort -mx-2 inline-flex h-8 items-center gap-1.5 rounded-full px-2 tracking-wide uppercase transition-colors outline-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25",
                      align === "right" && "flex-row-reverse",
                      direction && "text-foreground"
                    )}
                  >
                    {column.header}
                    <SortIcon
                      aria-hidden="true"
                      className={cn(
                        "size-3 transition-opacity",
                        direction
                          ? "text-primary"
                          : "opacity-0 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60"
                      )}
                    />
                  </button>
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: Math.min(pageSize, 5) }, (_, index) => (
              <TableRow key={index} className="hover:bg-transparent">
                {selectable && (
                  <TableCell className="w-10 pr-0">
                    <Skeleton className="size-5 rounded-md" />
                  </TableCell>
                )}
                {visibleColumns.map((column) => (
                  <TableCell key={column.id}>
                    <Skeleton className="h-5 w-full min-w-16" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : pageRows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={visibleColumns.length + (selectable ? 1 : 0)}
                className="h-40 text-center whitespace-normal text-muted-foreground"
              >
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            pageRows.map((row) => {
              const id = getRowId(row)
              const isSelected = selectable && selectedSet.has(id)
              return (
                <TableRow key={id} data-state={isSelected ? "selected" : undefined}>
                  {selectable && (
                    <TableCell className="w-10 pr-0">
                      <Checkbox
                        aria-label={`Select row ${id}`}
                        checked={isSelected}
                        onCheckedChange={(checked) => toggleRow(id, checked === true)}
                        className="align-middle"
                      />
                    </TableCell>
                  )}
                  {visibleColumns.map((column) => (
                    <TableCell
                      key={column.id}
                      className={cn(
                        alignment[column.align ?? "left"],
                        column.align === "right" && "tabular-nums",
                        column.className
                      )}
                    >
                      {column.cell ? column.cell(row) : formatValue(column.value?.(row), locale)}
                    </TableCell>
                  ))}
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>

      {showBulkActions && (
        <div
          data-slot="data-table-bulk-actions"
          className="sticky bottom-4 z-10 flex min-h-12 animate-in flex-wrap items-center gap-2 rounded-3xl border bg-popover py-1.5 pr-1.5 pl-4 text-popover-foreground shadow-xl duration-200 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none"
        >
          <span className="mr-auto text-sm font-semibold">{selectedRows.length} selected</span>
          {renderBulkActions(selectedRows, () => changeSelection([]))}
        </div>
      )}

      <div
        data-slot="data-table-footer"
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted-foreground"
      >
        <p role="status" className="tabular-nums">
          {loading ? "Loading..." : `${firstRow}–${lastRow} of ${rows.length}`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {sizes.length > 1 && (
            <Select
              value={String(pageSize)}
              onValueChange={(value) => {
                setPageSize(Number(value))
                setPage(0)
              }}
            >
              <SelectTrigger size="sm" aria-label="Rows per page" className="mr-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sizes.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size} rows
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <nav aria-label={`${label} pages`} className="flex items-center gap-1">
            <PageButton label="First page" disabled={currentPage === 0} onClick={() => setPage(0)}>
              <ChevronFirst />
            </PageButton>
            <PageButton label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>
              <ChevronLeft />
            </PageButton>
            <span className="min-w-14 px-1 text-center font-semibold text-foreground tabular-nums">
              {currentPage + 1} / {pageCount}
            </span>
            <PageButton
              label="Next page"
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage(currentPage + 1)}
            >
              <ChevronRight />
            </PageButton>
            <PageButton
              label="Last page"
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage(pageCount - 1)}
            >
              <ChevronLast />
            </PageButton>
          </nav>
        </div>
      </div>
    </div>
  )
}

function PageButton({
  label,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "aria-label"> & { label: string }) {
  return <Button type="button" variant="ghost" size="icon-sm" aria-label={label} {...props} />
}

export { DataTable, type DataTableColumn, type DataTableProps, type DataTableSort }
