import { expect, test, type Locator, type Page } from "@playwright/test"

const sidebarSelector = '[data-slot="sidebar"]'
const triggerSelector = '[data-slot="sidebar-trigger"]'

async function expectNoHorizontalOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollWidth - window.innerWidth
  ))).toBeLessThanOrEqual(1)
}

async function expectCenteredIcons(sidebar: Locator) {
  await expect.poll(async () => sidebar.evaluate((element) => {
    const sidebarBox = element.getBoundingClientRect()
    const center = sidebarBox.left + sidebarBox.width / 2
    const icons = [...element.querySelectorAll('[data-slot="sidebar-menu-button"] > svg')]
    return Math.max(...icons.map((icon) => {
      const box = icon.getBoundingClientRect()
      return Math.abs(box.left + box.width / 2 - center)
    }))
  })).toBeLessThanOrEqual(1.5)
}

/** The lowest text contrast among the elements, as painted: see-through backgrounds are laid over what is behind them. */
async function lowestContrast(elements: Locator) {
  return elements.evaluateAll((nodes) => {
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!
    const paint = (colors: string[]) => {
      context.clearRect(0, 0, 1, 1)
      for (const color of colors) {
        context.fillStyle = color
        context.fillRect(0, 0, 1, 1)
      }
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
    }
    const luminance = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    return Math.min(...nodes.map((node) => {
      const backgrounds: string[] = []
      for (let el: Element | null = node; el; el = el.parentElement) backgrounds.unshift(getComputedStyle(el).backgroundColor)
      const [low, high] = [paint(backgrounds), paint([...backgrounds, getComputedStyle(node).color])].map(luminance).sort((a, b) => a - b)
      return (high + 0.05) / (low + 0.05)
    }))
  })
}

for (const width of [1280, 1024, 768]) {
  test(`sidebar collapse keeps icons centered and content contained at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/dashboard")
    const sidebar = page.locator(sidebarSelector)
    await expect(sidebar).toHaveAttribute("data-collapsed", "false")
    await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 0).toBeGreaterThan(200)
    await expectNoHorizontalOverflow(page)

    await page.locator(triggerSelector).click()
    await expect(sidebar).toHaveAttribute("data-collapsed", "true")
    await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 1000).toBeLessThan(100)
    await expectCenteredIcons(sidebar)
    await expect(sidebar.getByRole("button", { name: "Overview" })).toBeVisible()
    await expectNoHorizontalOverflow(page)

    await page.locator(triggerSelector).click()
    await expect(sidebar).toHaveAttribute("data-collapsed", "false")
    await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 0).toBeGreaterThan(200)
    await expectNoHorizontalOverflow(page)
  })
}

test("mobile sidebar stays expanded, traps focus, dismisses and preserves desktop collapse", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/dashboard")
  await page.locator(triggerSelector).click()
  await expect(page.locator(sidebarSelector)).toHaveAttribute("data-collapsed", "true")

  await page.setViewportSize({ width: 375, height: 667 })
  await expect(page.locator(`${sidebarSelector}:visible`)).toHaveCount(0)
  await page.locator(triggerSelector).focus()
  await page.keyboard.press("Tab")
  await expect.poll(() => page.evaluate(() => Boolean(
    document.activeElement?.closest('[data-slot="sidebar"]')
  ))).toBe(false)

  const trigger = page.locator(triggerSelector)
  await trigger.click()
  const sidebar = page.locator(`${sidebarSelector}:visible`)
  await expect(sidebar).toBeVisible()
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 0).toBeGreaterThan(200)
  const overviewLabel = sidebar.locator('[data-slot="sidebar-menu-button"] > span').first()
  await expect.poll(async () => (await overviewLabel.boundingBox())?.width ?? 0).toBeGreaterThan(30)
  await expectNoHorizontalOverflow(page)

  const focusable = sidebar.locator('a[href], button:not([disabled]), [tabindex="0"]')
  await focusable.last().focus()
  await page.keyboard.press("Tab")
  await expect(focusable.first()).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(focusable.last()).toBeFocused()

  await page.keyboard.press("Escape")
  await expect(page.locator(`${sidebarSelector}:visible`)).toHaveCount(0)
  await expect(trigger).toBeFocused()

  await trigger.click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.locator('[data-slot="sidebar-overlay"]').click({ position: { x: 365, y: 100 } })
  await expect(page.locator(`${sidebarSelector}:visible`)).toHaveCount(0)
  await expect(trigger).toBeFocused()

  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(page.locator(sidebarSelector)).toHaveAttribute("data-collapsed", "true")
  await expectCenteredIcons(page.locator(sidebarSelector))
})

test("sidebar demo stays inside its preview when expanded and collapsed", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/docs/components/sidebar")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const wrapper = preview.locator('[data-slot="sidebar-wrapper"]')
  const sidebar = wrapper.locator(sidebarSelector)
  await expect(wrapper).toBeVisible()

  for (const collapsed of [false, true]) {
    if (collapsed) await wrapper.locator(triggerSelector).click()
    await expect(sidebar).toHaveAttribute("data-collapsed", String(collapsed))
    if (collapsed) await expectCenteredIcons(sidebar)
    await expect.poll(async () => {
      const container = await wrapper.boundingBox()
      const panel = await sidebar.boundingBox()
      if (!container || !panel) return false
      return panel.x >= container.x - 1 && panel.x + panel.width <= container.x + container.width + 1
        && panel.y >= container.y - 1 && panel.y + panel.height <= container.y + container.height + 1
        && container.height < 600
    }).toBe(true)
    await expectNoHorizontalOverflow(page)
  }
})

test("accordion supports keyboard navigation and disclosure", async ({ page }) => {
  await page.goto("/docs/components/accordion")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const triggers = preview.locator('[data-slot="accordion-trigger"]')
  await expect(triggers).toHaveCount(3)
  await triggers.first().focus()
  await page.keyboard.press("ArrowDown")
  await expect(triggers.nth(1)).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(triggers.nth(1)).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Enter")
  await expect(triggers.nth(1)).toHaveAttribute("aria-expanded", "false")
})

test("breadcrumb identifies the current page without making it a link", async ({ page }) => {
  await page.goto("/docs/components/breadcrumb")
  const breadcrumb = page.getByRole("tabpanel", { name: "Preview" }).locator('[data-slot="breadcrumb"]')
  await expect(breadcrumb).toHaveAttribute("aria-label", /breadcrumb/i)
  const current = breadcrumb.locator('[aria-current="page"]')
  await expect(current).toHaveCount(1)
  await expect(current).not.toHaveAttribute("href")
  await expect(breadcrumb.getByRole("link").first()).toHaveAttribute("href", /.+/)
})

test("pagination exposes its current page and usable navigation links on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto("/docs/components/pagination")
  const pagination = page.getByRole("tabpanel", { name: "Preview" }).locator('[data-slot="pagination"]')
  await expect(pagination).toHaveAttribute("aria-label", /pagination/i)
  await expect(pagination.locator('[aria-current="page"]')).toHaveCount(1)
  await expect(pagination.getByRole("link", { name: /previous/i })).toHaveAttribute("href", /.+/)
  await expect(pagination.getByRole("link", { name: /next/i })).toHaveAttribute("href", /.+/)
  await pagination.getByRole("link", { name: /next/i }).click()
  await expect(pagination.getByRole("link", { name: "Page 3", exact: true })).toHaveAttribute("aria-current", "page")
  await pagination.getByRole("link", { name: "Page 1", exact: true }).click()
  await expect(pagination.locator('[aria-disabled="true"]')).toHaveAttribute("tabindex", "-1")
  await expectNoHorizontalOverflow(page)
})

test("mobile navbar menu is contained and closes on Escape, outside click and resize", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto("/docs/components/navbar")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const toggle = preview.locator('[data-slot="navbar-toggle"]')
  const menu = preview.locator('[data-slot="navbar-mobile-menu"]')
  await expect(toggle).toHaveAttribute("type", "button")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-expanded", "true")
  await expect(menu.getByRole("link", { name: "Reports" })).toBeVisible()
  const bounds = await preview.boundingBox()
  const lastLink = await menu.getByRole("link", { name: "Reports" }).boundingBox()
  expect(bounds && lastLink && lastLink.y + lastLink.height <= bounds.y + bounds.height).toBeTruthy()
  await page.keyboard.press("Escape")
  await expect(menu).toHaveCount(0)
  await expect(toggle).toBeFocused()
  await toggle.click()
  await page.getByRole("heading", { name: "Navbar", exact: true }).click()
  await expect(menu).toHaveCount(0)
  await toggle.click()
  await page.setViewportSize({ width: 1024, height: 768 })
  await expect(menu).toHaveCount(0)
  await page.setViewportSize({ width: 375, height: 667 })
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await expectNoHorizontalOverflow(page)
})

test("dialog content stays reachable in a short mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 250 })
  await page.goto("/docs/components/dialog")
  await page.getByRole("tabpanel", { name: "Preview" }).getByRole("button", { name: "Invite member" }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect.poll(async () => {
    const box = await dialog.boundingBox()
    return !!box && box.y >= 15 && box.y + box.height <= 235
  }).toBe(true)
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(dialog).toHaveCount(0)
})

test("progress fill uses the supplied maximum", async ({ page }) => {
  await page.goto("/docs/components/progress")
  const progress = page.getByRole("tabpanel", { name: "Preview" }).getByRole("progressbar", { name: "Storage" })
  await expect(progress).toHaveAttribute("aria-valuemax", "200")
  await expect(progress).toHaveAttribute("aria-valuenow", "136")
  const percentage = await progress.evaluate((element) => {
    const indicator = element.querySelector('[data-slot="progress-indicator"]')!
    const track = element.getBoundingClientRect()
    const fill = indicator.getBoundingClientRect()
    return (fill.right - track.left) / track.width
  })
  expect(percentage).toBeCloseTo(0.68, 2)
})

test("radio group supports keyboard selection and skips disabled options", async ({ page }) => {
  await page.goto("/docs/components/radio-group")
  const group = page.getByRole("radiogroup", { name: "Billing plan" })
  const starter = group.getByRole("radio", { name: "Starter", exact: true })
  const growth = group.getByRole("radio", { name: "Growth", exact: true })
  await expect(growth).toBeChecked()
  await expect(group.getByRole("radio", { name: "Enterprise", exact: true })).toBeDisabled()
  await growth.focus()
  await page.keyboard.down("ArrowDown")
  try {
    await expect(starter).toBeFocused()
    await expect(starter).toBeChecked()
  } finally {
    await page.keyboard.up("ArrowDown")
  }
  await expect(growth).not.toBeChecked()
})

test("slider updates controlled values and range thumbs by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto("/docs/components/slider")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const volume = preview.getByRole("slider", { name: "Volume", exact: true })
  await expect(volume).toHaveAttribute("aria-valuenow", "60")
  await volume.focus()
  await page.keyboard.press("ArrowRight")
  await expect(volume).toHaveAttribute("aria-valuenow", "61")
  const minimum = preview.getByRole("slider", { name: "Minimum budget", exact: true })
  const maximum = preview.getByRole("slider", { name: "Maximum budget", exact: true })
  await minimum.focus()
  await page.keyboard.press("ArrowRight")
  await expect(minimum).toHaveAttribute("aria-valuenow", "25")
  await expect(maximum).toHaveAttribute("aria-valuenow", "80")
  await expect(preview.getByRole("slider", { name: "Disabled slider" })).toHaveAttribute("data-disabled", "")
  await expectNoHorizontalOverflow(page)
})

test("popover fits a mobile viewport, focuses its form and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 400 })
  await page.goto("/docs/components/popover")
  const trigger = page.getByRole("tabpanel", { name: "Preview" }).getByRole("button", { name: "Workspace settings" })
  await trigger.click()
  const panel = page.getByRole("dialog", { name: "Workspace settings" })
  await expect(panel.getByRole("textbox", { name: "Workspace name" })).toBeFocused()
  await expect.poll(async () => {
    const box = await panel.boundingBox()
    return !!box && box.x >= 7 && box.y >= 7 && box.x + box.width <= 368 && box.y + box.height <= 393
  }).toBe(true)
  await page.keyboard.press("Escape")
  await expect(panel).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await trigger.click()
  await panel.getByRole("button", { name: "Done", exact: true }).click()
  await expect(panel).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test("collapsible reveals controlled content by keyboard without mobile overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 667 })
  await page.goto("/docs/components/collapsible")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const trigger = preview.getByRole("button", { name: "Toggle project milestones" })
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  await expect(preview.getByText("Launch checklist", { exact: true })).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await page.keyboard.press("Space")
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await expect(preview.getByText("Launch checklist", { exact: true })).not.toBeVisible()
})

test("toggle exposes pressed states and respects disabled controls", async ({ page }) => {
  await page.goto("/docs/components/toggle")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const bold = preview.getByRole("button", { name: "Bold", exact: true })
  await expect(bold).toHaveAttribute("aria-pressed", "true")
  await bold.focus()
  await page.keyboard.press("Space")
  await expect(bold).toHaveAttribute("aria-pressed", "false")
  await expect(preview.getByRole("button", { name: "Read only", exact: true })).toBeDisabled()
})

test("toggle groups support single and multiple selections with keyboard navigation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto("/docs/components/toggle-group")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const alignment = preview.getByRole("radiogroup", { name: "Text alignment", exact: true })
  const left = alignment.getByRole("radio", { name: "Align left" })
  const center = alignment.getByRole("radio", { name: "Align center" })
  await expect(left).toBeChecked()
  await left.focus()
  await page.keyboard.press("ArrowRight")
  await expect(center).toBeFocused()
  await page.keyboard.press("Space")
  await expect(center).toBeChecked()
  await expect(left).not.toBeChecked()
  const styles = preview.getByRole("toolbar", { name: "Text styles", exact: true })
  await styles.getByRole("button", { name: "Italic", exact: true }).click()
  await expect(styles.getByRole("button", { name: "Bold", exact: true })).toHaveAttribute("aria-pressed", "true")
  await expect(styles.getByRole("button", { name: "Italic", exact: true })).toHaveAttribute("aria-pressed", "true")
  await expect(styles.getByRole("button", { name: "List", exact: true })).toBeDisabled()
  await expectNoHorizontalOverflow(page)
})

test("button and checkbox expose loading and indeterminate states", async ({ page }) => {
  await page.goto("/docs/components/button")
  const saving = page.getByRole("tabpanel", { name: "Preview" }).getByRole("button", { name: "Saving" })
  await expect(saving).toBeDisabled()
  await expect(saving).toHaveAttribute("aria-busy", "true")

  await page.goto("/docs/components/checkbox")
  const channels = page.getByRole("tabpanel", { name: "Preview" }).getByRole("checkbox", { name: "Some channels" })
  await expect(channels).toHaveAttribute("aria-checked", "mixed")
  await channels.click()
  await expect(channels).toBeChecked()
})

// Text on a tint of its own colour. Solid and brand badges are white on the brand colours by design.
const tintedText = [
  { component: "badge", selector: '[data-slot="badge"]', skip: /^(Solid|Brand)$/, count: 7 },
  { component: "alert", selector: '[data-slot="alert-title"]', count: 2 },
  { component: "stat-card", selector: '[data-slot="stat-card-trend"]', count: 2 },
  { component: "sidebar", selector: '[data-slot="sidebar-menu-button"][data-active="true"]', count: 1 },
  { component: "banner", selector: '[data-slot="banner-title"]', count: 3 },
  { component: "banner", selector: '[data-slot="banner-description"]', count: 2 },
]

for (const colorScheme of ["light", "dark"] as const) {
  for (const { component, selector, skip, count } of tintedText) {
    test(`tinted ${component} ${selector.match(/slot="([^"]+)"/)?.[1]} text is readable in ${colorScheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
      await page.goto(`/docs/components/${component}`)
      await page.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), colorScheme === "dark")
      const all = page.getByRole("tabpanel", { name: "Preview" }).locator(selector)
      const text = skip ? all.filter({ hasNotText: skip }) : all
      await expect(text).toHaveCount(count)
      await expect.poll(() => lowestContrast(text)).toBeGreaterThanOrEqual(4.5)
    })
  }
}

test("dropdown menu opens submenus by keyboard", async ({ page }) => {
  await page.goto("/docs/components/dropdown-menu")
  await page.getByRole("button", { name: "Open menu" }).focus()
  await page.keyboard.press("Enter")
  const trigger = page.getByRole("menuitem", { name: "Invite people" })
  await expect(page.getByRole("menuitemcheckbox", { name: "Show activity" })).toBeChecked()
  await page.keyboard.press("i")
  await expect(trigger).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("menuitem", { name: "By email" })).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(trigger).toBeFocused()
})

test("alert dialog ignores outside clicks and starts on the safe choice", async ({ page }) => {
  await page.goto("/docs/components/alert-dialog")
  const trigger = page.getByRole("tabpanel", { name: "Preview" }).getByRole("button", { name: "Delete workspace" })
  await trigger.click()
  const dialog = page.getByRole("alertdialog", { name: "Delete Acme Studio?" })
  await expect(dialog.getByRole("button", { name: "Keep workspace" })).toBeFocused()
  await page.mouse.click(5, 5)
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test("sheet keeps its footer in view on a short screen and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 420 })
  await page.goto("/docs/components/sheet")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  for (const side of ["right", "left", "top", "bottom"]) {
    const trigger = preview.getByRole("button", { name: side })
    await trigger.click()
    const sheet = page.getByRole("dialog", { name: "Edit customer" })
    await expect(sheet).toHaveAttribute("data-side", side)
    await expect.poll(async () => {
      const box = await sheet.boundingBox()
      const save = await sheet.getByRole("button", { name: "Save changes" }).boundingBox()
      return !!box && !!save && box.x >= 0 && box.y >= 0 && box.x + box.width <= 375 && box.y + box.height <= 420
        && save.y + save.height <= box.y + box.height
    }).toBe(true)
    await page.keyboard.press("Escape")
    await expect(sheet).toHaveCount(0)
    await expect(trigger).toBeFocused()
  }
})

test("toasts run actions, replace loading states and dismiss", async ({ page }) => {
  await page.goto("/docs/components/toast")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const toasts = page.locator('[data-slot="toast"][data-state="open"]')

  await preview.getByRole("button", { name: "With action" }).click()
  await expect(toasts).toHaveCount(1)
  await toasts.getByRole("button", { name: "Undo" }).click()
  await expect(toasts).toHaveCount(1)
  await expect(toasts).toContainText("Invoice restored")
  await toasts.getByRole("button", { name: "Dismiss" }).click()
  await expect(page.locator('[data-slot="toast"]')).toHaveCount(0)

  await preview.getByRole("button", { name: "Promise" }).click()
  await expect(toasts).toHaveAttribute("data-variant", "loading")
  await expect(toasts).toHaveAttribute("data-variant", "success")
  await expect(toasts).toContainText("Exported 1,284 rows")

  for (let count = 0; count < 5; count += 1) await preview.getByRole("button", { name: "Warning" }).click()
  await expect(toasts).toHaveCount(4)
})

test("context menu stays on screen on mobile and keeps checked items", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await page.goto("/docs/components/context-menu")
  const area = page.getByRole("tabpanel", { name: "Preview" }).locator('[data-slot="context-menu-trigger"]')
  await area.click({ button: "right" })
  const menu = page.locator('[data-slot="context-menu-content"]')
  await expect.poll(async () => {
    const box = await menu.boundingBox()
    return !!box && box.x >= 0 && box.x + box.width <= 375
  }).toBe(true)
  await menu.getByRole("menuitemradio", { name: "Blue" }).click()
  await area.click({ button: "right" })
  await expect(menu.getByRole("menuitemradio", { name: "Blue" })).toBeChecked()
  await expect(menu.getByRole("menuitemcheckbox", { name: "Pin to sidebar" })).toBeChecked()
})

test("command palette opens with its shortcut, filters and runs a command", async ({ page }) => {
  await page.goto("/docs/components/command")
  await expect(page.getByRole("button", { name: "Open as a dialog" })).toBeVisible()
  await page.keyboard.press("ControlOrMeta+k")
  const dialog = page.getByRole("dialog", { name: "Command palette" })
  const input = dialog.getByRole("combobox")
  await expect(input).toBeFocused()
  await input.fill("email")
  await expect(dialog.getByRole("option")).toHaveCount(1)
  await expect(dialog.getByRole("option", { name: "Inbox" })).toHaveAttribute("aria-selected", "true")
  await input.fill("nothing here")
  await expect(dialog.getByText("No commands found.")).toBeVisible()
  await input.fill("invite")
  await page.keyboard.press("Enter")
  await expect(dialog).toHaveCount(0)
  await page.keyboard.press("ControlOrMeta+k")
  await expect(dialog).toBeVisible()
  await page.keyboard.press("ControlOrMeta+k")
  await expect(dialog).toHaveCount(0)
})

test("combobox searches, selects and clears by keyboard", async ({ page }) => {
  await page.goto("/docs/components/combobox")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const region = preview.getByRole("combobox", { name: "Region" })
  await region.focus()
  await page.keyboard.press("Enter")
  await expect(region).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.type("brazil")
  await expect(page.getByRole("option")).toHaveCount(1)
  await page.keyboard.press("Enter")
  await expect(region).toHaveText("São Paulo")
  await expect(region).toHaveAttribute("aria-expanded", "false")
  await expect(region).toBeFocused()

  const reviewers = preview.getByRole("combobox", { name: "Reviewers" })
  await reviewers.click()
  await page.getByRole("option", { name: /Marco Rossi/ }).click()
  await page.getByRole("option", { name: /Ada Obi/ }).click()
  await expect(reviewers).toContainText("+1")
  await page.getByRole("button", { name: "Clear" }).click()
  await expect(reviewers).toHaveText("Add reviewers")
})

test("calendar moves by keyboard across months and respects disabled days", async ({ page }) => {
  await page.goto("/docs/components/calendar")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const single = preview.locator('[data-slot="calendar"]').first()
  const day = (name: string) => single.getByRole("button", { name, exact: true })

  await day("Thursday, December 10, 2026").focus()
  await page.keyboard.press("ArrowDown")
  await expect(day("Thursday, December 17, 2026")).toBeFocused()
  await page.keyboard.press("Home")
  await expect(day("Sunday, December 13, 2026")).toBeFocused()
  await page.keyboard.press("PageDown")
  await expect(day("Wednesday, January 13, 2027")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(single.getByRole("gridcell", { selected: true })).toHaveText("13")
  await single.getByRole("combobox", { name: "Year" }).selectOption("2024")
  await single.getByRole("combobox", { name: "Month" }).selectOption("1")
  await expect(day("Thursday, February 29, 2024")).toBeVisible()

  const range = preview.locator('[data-slot="calendar"]').nth(1)
  const selected = range.getByRole("gridcell", { selected: true })
  await expect(selected).toHaveCount(10)
  await range.getByRole("button", { name: "Sunday, December 20, 2026" }).click({ force: true })
  await expect(selected).toHaveCount(10)
  // Picking the later date first still gives an ordered range.
  await range.getByRole("button", { name: "Friday, December 25, 2026" }).click()
  await expect(selected).toHaveCount(1)
  await range.getByRole("button", { name: "Tuesday, December 22, 2026" }).click()
  await expect(selected).toHaveCount(4)
})

test("date pickers fill a form value, apply presets and fit on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await page.goto("/docs/components/date-picker")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const due = preview.getByRole("button", { name: "Due date" })
  await due.click()
  const day = page.getByRole("button", { name: "Wednesday, December 23, 2026" })
  await day.click()
  await expect(due).toHaveText("Dec 23, 2026")
  await expect(due).toBeFocused()
  await expect(preview.locator('input[name="due"]')).toHaveValue("2026-12-23")

  const period = preview.getByRole("button", { name: "Report period" })
  await period.click()
  const panel = page.getByRole("dialog", { name: "Pick a date range" })
  await expect.poll(async () => {
    const box = await panel.boundingBox()
    return !!box && box.x >= 0 && box.x + box.width <= 375
  }).toBe(true)
  await panel.getByRole("button", { name: "All November" }).click()
  await expect(panel).toHaveCount(0)
  await expect(period).toHaveText("Nov 1, 2026 – Nov 30, 2026")
  await expect(preview.locator('input[name="period-to"]')).toHaveValue("2026-11-30")
  await expectNoHorizontalOverflow(page)
})

test("file upload rejects files, lists accepted ones and keeps the input in sync", async ({ page }) => {
  await page.goto("/docs/components/file-upload")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const input = preview.locator('input[type="file"]')
  const inputFiles = () => input.evaluate((element) => [...((element as HTMLInputElement).files ?? [])].map((file) => file.name))

  await input.setInputFiles([
    { name: "guide.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(2048) },
    { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.alloc(10) },
    { name: "huge.png", mimeType: "image/png", buffer: Buffer.alloc(3 * 1024 * 1024) },
  ])
  await expect(preview.locator('[data-slot="file-upload-item"]')).toHaveCount(1)
  await expect(preview.getByRole("alert")).toContainText("notes.txt: This file type is not accepted.")
  await expect(preview.getByRole("alert")).toContainText("huge.png: Larger than 2 MB.")
  expect(await inputFiles()).toEqual(["guide.pdf"])

  // A drop adds to the list and to the input.
  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer()
    data.items.add(new File(["x"], "photo.png", { type: "image/png" }))
    return data
  })
  const dropzone = preview.locator('[data-slot="file-upload-dropzone"]')
  await dropzone.dispatchEvent("dragenter", { dataTransfer: transfer })
  await expect(dropzone).toHaveAttribute("data-dragging", "true")
  await dropzone.dispatchEvent("drop", { dataTransfer: transfer })
  await expect(preview.locator('[data-slot="file-upload-item"]')).toHaveCount(2)
  await expect(preview.getByRole("alert")).toHaveCount(0)
  expect(await inputFiles()).toEqual(["guide.pdf", "photo.png"])

  await preview.getByRole("button", { name: "Remove guide.pdf" }).click()
  await expect(preview.locator('[data-slot="file-upload-item"]')).toHaveCount(1)
  expect(await inputFiles()).toEqual(["photo.png"])
})

test("stepper moves forward in order and back by clicking a step", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await page.goto("/docs/components/stepper")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const step = (name: RegExp) => preview.getByRole("button", { name })
  await expect(preview.locator('[aria-current="step"]')).toContainText("Workspace")
  await expect(step(/Billing/)).toBeDisabled()
  await step(/Account/).click()
  await expect(preview.getByRole("group", { name: /Account/ })).toContainText("Tell us who you are")
  await preview.getByRole("button", { name: "Continue" }).click()
  await preview.getByRole("button", { name: "Continue" }).click()
  await preview.getByRole("button", { name: "Finish" }).click()
  await expect(preview.getByText("You are all set.")).toBeVisible()
  await expect(preview.locator('[data-slot="stepper-item"][data-state="complete"]')).toHaveCount(3)
  await expectNoHorizontalOverflow(page)
})

test("charts read out values by keyboard, hide series and offer a table", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto("/docs/components/chart")
  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const chart = preview.locator('[data-slot="chart"]').first()
  const plot = chart.locator('[data-slot="chart-plot"]')
  const tooltip = chart.locator('[data-slot="chart-tooltip"]')

  await plot.focus()
  await expect(chart.getByRole("status")).toHaveText("Aug: Subscriptions $36,400, Services $15,200")
  await page.keyboard.press("ArrowLeft")
  await expect(chart.getByRole("status")).toHaveText("Jul: Subscriptions $33,100, Services $13,900")
  for (const key of ["Home", "End"]) {
    await page.keyboard.press(key)
    await expect.poll(async () => {
      const [outer, inner] = [await plot.boundingBox(), await tooltip.boundingBox()]
      return !!outer && !!inner && inner.x >= outer.x - 1 && inner.x + inner.width <= outer.x + outer.width + 1
    }).toBe(true)
  }
  await page.keyboard.press("Escape")
  await expect(tooltip).toHaveCount(0)

  const services = chart.getByRole("button", { name: "Services" })
  const servicesColor = await services.locator("span").evaluate((element) => getComputedStyle(element).backgroundColor)
  await chart.getByRole("button", { name: "Subscriptions" }).click()
  await plot.hover()
  await expect(tooltip).not.toContainText("Subscriptions")
  // Hiding a series never recolours the rest, and the last one cannot be hidden.
  expect(await services.locator("span").evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(servicesColor)
  await services.click()
  await expect(services).toHaveAttribute("aria-pressed", "true")

  await preview.getByRole("radio", { name: "Table" }).click()
  await expect(chart.getByRole("table", { name: "Revenue by source" })).toBeVisible()
  await expect(chart.getByRole("row", { name: /Aug/ })).toContainText("$36,400")
  await expect(plot).toHaveCount(0)
  await expectNoHorizontalOverflow(page)
})

test("data table sorts, searches, pages, hides columns and deletes selected rows", async ({ page }) => {
  await page.goto("/docs/components/data-table")
  const table = page.getByRole("tabpanel", { name: "Preview" }).locator('[data-slot="data-table"]')
  const rows = table.locator("tbody tr")
  const status = table.getByRole("status")
  await expect(rows).toHaveCount(5)
  await expect(status).toHaveText("1–5 of 23")

  const amount = table.getByRole("button", { name: "Amount" })
  const header = table.getByRole("columnheader", { name: "Amount" })
  const amounts = async () => (await rows.locator("td:last-child").allInnerTexts()).map((text) => Number(text.replace(/[$,]/g, "")))
  await amount.click()
  await expect(header).toHaveAttribute("aria-sort", "ascending")
  expect(await amounts()).toEqual([...(await amounts())].sort((a, b) => a - b))
  await amount.click()
  await expect(header).toHaveAttribute("aria-sort", "descending")
  expect(await amounts()).toEqual([...(await amounts())].sort((a, b) => b - a))
  await amount.click()
  await expect(header).toHaveAttribute("aria-sort", "none")

  await table.getByRole("button", { name: "Last page" }).click()
  await expect(status).toHaveText("21–23 of 23")
  await expect(table.getByRole("button", { name: "Next page" })).toBeDisabled()
  const search = table.getByRole("searchbox", { name: "Search Invoices" })
  await search.fill("globex paid")
  await expect(status).toHaveText(/^1–\d of \d$/)
  for (const text of await rows.allInnerTexts()) expect(text).toMatch(/Globex[\s\S]*Paid/)
  await search.fill("zzz")
  await expect(rows).toHaveText("No results found.")
  await search.fill("")

  const selectPage = table.getByRole("checkbox", { name: "Select all rows on this page" })
  await table.getByRole("checkbox", { name: "Select row INV-1060" }).click()
  await expect(selectPage).toHaveAttribute("aria-checked", "mixed")
  await selectPage.click()
  await table.getByRole("button", { name: "Next page" }).click()
  await expect(selectPage).not.toBeChecked()
  await table.getByRole("checkbox", { name: "Select row INV-1055" }).click()
  await expect(table.getByText("6 selected")).toBeVisible()
  await table.getByRole("button", { name: "Delete" }).click()
  await expect(table.getByText("6 selected")).toHaveCount(0)
  await expect(status).toHaveText("6–10 of 17")

  await table.getByRole("button", { name: "Columns" }).click()
  await page.getByRole("menuitemcheckbox", { name: "Customer" }).click()
  await page.keyboard.press("Escape")
  await expect(table.getByRole("columnheader", { name: "Customer" })).toHaveCount(0)
})

test("dashboard creates a project with the pickers inside a dialog", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/dashboard")
  await page.getByRole("button", { name: "New project" }).click()
  const dialog = page.getByRole("dialog", { name: "Create a project" })
  await dialog.getByLabel("Name").fill("Q4 launch")
  await dialog.getByRole("combobox", { name: "Team" }).click()
  await page.keyboard.type("marco")
  await page.keyboard.press("Enter")
  await page.keyboard.press("Escape")
  await expect(dialog.getByRole("combobox", { name: "Team" })).toHaveText("Marco Rossi")
  await dialog.getByRole("button", { name: "Launch date" }).click()
  await page.keyboard.press("Enter")
  await expect(dialog.locator('input[name="launch"]')).toHaveValue(/^\d{4}-\d{2}-\d{2}$/)
  await dialog.getByRole("button", { name: "Create project" }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('[data-slot="toast"]')).toContainText("Q4 launch created")
})

const preview = (page: Page) => page.getByRole("tabpanel", { name: "Preview" })

test("one-time code accepts a pasted code with separators and reports completion", async ({ page }) => {
  await page.goto("/docs/components/input-otp")
  const input = preview(page).getByLabel("Enter the 6-digit code we sent to your phone")
  await expect(input).toHaveAttribute("autocomplete", "one-time-code")
  await input.focus()
  // insertText puts the whole string in at once, as a paste or the phone's suggestion does.
  await page.keyboard.insertText("123-456")
  await expect(input).toHaveValue("123456")
  await expect(preview(page).locator('[data-slot="input-otp-slot"][data-filled]')).toHaveCount(6)
  await expect(preview(page).getByText("Checking 123456…")).toBeVisible()
  await page.keyboard.press("Backspace")
  await expect(input).toHaveValue("12345")
  await page.keyboard.type("x9")
  await expect(input).toHaveValue("123459")
})

test("number input steps by keyboard and buttons, clamps and formats", async ({ page }) => {
  await page.goto("/docs/components/number-input")
  const seats = preview(page).getByRole("spinbutton", { name: "Seats" })
  await seats.focus()
  await page.keyboard.press("ArrowUp")
  await expect(seats).toHaveAttribute("aria-valuenow", "6")
  await page.keyboard.press("End")
  await expect(seats).toHaveAttribute("aria-valuenow", "50")
  await expect(preview(page).getByRole("button", { name: "Increase" }).first()).toBeDisabled()
  await seats.fill("500")
  await seats.press("Enter")
  await expect(seats).toHaveAttribute("aria-valuenow", "50")
  await seats.fill("0")
  await seats.blur()
  await expect(seats).toHaveAttribute("aria-valuenow", "1")
  await preview(page).getByRole("button", { name: "Increase" }).first().click()
  await expect(seats).toHaveValue("2")
  const budget = preview(page).getByRole("spinbutton", { name: "Budget" })
  await expect(budget).toHaveValue("$2,500.00")
  await budget.focus()
  await expect(budget).toHaveValue("2500")
})

test("tag input adds, refuses invalid tags, removes by keyboard and announces changes", async ({ page }) => {
  await page.goto("/docs/components/tag-input")
  const field = preview(page).getByLabel("Invite people")
  const tags = preview(page).locator('[data-slot="tag-input-tag"]')
  await expect(tags).toHaveCount(4)
  await field.fill("sam@example.com")
  await field.press("Enter")
  await expect(tags.filter({ hasText: "sam@example.com" })).toHaveCount(1)
  await expect(preview(page).getByRole("status").first()).toHaveText("Added sam@example.com")
  await field.fill("not an email")
  await field.press("Enter")
  await expect(field).toHaveValue("not an email")
  await field.fill("")
  await field.press("Backspace")
  await expect(tags.filter({ hasText: "sam@example.com" })).toHaveCount(0)
  await preview(page).getByRole("button", { name: "Remove amara@example.com" }).click()
  await expect(tags.filter({ hasText: "amara@example.com" })).toHaveCount(0)
  await expect(field).toBeFocused()
})

test("rating works as a radio group and reads out a read-only score", async ({ page }) => {
  await page.goto("/docs/components/rating")
  const four = preview(page).getByRole("radio", { name: "4 of 5 stars" })
  await expect(four).toBeChecked()
  await four.focus()
  await page.keyboard.press("ArrowRight")
  await expect(preview(page).getByRole("radio", { name: "5 of 5 stars" })).toBeChecked()
  await expect(preview(page).getByText("Excellent")).toBeVisible()
  await expect(preview(page).getByRole("img", { name: "Rated 4.6 out of 5" })).toBeVisible()
})

test("password input shows and hides the password and rates its strength", async ({ page }) => {
  await page.goto("/docs/components/password-input")
  const field = preview(page).getByLabel("New password")
  const toggle = preview(page).getByRole("button", { name: "Show password" })
  await field.fill("Tr0ub4dor&3-horse")
  await expect(field).toHaveAttribute("type", "password")
  await toggle.click()
  await expect(field).toHaveAttribute("type", "text")
  await expect(toggle).toHaveAttribute("aria-pressed", "true")
  await expect(preview(page).locator('[data-slot="password-strength"]')).toHaveAttribute("data-score", "4")
  await field.fill("abc")
  await expect(preview(page).getByText("Too short")).toBeVisible()
})

test("copy button copies its value and confirms it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/docs/components/copy-button")
  const button = preview(page).getByRole("button", { name: "Copy command" })
  await button.click()
  await expect(button.getByRole("status")).toHaveText("Copied")
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("npx apen-ui@latest add copy-button")
})

test("carousel moves with buttons, dots and arrow keys", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/docs/components/carousel")
  const carousel = preview(page).getByRole("region", { name: "Features" })
  const previous = carousel.getByRole("button", { name: "Previous slide" })
  await expect(previous).toBeDisabled()
  await carousel.getByRole("button", { name: "Next slide" }).click()
  await expect(carousel.getByRole("button", { name: /Go to slide 2 of/ })).toHaveAttribute("aria-current", "true")
  await expect(previous).toBeEnabled()
  await carousel.locator('[data-slot="carousel-content"]').focus()
  await page.keyboard.press("ArrowRight")
  await expect(carousel.getByRole("button", { name: /Go to slide 3 of/ })).toHaveAttribute("aria-current", "true")
  await carousel.getByRole("button", { name: /Go to slide 1 of/ }).click()
  await expect(previous).toBeDisabled()
})

test("field ties its help and error to the control", async ({ page }) => {
  await page.goto("/docs/components/field")
  const input = preview(page).getByRole("textbox", { name: "Workspace URL" })
  await expect(input).toHaveAccessibleDescription("Lowercase letters, numbers and dashes.")
  await expect(input).toHaveAttribute("aria-required", "true")
  await preview(page).getByRole("button", { name: "Create workspace" }).click()
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription(/Use at least 3 characters/)
  await input.fill("my-workspace")
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  await expect(preview(page).getByRole("switch", { name: "Weekly summary email" })).toBeChecked()
})

test("banner dismisses and menubar moves between menus by keyboard", async ({ page }) => {
  await page.goto("/docs/components/banner")
  const release = preview(page).getByRole("region", { name: "Release" })
  await release.getByRole("button", { name: "Dismiss" }).click()
  await expect(release).toHaveCount(0)

  await page.goto("/docs/components/menubar")
  await preview(page).getByRole("menuitem", { name: "File" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menuitem", { name: /New report/ })).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("menu", { name: "Edit" })).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("menuitem", { name: /Undo/ })).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowDown")
  const grid = page.getByRole("menuitemcheckbox", { name: "Show grid lines" })
  await expect(grid).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menu")).toHaveCount(0)
  const view = preview(page).getByRole("menuitem", { name: "View" })
  await expect(view).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(grid).toHaveAttribute("aria-checked", "false")
})

test("navigation menu and hover card open their panels", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/docs/components/navigation-menu")
  const products = preview(page).getByRole("button", { name: "Products" })
  await products.focus()
  await page.keyboard.press("Enter")
  await expect(products).toHaveAttribute("data-state", "open")
  await expect(preview(page).getByRole("link", { name: /Analytics/ })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(products).toHaveAttribute("data-state", "closed")
  await expect(preview(page).getByRole("link", { name: /Analytics/ })).toHaveCount(0)

  await page.goto("/docs/components/hover-card")
  await preview(page).getByRole("link", { name: "@amara" }).hover()
  await expect(page.getByText("Amara Okafor")).toBeVisible()
})

test("site search finds a component by name and opens it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/")
  await page.keyboard.press("ControlOrMeta+k")
  const search = page.getByRole("dialog", { name: "Search the docs" })
  await search.getByRole("combobox").fill("tag")
  await expect(search.getByRole("option").first()).toContainText("Tag Input")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/docs\/components\/tag-input$/)
  await expect(page.getByRole("heading", { level: 1, name: "Tag Input" })).toBeVisible()
})

test("docs pages have a phone menu, a pager and filtering, and unknown pages a 404", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/docs/components/rating")
  await page.getByRole("button", { name: "Rating", exact: true }).click()
  const menu = page.getByRole("dialog", { name: "Documentation" })
  await menu.getByRole("link", { name: "Timeline" }).click()
  await expect(page).toHaveURL(/\/docs\/components\/timeline$/)
  await expect(menu).toHaveCount(0)
  await expectNoHorizontalOverflow(page)
  const pager = page.getByRole("navigation", { name: "Previous and next page" })
  await expect(pager.getByRole("link")).toHaveCount(2)

  await page.goto("/docs/components")
  await page.getByRole("searchbox", { name: "Filter components" }).fill("zzz")
  await expect(page.getByText("No components match")).toBeVisible()
  await page.getByRole("button", { name: "Clear filters" }).click()
  await expect(page.getByText("73 components")).toBeVisible()

  const response = await page.goto("/no-such-page")
  expect(response?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1, name: "This page doesn’t exist" })).toBeVisible()
})

test("time picker keeps to its limits and moves by keyboard", async ({ page }) => {
  await page.goto("/docs/components/time-picker")
  const value = preview(page).locator('input[name="start"]')
  await preview(page).getByRole("button", { name: "Meeting starts" }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByRole("option", { name: "9", exact: true })).toBeFocused()
  await expect(dialog.getByRole("option", { name: "7", exact: true })).toBeDisabled()
  await page.keyboard.press("ArrowDown")
  await expect(value).toHaveValue("10:30")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowDown")
  await expect(value).toHaveValue("10:45")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowDown")
  // 10:45 PM is past the limit, so it takes the latest time that fits.
  await expect(value).toHaveValue("18:00")
  await page.keyboard.press("Enter")
  await expect(dialog).toHaveCount(0)
  await expect(preview(page).getByRole("button", { name: "Meeting starts" })).toBeFocused()

  await preview(page).getByRole("button", { name: "Daily report" }).click()
  await page.getByRole("option", { name: "14", exact: true }).click()
  await expect(preview(page).locator('input[name="report"]')).toHaveValue("14:00")
})

test("color picker follows the area, hue, hex field and swatches", async ({ page }) => {
  await page.goto("/docs/components/color-picker")
  const panel = preview(page).locator('[data-slot="color-picker-panel"]')
  const value = preview(page).locator('input[name="accent"]')
  const hex = panel.getByRole("textbox", { name: "Hex colour" })
  await hex.fill("#0f0")
  await hex.press("Enter")
  await expect(value).toHaveValue("#00ff00")
  await hex.fill("nope")
  await expect(hex).toHaveAttribute("aria-invalid", "true")
  await hex.blur()
  await expect(hex).toHaveValue("#00FF00")
  await expect(value).toHaveValue("#00ff00")

  const area = panel.getByRole("slider", { name: "Saturation and brightness" })
  const box = (await area.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x - 20, box.y + box.height / 2)
  await page.mouse.up()
  await expect(value).toHaveValue("#808080")
  // A grey has no hue, but the picker still remembers green.
  await expect(panel.getByRole("slider", { name: "Hue" })).toHaveValue("120")
  await area.focus()
  await page.keyboard.press("Shift+ArrowRight")
  await expect(area).toHaveAttribute("aria-valuetext", /Saturation 10%/)
  await panel.getByRole("button", { name: "#F15A29" }).click()
  await expect(value).toHaveValue("#f15a29")
  await expect(panel.getByRole("button", { name: "#F15A29" })).toHaveAttribute("aria-pressed", "true")
})

test("choice cards work as radio buttons and checkboxes", async ({ page }) => {
  await page.goto("/docs/components/choice-card")
  const team = preview(page).getByRole("radio", { name: "Team" })
  await expect(team).toBeChecked()
  await expect(team).toHaveAccessibleDescription("Up to 20 seats and shared dashboards.")
  await team.focus()
  await page.keyboard.press("ArrowUp")
  await expect(preview(page).getByRole("radio", { name: "Solo" })).toBeChecked()
  await preview(page).getByText("Priority support").click()
  await expect(preview(page).getByRole("checkbox", { name: "Priority support" })).toBeChecked()
  await expect(preview(page).getByRole("checkbox", { name: "Daily backups" })).toBeChecked()
  await expect(preview(page).getByRole("checkbox", { name: "Single sign-on" })).toBeDisabled()
})

test("inline edit saves, refuses and cancels", async ({ page }) => {
  await page.goto("/docs/components/inline-edit")
  const trigger = preview(page).getByRole("button", { name: /^Project name/ })
  const field = preview(page).getByRole("textbox", { name: "Project name" })
  await trigger.click()
  await expect(field).toBeFocused()
  await field.fill("ab")
  await field.press("Enter")
  await expect(field).toHaveAccessibleDescription("Use at least 3 characters.")
  await field.fill("  Shop redesign ")
  await field.press("Enter")
  await expect(trigger).toHaveText("Shop redesign")
  await expect(trigger).toBeFocused()
  await page.keyboard.press("Enter")
  await field.fill("Something else")
  await field.press("Escape")
  await expect(trigger).toHaveText("Shop redesign")
  await expect(trigger).toBeFocused()
  await trigger.click()
  await field.fill("Saved on blur")
  await page.getByRole("heading", { level: 1 }).click()
  await expect(trigger).toHaveText("Saved on blur")
})

test("tree view opens, closes, searches and selects by keyboard", async ({ page }) => {
  await page.goto("/docs/components/tree-view")
  const tree = preview(page).getByRole("tree", { name: "Project files" })
  const item = (name: string) => tree.getByRole("treeitem", { name, exact: true })
  await expect(item("page.tsx")).toHaveAttribute("aria-selected", "true")
  await item("page.tsx").focus()
  await page.keyboard.press("ArrowLeft")
  await expect(item("dashboard")).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(item("dashboard")).toHaveAttribute("aria-expanded", "false")
  await expect(item("page.tsx")).toHaveCount(0)
  await page.keyboard.type("comp")
  await expect(item("components")).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  await expect(item("button.tsx")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(item("button.tsx")).toHaveAttribute("aria-selected", "true")
  await item("package.json").getByText("package.json").click()
  await expect(item("package.json")).toHaveAttribute("aria-selected", "true")
  await expect(tree.locator('[tabindex="0"]')).toHaveCount(1)
})

test("heatmap reads out days by pointer and keyboard and scrolls on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/docs/components/heatmap")
  const heatmap = preview(page).locator('[data-slot="heatmap"]')
  const reading = heatmap.locator('[data-slot="heatmap-reading"]')
  await expect(reading).toHaveText(/ in 24 weeks$/)
  await expectNoHorizontalOverflow(page)
  await heatmap.locator('[data-date="2026-12-25"]').hover()
  await expect(reading).toHaveText(/ on Dec 25, 2026$/)
  await heatmap.locator('[data-date="2026-12-25"]').focus()
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("ArrowUp")
  await expect(heatmap.getByRole("gridcell", { name: / on Dec 17, 2026$/ })).toBeFocused()
  await expect(reading).toHaveText(/ on Dec 17, 2026$/)
  await expect(heatmap.locator('[data-slot="heatmap-day"][tabindex="0"]')).toHaveCount(1)
})

test("table of contents follows the scroll and its links", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/docs/components/table-of-contents")
  const nav = preview(page).getByRole("navigation", { name: "On this page" })
  const region = preview(page).getByRole("region", { name: "Workspace guide" })
  const current = nav.locator('[aria-current="location"]')
  await expect(current).toHaveText("Overview")
  const pageScroll = await page.evaluate(() => window.scrollY)
  await nav.getByRole("link", { name: "Roles" }).click()
  await expect(current).toHaveText("Roles")
  expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll)
  await region.hover()
  await page.mouse.wheel(0, 2000)
  await expect(current).toHaveText("Security")
  await page.mouse.wheel(0, -2000)
  await expect(current).toHaveText("Overview")
  // Too short to reach the top, but it is what the reader chose.
  await nav.getByRole("link", { name: "Billing" }).click()
  await expect(current).toHaveText("Billing")
})

test("avatar group, usage bar and description list expose their contents", async ({ page }) => {
  await page.goto("/docs/components/avatar-group")
  const assignees = preview(page).getByRole("list", { name: "Assignees" })
  await expect(assignees.getByRole("listitem")).toHaveCount(5)
  await expect(assignees.getByText("2 more")).toBeAttached()
  await expect(preview(page).getByRole("list", { name: "Watching" }).getByText("125 more")).toBeAttached()

  await page.goto("/docs/components/usage-bar")
  const storage = preview(page).getByRole("group", { name: "Storage" })
  await expect(storage.getByText("68 GB of 100 GB")).toBeVisible()
  await expect(storage.getByRole("listitem").last()).toHaveText("Free32 GB")
  const track = (await storage.locator('[data-slot="usage-bar-track"]').boundingBox())!
  const images = (await storage.locator('[data-slot="usage-bar-segment"]').first().boundingBox())!
  expect(images.width / track.width).toBeCloseTo(0.38, 1)
  await expect(preview(page).getByRole("group", { name: "Emails this month" })).toHaveAttribute("data-over", "true")

  await page.goto("/docs/components/description-list")
  await expect(preview(page).getByRole("term").first()).toHaveText("Invoice")
  await expect(preview(page).getByRole("definition").first()).toHaveText("INV-1042")
})
