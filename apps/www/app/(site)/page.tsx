import Link from "next/link"
import {
  ArrowRight,
  Bolt,
  Brush,
  Folder,
  List,
  Moon,
  Palette,
  PieChart,
  Settings,
  Shield,
  SquareDashed,
  TriangleAlert,
} from "apen-icons"

import { categories, getComponentGroups, getComponents } from "@/lib/registry"
import { newComponents, siteConfig } from "@/lib/site"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/code-block"
import { CommandTabs } from "@/components/command-tabs"
import { Showcase } from "@/components/home/showcase"

const features = [
  {
    icon: Folder,
    title: "Copy, don't install",
    body: "Each component is one file in your repo. Change any class or behaviour without waiting for a release.",
  },
  {
    icon: Brush,
    title: "Rounded by design",
    body: "Pill buttons and inputs, rounded-3xl cards and tonal surfaces in the Apen orange-to-blue palette.",
  },
  {
    icon: PieChart,
    title: "Dashboard ready",
    body: "Sidebar, charts, data table, stat cards and a command palette come built in, with no chart library.",
  },
  {
    icon: Shield,
    title: "Accessible by default",
    body: "Built on Radix and native elements. Keyboard support, focus rings and screen reader labels included.",
  },
  {
    icon: Moon,
    title: "Light and dark",
    body: "Every component reads from CSS variables, so dark mode and your own colours work without extra code.",
  },
  {
    icon: Bolt,
    title: "Familiar API",
    body: "The same composition, data-slot attributes and token names as shadcn/ui, so what you know carries over.",
  },
]

const categoryIcons: Record<string, typeof Folder> = {
  dashboard: PieChart,
  forms: List,
  display: SquareDashed,
  feedback: TriangleAlert,
  overlay: Palette,
  navigation: Settings,
}

const usage = `import { Button } from "@/components/ui/button"
import { StatCard, StatCardLabel, StatCardValue } from "@/components/ui/stat-card"

export default function Page() {
  return (
    <StatCard>
      <StatCardLabel>Revenue</StatCardLabel>
      <StatCardValue>$48,290</StatCardValue>
      <Button variant="brand">View report</Button>
    </StatCard>
  )
}`

const faqs = [
  {
    question: "Is Apen UI free?",
    answer: "Yes. It is open source under the MIT licence, for personal and commercial projects.",
  },
  {
    question: "How is it different from shadcn/ui?",
    answer:
      "It works the same way and uses the same token names, so you can mix the two. Apen UI has its own look (rounder shapes, tonal surfaces, the Apen gradient, apen-icons) and adds dashboard pieces such as charts without a chart library, stat cards, a timeline and a progress ring.",
  },
  {
    question: "Do I need Next.js?",
    answer:
      "No. Any React 19 project with Tailwind CSS v4 works: Next.js, Vite or React Router. The CLI finds your CSS file and import aliases, and writes JavaScript instead of TypeScript if your project uses it.",
  },
  {
    question: "How do I update a component?",
    answer:
      "Run npx apen-ui@latest add <name> --overwrite. Because the file is yours, this replaces it, so put back any changes you made. The changelog says which components changed in each release.",
  },
  {
    question: "Can I use my own colours and fonts?",
    answer:
      "Yes. Change the CSS variables after the theme block, or build a theme in the customizer and copy the CSS it gives you.",
  },
]

export default function HomePage() {
  const components = getComponents()
  const groups = getComponentGroups()
  const release = siteConfig.version.replace(/\.\d+$/, "")

  return (
    <main className="flex flex-col gap-24 px-4 pb-8 md:gap-32 md:px-6">
      {/* Hero */}
      <section className="relative isolate flex flex-col items-center gap-7 pt-16 text-center sm:pt-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 -z-10 mx-auto h-[28rem] max-w-5xl bg-[radial-gradient(ellipse_at_30%_40%,color-mix(in_srgb,var(--brand-orange)_22%,transparent),transparent_60%),radial-gradient(ellipse_at_70%_50%,color-mix(in_srgb,var(--brand-blue)_20%,transparent),transparent_60%)] blur-2xl"
        />
        <Link
          href="/docs/changelog"
          className="group inline-flex items-center gap-2 rounded-full bg-card py-1 pr-3 pl-1 text-sm font-medium shadow-soft transition-colors hover:bg-accent"
        >
          <span className="rounded-full bg-foreground px-2.5 py-0.5 text-xs font-bold text-background">New</span>
          {newComponents.size} components in v{release}
          <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
        <h1 className="max-w-4xl text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-7xl">
          Rounded components for <span className="text-brand-gradient">beautiful dashboards</span>
        </h1>
        <p className="max-w-2xl text-lg text-balance text-muted-foreground">
          Apen UI gives you {components.length} soft, accessible React components in the Apen style. Add them one at a
          time with a single command. The code is yours to change.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="brand" size="lg" asChild>
            <Link href="/docs/installation">
              Get started <ArrowRight />
            </Link>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <Link href="/docs/components">Browse components</Link>
          </Button>
        </div>
        <CommandTabs args="init" className="w-full max-w-xl text-left" />
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {["React 19", "Tailwind CSS v4", "Radix UI", "Light and dark", "MIT licence"].map((fact) => (
            <li key={fact} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-muted-foreground/50" />
              {fact}
            </li>
          ))}
        </ul>
      </section>

      {/* Live preview */}
      <section aria-labelledby="preview-heading" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-2xl flex-col gap-2">
            <h2 id="preview-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
              Try it right here
            </h2>
            <p className="text-muted-foreground">
              Everything below is made of Apen UI components and works: switch the chart range, add an email, rate
              the onboarding.
            </p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/dashboard">
              Open the full dashboard <ArrowRight />
            </Link>
          </Button>
        </div>
        <Showcase />
      </section>

      {/* Features */}
      <section aria-labelledby="features-heading" className="flex flex-col gap-8">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 id="features-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
            Why Apen UI
          </h2>
          <p className="text-muted-foreground">The speed of a component library, without giving up control of the code.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col gap-3 rounded-3xl bg-card p-6 shadow-soft">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-foreground">
                <feature.icon className="size-5" />
              </span>
              <h3 className="text-lg font-bold">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="steps-heading" className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h2 id="steps-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
              Three steps to your first screen
            </h2>
            <p className="text-muted-foreground">Works in any React 19 project with Tailwind CSS v4.</p>
          </div>
          <ol className="flex flex-col gap-5">
            {[
              { title: "Set up once", body: "init adds the theme tokens, the cn() helper and apen.json.", code: "npx apen-ui@latest init" },
              { title: "Add what you need", body: "Each component brings only the files and packages it uses.", code: "npx apen-ui@latest add stat-card chart" },
              { title: "Make it yours", body: "Import the files from components/ui and change anything you like.", code: "components/ui/stat-card.tsx" },
            ].map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground font-heading text-sm font-bold text-background">
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <h3 className="font-bold">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.body}</p>
                  <code className="w-fit max-w-full truncate rounded-full bg-muted px-3 py-1 font-mono text-xs">{step.code}</code>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <CodeBlock code={usage} title="app/page.tsx" className="self-center shadow-soft" />
      </section>

      {/* Categories */}
      <section aria-labelledby="categories-heading" className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-2xl flex-col gap-2">
            <h2 id="categories-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
              {components.length} components, six families
            </h2>
            <p className="text-muted-foreground">From a single button to a full dashboard shell.</p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/docs/components">
              See them all <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => {
            const Icon = categoryIcons[group.id] ?? Folder
            const category = categories.find((c) => c.id === group.id)
            return (
              <Link
                key={group.id}
                href={`/docs/components#${group.id}`}
                className="group flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-soft transition-[background-color,transform] outline-none hover:-translate-y-0.5 hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/25 motion-reduce:hover:translate-y-0"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-muted">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-heading text-3xl font-bold text-muted-foreground/60 tabular-nums">
                    {group.items.length}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="flex items-center gap-2 text-lg font-bold">
                    {group.label}
                    <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                  </h3>
                  <p className="text-sm text-muted-foreground">{category?.description}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.slice(0, 6).map((item) => (
                    <span key={item.name} className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                      {item.name}
                    </span>
                  ))}
                  {group.items.length > 6 && (
                    <span className="rounded-full px-1 py-0.5 text-xs font-medium text-muted-foreground">
                      +{group.items.length - 6} more
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Theming */}
      <section className="grid grid-cols-1 items-center gap-8 rounded-3xl bg-card p-8 shadow-soft md:p-12 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Your brand, one variable away</h2>
          <p className="text-muted-foreground">
            Colours, radius and fonts are CSS variables with shadcn/ui names. Build a theme in the customizer, see it
            live in light and dark mode, then copy the CSS into your project.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/themes">Open the theme customizer</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/docs/theming">Read about theming</Link>
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-3" aria-hidden="true">
          {["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"].map((color) => (
            <span key={color} className="aspect-square rounded-2xl shadow-soft" style={{ background: color }} />
          ))}
          <span className="col-span-5 h-14 rounded-full bg-brand-gradient" />
          <span className="col-span-2 h-10 rounded-full bg-primary" />
          <span className="col-span-3 h-10 rounded-full bg-muted" />
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
        <div className="flex flex-col gap-2">
          <h2 id="faq-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
            Questions
          </h2>
          <p className="text-muted-foreground">
            Something else? Ask on{" "}
            <a href={siteConfig.links.issues} target="_blank" rel="noreferrer" className="font-semibold text-foreground underline underline-offset-4">
              GitHub
            </a>
            .
          </p>
        </div>
        <Accordion type="single" collapsible defaultValue="faq-0">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.question} value={`faq-${index}`}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Call to action */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-foreground px-6 py-16 text-center text-background md:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-brand-gradient opacity-40 blur-3xl"
        />
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">Build your next dashboard today</h2>
          <p className="text-background/75">One command sets up the theme. Every component after that is one more.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/docs/installation">
                Get started <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="ghost" asChild className="text-background hover:bg-background/10 hover:text-background">
              <a href={siteConfig.links.github} target="_blank" rel="noreferrer">
                Star on GitHub
              </a>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}
