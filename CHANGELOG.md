# Changelog

## 1.10.2 - 2026-12-24

Keyboard focus is visible on the selected segment again. No API changes.

### Fixed

- `SegmentedControlItem` and the segmented `TabsTrigger` show the focus ring
  when the selected segment has keyboard focus. The selected state's own ring
  replaced it.
- `--ds-shadow-raised` is an empty shadow (`0 0 #0000`) in the moods that draw
  no raised shadow, not `none`. A list containing `none` is invalid CSS, so
  every ring on an element with a raised shadow disappeared with it. If your
  app sets this token to `none`, use `0 0 #0000`.

## 1.10.1 - 2026-12-19

`DataTable` fixes for row clicks and cell state. No API changes.

- A click on a link, button or form control inside a cell, or in a menu or
  dialog opened from one, no longer also fires `onRowClick`. Before, a link in
  a clickable row followed the link and opened the row. Apps that stopped
  those clicks themselves can remove that code.
- Cells and row actions keep their state when the caller passes new
  `columns` or `rowActions` functions, as inline definitions do on every
  render. Before, every cell remounted: an open confirmation in a row closed
  as soon as its request set a pending state, and focus fell back to the page.

## 1.10.0 - 2026-12-19

The three moods become one look at three amounts of room, mood becomes a
personal preference that replaces density, and fields lose their borders
everywhere. Airy had drifted into its own style (pill buttons,
a black pill in the sidebar); the parts people liked now belong to every mood.

### Upgrading from 1.9.3

No export is removed or renamed.

- **Every app:** fields are now borderless fills with a 2px focus ring, with
  or without a mood. Delete local field border and focus overrides, and
  expect to replace visual snapshots that capture a field.
- **`--ds-field-focus-ring` no longer does anything.** Remove it where you set
  it; the focus ring takes `--focus`.
- **Airy apps:** buttons, cards and fields take balanced's radii, the eyebrow
  loses its pill, and the active sidebar item is a tint, not a solid pill.
  Set `AppSidebar activeStyle="solid"` to keep the pill. The canvas is
  balanced's light grey, and the scrolled header is a band; set the
  `--ds-app-header-scrolled-*` tokens to float it again. This undoes the pill
  1.9.3 gave trigger-rendered buttons; they still take the mood's styles
  through `data-button-size`.
- **Dense surfaces:** use `data-mood="operational"` in place of running with
  no mood, and in place of `compact` or `operational` density.
- **Preference pickers:** `DesignPreferenceControls` now shows Appearance and
  Mood. Apps that render `DensityControl` themselves should swap it for
  `MoodControl`. A person's stored density keeps applying until they pick a
  mood; after that the density preset is ignored.

### Added

- **`data-mood="operational"`.** Balanced, tightened: smaller titles and
  metric values, shorter rows and controls, less padding. `"operational"` is
  added to `ConsciaMood`, `moodOptions`, and `moodProps`. It carries the
  smaller text of the dense presets it replaces.
- **Mood as a stored preference.** `MoodControl`, `moodStorageKey`
  (`conscia-mood:v1`) and `userMoodOptions`. `useConsciaPreferences` returns
  `mood`, `applyConsciaPreferences` takes it as an optional fifth argument,
  and the bootstrap script applies a stored mood before paint. Until a person
  chooses, the app's own `data-mood` stands.

### Changed

- **Fields are borderless fills in every mood and without one.** `Input`,
  `Textarea`, `Select`, `DatePicker`, `SearchableSelect`, `DateTimeField`,
  `InputGroup`, `NumberField`, `MultiSelect`, and `TagInput` use a translucent
  fill that reads on canvas and surface alike. A field at rest no longer has
  a 3:1 edge (WCAG 1.4.11); its fill, label and placeholder identify it.
- **Field focus is one 2px ring in `--focus`** inside the field, replacing the
  1px border and faint halo from 1.9.1. An invalid field shows the ring in
  `--danger`.
- **Airy differs from balanced in room only:** larger titles and metric
  values, taller rows and fields, wider buttons, and more space. Its canvas,
  radii, button shape, eyebrow, hover motion, sidebar colours and scrolled
  header (a frosted band, no longer a floating pill) now match balanced.

### Deprecated

- **Density.** `data-density`, `ConsciaDensity`, `densityOptions`,
  `densityStorageKey` and `DensityControl` keep working in 1.x and are
  removed in 2.0. Moods cover the same range.

## 1.9.3 - 2026-12-17

A `Button` rendered by a trigger (`DropdownMenuTrigger`, `DialogTrigger`,
`PopoverTrigger`, `TooltipTrigger`, `SheetTrigger`, `SidebarTrigger` and the
like) is now a pill in airy, like every other button. The trigger replaced the
button's `data-slot`, so the mood's button styles never reached it and it kept
the smaller radius next to the pills around it.

### Upgrading from 1.9.2

No export is removed or renamed.

- Remove any app CSS that rounded trigger-rendered buttons in airy.
- Expect to replace visual snapshots of trigger buttons and icon buttons in
  airy.

### Fixed

- **Trigger-rendered buttons get the airy pill shape, padding, easing and
  hover lift.** `Button` now sets `data-button-size` (`default`, `sm`, `lg` or
  `icon`), which a trigger leaves in place, and the moods style buttons
  through it. `data-slot="button"` is unchanged.
- **Icon buttons stay square in airy.** They no longer take the airy side
  padding that made them wider than tall.
- **The `PageHeader` `action` link is a pill in airy**, like the button
  beside it.

## 1.9.2 - 2026-12-16

Moods become the standard way to style an app, with balanced as the default,
and a mood no longer recolours the sidebar. Apps were getting a burgundy
sidebar as a side effect of choosing a mood, in light and dark alike.

### Upgrading from 1.9.1

No export is removed or renamed.

- An app that sets `data-mood` and leaves `AppSidebar variant` at `auto` loses
  the burgundy sidebar: it is now light in light mode and dark in dark mode.
  To keep burgundy, set `variant="brand"`.
- An app with no `data-mood` looks the same, but that look is now deprecated.
  Add `data-mood="balanced"` to the root. For dense surfaces such as a
  workbench, logs, or long tables, add `operational` density there.
- Expect to replace visual snapshots that capture a sidebar under a mood.

### Changed

- **`AppSidebar variant="auto"` follows appearance in every mood.** Balanced
  and airy no longer turn it burgundy. The white active-item fills they used
  on burgundy now apply to `variant="brand"` only; a light or dark sidebar
  gets the normal active tint in balanced and a solid pill in airy.

### Deprecated

- **Running without a mood.** The bordered look you get with no `data-mood`,
  `"current"` in `ConsciaMood`, `moodOptions`, and `moodProps`, keeps working
  in 1.x. In 2.0 it is removed and an app with no mood gets balanced.

## 1.9.1 - 2026-12-01

Fields now focus softly: the border turns the focus colour and a faint halo
surrounds it, in place of the hard ring. Beacon Work's chat composer used
this look and trialled it on every field; three apps had copied it locally
and drifted, so it now lives here.

### Upgrading from 1.9.0

No export is removed or renamed. Focused fields look calmer, so expect to
replace visual snapshots that capture one. Apps that copied the composer
focus onto fields, such as Beacon Work's field override and composer focus
rules, can delete those copies; they used a 70% border, which fell short of
3:1.

### Changed

- **Fields focus with the `--focus` border and a faint 3px halo.** `Input`,
  `Textarea`, `SelectTrigger`, `DatePicker`, `SearchableSelect`,
  `InputGroup`, `NumberField`, `MultiSelect`, `TagInput` and
  `DateTimeField` take the new `field-focus-ring` Tailwind colour: `--focus`
  at 14%, in every mood, density and appearance. Airy fields still turn
  from their tinted fill to the surface on focus. The halo is decorative
  (about 1.2:1); the border is the indicator, at 4.0:1 or more against
  field fills, surfaces and canvases in light, 4.9:1 or more in dark, and
  5.0:1 or more on the burgundy chrome. Invalid and disabled fields are
  unchanged.
- Buttons, checkboxes, radios, switches, rows, links and every other
  non-field control keep the strong `focus-ring`.

### Added

- **`--ds-field-focus-ring`**: set this colour on a scope to tint the field
  halo there. Unset, it follows `--focus`. Set `--focus` on the same scope
  to tint the border too, and keep it 3:1 against the field's surroundings.

## 1.9.0 - 2026-11-17

The sidebar and app header now sit back so the content leads. Next to other
desktop apps a Conscia shell read large, though its type sizes matched them;
the difference was brightness and weight in the chrome. Beacon Work tried
these rules locally first, and they now live here for every app.

### Upgrading from 1.8.0

No export is removed or renamed. Sidebars and the scrolled header title look
lighter, so expect to replace visual snapshots of the shell. Apps that
override navigation weights or idle colors to get this look, such as Beacon
Work's "Quiet chrome" rules, can delete those overrides.

### Added

- **`ds-type-header-title`**: a title for app chrome such as a header bar,
  at interface size (`--ds-ui-text-size`) and medium weight, so it names the
  view without competing with the page. Use it in place of
  `ds-type-section-title` for a title in a bar.

### Changed

- **Idle navigation items use the sidebar's quietest grey.**
  `NavigationItem`, `NavigationSubItem` and `SidebarSearch`'s trigger take `--sidebar-group-count` until hovered or active, instead of
  `--sidebar-secondary-text`. Hovered items still turn
  `--sidebar-primary-text`, and the active item keeps its fill and
  `--sidebar-active-foreground`. Idle text stays at 5.8:1 or more against
  the sidebar in every mood, density, appearance and sidebar variant.
- **Sidebar labels and items use the regular weight.** Navigation group
  labels drop from semibold to regular and keep their small capitals and
  tracking. Navigation items and the search trigger drop from medium to
  regular, and the active item shows by its fill instead of semibold, so
  selecting an item no longer reflows its label.
- **`AppHeaderTitle` shows the scrolled-away title in
  `ds-type-header-title`**: medium instead of semibold.

## 1.8.0 - 2026-11-15

Conscia apps can now draw charts from the design system instead of styling a
chart library themselves. The new opt-in **`@conscia-labs/design-system/charts`**
entry is built on Recharts 3 and ships `TrendLineChart`, `TrendAreaChart`,
`CategoryBarChart`, `DonutChart`, and `Sparkline`, plus `ChartContainer` for
any other Recharts chart. Every chart colour now comes from the brand palette
in both themes.

The package also gains the components apps were building by hand. Forms get
**`RadioGroup`**, **`SegmentedControl`**, **`NumberField`**, **`InputGroup`**,
**`MultiSelect`**, **`DatePicker`**, **`DateRangePicker`**, **`Slider`**,
**`TagInput`**, and **`FileUpload`**. Navigation and overlays get
**`Accordion`**, **`Breadcrumb`**, **`Progress`**, **`ContextMenu`**,
**`HoverCard`**, **`ScrollArea`**, and **`Timeline`**. `Field` now connects its
label, description, and error to the control inside it, so forms no longer
need hand-written ids, `aria-describedby`, or `aria-invalid`. `DataTable`
keeps its own selection and pagination, and shows loading and error rows.

### Upgrading from 1.7.4

No export is removed or renamed, and no chart colour changes. Existing
screens do look different, so expect to replace visual snapshots:

- **Fields and outline buttons have darker borders**, badges are slightly
  smaller, and fields follow the `compact` and `operational` densities. The
  full list is under Changed and Fixed.
- **`ValueMeter` is now `role="meter"`.** Update tests that query it as a
  progressbar.
- **`react-day-picker` is a new dependency**, installed with the package.
- **Old names still work.** `destructive`, `error`, `small`, `large` and
  `compact` remain as aliases until 2.0; see Naming under Changed.

Apps that do not import `/charts` need nothing new. To use the charts:

- **Install the peers** next to the package: `pnpm add recharts react-is`.
- **Import from the charts entry** and describe each series in a `config`:

  ```tsx
  import { TrendLineChart } from "@conscia-labs/design-system/charts";

  <TrendLineChart
    title="Response latency"
    summary="p95 latency stays under the 500 ms target."
    config={{ p50: { label: "p50" }, p95: { label: "p95" } }}
    data={weeks}
    xKey="week"
    referenceLines={[{ value: 500, label: "Target" }]}
  />
  ```

### Added

- The `/charts` entry, with `recharts` and `react-is` as optional peer
  dependencies. The root, `/patterns`, and `/primitives` entries never import
  Recharts, and the package check enforces it.
- `ChartContainer`: caption, token-coloured legend, a plot that screen readers
  hear as its required `summary`, and an exact-values table. `ChartLegend`,
  `ChartTooltipContent`, `ChartDataTable`, `chartAxisProps`, `chartGridProps`,
  `chartColor`, and `resolveChartConfig` support custom Recharts charts.
- Chart tokens for a grouped remainder (`--chart-series-other`), outcomes
  (`--chart-positive`, `-negative`, `-warning`, `-information`), a sequential
  electric-blue ramp and a peach-to-green diverging scale (five steps each),
  reference and cursor lines, and the tooltip surface, each with a
  `--color-chart-*` Tailwind mapping.
- Data-visualization palette primitives (`--palette-teal`, `--palette-rose`,
  `--palette-leaf`, `--palette-slate`, their `-bright` dark steps, and extra
  electric-blue and green steps).
- A Charts page in the playground with every colour role and chart form.

- `Slider` for a number or a range, `TagInput` for free-text tags, and
  `FileUpload`, a drop zone around a native file input.
- `ContextMenu`, `HoverCard` and `ScrollArea`.
- `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup` and
  `DropdownMenuRadioItem`.
- `dismissible`, `onDismiss` and `dismissLabel` on `Alert`.
- `Timeline` and `TimelineItem` for events in order.
- Underline, divider and nested `Tabs` slide one indicator between tabs
  instead of redrawing an underline per tab. The indicator appears after
  hydration.
- `RadioGroup` and `RadioGroupItem` for one choice from a short visible list.
- `SegmentedControl` and `SegmentedControlItem` for switching the view or mode
  of the same content. One segment is always selected.
- `NumberField`, a number input with step buttons, `min`/`max` clamping, and
  locale formatting.
- `InputGroup`, `InputGroupAddon`, and `InputGroupInput` for a prefix or suffix
  inside the field frame, such as a unit or URL scheme.
- `Accordion`, `AccordionItem`, `AccordionTrigger`, and `AccordionContent`,
  with an animated panel. Pass `multiple` to allow several open sections.
- `Breadcrumb`, `BreadcrumbItem`, `BreadcrumbLink`, and `BreadcrumbPage`.
  Separators are added for you; `BreadcrumbLink` takes `render` for router
  links.
- `Progress` for a running task, with an indeterminate state when `value` is
  omitted. `ValueMeter` stays the choice for static measurements.
- `MultiSelect` for several choices from a searchable list, shown as
  removable chips inside the field. It takes the same options as
  `SearchableSelect` and submits each value under `name`.
- `DatePicker` and `DateRangePicker`, a field that opens a calendar, plus the
  `Calendar` they share. `name` submits `yyyy-mm-dd`; a range submits
  `<name>-from` and `<name>-to`. This adds `react-day-picker` as a dependency.
- `Avatar` takes `size` (`sm`, `default`, `lg`) and a `status` dot with an
  optional `statusLabel`.
- `Badge` takes `dot` and `icon`.
- Toasts show an icon for success, danger, warning and information, and a
  spinner while a `toast.promise` is loading.
- `SheetContent` takes `size` (`sm`, `default`, `lg`, `full`) for left and
  right sheets.
- Charts take `loading` and `emptyMessage`, and show the empty message when
  `data` is empty.
- `DataTable` keeps selection and pagination itself when `selectedIds` or
  `pagination` are omitted (`selectable`, `defaultPagination`). It shows
  `loading` placeholder rows and an `error` node in the body under the
  header, hides columns marked `hidden`, and passes `{ selected,
  toggleSelected }` to `mobileRow`.
- `DataPanelHeader`, `MetricCard`, `StateView`, `DetailSection` and
  `ResourceSummary` take `headingLevel` (2, 3 or 4) so their title fits the
  page outline. The default stays `h2`.
- `AppShell` takes `sidebarOpen` and `onSidebarOpenChange` to control the
  desktop sidebar. A controlled shell does not persist the state.
- `MetricCard` takes `emptyValue` and shows a missing-value dash for
  `value={null}`, as `MetricBandItem` does. An omitted value still shows 0.
- `Button` accepts `pending` and `pendingLabel`. Without a `pendingLabel` the
  spinner covers the label and the button keeps its width. `LoadingButton`
  still works and is now `Button` with a default "Working…" label.

### Changed

- `--chart-series-1` to `-5` now reference palette primitives instead of raw
  values in both themes. The resolved colours are unchanged.
- `Field`, `FieldLabel`, `FieldDescription`, and `FieldError` connect to the
  control inside the same `Field` automatically, and `<Field invalid>` marks
  that control invalid. Existing code with explicit `id` and `htmlFor` keeps
  working: an `Input`, `Textarea`, or `InputGroupInput` given an `id` is
  treated as wired by hand, so `Field` neither connects it nor marks it
  invalid. `Input` and `Textarea` are now client components so they can
  register with `Field`.
- `Input`, `Textarea`, `SelectTrigger`, `SearchableSelect`, `DateTimeField`,
  `InputGroup`, and `NumberField` share one field frame, so their size, focus,
  and invalid styling cannot drift apart.
- `Label` connects to the control inside a `Field` the same way `FieldLabel`
  does. Both still work as plain labels outside a `Field`.
- `Collapsible` and `Disclosure` panels now animate their height open and
  closed, like the sidebar sections. Reduced-motion settings turn it off.
- `AppearanceControl` and `DensityControl` are built on `SegmentedControl`.
- Visual polish, which changes how existing screens look:
  - Field borders are darker (`--control-border`), about 3:1 against the
    surface in light and dark. Airy fields stay borderless fills.
  - Outline buttons use `--border-strong`, so they read as buttons beside a
    disabled primary button.
  - Destructive buttons are a solid red in dark mode too, through the new
    `--danger-solid` token.
  - `FieldError` text uses `--danger` instead of `--danger-foreground`.
  - Elevated cards sit on `--surface-floating`, so they differ from default
    and muted cards in dark mode.
  - In the airy mood, `FilterBar` and `AttentionItem` take the surface radius
    instead of a full pill.
  - Sortable table headers follow the mood's case, as plain headers do.
  - `MetricCard` moves its status below the title when the card is narrow.
  - Headings use `text-wrap: balance`, tables use tabular numerals, and
    dialogs, sheets and the command palette size with `dvh`.
- Accessibility and tokens:
  - One focus ring colour, the `focus-ring` Tailwind colour (`--focus` at
    75%), replaces the 45%, 50%, 60% and solid variants. It holds 3:1 in
    light, dark and brand chrome. Forced-colours mode gets a real outline.
  - `dark:` utilities now match `data-appearance="dark"` as well as `.dark`.
  - Brand chrome sets `--text-link`, `--action-hover` and `--action-active`,
    so links on burgundy are readable.
  - Dark `--action-hover` is darker, so white text on it holds 4.5:1.
  - New tokens: `--ds-radius-pill`, `--scrim`, `--danger-solid` and
    `--danger-solid-foreground`. Raw `999px`, `bg-black/50`, `text-white`,
    `duration-150` and `duration-200` now use tokens; the two durations move
    to 120ms and 180ms.
- Internal only, with no change to exports or rendering: `app-shell.tsx` is
  split into state, sidebar, navigation, header and frame files; Dialog and
  AlertDialog share their modal classes; Table and Tabs share one
  scroll-position hook.
- Naming, with the old names kept as aliases until 2.0:
  - `danger` is the tone name: `Button variant="danger"`,
    `DropdownMenuItem variant="danger"` and toast `variant: "danger"` join
    `destructive` and `error`.
  - `sm` and `lg` are the size names: `DialogContent size="sm" | "lg"`, and
    `size="sm"` on `Tabs` and `StateView`, join `small`, `large` and
    `compact`.
  - `NavigationTab` and `DetailBackLink` take `render` for router links.
  - `PageHeader`'s `action` and `actionNode`, and `SheetContent`'s `side`,
    are marked deprecated. Set `side` on `Sheet`.
  - `EntityTable`, `InventoryDesktop` and `InventoryMobile` are deprecated in
    favour of `DataTable` (with `mobileRow`). They still work.

### Fixed

- `MetricCountUp` no longer shows the final value, drops to 0, and counts up.
  The visible digits start at 0; the screen-reader value is always final.
- The tooltip arrow sits on the correct edge for every `side`.
- Inputs, selects, searchable selects, and date-time fields now follow the
  `compact` and `operational` densities, so they are the same height as a
  default button beside them. Before this, fields stayed at 44px while buttons
  dropped to 32px (compact) or 36px (operational). Touch screens still get the
  44px minimum, and the `airy` mood still sets 48px fields.
- `Badge`, pagination labels, and the preference legend now render at the
  metadata size. The size class was being read as a colour and dropped, so
  they rendered at body size. **Badges get slightly smaller.**
- `FormSelect` with a `name` now submits the selected value. An option with an
  empty value used to submit an internal placeholder string.
- Invalid fields keep their red border under the `airy` mood, and
  `SearchableSelect` now follows the airy field style. `SelectTrigger`,
  `FormSelect` (`aria-invalid`, `aria-describedby`), and `Switch` gained
  invalid styling.
- A sortable `DataTable` column now sorts without a controlled `sorting` prop.
  Space or Enter on a checkbox or link inside a clickable row no longer
  triggers the row.
- `ConfirmationDialog` stays open until `onConfirm` settles, so the pending
  label shows and a failed confirmation can be retried.
- A sidebar section that contains the active page can now be collapsed.
- `useToast()` returns a stable object, so it is safe in effect dependencies.
- `AvatarGroup` sizes its overflow chip; `Avatar` shows an image that finished
  loading before hydration; disabled tabs look disabled; long dropdown menus
  scroll; `PopoverContent` accepts `side`, `align`, and `sideOffset` (default
  4px); `CodeBlock` resets "Copied" after two seconds; Cmd/Ctrl+B no longer
  toggles the sidebar from a rich-text editor.
- `ValueMeter` uses `role="meter"` instead of `role="progressbar"`. Update
  tests that query it by role.

## 1.7.4 - 2026-11-01

Every Conscia app can now brand its shell with one shared **`BrandLockup`**
instead of a hand-built icon and label, so Beacon, AI Gateway, Atlas and the
playground show the same lockup. The sidebar header glow now fades out
smoothly instead of ending in a line, and it is back under the balanced and
airy moods.

### Upgrading from 1.7.3

The package has no breaking changes. Apps that do nothing look the same,
apart from the sidebar header glow described under Changed. To adopt the
lockup:

- **Replace the hand-built brand in both places.** Put the lockup in
  `AppSidebarHeader` and in `AppHeaderBrand`, with the same props:

  ```tsx
  <AppSidebarHeader>
    <BrandLockup product="Beacon" render={<Link href="/" />} />
  </AppSidebarHeader>
  …
  <AppHeaderBrand>
    <BrandLockup product="Beacon" render={<Link href="/" />} />
  </AppHeaderBrand>
  ```

  Use `href="/"` instead of `render` for a plain anchor.
- **Pick the size you had.** Beacon `md` (the default: 32px mark, 16px text),
  AI Gateway `lg` (36px, 18px), and smaller chrome `sm` (24px, 14px). The
  Gateway's two-line lockup, "Conscia" over "AI GATEWAY", becomes one line,
  "Conscia AI Gateway".
- **Delete the app's own brand rules.** That means hiding the label in a
  collapsed sidebar, hiding "Conscia" on phones, centring the mark, and
  `text-*` colors on the mark or label. The lockup handles all of these
  itself. Keep `aria-label` off the link: its own text already names it
  "Conscia <product>".
- **Decide on the glow.** The sidebar header glow is back under balanced and
  airy (see Changed). To remove it, add `className="bg-none"` to
  `AppSidebarHeader`; the glow is in the components layer, so the utility
  wins. An app that already removes it, such as AI Gateway, needs no change.
- **Replace visual snapshots** of the sidebar header, the header brand, and
  the mobile drawer.

### Added

- **`BrandLockup`** (and `BrandLockupProps`): the Conscia mark, then
  "Conscia" in semibold and the product name in regular weight, on one
  baseline. Props: `product`, `href` or `render` for the home link (plain text
  without either), and `size` (`sm` · `md` · `lg`). Colors come from the
  sidebar tokens inside any sidebar or its drawer, in every variant (light,
  dark, brand, auto) and mood, and from the header's text roles elsewhere,
  including brand-tone headers. A collapsed sidebar shows the mark alone,
  centred; a header narrower than 40rem shows the mark and the product name.
  The mark is decorative, and the accessible name is "Conscia <product>" in
  every state, because the hidden words stay in the accessibility tree.
- **`--brand-mark`**: the Conscia mark's color, burgundy on light surfaces and
  white in dark mode and brand chrome. For a standalone `BrandIcon` or
  `BrandWordmark`, `className="text-(--brand-mark) dark:text-(--brand-mark)"`
  replaces `text-brand dark:text-white` and also turns white in brand chrome.
- **`--sidebar-mark`**: the mark's color in each sidebar variant. Light and
  quiet sidebars follow `--brand-mark`; dark and brand sidebars use their
  primary text color.

### Changed

- **The sidebar header glow fades out inside the header.** In 1.7.3 the glow
  stopped part-way through its fade at the header's bottom edge, and under a
  mood it repeated into the transparent 1px border as a bright line. It now
  eases to fully transparent before the bottom edge, so it blends into the
  sidebar with no visible boundary, and it is painted once across the border
  box.
- **The glow is back under balanced and airy.** 1.7.3 removed both the header
  rule and the glow under a mood; now only the rule goes. Glow colors are
  unchanged: electric blue on dark and brand sidebars, the faint burgundy tint
  on light ones, none on quiet ones.

### Playground

- The brand in the sidebar and header is `BrandLockup`, and the Brand page
  documents it with sizes, the light, dark and brand sidebars, and its
  options.
- **The playground opens in the airy mood.** Mood in the header and the
  Moods page switch between Airy, Balanced and Operational. Operational is
  the bordered look with no `data-mood`, which the package calls `current`.
  The choice is remembered per browser. The package's own default is
  unchanged: no mood until an app sets one.
- Visual baselines cover airy across every route, appearance and density,
  plus Operational on every route at desktop and mobile. Tests of the
  Operational shell and sidebar, such as the integrated header and the quiet
  sidebar, pin that mood explicitly.

## 1.7.3 - 2026-11-01

The design system now ships and renders **Inter**. Until now `--font-sans`
started with Saans, which the package never shipped, so most machines fell
back to Source Sans 3 and a few rendered Saans: the same app looked different
from one machine to the next, and the type scale was tuned against a face
nobody reliably saw. Inter (SIL OFL) is bundled with its weight and
optical-size axes, so the 380 / 570 / 670 weights render exactly and display
sizes get Inter's tighter display cut automatically.

### Upgrading from 1.7.2

No code changes are required. Text sets wider and its lowercase is taller
than in Source Sans 3, so the scale reads larger at the same pixel sizes.
That is intended: the sizes are unchanged. After upgrading:

- **Check fixed widths.** Inter runs about 8–10% wider. Look at anything your
  app sizes in px or rem around text, such as `max-w-*` on badges, fixed
  column widths, narrow cards and sidebar extras, for new wrapping or
  truncation.
- **Remove literal font overrides.** Replace any `font-family` that names
  Saans, Source Sans 3 or Inter with `var(--font-sans)`, and drop local font
  workarounds such as size bumps that compensated for Source Sans 3.
- **Replace visual snapshots.** Every screenshot changes; review and replace
  them deliberately.
- **Saans is no longer picked up.** A machine with Saans installed now
  renders Inter like every other one.

### Changed

- `--font-sans` is `"Inter Variable", "Inter", system-ui, -apple-system,
  "Segoe UI", Arial, sans-serif`. `@fontsource-variable/inter` replaces
  `@fontsource-variable/source-sans-3` as a dependency; the CSS entry points
  import its `opsz.css` (weight and optical-size axes), with
  `font-display: swap`.
- `standalone.css` ships its font files in `dist/fonts/` and requests only
  those, so a plain `<link>` or an offline Electron app loads Inter with no
  network access. No CDN is involved anywhere.
- Tracking retuned for Inter: `--ds-title-tracking` -0.02em,
  `--ds-display-tracking` -0.022em, `--ds-section-title-tracking` -0.012em
  and `--ds-metric-value-tracking` -0.02em. Under balanced and airy, titles
  use -0.024em and metric values -0.028em. Operational uppercase eyebrows and
  table heads drop from 0.06em to 0.05em, since Inter's capitals are wider.
  Sizes and line heights are unchanged.
- Tabular figures: `Table` (every cell), `DateTimeField`, `Eyebrow` dates,
  `ActivityItem` metadata, `ValueMeter` values and `Pagination` page counts
  now set `tabular-nums`, as metric values already did. Inter's `cv11`
  (single-storey a) stays off.
- Under balanced and airy, the sidebar header drops its bottom border and
  glow.

### Fixed

- An active `NavigationTab` reveals itself by scrolling its own tab rail
  sideways instead of calling `scrollIntoView`, which also scrolled the page
  when the rail sat below the fold on load.

## 1.7.2 - 2026-10-31

A header that follows the mood. Under balanced or airy, the sidebar can run
the full height of the window with the brand at its top, and the header
becomes a transparent row in the content column that holds search,
notifications, help, and the account menu. Everything is opt-in: products
that keep their current `headerLayout` render as in 1.7.1, apart from one
sizing change under "Upgrading from 1.7.1".

### Upgrading from 1.7.1

No code changes are required.

- Under balanced or airy, the `AppSidebarHeader` of a `split` shell is now
  as tall as the header beside it (`--ds-app-header-height` minus the sidebar
  inset), so the brand lines up with the header row. Without a mood nothing
  changes.

### Adopting the mood-following header

1. Set `headerLayout="auto"` on `AppShell`. Without a mood it renders the
   same as `integrated`, so nothing moves until a mood is set.
2. Move `AppHeader` inside `MainRegion`, as its first child. In an
   integrated shell it stays fixed across the window; in a split one it
   becomes sticky in the content column.
3. Put the brand in both places: in `AppSidebarHeader`, and wrapped in the
   new `AppHeaderBrand` inside `AppHeaderStart`. Each shows only where it
   belongs.
4. Optionally wrap breadcrumbs in the new `AppHeaderTitle title="…"`.

```tsx
<AppShell headerLayout="auto">
  <AppSidebar>
    <AppSidebarHeader>{/* brand, workspace switcher */}</AppSidebarHeader>
    <AppSidebarContent>{/* SidebarNavigation */}</AppSidebarContent>
  </AppSidebar>
  <MainRegion>
    <AppHeader>
      <AppHeaderStart>
        <SidebarTrigger />
        <AppHeaderBrand>{/* brand */}</AppHeaderBrand>
        <AppHeaderTitle title="Sources">{/* breadcrumbs */}</AppHeaderTitle>
      </AppHeaderStart>
      <AppHeaderSearch mobileTrigger={/* search icon */}>{/* search */}</AppHeaderSearch>
      <AppHeaderActions>{/* help, notifications, account */}</AppHeaderActions>
    </AppHeader>
    <PageFrame>{/* page */}</PageFrame>
  </MainRegion>
</AppShell>
```

What each part does in each layout:

| Part | Integrated (no mood) | Split (balanced, airy) |
| --- | --- | --- |
| `AppHeader` | Fixed across the window, bordered bar | Sticky in the content column, transparent until the page scrolls |
| `AppSidebarHeader` | Hidden on desktop; shown in the mobile drawer | Top of the full-height sidebar |
| `AppHeaderBrand` | Shown | Shown only below `lg`, while the sidebar is a drawer |
| `AppHeaderTitle` | Shows its children | Shows its children, then the page title once the page heading scrolls under the header |

`auto` resolves in CSS from the nearest `data-mood`, so the layout is right on
first paint and never flashes on hydration. Put the mood on the root so the
whole shell follows it.

### Scrolled header

A transparent header draws a band once the window scrolls, and
`AppHeader` sets `data-scrolled="true"` while it does. The mood decides the
look:

- **Current and balanced:** a frosted band across the content column with a
  hairline below it.
- **Airy:** a floating pill, inset from the column edges and the header's top
  and bottom, with a soft shadow.

The band is drawn behind the controls, so it never moves the page. Inside a
split shell the header lines up with `--ds-frame-padding-x`; set that variable
on the header if your pages use different padding:

```tsx
<AppHeader className="[--ds-frame-padding-x:1.5rem]">
```

### New API

- `AppShell headerLayout` adds `"auto"` (integrated without a mood, split
  under balanced or airy). `"split"` stays the default, and `"integrated"`
  and `"split"` hold in every mood.
- `AppHeader variant`: `"auto" | "bar" | "transparent"`, rendered as
  `data-variant`. `auto` (the default) is a bar where integrated and
  transparent inside `MainRegion` of a split shell. `tone="brand"` still
  applies to the bar.
- `AppHeader` sets `data-scrolled="true"` while the window is scrolled.
- `AppHeader` placed directly inside `MainRegion` of a split shell (`split`,
  or `auto` under a mood) is sticky, `--ds-app-header-height` tall, and
  padded by `--ds-frame-padding-x`.
- `AppHeaderBrand`: the brand in the header, hidden on desktop wherever the
  sidebar runs full height.
- `AppHeaderTitle` (`title` prop, plus children): shows its children while
  the page heading is in view, then the title. The page heading is the first
  heading in a `PageHeader` inside `MainRegion`, or the first `h1`. Hidden
  children are made inert, so breadcrumb links leave the tab order.
- `TopBar` is unchanged. For new split shells, prefer `AppHeader` inside
  `MainRegion`, which adds the scrolled state.

### New tokens

| Token | Default | Balanced | Airy |
| --- | --- | --- | --- |
| `--ds-app-header-height` | `var(--ds-topbar-height)` (3.5rem) | 4rem | 4.5rem |
| `--ds-app-header-scrolled-gutter` | `100vw` (band reaches both edges) | | 1rem |
| `--ds-app-header-scrolled-inset-y` | `0px` | | 0.5rem |
| `--ds-app-header-scrolled-radius` | `0px` | | `999px` |
| `--ds-app-header-scrolled-background` | unset (canvas at 88%) | | surface at 92% |
| `--ds-app-header-scrolled-shadow` | unset (hairline) | | soft shadow |

### Playground

- The playground shell uses `headerLayout="auto"`: every page looks as
  before, and the Moods page switches it to split. The Moods page's
  "Shell options" now include `AppShell headerLayout`.
- The Floating workspace example uses `AppHeader` inside `MainRegion` with
  `AppHeaderBrand` and `AppHeaderTitle`. Its header option is now none,
  transparent, or bar.

## 1.7.1 - 2026-10-31

First published release with moods. 1.7.0 was tagged but never published:
its release validation failed, so the package and playground were not
deployed. 1.7.1 contains everything in 1.7.0 below; read those notes to
upgrade from 1.6.

- The release accessibility scan waits for the playground's Moods page and
  Floating workspace example to apply their mood before it runs. Both pages
  set `data-mood` after hydration, and the scan could read the sidebar text
  color before the mood and the background after it. Package code is
  unchanged from 1.7.0.

## 1.7.0 - 2026-10-31

Moods: an opt-in, more open look for the same components, plus sidebar
options that let each application choose its own sidebar. Without a
`data-mood` attribute and with default props, products render as in 1.6.1,
apart from the two changes under "Upgrading from 1.6".

### Upgrading from 1.6

No code changes are required. Two changes reach products that do not adopt a
mood:

- `ds-supergraphic` now draws its dotted rings from the element's right edge,
  as documented. Its three-value `mask-position` was invalid in Chromium, so
  the rings were drawing from the top-left corner. Review screens that use
  the utility, such as brand cards, sign-in, and empty states.
- The light and quiet `AppSidebar` color rules wrap their root condition in
  `:where()`. They match the same elements and produce the same colors, but
  with lower specificity. If your application overrides `--sidebar-*`
  variables in its own CSS, those overrides now win more easily; check that
  the sidebar still looks as intended.

### Choosing a mood

Density sets how much fits on a screen; mood sets how open it feels. There
are three moods:

| Mood | Attribute | Use it for |
| --- | --- | --- |
| Current | none | Dense, operational screens: the workbench, logs, long tables. |
| Balanced | `data-mood="balanced"` | An app-wide default for products that should feel less boxed in. |
| Airy | `data-mood="airy"` | Overview and home pages, onboarding, empty states, short settings pages. |

- **Balanced** drops card, metric card, and data panel borders and shadows;
  rounds surfaces to 14px and controls to 10px; makes badges and trends
  pills; sets eyebrows and table headings in sentence case; removes the table
  header band; and enlarges page titles (2.375rem), section titles
  (1.125rem), and metric values (2.25rem, regular weight). Rows grow to
  3.25rem.
- **Airy** goes further: 24px surfaces, pill buttons and nav items, filled
  fields with no border until focus, a peach pill eyebrow, 2.875rem page
  titles and metric values, 3.625rem rows, and 3.5rem between sections.
- Both moods use a lighter canvas in light mode (dark mode keeps the dark
  canvas) and add a small overshoot to button and interactive card hover,
  which reduced motion turns off.

### Adopting a mood

Set the mood app-wide on the document root, next to appearance and density.
Put it on the root rather than a wrapper so the sidebar and the mobile
navigation drawer, which renders in a portal, follow it:

```tsx
<html
  lang="en"
  data-appearance="system"
  data-density="comfortable"
  data-mood="balanced"
  suppressHydrationWarning
>
```

To use a different mood on one part of a page, set it on a wrapper that also
paints the canvas, so the mood's background applies there:

```tsx
<section data-mood="airy" className="bg-canvas">
  {/* onboarding, an overview, an empty state */}
</section>
```

`moodProps(mood)` returns the attribute for a `ConsciaMood` value
(`"current" | "balanced" | "airy"`) and returns nothing for `current`;
`moodOptions` lists the values:

```tsx
import { moodProps, type ConsciaMood } from "@conscia-labs/design-system";

<main {...moodProps(mood)} className="bg-canvas">
```

Unlike appearance and density, a mood is a product decision per surface, not
a user preference, so it is not stored or exposed in `DesignPreferenceControls`.

Things to know when adopting a mood:

- A mood sets spacing and type sizes, so it wins over a density preset on the
  same element. Keep `operational` density without a mood on dense screens.
- Mood styles reach components through their `data-slot` attributes. The
  rules that remove borders or uppercase are unlayered CSS, so inside a mood
  they take precedence over a `className` that sets the same property on
  `Card`, `MetricCard`, `DataPanel`, `Badge`, `Eyebrow`, `TableHead`,
  `Button`, `Input`, `Textarea`, `SelectTrigger`, or `DateTimeField`.
- Without borders, focus rings and hover fills show what is interactive.
  Do not remove them in product CSS.
- Airy's filled fields cover `Input`, `Textarea`, `SelectTrigger`, and
  `DateTimeField`. The search input inside `SearchableSelect` keeps its
  border.

### Sidebar options

Under a mood the shell sidebar changes too, through three independent
options. Each follows the mood while it is `auto`; set one explicitly and it
holds in every mood. Different applications can therefore build different
sidebars on the same mood.

| Option | Prop | Values | `auto` without a mood | `auto` under balanced | `auto` under airy |
| --- | --- | --- | --- | --- | --- |
| Layout | `AppShell sidebarLayout` | `auto`, `flush`, `floating` | Flush | Floating, 8px in, 16px corners | Floating, 12px in, 22px corners |
| Color | `AppSidebar variant` | `auto`, `light`, `dark`, `brand` | Appearance-aware | Burgundy | Burgundy |
| Active item | `AppSidebar activeStyle` (new) | `auto`, `tint`, `solid` | Variant fill | Brighter fill | Solid pill |

```tsx
// Airy page content with a flush, light sidebar and a solid active item.
<AppShell sidebarLayout="flush">
  <AppSidebar variant="light" activeStyle="solid">…</AppSidebar>
  <MainRegion>…</MainRegion>
</AppShell>
```

- `variant="auto"` turns burgundy under a mood even with `treatment="quiet"`.
  Pass `light` or `dark` to keep those colors.
- `activeStyle="solid"` inverts the sidebar: its text color becomes the pill
  and its canvas the pill's text, so it reads in every variant and mood.
  `tint` keeps the variant's soft fill.
- `floating` works without a mood too. `data-sidebar-layout="flush"` or
  `"floating"` on the root does the same as the prop.
- Navigation group labels drop uppercase under a mood.

### Floating workspace

A floating sidebar looks best when nothing spans the top of the window. Use
the split shell: the brand moves into `AppSidebarHeader`, and the page has
no header or a borderless one with the new `TopBar variant="plain"`:

```tsx
<AppShell headerLayout="split" sidebarLayout="floating">
  <AppSidebar>
    <AppSidebarHeader>
      <ProductIdentity icon={<BrandIcon />} label="Conscia" description="Production" />
    </AppSidebarHeader>
    <AppSidebarContent>{/* SidebarNavigation */}</AppSidebarContent>
    <AppSidebarFooter>{/* account */}</AppSidebarFooter>
  </AppSidebar>
  <MainRegion>
    <TopBar variant="plain">{/* SidebarTrigger, search, account */}</TopBar>
    <PageFrame>{/* page */}</PageFrame>
  </MainRegion>
</AppShell>
```

`TopBar variant="plain"` has no border or blur and lines up with the page
frame; `bar`, the default, is unchanged. With no header at all, keep a
`<TopBar variant="plain" className="lg:hidden">` holding a `SidebarTrigger` so
the mobile drawer stays reachable, and put the desktop trigger beside the
page title. `docs/shell-navigation.md` covers the pattern, and the playground
example at `/examples/floating-workspace` switches between no header, a plain
header, and the bar.

### Toned metric tiles

`MetricCard` takes a new `tone` prop for headline tiles on overview pages:
`highlight` (brand peach), `supporting` (pale green), `accent` (pale electric
blue), and `muted`. Toned tiles drop their border and shadow, and the prop
works with or without a mood. Use at most one row of toned tiles, keep status
in badges and trends, and never put charts or tables on a tint.

```tsx
<MetricCard tone="highlight" label="Requests this week" value="3.1" unit="M" />
```

### New API and tokens

- Types and helpers: `ConsciaMood`, `moodOptions`, `moodProps`, `TopBarProps`.
- Props: `AppShell sidebarLayout`, `AppSidebar activeStyle`,
  `TopBar variant`, `MetricCard tone`. Every default keeps 1.6.1 behavior.
- Attributes: `data-mood`, `data-sidebar-layout`; components also render
  `data-sidebar-layout`, `data-sidebar-active`, `data-variant` (TopBar), and
  `data-tone` (MetricCard).
- Tokens: `--tint-accent` (with the `bg-tint-accent` utility),
  `--ds-ease-playful`, `--ds-app-sidebar-inset`, `--ds-app-sidebar-radius`,
  `--ds-sidebar-float-inset`, and `--ds-sidebar-float-radius`. The inset and
  radius are 0 unless a mood or floating layout sets them.

### Playground

- A Moods page switches the whole playground between moods and sidebar
  options and shows the same screen under each.
- A full-screen Floating workspace reference example. Routes under
  `/examples/` render without the playground shell so they can show complete
  applications.

## 1.6.1 - 2026-10-27

Page header fixes.

- Fix the `PageHeader` brand wash drawing a visible box when the header is
  inset by `PageFrame`. The wash now starts from the workspace corner, where
  the top bar and sidebar meet: `MainRegion` paints it from its content box,
  a `PageFrame` outside an app shell paints it from its own corner, and a
  header outside both gets a contained wash that fades out before every edge.
  It works with any `PageFrame` width and with a `DetailBackLink` above the
  header.
- Add `PageHeader texture={false}` to turn the wash off. The header keeps an
  opaque canvas background when the wash is off.
- A `PageHeader` inside a `Card` or `InventorySurface` takes the surface inset
  and the card surface without the wash, matching the toolbar below it, and
  never starts the page wash. Page headers on the canvas are unchanged.
- `ds-texture-wash` is documented as suitable only for elements whose
  top-left corner touches the workspace edges.

## 1.6.0 - 2026-10-27

Brand alignment with conscia.com: the brand palette, cool greys, electric
blue actions, Saans-first type, burgundy chrome, the dotted supergraphic, and
brand card tones. Token values change across the board, so review screenshots
of consuming products. `brand-emphasis` is deprecated.

Brand alignment, part 1: palette and roles.

- The full Conscia palette ships as `--palette-*` primitives: black,
  burgundy and burgundy-raised, electric blue with dark and pale steps, green
  with pale and palest steps, peach with dark and darkest steps, and the
  brand's cool greys. Roles reference these primitives.
- Light neutrals follow the brand's cool greys instead of the 1.5.0 burgundy
  cast. Canvas is `grey-200` (`#f3f4f5`), and surface, border, track, and
  table-header greys shift to match. Muted and supporting text stay darker
  than the brand's `grey-500`, keeping at least 4.5:1 on canvas.
- Actions use the brand electric blue `#4962ff` (4.69:1 with white text),
  hovering to the brand's dark step. Links, focus, and selection derive from
  the same hue in both themes.
- Supporting green backgrounds and borders use the brand's palest and pale
  greens.
- `brand-emphasis` is deprecated. Its plum values are gone; the tokens now
  alias the electric-blue accent roles and will be removed in 2.0. The
  primary `MetricCard` edge uses `brand-accent`, the brand `ValueMeter` runs
  from electric blue to green, and the brand state-view spot is a burgundy
  disc with an electric-blue icon. Textures tint with burgundy in light mode
  and electric blue in dark mode.
- Danger moves to an orange-red hue so it never reads as the brand peach.
  A new `highlight` role (`bg-highlight-background`, `border-highlight-border`,
  `text-highlight-foreground`, `text-highlight-accent`) carries the peach for
  case cards and callouts.
- Chart series are rebuilt from brand hues: electric blue, teal, rose, green,
  and slate blue. The light set passes the colorblind and normal-vision
  separation checks across all pairs; the dark set passes on adjacent pairs.

Brand alignment, part 2: typography.

- `--font-sans` starts with `"Saans"`, the Conscia brand typeface. The
  package does not bundle it because it is licensed; products with a licence
  self-host it and it takes over. Everyone else keeps Source Sans 3.
- Type uses the brand's three weights: regular 380, medium 570 and semibold
  670, exposed as `--ds-font-weight-*`. Tailwind's `font-normal`,
  `font-medium`, `font-semibold` and `font-bold` map to them, and no
  hard-coded weights remain.
- Heading tracking follows the brand: `-0.0137em` for display, page titles
  and metric values, and `-0.0096em` for section titles, in every density.

Brand alignment, part 3: burgundy chrome and the supergraphic.

- `AppSidebar variant="brand"` and the new `AppHeader tone="brand"` paint the
  app chrome Conscia burgundy in both appearances. Both set a
  `data-chrome="brand"` scope that re-points surface, text, border, focus,
  and control roles, so buttons, badges, and search inside read
  light-on-burgundy without extra classes. Defaults are unchanged.
- New `ds-supergraphic` utility draws the brand's dotted rings behind an
  element's content: electric blue in brand chrome, faint burgundy on light
  surfaces, and a softer blue in dark mode. It pairs with `ds-texture-brand`.
- The playground shell page demonstrates both. `BrandIcon` and
  `BrandWordmark` remain the logo components.

Brand alignment, part 4: brand components.

- `Card tone="brand" | "supporting" | "highlight"` brings the conscia.com
  service tiles and case cards into products. Brand and supporting cards use
  the light-on-dark chrome scope; highlight uses the peach role.
- `Badge shape="pill"` renders fully rounded category tags. Status badges
  stay rounded.
- New `Eyebrow` pattern renders the "CASE — OCTOBER 8, 2026" metadata line,
  with a `<time>` element when `dateTime` is set.
- The foundation page shows the brand palette and its usage ratio, the
  patterns page shows brand surfaces, and the agent guide gains a brand
  usage section.

## 1.5.1 - 2026-10-26

A patch release: the active option in segmented and pill tabs is now clearly
visible in light mode, and tables get distinct header and footer bands.
Consumers upgrade without code changes.

Tabs:

- Segmented tabs sit on a new `surface-track` band and the active option is a
  raised `surface-track-selected` chip with `shadow-raised` and a
  `border-subtle` ring. The selected fill reaches 1.33:1 against the track in
  light mode and 1.39:1 in dark mode (previously about 1.01:1 in light mode).
- Pill tabs, including `NavigationTabsList variant="pills"`, fill the active
  pill with the new `selection-background-strong` token and add a
  `selection-border` ring. The fill reaches 1.31:1 against the canvas and
  1.44:1 against white surfaces in light mode, 1.57:1 and 1.46:1 in dark mode
  (previously about 1.06:1 against white). Text colours, focus rings, hover
  states, layout and sizes are unchanged.
- The Tabs playground page shows both variants on the canvas and inside a
  `DataPanelHeader`, and joins the visual baseline routes.

Tables and toolbars:

- Sortable `DataTable` headers use the table-head type (size, weight, tracking,
  uppercase) like plain headers. The sort control is now a plain button
  carrying `ds-type-table-head`, so a `Button`'s `ds-type-button` size no longer
  wins in a table that mixes sortable and static columns.
- A `PageToolbar` inside a `Card` or `InventorySurface` takes the surface inset
  (`--ds-surface-padding`) and keeps its bottom border on the card surface, so
  the search field and trailing actions no longer touch the card edges inside a
  `PageFrame`. Standalone toolbars on the page canvas are unchanged. Products
  can remove hand-added toolbar padding and global toolbar overrides.

Charts:

- `DailyVolumeChart` colours its successful series with the `success` token
  instead of the first chart series blue, so "Successful" matches outcome
  badges and breakdowns on the same page. New `successfulTone` and
  `unsuccessfulTone` props (`success`, `danger`, `warning`, `information`,
  `accent`) choose the series colours, and `successfulLabel` names the main
  series in the legend. Pass `successfulTone="accent"` to keep the previous
  blue for a measure with no outcome.

Tables:

- Column headers and the `DataTable` pagination footer sit on a new
  `surface-table-header` band, darker than both the rows and the card, with a
  `border-default` divider. `TableFooter` uses the same band. Header labels
  keep 5.26:1 contrast in light mode and 7.20:1 in dark mode.
- Inside a `Card` or `InventorySurface`, `DataTable` rows and `PageToolbar`
  take the card surface instead of painting the canvas. Products can drop
  rules that forced in-card toolbars onto the card surface.
- `TableCaption` is now screen-reader-only by default, and `Table` places
  visible captions above the table. Pass `visible` to show one, or
  `showCaption` on `DataTable` and `EntityTable`. A caption no longer renders
  between the last row and the pagination.
- On a coarse primary pointer, `--ds-control-height`, `-sm` and `-lg` rise to
  at least 44px in every density. Pagination buttons, the Rows control and
  sortable headers reach touch size without product overrides, so remove
  blanket `[&_button]:min-h-11` rules. Sortable header buttons now follow
  `--ds-control-height-sm` instead of a fixed 32px.

## 1.5.0 - 2026-10-26

A livelier visual layer that keeps the existing principles: semantic tokens,
density, and accessible contrast.

Foundation:

- Neutrals carry a faint Conscia burgundy cast in both themes, and the light
  canvas sits a step below white so surfaces lift. Muted text contrast on
  canvas improves from 4.43:1 to 5.02:1. Several light and dark neutral token
  values change.
- New three-tier elevation scale: `--ds-shadow-raised`, `--ds-shadow-floating`,
  and `--ds-shadow-overlay`, with dark-mode edge highlights and matching
  `shadow-raised`, `shadow-floating`, and `shadow-overlay` utilities. `Card`
  now rests on the raised tier by default. `Select` uses floating, and
  `Dialog`, `AlertDialog`, and `Sheet` use overlay.
- Stronger type hierarchy: heavier, tighter page titles (`--ds-page-title` is
  now 1.875rem comfortable and 1.625rem compact), separate
  `--ds-display-*` and `--ds-section-title-tracking` tokens, and a
  `ds-type-metric-value` utility for metric readouts. Bare `h1`–`h4` take the
  section title weight and tracking.
- New `brand-emphasis` color role, a mid-tone burgundy for identity accents,
  used on the primary `MetricCard` edge and state-view spots. Blue stays
  reserved for actions and selection.
- Motion tokens (`--ds-duration-*`, `--ds-ease-*`, `ease-standard`,
  `ease-enter`, `ease-exit`). Dialogs, alert dialogs, sheets, popovers, menus,
  selects, tooltips, and toasts now animate in and out; the
  `animate-in`/`animate-out` classes they carried had no backing utilities and
  are removed. Viewers who prefer reduced motion see overlays appear and
  disappear at once.
- `ds-texture-wash` (used by `PageHeader`) and `ds-texture-brand` utilities, the
  latter with a faint Conscia mark watermark, plus a soft glow behind the
  sidebar header. Textures are for chrome and brand moments, never behind data.

Charts and metrics:

- The chart series palette no longer reuses status colors. Series 1–5 are
  electric blue, plum, green, copper, and violet, validated per theme for
  color-vision separation and 3:1 contrast. `DailyVolumeChart` marks
  unsuccessful volume with the danger status color. New
  `--chart-area-opacity-start` and `--chart-area-opacity-end` tokens.
- `MetricCard` gains an opt-in `countUp` for numeric values, with `format`,
  `locale`, and `durationMs` options. Screen readers hear only the final value.
- `MetricTrend` renders as a tinted badge. Positive trends use Conscia green
  (`--trend-positive` now maps to `--brand-supporting`), with new
  `--trend-*-background` tokens.
- `ValueMeter` adds a `brand` tone, now the default, filled with a blue-to-
  burgundy blend. Pass `tone="neutral"` for the previous appearance.

Components:

- `Button` presses down slightly when active. `Card` adds `interactive` for
  cards that are links or entry points. `Skeleton` shimmers instead of pulsing.
- `TableRow` adds `interactive`, a pointer plus an action-colored edge rail on
  hover and focus. `DataTable` sets it for clickable rows.
- `StateView` renders its icon in a duotone spot and adds `tone` (`brand`
  default, `neutral`, `success`); `ErrorState` uses `danger`.
- The `nested` Tabs variant uses the Conscia green indicator.
- Refresh the playground visual baselines for the new foundation.

## 1.4.0 - 2026-10-20

- Add `variant="pills"` to `NavigationTabsList`, sharing the `Tabs` pills
  treatment so route-backed navigation can use pills while keeping link
  semantics and `aria-current="page"`. Underline remains the default.

Admin UI design-system handoff (DS-08 to DS-23):

- `Table` scrolls wide content horizontally by default instead of clipping it,
  and fades the edge that has more columns while scrolled. `scrollable={false}`
  is an explicit opt-out for callers that render a stacked layout.
- `StateView` and `ErrorState` no longer draw a bottom border. Add `divider` for
  states inside a table body, and `size="compact"` for empty states inside
  sections.
- `FormSelect` treats an empty value as no selection and never shows its
  internal sentinel.
- `PaginationControls` shows the current page with the selected-tab treatment
  in both themes, and page buttons share the Rows control height. New
  `paginationPageSizes` documents 25 rows for inventories and 10 for detail
  tables. Sortable `DataTable` headers use the table header type style.
- New `Disclosure`, `DateTimeField`, and `Stepper` primitives, a
  `DailyVolumeChart` pattern, and a `nested` Tabs variant.
- `PageFrame`, `PageHeader`, `PageToolbar`, and `DetailBackLink` share one left
  edge through the new `--ds-frame-padding-x` token. Empty `PageToolbar` slots
  collapse.
- `MetricBandItem` reserves its detail line so values share a baseline, and
  renders missing values quietly, with an optional `emptyValue`.
- Dark mode: a quieter `--danger-background` with higher text contrast, and a
  lighter `--chart-series-1` (at least 3:1 against every dark surface).
- Disabled primary buttons keep a tinted action surface with readable text.
- `Badge` sizes to its content by default; tone meanings are documented.

- Refresh the playground visual baselines and update the interaction specs for
  the redesigned playground header and navigation.

## 1.3.0 - 2026-10-06

- Polish the playground with compact quiet navigation, header appearance and
  density controls, searchable component catalogs, category filters, and useful
  empty states. Component documentation adds section links and previous/next
  navigation, with consistent spacing across desktop and mobile.
- Enable the playground search shortcut and match public export names as well as
  component families. Include the overflowing CodeBlock keyboard accessibility
  fix from PR #15 before publishing.
- Keep CodeBlock tab rails keyboard reachable during hydration and at one-pixel
  overflow boundaries, including browser-specific vertical overflow.

- Keep CodeBlock tabs and copy reachable in narrow containers, with independent tab and code scrolling, contextual selector labels, and constrained-container regression coverage.
- Add the optional `AppSidebar treatment="quiet"`, mapped to existing semantic surface and selection roles while preserving appearance variants and default styling.
- Extend `MetricBand` with an opt-in compact presentation: full-width metric rows below desktop, configured horizontal columns at desktop, React-node values, loading skeletons, and an accessible unavailable value.
- Correct `ActivityItem` prop types so its existing React-node title and metadata slots accept direct diagnostic links and timestamp content without changing row behavior.
- Add a discoverable developer-overview example combining quiet navigation, compact metrics, attention, recent requests, loading/unavailable states, and an empty state; update component guidance and the agent guide.

## 1.2.2 - 2026-10-05

- Make underline tabs quiet by default, removing the full-width rail from content and routed navigation tabs. Use `variant="divider"` on `Tabs` or `NavigationTabsList` to preserve the previous rail.
- Add `variant="pills"` for small groups of peer views; preserve segmented controls.
- Add a dedicated Tabs playground page linked from Components, showcasing quiet, divider, pills, compact, and segmented tabs.
- Update component and consumer guidance with tab variants and migration instructions.

## 1.2.0 - 2026-09-07

- Restore official Conscia burgundy (`#1e0721`) as the primary `brand` role,
  add stable burgundy, electric-blue, and green palette primitives, and expose
  theme-aware `brand-accent` and `brand-supporting-*` semantics.
- Preserve `brand-secondary-*` as v1 compatibility aliases, keep operational
  actions independent from brand identity, and move the first chart series to
  the accessible blue brand accent.
- Document the intentional `bg-brand` visual change and add source, packaged
  consumer, contrast, dark-mode, and playground coverage for the corrected
  contract.

## 1.1.2 - 2026-09-05

- Add the preferred integrated application header with structured start,
  responsive search, and action regions while retaining the split v1 shell.
- Add explicit static sidebar groups and opt-in submenus, remove the active
  left indicator, and retain legacy untyped collapsible sections for migration.
- Add chart/trend tokens, `MetricCard`, `MetricTrend`, `DataPanel`, and
  `AttentionList`, plus flexible leading/trailing activity-row slots.
- Expand the playground with an enforceable public-component inventory,
  pattern and shell catalogs, and a responsive delivery-metrics reference.
- Add package-local agent guidance, a generated component manifest, an
  idempotent consumer `AGENTS.md` initializer, and a static GitHub Pages
  deployment for the playground.

## 1.0.3 - 2026-08-31

- Fix nested Select, FormSelect, SearchableSelect, Popover, and DropdownMenu
  overlays inside Dialog and Sheet surfaces by forwarding nested-safe modal
  behavior and applying the shared overlay hierarchy to portal Positioners.
- Add browser and unit regression coverage for nested modal composition,
  keyboard and pointer selection, focus restoration, form submission, portal
  placement, and popup layering.

## 1.0.2 - 2026-08-31

- Improve labeled switch spacing by widening the text track and insetting the
  ON/OFF or ENABLED/DISABLED labels away from the outer edges.

## 1.0.1 - 2026-08-31

- Add the path-free, theme-aware `BrandWordmark` primitive using the canonical
  no-tagline Conscia vector geometry, with shared exports, documentation,
  playground coverage, and accessible naming behavior.
- Add the opt-in `LabeledSwitch` variant for text-in-track ON/OFF or
  ENABLED/DISABLED states while preserving the compact default switch.
- Add the `LoadingButton` primitive for pending async actions, including stable
  button content, a small spinner, disabled state, and `aria-busy` semantics.

## 0.4.0 - 2026-08-15

- Add an opt-in `operational` density preset for admin, chat, catalog,
  connector, and workspace-like interfaces, with compact typography and
  spacing tokens that leave the comfortable default unchanged.
- Expose token-backed `ds-type-*` typography utilities for display, page,
  section, body, metadata, navigation, controls, labels, cards, and tables.
- Align shared buttons, inputs, menus, fields, cards, tables, page headers,
  navigation, and resource patterns with the operational hierarchy while
  preserving existing component APIs and semantic color roles.
- Add reusable Workbench shell, rail, section, resource-row, and inspector
  primitives for multi-surface operational layouts, including responsive
  mobile behavior and shared surface/focus semantics.
- Expand documentation, playground fixtures, tests, and packaged CSS coverage
  for the new typography and Workbench patterns.

## 0.3.5 - 2026-08-14

- Soften the dark canvas and rebalance shared text roles for more comfortable
  long-form reading without changing the light theme or Conscia brand colors.
- Clarify the dark surface ladder across cards, raised controls, floating
  surfaces, and overlays, including calmer borders, shadows, and selection
  treatment.
- Preserve the existing sidebar identity while allowing inputs and shared
  controls to inherit the revised dark surface hierarchy.
- Add dark foundation contrast and hierarchy assertions plus a playground
  reading-surface fixture.

## 0.3.4 - 2026-08-14

- Replace the shared Inter variable font with Source Sans 3 and normalize the
  global type weight ladder to 400 / 500 / 600.
- Refine sidebar section labels to be smaller, more weighted, and less tracked
  while preserving existing sidebar APIs and semantic colors.
- Audit button variant foregrounds across themes and use the existing dark
  danger surface/foreground pair for destructive actions.
- Add the theme-aware `BrandIcon` primitive using the supplied Conscia symbol
  mark, with accessible naming support and a published-package-safe inline SVG.

## 0.3.3 - 2026-08-14

- Add shared display typography, TopBar padding, and sidebar rhythm tokens while
  preserving the existing font family, color roles, and component APIs.
- Refine sidebar section labels to use a restrained shared size, line-height,
  weight, tracking, and group/list spacing.
- Normalize normal input and textarea text/placeholder typography and document
  the intended shared hierarchy for display, page, section, body, metadata, and
  menu labels.
- Expand tests and playground coverage for topbar actions, sidebar states,
  primary button foregrounds, input typography, focus visibility, and the
  light/dark responsive shell.

## 0.3.2 - 2026-08-13

- Add the theme-aware `surface-control` and `surface-control-hover` semantic
  surfaces for form controls and outline buttons. Light mode uses the existing
  muted and raised surfaces; dark mode uses the existing raised and muted
  surfaces to improve control separation and interaction feedback.
- Update `Input`, `Textarea`, `SelectTrigger`, and `Button variant="outline"`
  to use the shared control-surface hierarchy instead of blending into the
  surrounding card or canvas surface.
- Audit both light and dark themes to preserve the existing palette while
  improving visual contrast, focus visibility, and control affordance clarity.
- Document the new semantic control surfaces and add regression coverage for
  theme resolution, primitive mappings, packaged CSS, and the production
  consumer build.

## 0.3.1 - 2026-08-13

- Replace the unloaded proprietary `Saans` reference with the open-source
  Inter variable font dependency under the SIL Open Font License 1.1. The
  shared CSS entry now loads the variable family with weights 100–900.
- Align sidebar section labels to the shared field-label size token for
  improved readability and cross-system consistency.
- Add a shared `--ds-topbar-height` chrome contract and alias the historical
  sidebar header height to it so topbar and sidebar header geometry stays
  aligned at 56px.
- Clarify that `SidebarTrigger` belongs in `TopBar`, keeping the collapse
  control available when the sidebar is collapsed or opened as a mobile
  drawer.
- Keep the collapse trigger visible in light mode by using the shared topbar
  surface and foreground semantics rather than dark-sidebar-only tokens.
- Expand documentation and regression coverage for typography loading, topbar
  alignment, sidebar labels, focus states, and the shared shell APIs.

## 0.3.0

- Add semantic sidebar surface, text, icon, group, search, footer, and focus
  aliases while preserving the legacy `sidebar-*` variables.
- Add backwards-compatible `AppSidebar` `variant="light" | "dark" | "auto"`
  support. The default remains `dark`; `auto` follows the active light/dark
  appearance.
- Refresh shared sidebar geometry and interaction states, including mobile
  sizing, collapsed navigation focus, active indicators, and footer/header
  surface separation.
- Add the reusable `SidebarSearch` composition and `NavigationGroup` counts.
- Add behavioral coverage for sidebar variants, navigation states, keyboard
  expansion, search focus, mobile drawers, and the auto-variant playground
  fixture.

### Beacon migration

Beacon can remove the light-only variable block from
`apps/web/src/app/globals.css` and opt its shared shells into
`<AppSidebar variant="auto">`. Its routing, conversation filtering, account
menu, and row action code should remain application-owned. The existing
chat/admin descendant opacity and surface classes can then be simplified to
the shared `sidebar-*` semantic utilities as those shells are migrated.
Status-colored Beacon product surfaces should be migrated separately to the
shared `success-*`, `warning-*`, and `danger-*` roles; the Microsoft sign-in
mark and assistant identity accents are brand/identity artwork rather than
operational status and should remain product-owned.
