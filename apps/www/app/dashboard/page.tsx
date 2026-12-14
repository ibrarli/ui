import { ArrowRight, Calendar, Folder, PieChart, User } from "apen-icons"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkline } from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import {
  StatCard,
  StatCardFooter,
  StatCardHeader,
  StatCardIcon,
  StatCardLabel,
  StatCardTrend,
  StatCardValue,
} from "@/components/ui/stat-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeToggle } from "@/components/theme-toggle"
import { AppSidebar } from "./app-sidebar"
import { CommandMenu } from "./command-menu"
import { NewProject } from "./new-project"
import { OrdersTable } from "./orders-table"
import { RevenueCard } from "./revenue-card"

const stats = [
  { label: "Revenue", value: "$48,290", change: "12.4%", trend: "up", icon: PieChart, variant: "brand", history: [31, 35, 33, 39, 38, 43, 48] },
  { label: "Customers", value: "2,184", change: "4.2%", trend: "up", icon: User, variant: "info", history: [1820, 1890, 1960, 1940, 2050, 2096, 2184] },
  { label: "Projects", value: "64", change: "0%", trend: "neutral", icon: Folder, variant: "default", history: [58, 61, 63, 62, 65, 64, 64] },
  { label: "Churn", value: "1.8%", change: "0.3%", trend: "down", icon: Calendar, variant: "muted", history: [2.9, 2.6, 2.7, 2.4, 2.2, 2.1, 1.8] },
] as const

const tasks = [
  { id: "t1", label: "Review Q3 invoices", done: true },
  { id: "t2", label: "Onboard Hooli workspace", done: false },
  { id: "t3", label: "Ship sidebar redesign", done: false },
]

export default function DashboardPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-30 flex items-center gap-3 bg-background/80 px-4 py-3 backdrop-blur-xl md:px-6 md:pt-6">
          <SidebarTrigger />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold tracking-tight md:text-2xl">Good morning, Ibrar</h1>
            <p className="hidden text-sm text-muted-foreground sm:block">Here is what is happening across your workspace.</p>
          </div>
          <CommandMenu />
          <ThemeToggle />
          <NewProject />
        </header>

        <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
          <Alert variant="info">
            <PieChart />
            <AlertTitle>Your October report is ready</AlertTitle>
            <AlertDescription>Revenue grew 12.4% month over month. Download the full breakdown from Reports.</AlertDescription>
          </Alert>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.label}>
                <StatCardHeader>
                  <StatCardLabel>{stat.label}</StatCardLabel>
                  <StatCardIcon variant={stat.variant}>
                    <stat.icon />
                  </StatCardIcon>
                </StatCardHeader>
                <div className="flex items-end justify-between gap-4">
                  <StatCardValue>{stat.value}</StatCardValue>
                  <Sparkline data={stat.history} className="h-8 max-w-24" />
                </div>
                <StatCardFooter>
                  <StatCardTrend trend={stat.trend}>{stat.change}</StatCardTrend>
                  vs last month
                </StatCardFooter>
              </StatCard>
            ))}
          </div>

          <div className="grid gap-4 md:gap-6 xl:grid-cols-3">
            <RevenueCard className="xl:col-span-2" />

            <Card>
              <CardHeader>
                <CardTitle>This week</CardTitle>
                <CardDescription>Tasks for the team</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3">
                    <Checkbox id={task.id} defaultChecked={task.done} />
                    <Label htmlFor={task.id} className="font-medium">
                      {task.label}
                    </Label>
                  </div>
                ))}
                <div className="mt-2 flex items-center justify-between rounded-2xl bg-background p-4">
                  <div className="flex -space-x-2">
                    {["SK", "MR", "JT", "IA"].map((initials) => (
                      <Avatar key={initials} className="size-8 ring-4 ring-background">
                        <AvatarFallback className="text-[11px]">{initials}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                  <Button variant="ghost" size="sm">
                    Team <ArrowRight />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <Tabs defaultValue="orders" className="gap-6">
              <CardHeader>
                <CardTitle>Recent activity</CardTitle>
                <CardDescription>Latest orders across every plan</CardDescription>
                <CardAction>
                  <TabsList className="h-9">
                    <TabsTrigger value="orders">Orders</TabsTrigger>
                    <TabsTrigger value="refunds">Refunds</TabsTrigger>
                  </TabsList>
                </CardAction>
              </CardHeader>
              <CardContent>
                <TabsContent value="orders">
                  <OrdersTable />
                </TabsContent>
                <TabsContent value="refunds">
                  <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-3xl bg-background text-center">
                    <p className="font-heading font-bold">No refunds this month</p>
                    <p className="text-sm text-muted-foreground">Refunded orders will show up here.</p>
                  </div>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
