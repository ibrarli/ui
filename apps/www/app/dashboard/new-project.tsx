"use client"

import * as React from "react"
import { Plus } from "apen-icons"

import { Button } from "@/components/ui/button"
import { Combobox } from "@/components/ui/combobox"
import { DatePicker } from "@/components/ui/date-picker"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"

const team = [
  { value: "sk", label: "Sara Khan", description: "Design" },
  { value: "mr", label: "Marco Rossi", description: "Engineering" },
  { value: "jt", label: "Jin Tanaka", description: "Engineering" },
  { value: "ao", label: "Ada Obi", description: "Product" },
]

export function NewProject() {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="brand" className="hidden sm:inline-flex">
          <Plus /> New project
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault()
            const name = new FormData(event.currentTarget).get("name")
            setOpen(false)
            toast.success(`${name} created`, { description: "Your team can see it now." })
          }}
        >
          <DialogHeader>
            <DialogTitle>Create a project</DialogTitle>
            <DialogDescription>Projects group your customers, invoices and reports.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="project-name">Name</Label>
              <Input id="project-name" name="name" placeholder="Q4 launch" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="project-team">Team</Label>
              <Combobox
                id="project-team"
                name="team"
                multiple
                options={team}
                placeholder="Add people"
                searchPlaceholder="Search people..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="project-date">Launch date</Label>
              <DatePicker id="project-date" name="launch" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Create project</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
