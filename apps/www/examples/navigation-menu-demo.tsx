import { Bolt, PieChart, Shield, User } from "apen-icons"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"

const products = [
  { icon: PieChart, title: "Analytics", body: "Revenue, churn and cohorts." },
  { icon: User, title: "CRM", body: "Customers, deals and notes." },
  { icon: Bolt, title: "Automations", body: "Reminders and workflows." },
  { icon: Shield, title: "Admin", body: "Roles, audit log and SSO." },
]

export default function NavigationMenuDemo() {
  return (
    <div className="flex min-h-80 w-full items-start justify-center pt-4">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[min(28rem,calc(100vw-4rem))] gap-1 sm:grid-cols-2">
                {products.map((product) => (
                  <li key={product.title}>
                    <NavigationMenuLink href="#products" className="flex-row items-start gap-3">
                      <product.icon className="mt-0.5" />
                      <span className="flex flex-col gap-0.5">
                        <span className="font-semibold">{product.title}</span>
                        <span className="text-xs text-muted-foreground">{product.body}</span>
                      </span>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-56 gap-1">
                {["Docs", "Guides", "Changelog"].map((item) => (
                  <li key={item}>
                    <NavigationMenuLink href="#resources" className="font-semibold">
                      {item}
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#pricing" className={`${navigationMenuTriggerStyle()} py-0`}>
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}
