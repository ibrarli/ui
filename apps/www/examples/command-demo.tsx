"use client"

import * as React from "react"
import { Folder, Mail, PieChart, Plus, Settings, UserPlus } from "apen-icons"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

function Commands({ onRun }: { onRun?: () => void }) {
  return (
    <>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No commands found.</CommandEmpty>
        <CommandGroup heading="Go to">
          <CommandItem onSelect={onRun}>
            <PieChart /> Analytics
          </CommandItem>
          <CommandItem onSelect={onRun}>
            <Folder /> Projects
          </CommandItem>
          <CommandItem onSelect={onRun} keywords={["messages", "email"]}>
            <Mail /> Inbox
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem onSelect={onRun}>
            <Plus /> New project <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={onRun}>
            <UserPlus /> Invite a teammate
          </CommandItem>
          <CommandItem onSelect={onRun}>
            <Settings /> Settings <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  )
}

export default function CommandDemo() {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <Command label="Commands" className="border shadow-xl">
        <Commands />
      </Command>

      <Button variant="outline" onClick={() => setOpen(true)}>
        Open as a dialog <span className="text-xs text-muted-foreground">⌘K</span>
      </Button>
      <CommandDialog shortcut="k" open={open} onOpenChange={setOpen}>
        <Commands onRun={() => setOpen(false)} />
      </CommandDialog>
    </div>
  )
}
