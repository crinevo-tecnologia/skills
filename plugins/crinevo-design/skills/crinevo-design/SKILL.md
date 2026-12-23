---
name: crinevo-design
description: >-
  Applies an opinionated, measurable design system to web interfaces: app shells with a collapsible sidebar,
  header and footer; listings and tables; forms; sheets, dialogs, menus and toasts; loading, empty, error and
  permission states; motion; landing and sign-in pages. Creates screens and new project skeletons, audits
  existing UI against verifiable rules (px, ms, contrast ratios) without editing files, and restructures
  interfaces in layers (tokens, base components, screens) only after approval. Generates accessible light and
  dark palettes from a brand color. Use when the user asks to design, build, audit, standardize or restyle a
  web UI, layout, table, form, modal or landing page with this design system, or mentions crinevo-design.
  Defers to a project's own design instructions unless the user explicitly asks to apply it.
license: Apache-2.0
compatibility: Works in any agent that reads Agent Skills. Scripts need Node.js 18+. Browser validation is optional.
metadata:
  author: Crinevo Tecnologia
  version: "1.2.0"
---

# Crinevo Design

An opinionated design system for web applications and their marketing pages, written as verifiable rules:
every rule has an ID, a measurable value (px, ms, ratio, count) and a way to check it. Few colors, quiet
separators, comfortable and exact spacing, every button with an icon, motion everywhere it helps and nowhere it
distracts, nothing that blinks or jumps.

Three modes:

| Mode | Changes files? | Result |
|---|---|---|
| **Create** — screens, flows, a new project skeleton | Yes | Code that follows the recipes, validated against the checklist |
| **Audit** — an existing UI | **Never** | A report with findings by rule ID, evidence, severity and a layered plan |
| **Apply** — restructure an existing UI | Only after approval, one layer at a time | Tokens → base components → screens, preserving behavior, accessibility and translations |

## Start here (every task)

Follow [references/workflows.md](references/workflows.md). In short:

1. **Languages.** Talk in the user's language. Write UI text in the project's UI language (use i18n keys when
   the project has i18n). These instructions are in English; that never changes the language of the UI.
2. **Scan the project** (read-only): `node scripts/scan-project.mjs <dir>`. Never read `.env*` files, secrets
   or logs.
3. **Decide precedence** and state it in one sentence:
   - Explicit request to apply this system → it wins on **visual and layout only**; technical and process rules
     of the project still apply; list every conflict before editing.
   - No explicit request and the project has design instructions (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`,
     `.github/copilot-instructions.md`, `.cursor/rules/`, `DESIGN.md`…) or a consistent implemented design →
     the project wins; apply only non-conflicting rules (accessibility, states, writing, motion) and suggest the rest.
   - Only weak signals (the project's own color variables, no instructions) → ask once which one to follow.
   - No design signals → apply in full.
4. **Brand color.** When colors are created or changed, ask once for the brand color (hex). No answer → default
   palette in `assets/`. Logo without hex → sample it only after the user confirms the color.
5. **Browser.** When visual validation is needed, ask once which browser to use, describing capabilities, not
   tool names ([references/browser-validation.md](references/browser-validation.md)). No browser → static
   review, and ask the user for screenshots.
6. **Single screen in a project with another design?** Warn that it creates inconsistency and ask how to proceed.

## Non-negotiable rules

The full set, with criteria, is in [references/checklist.md](references/checklist.md). These are the ones most
often broken:

**Nothing changes abruptly — no exceptions [MOT-12]**
- Whatever a user action shows, hides, adds, removes, swaps or resizes animates in **both directions**, with everything it
  pushes: active filters applied and cleared, selection bar, sections that expand, fields that depend on an option,
  errors and notices, table rows, a dialog that changes size, chips, sheets, menus, tooltips, toasts.
- Never toggle `hidden`, `display`, `innerHTML` or conditional rendering without the exit. Each kind of change has a ready
  recipe in [motion.md](references/motion.md) §0: read it for every interactive screen.
- Before delivering, with or without a browser, go through every control, list what it changes on screen and confirm the
  animation in and out. This rule never becomes a `deviation`.

**Color and tokens**
- Screens use semantic tokens only; no raw colors outside theme files [TOK-01]. Light, dark and system themes,
  no flash on load [TOK-07].
- Text ≥4.5:1, large text and control borders/focus ≥3:1 [TOK-03, TOK-04]. Status messages use a neutral
  surface with colored border, icon and text [TOK-05]. Color is never the only signal [TOK-06].

**Shell and layout**
- `100dvh` shell where only `main` scrolls [LAY-01]; sidebar 320/72px collapsing in 250ms, a drawer below
  1280px [LAY-02]; every navigation item has an icon on the left and, with a submenu, a chevron at the right end
  [LAY-11]; header 56px, footer 44px [LAY-03]; content max 1792px (1280 for reading) [LAY-04].
- Page header: h1 24/32 weight 600, subtitle 4px below, content 16px below, primary action on the right [LAY-05].
- Layout per width is decided in CSS before the first paint, never by JavaScript state; layout shift 0 [RSP-01].
  No horizontal page scroll at any width or at 200% zoom [RSP-02]. No holes: no empty area over 25% [RSP-05].

**Actions and forms**
- Every button has a 16px icon and a label (or an `aria-label`) [BTN-01]; targets ≥44px [BTN-02]; one primary
  per area [BTN-03]; icons never touch the border of their component, native select arrows included [SPC-03],
  and controls never sit glued to each other or to their label [SPC-04]; the icon matches the verb [BTN-06] and
  every icon represents the function of its control: Bell for notifications, Plus only to create [BTN-14]; loading
  replaces the icon with a spinner [BTN-07].
- Controls without permission stay visible and disabled with an accessible reason — never hidden, never
  `title` [LAY-06, MNU-02, TIP-02].
- Fields: visible label, 8px label→control, 16px between fields, 48px controls with 16px text, error below the
  field with `role="alert"` [FRM-01, FRM-02, FRM-04].

**Listings**
- Toolbar (search, filters, chips) and pagination live inside the table frame [LST-01, PAG-01]. Header 44px,
  rows 60px, cells 12px padding, vertically centered [LST-02]. Actions column last, 96px, centered,
  with an EllipsisVertical menu button in every row [LST-03].
- Fixed table layout with widths by content type; badges, dates, counters and short codes centered [LST-04, LST-05].
- Search debounced 350ms, filters in the URL [LST-08, LST-09]. Tables become lists by container width [LST-10].
- Changing page or filters keeps the current rows visible with a discreet progress indicator [PAG-03].

**Overlays**
- Sheets on the right, 640/768/896px, edge-to-edge header and footer with separators; "Back" text button on the
  left, actions on the right [OVL-01–OVL-03]. Dialogs 448/512/672px for confirmations and short forms [OVL-07, OVL-08].
- Open and close are animated in both directions, including ESC and outside click; overlays stay mounted until
  the exit animation ends; focus is trapped and returned [OVL-04–OVL-06].

**States, motion and writing**
- Known layouts load with skeletons that match the final size; spinners only for point actions [STA-01, STA-02].
- Business-rule blocks and missing permissions use the warning tone with cause and solution, without "Try
  again" [STA-06, STA-07]. Nothing flickers or jumps [STA-08, STA-09].
- Durations 150/200/250/700ms (counters 680ms); reduced motion turns every animation off [MOT-01, MOT-05].
- Labels are verb + object, sentence case, short: "Create project" / "Criar projeto", never "New project" /
  "Novo projeto"; the button of a destructive confirmation repeats the object ("Delete project" / "Excluir projeto",
  never "Delete" / "Excluir" alone); no "successfully" / "com sucesso"; tooltips instead of long text [TXT-01–TXT-05].

## Reference map

Read only what the task needs.

| Task | Read |
|---|---|
| Any screen in plain CSS and JavaScript, or a single HTML file | [component-parts.md](references/component-parts.md): what to copy whole instead of retyping |
| Any task | [workflows.md](references/workflows.md), then [checklist.md](references/checklist.md) at the end |
| Colors, brand palette, contrast | [color-system.md](references/color-system.md), [tokens.md](references/tokens.md) |
| Type, spacing, radii, shadows, layers, sizes | [tokens.md](references/tokens.md) |
| App shell, sidebar, header, footer, page header, theme | [layout-shell.md](references/layout-shell.md) |
| Breakpoints, container queries, layout without shifts | [responsive.md](references/responsive.md) |
| Buttons, text buttons, icon buttons, badges, cards | [actions.md](references/actions.md) |
| Forms and fields | [forms.md](references/forms.md) |
| Tables, filters, search, pagination | [listings.md](references/listings.md) |
| Sheets, dialogs, confirmations, menus, tooltips, toasts | [overlays.md](references/overlays.md) |
| Loading, empty, error, permission, business rules | [states-feedback.md](references/states-feedback.md) |
| Any screen that reacts to the user: filters, options, expand/collapse, tabs, lists | [motion.md](references/motion.md) |
| Charts, KPIs, counters | [data-viz.md](references/data-viz.md) |
| Labels, messages, dates, i18n | [content-writing.md](references/content-writing.md) |
| WCAG 2.2 AA details | [accessibility.md](references/accessibility.md) |
| Landing page | [landing.md](references/landing.md) |
| Sign-in, sign-up, password recovery | [access-screens.md](references/access-screens.md) |
| New project from scratch | [project-skeleton.md](references/project-skeleton.md) |
| Plain CSS setup and patterns | [implementation-css.md](references/implementation-css.md) |
| Tailwind CSS v4 setup and class recipes | [implementation-tailwind-v4.md](references/implementation-tailwind-v4.md) |
| Measuring in a browser | [browser-validation.md](references/browser-validation.md) |

## Scripts

All scripts are read-only unless an output folder is given, need Node.js 18+ and have no dependencies.

| Script | Purpose |
|---|---|
| [scripts/scan-project.mjs](scripts/scan-project.mjs) `<dir> [--json]` | Stack, design instructions, tokens, UI folder, raw colors, fonts, languages, precedence hint |
| [scripts/generate-palette.mjs](scripts/generate-palette.mjs) `[--brand <hex>] [--out <dir>]` | Light and dark roles from a brand color; writes `tokens.css`, `theme.tailwind.css`, `palette.json`, `contrast-report.md`; exits 1 if any pair fails |
| [scripts/check-contrast.mjs](scripts/check-contrast.mjs) `<file.css> [--map roles.json]` | Checks every contrast pair of an existing theme; exits 2 when it could check none |
| [scripts/check-screen.mjs](scripts/check-screen.mjs) `<file or folder>` | Without a browser: fails on `c-*` classes that no stylesheet defines; lists the lines that show, hide or remove something, for the motion inventory |
| [scripts/layout-probe.js](scripts/layout-probe.js) | Injected into a browser: overflow, targets, text size, contrast, CLS, tables, motion, abrupt changes, mutations, overlay exits |

## Assets

- [assets/tokens.css](assets/tokens.css) and [assets/theme.tailwind.css](assets/theme.tailwind.css) — the
  default palette and scales (regenerate with the palette script instead of editing colors by hand).
- [assets/base.css](assets/base.css) — base layer: body, focus ring, links, selection, skip link, reduced motion.
- [assets/components.css](assets/components.css) and [assets/components.js](assets/components.js) — every plain CSS and
  JavaScript recipe of the references, tested together. Copy them whole; do not retype them.
- [assets/palette.json](assets/palette.json) and [assets/contrast-report.md](assets/contrast-report.md) — default
  values and their contrast ratios.
- [assets/audit-report-template.md](assets/audit-report-template.md) — the structure of every audit report.

## Self-audit before finishing

Run [references/checklist.md](references/checklist.md) on everything created or changed. Mark each item `ok`,
`n/a` or `deviation` (with the reason and the user's approval). Do not declare the task done with an open item.
State which rules were not measured (no browser, no data) instead of assuming they pass.

## Output

- **Create / Apply:** what changed by layer with paths, checklist counts, deviations, what was not validated,
  and one question if a decision is pending. Never commit or push unless asked.
- **Code in the reply** (no project on disk): write out every interactive part the request names — row menus,
  toolbar, pagination, states — instead of describing it in prose or eliding it with "…"; shorten repeated rows,
  never controls. Show the values of the tokens you introduce (sizes, widths, breakpoints) at least once.
- **Names in the UI:** use the project's own product and company names. Never put this skill's name or its
  author's name in the user's interface (titles, footer, copyright, logo); without a known name use a neutral
  placeholder such as "Acme".
- **Audit:** the report from [assets/audit-report-template.md](assets/audit-report-template.md), ending with
  the question of whether to apply and from which layer.

## Examples

- "Create the projects listing page with filters" → Create: shell check, [listings.md](references/listings.md)
  recipe, skeleton rows, empty/no-results states, sheet for advanced filters, checklist.
- "Audite o layout desta tela" → Audit in Portuguese; UI findings quote the project's own UI text; no edits.
- "Apply crinevo-design to this app" → explicit request: scan, list conflicts, plan by layer, wait for approval.
- "Add a settings page" in a project with its own design guide → follow the project's design; apply only
  accessibility, states, writing and motion rules; suggest the rest.
