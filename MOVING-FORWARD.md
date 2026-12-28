# Moving forward

Audited 2026-12-27 on `main` (v0.9.10, after #113). Numbers come from text search of `src/`, so treat them as a guide.

Goal: a foundation that new Yetric apps can build on in 2027 and after, with one clear way to do each thing.

## Where we are

| | |
| --- | --- |
| Components | 114 folders. 108 in the root export, 6 only by path (`charts`, `data-grid`, `map-view`, `phone-input`, `rich-text-editor`, `tour`) |
| Tests | About 650 unit tests. Every story runs in Chromium with axe, in CI |
| Package | One file per module, `"use client"` kept, types for every path, size budgets in CI (Button 16 kB, Table 77 kB, all charts 22 kB) |
| Styling | Tailwind 4 inside, none needed in apps. Layout props, tokens in CSS, brand files, light and dark |
| Language | English and Swedish in `messages.tsx` |
| New apps | `npx @yetric/ui` creates a Vite app, tested in CI |
| Charts | Our own SVG. Recharts is gone |
| Guides | `components/choosing.mdx` says which component to use |

**The base is sound.** The package, the tests and the styling decision are done. What is left is mostly not missing parts. It is too many parts that do the same job, and API choices that get expensive to change after 1.0.

**The plans are out of date.** `plans/` holds six plans with 255 items and status counts from 2026-12-25. About 30 releases have shipped since. This file does not replace their detail; it picks what matters now and points to their IDs.

## Duplicates

### Real duplicates: two or more implementations of one thing

| What | Evidence | Do |
| --- | --- | --- |
| **Table and DataGrid** | Both sit on TanStack Table. Columns are `ColumnDef` in one and `DataGridColumn` in the other. DataGrid has `loading` and `emptyMessage` where Table has `isLoading` and `emptyState`. DataGrid lacks search, filters, selection, state from the app and cards on phones. Its empty text is fixed in English | MF-01 |
| **Combobox, MultiSelect and AddressInput** | Each has its own `role="combobox"`, `aria-activedescendant` and list code, about 1,000 lines in all. Next to them are Select (Radix), ModelSelector (native `select`), TagsInput and Command (cmdk): seven ways to pick from a list | MF-03 |
| **Label, help and error** | InputField, Textarea, NumberInput, Select, Combobox, MultiSelect and `lib/date-field.tsx` each draw their own. PinInput, TagsInput, PhoneInput, AddressInput, Rating, Slider, ColorPicker, FileUpload and RichTextEditor lack one or more of label, help and error | MF-02 |
| **InputField `multiline` and Textarea** | Both render a `textarea` with a label and an error | MF-02 |
| **Pattern stories and components** | Six stories in `src/patterns` built by hand what `AppShell`, `LoginForm`, `CommandPalette` and `useConfirm` now do | Removed (MF-09) |
| **Prop names** | `isLoading` in 9 places and `loading` in 8. `onDismiss` and `onClose`. `onChange(value)` in ours and `onValueChange` in the Radix ones | MF-05 |
| **Status documents** | Six files in `plans/`, the README and the docs site. `WHEREAMI.md` is removed | MF-09 |

### Overlaps: close, but each has a job

These are fine as long as the choosing guide covers them. The ones marked ✎ are not in the guide yet.

| Group | Verdict |
| --- | --- |
| AppShell, PageLayout, Container, PageHeader | Layers, not duplicates. PageLayout goes inside AppShell. Keep |
| Dialog, AlertDialog, ConfirmDialog, `useConfirm`, Drawer | Layers. Apps should use `useConfirm`, Dialog and Drawer. AlertDialog is a building block |
| Command and CommandPalette | Layers. `CommandDialog` in Command overlaps CommandPalette ✎ |
| Card `interactive` and LinkCard ✎ | Two ways to make a clickable card. Keep LinkCard, drop `interactive` or build it on LinkCard |
| Card, Paper and Box ✎ | Paper is a surface, Card adds header and footer. Say so in the guide |
| Badge, Chip, Indicator, SuggestionChips ✎ | Label, choice, counter, prompt. Different jobs, similar look |
| Toggle, ToggleGroup, SegmentedControl, Chip ✎ | Four controls for "pressed or chosen". ToggleGroup and SegmentedControl are the closest pair |
| Accordion, Collapsible, Spoiler ✎ | Many sections, one section, long text |
| Loader and ThinkingIndicator ✎ | Both say "working". ThinkingIndicator is for chat only |
| Progress, RingProgress, SegmentBar, PageProgress, Skeleton, LoadingOverlay | Covered by the guide |
| Tabs and NavTabs; Alert, Banner and toast; EmptyState and ErrorState | Covered by the guide |
| NavigationMenu, Menubar, ContextMenu, HoverCard | From the first shadcn set. Nothing in AppShell, the starter or the docs uses them. See MF-06 |

## How to read the issues

- **P0** changes the public API, so it must land before 1.0. **P1** makes the base last. **P2** worthwhile. **P3** watch.
- Size: **S** one file, **M** a few files, **L** cross-cutting.
- IDs in brackets are the matching items in `plans/`.

## P0: one way to do each thing, before 1.0

- ✅ **MF-01 (L) Make one table.** Done (#118): `Table` has `virtual`, with its own row window and no extra library, and `DataGrid` is removed. As first written: Give Table a `virtual` option and build DataGrid's row window into it. Then `@yetric/ui/data-grid` is the same component with `virtual` on, or it is removed. Do it after PR #97 (TanStack Table 9), not next to it. *Done when* there is one column type, one set of props and one empty text, and 10,000 rows still draw only a screenful. [PERF-23, A11Y-19]

- ✅ **MF-02 (L) Use one Field for every control.** Done (#116): 20 controls use `Field`, `InputField` is merged into `Input`, and `src/test/fields.test.tsx` checks them all. `FileUpload` cannot send its files with a form yet. As first written: One internal `Field` draws the label, help, error and required mark, and connects the ids. Every control uses it. Help stays visible next to an error. Textarea becomes the only multi-line field. *Done when* a test goes through every form control and checks label, help, error, `required`, `name` in `FormData`, and `ref` focus. [DX-20, DX-23, A11Y-26, A11Y-28]

- ✅ **MF-03 (L) Share one combobox core.** Done (#117): `src/lib/listbox.tsx` has the keys, the list and the active option. `Combobox`, `MultiSelect` and `AddressInput` use it, `ModelSelector` is a `Select`, and `src/test/comboboxes.test.tsx` runs the same keys against all three. As first written: Move the keyboard, list and active-option code into one hook in `lib`. Combobox and MultiSelect use it. AddressInput becomes a Combobox with options from a server. ModelSelector becomes a Select with options. *Done when* the three components have no list code of their own, and one keyboard test runs against all of them. [GAP-13, PERF-33]

- ◐ **MF-04 (M, decide) Require React 19.** Decided: 19.2 or later, and `ref` is a normal prop (#122). Left: the check for React Compiler. The peer range was `>=18`, and 179 places used `forwardRef`. *Done when* the peer range is `>=19`, `ref` is a normal prop, and the check for React Compiler has an answer. Breaking. [DX-19, PERF-44]

- ✅ **MF-05 (M) Use one name for each idea.** Done (#119): `onChange(value)`, `isLoading`, `maxValues`, with the old names kept for one version, and `src/test/prop-names.test.ts` fails on the others. As first written: Pick `isLoading`, `onDismiss` and one rule for change handlers, and write the rule in `AGENTS.md`. *Done when* a test fails on a prop name outside the list. Breaking, with the old names kept for one minor version. [DX-21, DX-24]

- ✅ **MF-06 (M, decide) Mark what is stable, and remove what nobody uses.** Decided and done (#123): Menubar and NavigationMenu are removed, the chat parts are at `@yetric/ui/ai`, and the levels are stable and beta, listed in `reference.mdx`. As first written: Give every component a level: stable, beta or experimental. Suggested for removal or experimental: Menubar, NavigationMenu, ContextMenu, HoverCard and ColorPicker. Suggested for their own path, as the six heavy ones have: the chat parts (AIChat, AIMessage, PromptInput, StreamingText, SuggestionChips, ThinkingIndicator, ModelSelector, `useChat`). `AGENTS.md` says product parts belong here once two apps need them, so check which apps use chat. *Done when* the level shows in the docs and each removal is in the upgrade guide. [DX-45, DX-46]

- ✅ **MF-07 (M) Build a Next.js app in CI.** Done (#128): `pnpm test:next` builds an App Router app from the packed library, and CI runs it. As first written: The starter is Vite, and it should stay that way. But three of the four active apps use Next.js, and the only check today is that `"use client"` survives the build. *Done when* CI builds a small App Router app from the packed library, with a server page that imports the root and every path. It is a test, not a second starter. [DX-08]

- ✅ **MF-08 (M, decide) Stop installing heavy libraries for everyone.** Decided and done (#124): the five are optional peers, and Form is at `@yetric/ui/form` with its libraries still installed. As first written: Tiptap, Leaflet, the phone number library, driver.js and TanStack Virtual are normal dependencies, so an app that uses only Button downloads them all. Form also puts react-hook-form and zod in the root. *Done when* each heavy library is an optional peer with a clear error when it is missing, or the reason to keep it is written down. [PERF-13]

- ◐ **MF-09 (S) Retire the old documents.** `WHEREAMI.md` and the six pattern stories are deleted (#140). Left: move the open items in `plans/` that still hold to GitHub issues, and delete the rest. *Done when* the repo has one place that says what is planned. [DX-36, DES-34]

## P1: a base that lasts

- ✅ **MF-10 (L) Move the color tokens to OKLCH.** Done: a token is a complete color, written in OKLCH, and used as `var(--x)`. The focus ring follows the brand color, and hover and soft colors were already mixed from it, so a brand is one color per theme. `light-dark()` was left out for now: the theme config still writes one block per theme, so one list in the stylesheet would gain little. As first written: tokens are bare HSL numbers, so `hsl(var(--x))` appears 114 times and a brand must give every shade. Store complete colors. Work out hover, subtle and border colors from the brand color with `color-mix()` or relative colors, with fixed values where the browser lacks them. Try `light-dark()` to keep one list for both themes. *Done when* a brand file gives one accent color per theme, and the contrast test passes for what is worked out from it. Check the Baseline status of each feature against the browser rule first. [DES-02, DES-08, DES-09, DES-16, MWG-07, MWG-08]

- ◐ **MF-11 (M, decide) Choose the primitives for the next years.** Decided (#125): compare first, with Dialog and Select on Base UI, and Popover three ways. Not built yet. As first written: We use 25 separate `@radix-ui/*` packages. The choices are: stay, move to the single `radix-ui` package, or move to Base UI. Separately, test the native `popover` attribute, `<dialog>` and anchor positioning for Tooltip and Popover, which use none of them today. *Done when* a decision record in `plans/decisions` gives the choice, with size and accessibility measured on two components. No rewrite before that. Check the current state of Radix and Base UI when writing it; I have not verified it here. [MWG-39]

- ✅ **MF-12 (M) Replace the animation plugin.** Done (#134): enter and exit are our own keyframes and utilities in `theme.css`, under the same class names, and the plugin is gone. As first written: `tailwindcss-animate` was written for Tailwind 3 and is used in 30 places. *Done when* enter and exit use our own keyframes or `@starting-style`, the plugin is gone, and reduced motion still holds. [MWG-15, DES-30]

- ✅ - **MF-13 (M) Generate the component docs, and ship them to agents.** Done (#141): `scripts/reference.mjs` reads props, defaults, comments, import path, size, beta and an example from the source. The build writes them to `dist/llms.txt`, and the docs build to the page "Every component". As first written: `reference.mdx` is a table written by hand. Our apps are built with agents, and the starter has an `AGENTS.md`, but the package has no `llms.txt`. *Done when* props, examples, import path, size and stability level come from the source, and the package ships one text file with the same content. [DX-33, DX-44, PERF-45]

- ✅ **MF-14 (M) Compare screenshots.** Done (#129): the workflow "Screenshots" takes pictures of the first story of each component in both themes, from the pull request and from `main` on the same machine, and lists the differences. As first written: Nothing catches a visual change today. With MF-10 and MF-12 coming, that is a risk. *Done when* key stories are compared in both themes on each PR. Do it before MF-10. [DES-42]

- ✅ **MF-15 (M) Use plain dates.** Done (#135): the date pickers take `YYYY-MM-DD` text, give it to `onChange` and send it with a form, and format with `Intl`. `date-fns` is no longer a dependency of ours; `react-day-picker` still brings it. As first written: DatePicker takes and returns a `Date`, which can shift a day between time zones. *Done when* the date pickers also accept `YYYY-MM-DD` strings, send them in `FormData`, and our own code formats with `Intl` and not date-fns. Temporal can replace the inside later. [MWG-31, PERF-11]

- ✅ - **MF-16 (M) Let components adapt to their space.** Done (#136): `Grid` takes `follow="container"`. Table, Pagination and Stepper already followed their container, and Card has nothing that follows the screen. As first written: Six places use container queries. Cards, tables and steppers inside a PageLayout sidebar or a Drawer still follow the screen width. *Done when* Card, Grid, Stepper, Pagination and the Table toolbar follow their container. [MWG-10]

- **MF-17 (M, decide) Share the tokens outside React.** `plans/GAPS.md` lists a Lit library with the same npm name, and a third library in `maklarinfo-monorepo`. I have not checked those repos. *Done when* the names no longer clash, the tokens are also published as JSON, and one owner is named. [GAP-01, GAP-02, DES-44]

## P2: worthwhile

- ✅ - **MF-18 (S) Finish the choosing guide.** Done (#120): each group has a table in `choosing.mdx`. `interactive` on Card is deprecated, and `href` on `CardTitle` makes the whole card one link. As first written: Add the groups marked ✎ above. *Done when* each has a table. [DES-45]
- ✅ - **MF-19 (S) Test what has no test.** Done (#130): all of them have a unit test, SkipLink and VisuallyHidden have stories, and `pnpm check` fails for a component without either. As first written: 19 components have no unit test, among them Popover, Tooltip, Grid, StatCard, Sparkline and IconButton. SkipLink and VisuallyHidden have no story either, so nothing runs them. *Done when* a missing test or story fails `pnpm check`. [DX-41, A11Y-45]
- **MF-20 (M) Test by hand with a screen reader.** axe finds only part of the problems. *Done when* the stable components have a checklist with results for keyboard, NVDA and VoiceOver, and for Windows High Contrast. [A11Y-44, A11Y-42]
- **MF-21 (M) Theme part of a page.** The theme is set on `<html>`. *Done when* a wrapper gives its children another theme or brand, including what opens in a portal. [DES-05]
- **MF-22 (M) Use logical properties.** 120 classes say left or right and one is logical. Our apps are in Swedish, so this is cheap insurance, not a need. *Done when* a right-to-left story looks right and lint stops new ones. [MWG-11]
- **MF-23 (S) Close the open GitHub issues.** #85 ScatterChart and RadarChart, #89 Avatar fit, #90 EmptyState links.

## P3: watch

- **MF-24** Customizable `<select>`, as an improvement of Select. [MWG-40]
- **MF-25** View transitions for the marker in Tabs and SegmentedControl. [MWG-41]
- **MF-26** `ariaNotify()` in place of live regions. [MWG-42]
- **MF-27** Splitting the package (`ui`, `ui-ai`, `ui-editor`), after MF-06 and MF-08 show whether paths are enough. [DX-46]

## Order

1. **Clean up:** MF-09. PR #97 is merged.
2. **Decide:** MF-04, MF-06, MF-08, MF-11. Each is a short decision record, and the rest depends on them.
3. **Merge the duplicates:** MF-02, then MF-03, then MF-01. Field first, because Combobox and Table filters use it. MF-05 goes along with each.
4. **Protect:** MF-07 and MF-14.
5. **Modernize:** MF-10, MF-12, MF-15, MF-16.
6. **Describe and release 1.0:** MF-13, MF-18, MF-19, then 1.0 with the stability levels from MF-06.

## Left out on purpose

- **New components.** The base has enough. A new one should come from an app that needs it, by the rule in `AGENTS.md`.
- **A second starter for Next.js.** MF-07 tests Next.js without adding one.
- **Leaving Tailwind inside the library.** Apps do not see it, and decision 001 holds.
