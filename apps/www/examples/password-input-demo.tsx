"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { PasswordInput, PasswordStrength } from "@/components/ui/password-input"

export default function PasswordInputDemo() {
  const [password, setPassword] = React.useState("")

  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="new-password">New password</Label>
      <PasswordInput
        id="new-password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        aria-describedby="new-password-strength"
      />
      <PasswordStrength id="new-password-strength" value={password} />
    </div>
  )
}
