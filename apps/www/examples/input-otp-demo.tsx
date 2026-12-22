"use client"

import * as React from "react"

import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"

export default function InputOTPDemo() {
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState("")

  return (
    <div className="flex flex-col items-center gap-3">
      <Label htmlFor="otp">Enter the 6-digit code we sent to your phone</Label>
      <InputOTP
        id="otp"
        maxLength={6}
        value={code}
        onValueChange={(value) => {
          setCode(value)
          setStatus("")
        }}
        onComplete={(value) => setStatus(`Checking ${value}…`)}
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p aria-live="polite" className="h-5 text-sm text-muted-foreground">
        {status}
      </p>
    </div>
  )
}
