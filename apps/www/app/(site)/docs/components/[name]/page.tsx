import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { categories, getComponent, getComponents, getExampleSource, getExportNames } from "@/lib/registry"
import { newComponents, siteConfig } from "@/lib/site"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/code-block"
import { CommandTabs } from "@/components/command-tabs"
import { ComponentPreview } from "@/components/component-preview"
import { GitHubIcon } from "@/components/icons"
import { examples, wideExamples } from "@/examples"
import { PageHeader } from "../../page-header"

export const dynamicParams = false

export function generateStaticParams() {
  return getComponents().map((item) => ({ name: item.name }))
}

export async function generateMetadata({ params }: PageProps<"/docs/components/[name]">): Promise<Metadata> {
  const { name } = await params
  const item = getComponent(name)
  return item
    ? { title: item.title, description: item.description, alternates: { canonical: `/docs/components/${name}` } }
    : {}
}

export default async function ComponentPage({ params }: PageProps<"/docs/components/[name]">) {
  const { name } = await params
  const item = getComponent(name)
  const Example = examples[name]
  const exampleSource = getExampleSource(name)
  if (!item || !Example || !exampleSource) notFound()

  const localDeps = item.registryDependencies.filter((dep) => dep !== "utils")
  const category = categories.find((c) => c.id === item.category)
  const exportNames = getExportNames(item)
  const usage = `import {\n${exportNames.map((n) => `  ${n},`).join("\n")}\n} from "@/components/ui/${name}"`

  return (
    <>
      <PageHeader
        title={item.title}
        description={item.description}
        trail={[
          { href: "/docs/components", label: "Components" },
          ...(category ? [{ href: `/docs/components#${category.id}`, label: category.label }] : []),
        ]}
        badges={newComponents.has(name) && <Badge variant="info">New in {siteConfig.version.replace(/\.\d+$/, "")}</Badge>}
        actions={
          <>
            <Button variant="secondary" size="sm" asChild>
              <a href={`${siteConfig.links.source}/${name}.tsx`} target="_blank" rel="noreferrer">
                <GitHubIcon className="size-3.5" /> Source
              </a>
            </Button>
            <Button variant="secondary" size="sm" asChild>
              <a href={`/r/${name}.json`}>Registry JSON</a>
            </Button>
          </>
        }
      />

      <ComponentPreview
        wide={wideExamples.has(name)}
        preview={<Example />}
        code={<CodeBlock code={exampleSource} />}
      />

      <h2 id="installation">Installation</h2>
      <CommandTabs args={`add ${name}`} className="mt-4" />
      {(item.dependencies.length > 0 || localDeps.length > 0) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>Also installs</span>
          {localDeps.map((dep) => (
            <Badge key={dep} asChild variant="default">
              <Link href={`/docs/components/${dep}`}>{dep}</Link>
            </Badge>
          ))}
          {item.dependencies.map((dep) => (
            <Badge key={dep} variant="secondary" className="font-mono">
              {dep}
            </Badge>
          ))}
        </div>
      )}

      {exportNames.length > 0 && (
        <>
          <h2 id="usage">Usage</h2>
          <p>
            {exportNames.length === 1
              ? "Import it from your components folder."
              : `The file exports ${exportNames.length} parts. Import the ones you need; the example above shows how they fit together.`}
          </p>
          <CodeBlock code={usage} className="mt-4" />
        </>
      )}

      <h2 id="manual-installation">Manual installation</h2>
      <p>
        Copy the source into <code>components/ui/{name}.tsx</code>
        {item.dependencies.length > 0 && (
          <>
            {" "}
            and install <code>{item.dependencies.join(" ")}</code>
          </>
        )}
        .
      </p>
      {item.files.map((file) => (
        <CodeBlock key={file.path} code={file.content} title={`components/${file.path}`} className="mt-4" />
      ))}
    </>
  )
}
