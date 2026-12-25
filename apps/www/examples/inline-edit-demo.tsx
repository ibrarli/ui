"use client"

import * as React from "react"

import { InlineEdit } from "@/components/ui/inline-edit"

export default function InlineEditDemo() {
  const [name, setName] = React.useState("Website redesign")

  return (
    <div className="grid w-full max-w-sm gap-3 rounded-3xl bg-card p-6 shadow-soft">
      <InlineEdit
        label="Project name"
        value={name}
        onValueChange={setName}
        validate={(value) => (value.length < 3 ? "Use at least 3 characters." : undefined)}
        className="font-heading text-xl font-bold"
      />
      <InlineEdit
        label="Summary"
        placeholder="Add a summary"
        maxLength={80}
        className="text-sm text-muted-foreground"
      />
      <p className="border-t pt-3 text-xs text-muted-foreground">Press the text to edit it. Enter saves and Escape cancels.</p>
    </div>
  )
}
