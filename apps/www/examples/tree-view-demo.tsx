"use client"

import * as React from "react"
import { File, Folder } from "apen-icons"

import { TreeView, type TreeViewItem } from "@/components/ui/tree-view"

const files: TreeViewItem[] = [
  {
    id: "app",
    label: "app",
    icon: <Folder />,
    meta: 3,
    children: [
      {
        id: "dashboard",
        label: "dashboard",
        icon: <Folder />,
        meta: 2,
        children: [
          { id: "dashboard/layout", label: "layout.tsx", icon: <File /> },
          { id: "dashboard/page", label: "page.tsx", icon: <File /> },
        ],
      },
      { id: "globals", label: "globals.css", icon: <File /> },
      { id: "layout", label: "layout.tsx", icon: <File /> },
    ],
  },
  {
    id: "components",
    label: "components",
    icon: <Folder />,
    meta: 2,
    children: [
      { id: "button", label: "button.tsx", icon: <File /> },
      { id: "card", label: "card.tsx", icon: <File /> },
    ],
  },
  { id: "env", label: ".env", icon: <File />, disabled: true },
  { id: "package", label: "package.json", icon: <File /> },
]

export default function TreeViewDemo() {
  const [selected, setSelected] = React.useState<string | null>("dashboard/page")

  return (
    <div className="w-full max-w-xs rounded-3xl bg-card p-4 shadow-soft">
      <TreeView
        aria-label="Project files"
        items={files}
        selected={selected}
        onSelectedChange={setSelected}
        defaultExpanded={["app", "dashboard"]}
      />
    </div>
  )
}
