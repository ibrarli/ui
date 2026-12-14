import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"

const sides = ["right", "left", "top", "bottom"] as const

export default function SheetDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button variant="outline" className="capitalize">
              {side}
            </Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Edit customer</SheetTitle>
              <SheetDescription>Changes are visible to the whole team.</SheetDescription>
            </SheetHeader>
            <SheetBody className="grid content-start gap-4">
              <div className="grid gap-2">
                <Label htmlFor={`${side}-name`}>Name</Label>
                <Input id={`${side}-name`} defaultValue="Northwind" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`${side}-email`}>Billing email</Label>
                <Input id={`${side}-email`} type="email" defaultValue="billing@northwind.com" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`${side}-notes`}>Notes</Label>
                <Textarea id={`${side}-notes`} placeholder="Anything the team should know" />
              </div>
            </SheetBody>
            <SheetFooter>
              <SheetClose asChild>
                <Button variant="ghost">Cancel</Button>
              </SheetClose>
              <SheetClose asChild>
                <Button>Save changes</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}
