"use client"

import * as React from "react"

import { TableOfContents } from "@/components/ui/table-of-contents"

const sections = [
  { id: "toc-overview", label: "Overview", level: 1, body: "What the workspace is for and who can see it." },
  { id: "toc-members", label: "Members", level: 1, body: "Invite people by email. They join as soon as they accept." },
  { id: "toc-roles", label: "Roles", level: 2, body: "Owners manage billing, editors change projects and viewers only read." },
  { id: "toc-guests", label: "Guests", level: 2, body: "Guests see the projects you share with them and nothing else." },
  { id: "toc-billing", label: "Billing", level: 1, body: "You pay for the seats in use. Changes show on the next invoice." },
  { id: "toc-security", label: "Security", level: 1, body: "Ask everyone for a second step when they sign in." },
]

export default function TableOfContentsDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null)

  return (
    <div className="grid w-full max-w-xl gap-6 rounded-3xl bg-card p-6 shadow-soft sm:grid-cols-[1fr_auto]">
      <div
        ref={scrollRef}
        role="region"
        aria-label="Workspace guide"
        tabIndex={0}
        className="scrollbar-soft relative h-72 overflow-y-auto pr-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-8 focus-visible:ring-offset-card"
      >
        {sections.map((section) => (
          <section key={section.id} className="pb-8">
            <h3 id={section.id} className={section.level === 1 ? "text-lg font-bold" : "font-semibold"}>
              {section.label}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>
      <TableOfContents items={sections} container={scrollRef} offset={32} className="order-first sm:order-last sm:w-40" />
    </div>
  )
}
