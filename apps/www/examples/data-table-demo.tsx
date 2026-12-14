"use client"

import * as React from "react"
import { Trash } from "apen-icons"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"

type Invoice = {
  id: string
  customer: string
  status: "Paid" | "Pending" | "Failed"
  issued: Date
  amount: number
}

const customers = ["Northwind", "Globex", "Initech", "Umbrella", "Hooli", "Soylent", "Stark"]
const statuses = ["Paid", "Paid", "Pending", "Paid", "Failed"] as const

const invoices: Invoice[] = Array.from({ length: 23 }, (_, index) => ({
  id: `INV-${1060 - index}`,
  customer: customers[index % customers.length],
  status: statuses[index % statuses.length],
  issued: new Date(2026, 10, 28 - index),
  amount: 120 + ((index * 737) % 2300),
}))

const statusVariant = { Paid: "success", Pending: "warning", Failed: "destructive" } as const

const columns: DataTableColumn<Invoice>[] = [
  {
    id: "id",
    header: "Invoice",
    value: (row) => row.id,
    cell: (row) => <span className="font-semibold">{row.id}</span>,
    hideable: false,
  },
  { id: "customer", header: "Customer", value: (row) => row.customer },
  {
    id: "status",
    header: "Status",
    value: (row) => row.status,
    cell: (row) => <Badge variant={statusVariant[row.status]}>{row.status}</Badge>,
  },
  { id: "issued", header: "Issued", value: (row) => row.issued },
  {
    id: "amount",
    header: "Amount",
    align: "right",
    value: (row) => row.amount,
    cell: (row) => row.amount.toLocaleString("en-US", { style: "currency", currency: "USD" }),
  },
]

export default function DataTableDemo() {
  const [rows, setRows] = React.useState(invoices)

  return (
    <DataTable
      label="Invoices"
      columns={columns}
      data={rows}
      getRowId={(row) => row.id}
      searchPlaceholder="Search invoices..."
      pageSize={5}
      pageSizeOptions={[5, 10, 20]}
      selectable
      renderBulkActions={(selected, clear) => (
        <>
          <Button variant="ghost" size="sm" onClick={clear}>
            Clear
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              setRows(rows.filter((row) => !selected.includes(row)))
              clear()
            }}
          >
            <Trash /> Delete
          </Button>
        </>
      )}
    />
  )
}
