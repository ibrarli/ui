"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/ui/tag-input"

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export default function TagInputDemo() {
  const [emails, setEmails] = React.useState(["amara@example.com", "leo@example.com"])

  return (
    <div className="grid w-full max-w-md gap-5">
      <div className="grid gap-2">
        <Label htmlFor="invite">Invite people</Label>
        <TagInput
          id="invite"
          value={emails}
          onValueChange={setEmails}
          validate={isEmail}
          placeholder="Type an email and press Enter"
          aria-describedby="invite-help"
        />
        <p id="invite-help" className="text-xs text-muted-foreground">
          Press Enter or a comma after each address. {emails.length} of 10 invites used.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="labels">Labels</Label>
        <TagInput id="labels" defaultValue={["design", "q1"]} max={5} placeholder="Add a label" />
      </div>
    </div>
  )
}
