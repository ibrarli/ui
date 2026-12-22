import { Folder, Plus } from "apen-icons"

import { Button } from "@/components/ui/button"
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from "@/components/ui/empty-state"

export default function EmptyStateDemo() {
  return (
    <EmptyState variant="card" className="max-w-md">
      <EmptyStateIcon>
        <Folder />
      </EmptyStateIcon>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>
        Projects you create or are invited to will show up here. Start one to track tasks, files and invoices together.
      </EmptyStateDescription>
      <EmptyStateActions>
        <Button>
          <Plus /> New project
        </Button>
        <Button variant="ghost">Import from CSV</Button>
      </EmptyStateActions>
    </EmptyState>
  )
}
