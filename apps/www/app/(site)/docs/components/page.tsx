import { getComponentGroups } from "@/lib/registry"
import { newComponents } from "@/lib/site"
import { ComponentsGallery } from "@/components/components-gallery"
import { PageHeader } from "../page-header"

export const metadata = {
  title: "Components",
  description: "Every Apen UI component, by category. Add any of them with npx apen-ui add <name>.",
}

export default function ComponentsPage() {
  const groups = getComponentGroups().map((group) => ({
    id: group.id,
    label: group.label,
    description: group.description,
    items: group.items.map((item) => ({
      name: item.name,
      title: item.title,
      description: item.description,
      isNew: newComponents.has(item.name),
    })),
  }))

  return (
    <>
      <PageHeader
        title="Components"
        description="Every component is a single file you can add on its own with npx apen-ui add <name>. Pick one to see it working, with its code."
      />
      <ComponentsGallery groups={groups} />
    </>
  )
}
