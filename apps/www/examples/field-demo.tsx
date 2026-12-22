"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

export default function FieldDemo() {
  const [workspace, setWorkspace] = React.useState("my workspace")
  const [submitted, setSubmitted] = React.useState(false)
  const invalid = submitted && !/^[a-z0-9-]{3,}$/.test(workspace)

  return (
    <form
      noValidate
      className="grid w-full max-w-sm gap-5 rounded-3xl bg-card p-6 shadow-soft"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}
    >
      <Field invalid={invalid} required>
        <FieldLabel>Workspace URL</FieldLabel>
        <FieldControl>
          <Input value={workspace} onChange={(event) => setWorkspace(event.target.value)} />
        </FieldControl>
        <FieldDescription>Lowercase letters, numbers and dashes.</FieldDescription>
        <FieldError>Use at least 3 characters, with no spaces or capitals. Try “my-workspace”.</FieldError>
      </Field>

      <Field orientation="horizontal">
        <FieldLabel>Weekly summary email</FieldLabel>
        <FieldControl>
          <Switch defaultChecked />
        </FieldControl>
        <FieldDescription>Sent on Monday mornings.</FieldDescription>
      </Field>

      <Button type="submit" className="justify-self-start">
        Create workspace
      </Button>
    </form>
  )
}
