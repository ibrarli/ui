"use client"

import * as React from "react"
import { MenuKebab, Trash } from "apen-icons"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogIcon,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/toast"

type Order = {
  id: string
  customer: string
  plan: string
  status: "Paid" | "Pending" | "Failed"
  date: Date
  amount: number
}

const customers = [
  { name: "Northwind", plan: "Enterprise", amount: 2400 },
  { name: "Globex", plan: "Growth", amount: 640 },
  { name: "Initech", plan: "Starter", amount: 120 },
  { name: "Umbrella", plan: "Growth", amount: 640 },
  { name: "Hooli", plan: "Enterprise", amount: 2400 },
]
const statuses = ["Paid", "Pending", "Paid", "Failed", "Paid", "Paid", "Paid"] as const
const statusVariant = { Paid: "success", Pending: "warning", Failed: "destructive" } as const

const orders: Order[] = Array.from({ length: 24 }, (_, index) => {
  const { name, plan, amount } = customers[index % customers.length]
  return {
    id: `#${3042 - index}`,
    customer: name,
    plan,
    status: statuses[index % statuses.length],
    date: new Date(2026, 9, 31 - index),
    amount,
  }
})

const dollars = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD" })

export function OrdersTable() {
  const [refunding, setRefunding] = React.useState<Order | null>(null)

  const columns: DataTableColumn<Order>[] = [
    {
      id: "id",
      header: "Order",
      value: (order) => order.id,
      cell: (order) => <span className="font-mono text-xs text-muted-foreground">{order.id}</span>,
    },
    {
      id: "customer",
      header: "Customer",
      hideable: false,
      value: (order) => order.customer,
      cell: (order) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarFallback className="text-[11px]">{order.customer.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="font-semibold">{order.customer}</span>
        </div>
      ),
    },
    { id: "plan", header: "Plan", value: (order) => order.plan, className: "text-muted-foreground" },
    {
      id: "status",
      header: "Status",
      value: (order) => order.status,
      cell: (order) => <Badge variant={statusVariant[order.status]}>{order.status}</Badge>,
    },
    { id: "date", header: "Date", value: (order) => order.date, className: "text-muted-foreground" },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      value: (order) => order.amount,
      cell: (order) => dollars(order.amount),
    },
    {
      id: "actions",
      header: "Actions",
      hideable: false,
      align: "right",
      className: "w-12",
      cell: (order) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${order.id}`}>
              <MenuKebab />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => toast.success("Receipt sent", { description: `${order.customer} will get it shortly.` })}
            >
              Send receipt
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setRefunding(order)}>
              <Trash /> Refund
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <>
      <DataTable
        label="Orders"
        columns={columns}
        data={orders}
        getRowId={(order) => order.id}
        searchPlaceholder="Search orders..."
        pageSize={6}
        pageSizeOptions={[6, 12, 24]}
        selectable
        renderBulkActions={(selected, clear) => (
          <>
            <Button variant="ghost" size="sm" onClick={clear}>
              Clear
            </Button>
            <Button
              size="sm"
              onClick={() => {
                toast.promise(new Promise((resolve) => setTimeout(resolve, 1200)), {
                  loading: "Preparing the export...",
                  success: `Exported ${selected.length} ${selected.length === 1 ? "order" : "orders"}`,
                  error: "The export failed",
                })
                clear()
              }}
            >
              Export
            </Button>
          </>
        )}
      />

      <AlertDialog open={refunding !== null} onOpenChange={(open) => !open && setRefunding(null)}>
        <AlertDialogContent>
          <AlertDialogIcon>
            <Trash />
          </AlertDialogIcon>
          <AlertDialogHeader>
            <AlertDialogTitle>Refund {refunding?.customer}?</AlertDialogTitle>
            <AlertDialogDescription>
              {refunding && dollars(refunding.amount)} goes back to their card within five days.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => toast.success(`Order ${refunding?.id} refunded`)}
            >
              Refund order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
