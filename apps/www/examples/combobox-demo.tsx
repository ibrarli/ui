"use client"

import * as React from "react"

import { Combobox } from "@/components/ui/combobox"
import { Label } from "@/components/ui/label"

const regions = [
  { value: "fra", label: "Frankfurt", group: "Europe", keywords: ["germany"] },
  { value: "lon", label: "London", group: "Europe", keywords: ["uk"] },
  { value: "iad", label: "Washington, D.C.", group: "Americas", keywords: ["usa"] },
  { value: "gru", label: "São Paulo", group: "Americas", keywords: ["brazil"] },
  { value: "sin", label: "Singapore", group: "Asia" },
  { value: "hnd", label: "Tokyo", group: "Asia", keywords: ["japan"], disabled: true },
]

const people = [
  { value: "sara", label: "Sara Khan", description: "Design" },
  { value: "marco", label: "Marco Rossi", description: "Engineering" },
  { value: "jin", label: "Jin Tanaka", description: "Engineering" },
  { value: "ada", label: "Ada Obi", description: "Product" },
]

export default function ComboboxDemo() {
  const regionId = React.useId()
  const peopleId = React.useId()

  return (
    <div className="grid w-full max-w-sm gap-5">
      <div className="grid gap-2">
        <Label htmlFor={regionId}>Region</Label>
        <Combobox
          id={regionId}
          options={regions}
          placeholder="Choose a region"
          searchPlaceholder="Search regions..."
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={peopleId}>Reviewers</Label>
        <Combobox
          id={peopleId}
          multiple
          options={people}
          defaultValue={["sara"]}
          placeholder="Add reviewers"
          searchPlaceholder="Search people..."
        />
      </div>
    </div>
  )
}
