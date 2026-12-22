"use client"

import * as React from "react"
import { Mail, Search, X } from "apen-icons"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"

export default function InputGroupDemo() {
  const [query, setQuery] = React.useState("Northwind")

  return (
    <div className="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search customers" placeholder="Search customers" value={query} onChange={(event) => setQuery(event.target.value)} />
        <InputGroupAddon align="inline-end">
          {query ? (
            <InputGroupButton aria-label="Clear search" onClick={() => setQuery("")}>
              <X />
            </InputGroupButton>
          ) : (
            <Kbd>/</Kbd>
          )}
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupAddon>
          <Mail />
        </InputGroupAddon>
        <InputGroupInput type="email" aria-label="Email" placeholder="you@company.com" />
      </InputGroup>

      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput inputMode="decimal" aria-label="Price" placeholder="0.00" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
