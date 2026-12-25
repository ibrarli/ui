# Changelog

## 0.5.0 — 2026-12-25

- Add 10 components, for 73 in total: avatar group, choice card, color picker, description list, heatmap, inline edit, table of contents, time picker, tree view and usage bar. They use only packages that earlier components already use.

## 0.4.0 — 2026-12-22

- Add 20 components, for 63 in total: banner, button group, carousel, copy button, empty state, field, hover card, input group, input OTP, kbd, menubar, navigation menu, number input, password input with a strength meter, progress ring, rating, scroll area, spinner, tag input and timeline. They use only packages that earlier components already use.
- Redesign the docs site: a new home page with a working preview, a full footer, ⌘K search, header menus for the docs and components, a docs menu on phones, breadcrumbs, previous and next links, a component list you can filter, a changelog page and a 404 page.
- Show how to import each component, and link to its source and registry JSON.
- Add a sitemap, robots.txt and a social image to the docs site.

## 0.3.1 — 2026-12-14

- Make text on its own tint readable: tinted badges, alert titles and icons, stat card trends and the active sidebar link now pass WCAG AA (4.5:1) in light and dark mode. They were as low as 1.7:1.
- The theme CSS does not change, and the text still follows your own colours. To update a project, run `npx apen-ui@latest add badge alert stat-card sidebar --overwrite`. It replaces those files, so put back any edits you made to them.

## 0.3.0 — 2026-12-14

- Add 12 components, for 43 in total: alert dialog, calendar, chart, combobox, command, context menu, data table, date picker, file upload, sheet, stepper and toast.
- Add a `loading` state to button, submenus and radio items to dropdown menu, and an indeterminate state to checkbox.
- Add chart colours (`--chart-1` to `--chart-5`) to the light and dark themes. Projects set up earlier get the same colours without changing their CSS.
- Rebuild the dashboard example with the chart, data table, command palette, pickers and toasts.
- Keep docs typography out of the live previews.

## 0.2.2 — 2026-11-11

- Fix the README banner on npm and GitHub by loading it from the published package.

## 0.2.1 — 2026-11-11

- Show the full README on npm, with the banner, badges and docs used on GitHub.

## 0.2.0 — 2026-11-11

- Expand the registry to 31 components with accordion, breadcrumb, pagination, collapsible, popover, radio group, slider, toggle and toggle group.
- Add interactive documentation examples for every new component.
- Fix collapsed sidebar alignment and mobile navigation, including focus trapping, dismissal and focus restoration.
- Fix navbar dismissal, short-screen dialogs, table/card overflow and progress bars with custom maximum values.
- Add browser regression tests for responsive layouts and keyboard interactions.
- Update package metadata and documentation links to the current GitHub repository.

## 0.1.0 — 2026-11-10

- Initial release with 22 components, bundled registry and init/add/list commands.
- Support TypeScript and JavaScript project output.
