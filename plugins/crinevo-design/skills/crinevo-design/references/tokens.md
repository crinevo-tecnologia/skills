# Tokens

Every value the design system is built from: color roles, type scale, spacing, radii, shadows, layers, breakpoints,
layout sizes and control sizes. Read it before writing or auditing CSS. Color values and the palette generator are in
[color-system.md](color-system.md); durations and easings are in [motion.md](motion.md).

## Contents

1. Files and principles
2. Color roles
3. Typography
4. Spacing
5. Radii
6. Shadows
7. Layers (z-index)
8. Breakpoints
9. Layout sizes
10. Control and icon sizes
11. New rules in this file

## 1. Files and principles

| File | Contains |
|---|---|
| `assets/tokens.css` | all tokens as custom properties; light in `:root, .light`, dark in `.dark`, system theme via `prefers-color-scheme` |
| `assets/theme.tailwind.css` | the same tokens for Tailwind v4: `@theme static { --color-*: initial; … }`, `@custom-variant dark` |
| `assets/base.css` | base layer: body type 14/20, one focus outline, links, `::selection`, skip link, `.num`, reduced motion |

- Use only semantic tokens in screens and components; raw `#hex`, `rgb()`, `hsl()` and `oklch()` appear only in theme
  files [TOK-01].
- Define every color role in both themes [TOK-02]; regenerate colors with the script instead of editing them [TOK-12].
- Set `light` or `dark` on `<html>` before the first paint; "system" follows `prefers-color-scheme` [TOK-07].
- With Tailwind, `--color-*: initial` removes the default palette: `bg-white`, `text-gray-500` and `border-slate-200`
  do not exist. Do not add them back.
- Name tokens by role, never by hue: `--color-danger`, not `--color-red`.

## 2. Color roles

Values for both themes and their contrast ratios: [color-system.md](color-system.md).

| Token | Tailwind | Use for |
|---|---|---|
| `--color-background` | `bg-background` | page, `main`, sheets, dialogs, menus, popovers, tooltips, listing frames, cards, inputs |
| `--color-surface` | `bg-surface` | table header, tab list, row hover (50 % mix with background), highlighted menu item, secondary button, disabled field |
| `--color-skeleton` | `bg-skeleton` | skeleton blocks only |
| `--color-status-surface` | `bg-status-surface` | every status box (alert, banner, inline notice) and danger-tone buttons |
| `--color-text` | `text-text` | body text, titles, values, row titles |
| `--color-text-secondary` | `text-text-secondary` | subtitles, descriptions, meta, help text, table header text, empty cell `—` |
| `--color-text-muted` | `text-text-muted` | placeholders, inactive tabs, footer, chart axis labels; only on `background`, `surface`, `tint`, `panel` |
| `--color-border` | `border-border` | borders of controls (input, select, checkbox, outline button), dialogs, popovers, chart tooltips |
| `--color-border-subtle` | `border-border-subtle` | decorative lines: frames, row dividers, separators, header and footer edges, cards, menus, tooltips, gridlines |
| `--color-accent` | `text-accent` | links, text buttons, active icons, active sort icon, progress fills, refresh bar, main chart series, eyebrow |
| `--color-action` | `bg-action` | fill of the primary button, active navigation item, tab indicator, skip link |
| `--color-action-hover` | `hover:bg-action-hover` | hover of `action` fills |
| `--color-on-action` | `text-on-action` | text and icons on `action` fills |
| `--color-on-accent` | `text-on-accent` | text and icons on `accent` fills |
| `--color-focus` | `outline-focus` | the focus outline [A11Y-01] |
| `--color-info` · `warning` · `danger` · `success` | `text-warning` … | icon and text of a status; `danger` also for destructive text and invalid field borders |
| `--color-info-border` … `--color-success-border` | `border-warning-border` … | border of status boxes only (decorative) |
| `--color-overlay` · `--color-overlay-stacked` | `bg-overlay` | scrim under the first modal layer · under a stacked layer [OVL-11] |
| `--color-tint` (derived) | `bg-tint` | alternating landing sections, benefit band |
| `--color-panel` (derived) | `bg-panel` | neutral landing cards and badges |
| `--color-accent-soft` (derived) | `bg-accent-soft` | icon wells and accent badges on the landing page |
| `--color-selection` (derived) | — | `::selection` (accent at 28 %) |

- Show a status with a neutral `status-surface` fill and the tone only on border, icon and text; tint badges at 10 %
  (15 % only on `background`) [TOK-05].
- Keep text at ≥ 4.5:1 and text ≥ 24px (or ≥ 18.66px bold) at ≥ 3:1 [TOK-03]; keep control borders and focus at
  ≥ 3:1 [TOK-04]. Consequences: `border-subtle` (1.57:1) never outlines a control on its own, and `text-muted` never
  sits on `status-surface` (4.39:1); use `text-secondary` there.
- Pair every fill with its own foreground: `action` with `on-action`, `accent` with `on-accent` [TOK-08].
- Never let color carry meaning alone; add an icon or text [TOK-06].

## 3. Typography

| Token | Default | Use |
|---|---|---|
| `--font-sans` | Inter (variable), then `ui-sans-serif, system-ui` | the whole interface |
| `--font-display` | Sora, then Inter | landing `h1`, `h2`, price and plan name; sign-in hero and card titles |

Both fonts are SIL OFL 1.1 and loaded by the project (self-hosted or a framework font loader, `font-display: swap`);
the skill ships no font files. The display weights 650 and 750 need variable fonts; with static files use 600 and 700.

**Scale.** Each size has one line height. Tailwind v4's default `text-*` utilities already carry these pairs.

| Size / line | rem | Tailwind | Main use |
|---|---|---|---|
| 12 / 16 | 0.75 | `text-xs` | meta, help text, footer, badges, axis labels, control hints |
| 14 / 20 | 0.875 | `text-sm` | body default, table cells, buttons, labels, menus, tooltips, descriptions |
| 16 / 24 | 1 | `text-base` | inputs, selects, textareas, state panel titles, large buttons |
| 18 / 28 | 1.125 | `text-lg` | dialog title (line height 1.375), section and chart titles |
| 20 / 28 | 1.25 | `text-xl` | sheet title (line height 1.375) |
| 24 / 32 | 1.5 | `text-2xl` | page `h1` |
| 30 / 36 | 1.875 | `text-3xl` | KPI values |

**Usage map**

| Element | Size / line | Weight | Color |
|---|---|---|---|
| Body text, table cells, menu items, tooltips | 14/20 | 400 | `text` |
| Buttons, field labels, tabs, navigation items, table header | 14/20 | 500 | per component |
| Row title in a listing | 14/20 | 600 | `text` |
| Meta under a title (stack gap 2px) | 12/16 | 400 | `text-secondary` |
| Help text under a field | 12, line height 1.625 | 400 | `text-secondary` |
| Field error and warning text | 14/20 | 400 | `danger` · `warning` |
| Input, select, textarea value | 16/24 | 400 | `text`; placeholder `text-muted` |
| Navigation group label | 12/16, uppercase, letter-spacing 0.05em | 600 | `text-secondary` |
| Page `h1` + subtitle 4px below | 24/32 + 14/20 | 600 + 400 | `text` + `text-secondary` |
| Dialog title · sheet title | 18 · 20, line height 1.375 | 600 | `text` |
| Dialog and sheet description (8px below title) | 14, line height 1.625 | 400 | `text-secondary` |
| State panel title + description | 16/24 + 14/20 | 600 + 400 | `text` + `text-secondary` |
| KPI label · KPI value | 14/20 · 30/36 (letter-spacing −0.025em) | 500 · 600 | `text-secondary` · `text` |
| Footer | 12/16 | 400 | `text-muted` |

**Landing display**

| Element | Font | Size | Line height | Weight | Other |
|---|---|---|---|---|---|
| `h1` | display | `clamp(44px, 5.2vw, 72px)` | 1.09 | 750 | letter-spacing −0.03em; 2 lines, second highlighted |
| `h2` | display | `clamp(29px, 3vw, 43px)` | 1.19 | 650 | letter-spacing −0.02em |
| Eyebrow | sans | 12px | 16px | 700 | uppercase, letter-spacing 1.6px, `accent` |
| Lead | sans | 19px | 1.65 | 400 | max width 675px |
| Section description | sans | 16px | 1.8 | 400 | 20px below the `h2` |

- Use only the sizes 12/14/16/18/20/24/30 in the interface; display text adds the landing `h1`, `h2` and price
  clamps, the 19px lead and the sign-in hero clamp defined in [landing.md](landing.md) and
  [access-screens.md](access-screens.md) [TYP-01].
- Never set text below 12px, including badges, legends and landing labels [TYP-02].
- Use weights 400/500/600 in the interface; 650/750 only in display headings; 700 only in the landing eyebrow [TYP-03].
- Set `font-variant-numeric: tabular-nums` (`tabular-nums`, `.num`) on numbers in tables, KPIs, counters and
  pagination [TYP-04].
- Keep each size on its own line height; use 1.375 only for dialog and sheet titles, 1.625 only for descriptions,
  help text and prose, and the landing values only in the landing table above [TYP-05].
- Write font sizes in `rem` in code so the user's browser text size applies.

## 4. Spacing

Base unit 4px. Steps in use: 2, 4, 8, 12, 16, 20, 24, 32, 40, 64, 80 (the landing also uses 56). Every margin, padding
and gap is a multiple of 4; 2px only inside title/meta stacks [SPC-01]. With Tailwind's
default `--spacing: 0.25rem`, `gap-0.5` = 2px, `gap-2` = 8px, `p-5` = 20px, `py-20` = 80px.

| Gap | Tailwind | Where |
|---|---|---|
| 2 | `gap-0.5` | title → meta in a stack |
| 4 | `mt-1`, `p-1`, `gap-1` | `h1` → subtitle; tab list padding and gap; between navigation items; menu and popover offset |
| 8 | `gap-2` | label → control → help or error, stacked; between buttons and pagination controls; icon → text in buttons; dialog footer buttons; title → description in overlays |
| 12 | `gap-3` | label → field on the same line; header items; sheet footer actions; stacked page header (< 640); menu item icon → text; state panel icon → title |
| 16 | `gap-4`, `space-y-4` | page rhythm between blocks; between fields; page header → content; card and list item padding; page padding < 768 |
| 20 | `p-5`, `gap-5` | dialog padding; sheet body padding and gap between its blocks |
| 24 | `gap-6`, `p-6` | between form sections; page padding ≥ 768; state panel padding |
| 32 | `gap-8`, `p-8` | sign-in card padding; navigation group indent |
| 40 | `mb-10` | landing section header → content |
| 64 · 80 | `py-16` · `py-20` | landing section rhythm (768–999 · ≥ 1000); 56 below 768 |

- **Nothing sits glued to its neighbor** [SPC-04]. Side by side: at least 8px between two controls and 12px between a
  label and the field on its line (8 for a checkbox or radio). One above the other: the table above. Only the parts of a
  single component come closer, never under 4px: navigation items, tabs, segmented options. When the row does not fit,
  wrap it or drop a secondary part; do not shrink the gap.
- Use the gap the table gives for each relation; do not invent intermediate values [SPC-02].

## 5. Radii

| Token | px | Tailwind | Use |
|---|---|---|---|
| `--radius-badge` | 6 | `rounded-badge` | badges, skeleton blocks, keyboard keys |
| `--radius-control` | 8 | `rounded-control` | buttons, inputs, selects, icon buttons, tabs, menu items, select lists, tooltips |
| `--radius-surface` | 12 | `rounded-surface` | listing frames, cards, KPI cards, dialogs, menus, popovers, tab lists, state panels |
| `--radius-auth-card` | 16 | `rounded-auth-card` | sign-in card (≥ 640) |
| `--radius-feature` | 24 | `rounded-feature` | landing pricing card and final call-to-action card |
| none | 0 | `rounded-none` | sheets, drawers, header, footer, sidebar |
| full | 9999px | `rounded-full` | avatars, status dots, switch, progress tracks, counters, search pill, landing eyebrow pill |

- Use 8 on controls, 12 on surfaces, 0 on sheets, 16 and 24 only on the elements above [RAD-01].
- Use `rounded-full` only on the round or pill elements listed above [RAD-02].

## 6. Shadows

| Token | Value | Use |
|---|---|---|
| `--shadow-sm` | `0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)` | sticky selection bar |
| `--shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)` | popovers, tooltips, dialogs, chart tooltips |
| `--shadow-xl` | `0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)` | sheets, navigation drawer, menus |
| `--shadow-showcase` | `0 16px 56px -26px` text at 24 % | landing mockups and the pricing card |

- Put shadows only on floating layers as mapped above; cards, frames, header, inputs and buttons use borders, never
  shadows [TOK-10]. Tailwind's `shadow-sm`, `shadow-lg` and `shadow-xl` already equal these values.

## 7. Layers (z-index)

| Token | Value | Layer |
|---|---|---|
| `--z-header` | 40 | app header |
| `--z-drawer` | 200 | navigation drawer and its scrim (< 1280) |
| `--z-overlay` | 250 | scrim of sheets and dialogs |
| `--z-modal` | 251 | sheet and dialog panels |
| `--z-confirm` | 255 | stacked confirmation (scrim first, panel after it in DOM order) |
| `--z-popover` | 260 | popovers, menus, select lists; above confirmations, which may hold them |
| `--z-tooltip` | 270 | tooltips |
| `--z-toast` | 290 | toasts |
| `--z-hint` | 300 | control hints that must cover every layer |
| `--z-skip-link` | 500 | skip link |

- Use only these names: `z-index: var(--z-modal)` or `z-(--z-modal)`; no values between them such as 252
  [ZIX-01]. Inside a component that isolates its own stacking context (`isolation: isolate`), local 0, 1 and 10 are
  allowed (for example a tab indicator under its labels). Render floating layers in a portal at the end of `body`.

## 8. Breakpoints

| Name | Min width | Tailwind | Typical changes |
|---|---|---|---|
| sm | 640px | `sm:` | page header stops stacking; pagination leaves the single column |
| md | 768px | `md:` | content padding 16 → 24; header panels become 480px popovers; bar buttons show labels |
| lg | 1024px | `lg:` | sign-in hero (46 %) appears; docked help panel allowed |
| xl | 1280px | `xl:` | fixed sidebar (below it: drawer); pagination in one row; search pill 208px |
| 2xl | 1536px | `2xl:` | search pill 240px |

- Write media queries only at these five widths, mobile first (`min-width`); no `3xl` or custom breakpoints. The one
  exception is the landing's 1000px step for section rhythm and feature splits [TOK-09].
- Components that live in containers of varying width (listings, forms, cards) switch by container query at the
  thresholds of their recipes; see [responsive.md](responsive.md).

## 9. Layout sizes

| Token | Value | Use |
|---|---|---|
| `--shell-header` · `--shell-footer` | 56px · 44px | app header · app footer |
| `--shell-sidebar` · `--shell-sidebar-compact` | 320px · 72px | expanded · compact sidebar (≥ 1280) |
| `--shell-drawer` | `min(90vw, 320px)` | navigation drawer (< 1280) |
| `--content-wide` · `--content-narrow` | 1792px · 1280px | default content max width · reading and settings pages |
| `--content-padding` | 16px · 24px from 768 | side padding of content and header |
| `--sheet-sm` · `--sheet-md` · `--sheet-lg` | 640 · 768 · 896px | sheet widths (100 % below each) |
| `--dialog-sm` · `--dialog-md` · `--dialog-lg` | 448 · 512 · 672px | dialog widths, `calc(100% - 32px)` below |
| `--table-header` · `--table-row` | 44px · 60px | listing header row · body row |
| Actions column | 96px | last column of a listing [LST-03] |
| Popover · tooltip max · menu min | 288 · 320 · 192px | floating layers |

Use them as `max-w-(--sheet-md)`, `h-(--shell-header)` or `var(--content-wide)`.

## 10. Control and icon sizes

| Control | Size |
|---|---|
| Minimum target (`--target-min`) | 44 × 44px; 24 × 24px only for links in running text [BTN-02] |
| Button xs · sm · md · lg · xl | min height 44 · 44 · 44 · 48 · 56px; side padding 10 · 12 · 16 · 20 · 24px |
| Icon button, row menu trigger | 44 × 44px, radius 8 |
| Input, select (`--control-height`) | 48px, text 16px |
| Textarea | min height 96px |
| Switch | target 48 × 44px; track 44 × 24px; thumb 16px moving 20px |
| Checkbox, radio | 16px inside a 44px target |
| Navigation item, menu item, tab | min height 44px |
| Pagination button · page field | 44 × 44px · 56 × 44px |
| Counter badge | 18px, "99+" above 99 |

| Icon | Size |
|---|---|
| In buttons, menu items, inputs, badges, sort headers | 16px |
| In icon-only buttons, navigation items, row menu triggers | 20px |
| In state panels (loading, empty, error) | 32px |

- An icon never touches the border of its component [SPC-03]: it keeps the component's inline padding (12px in fields,
  selects, navigation and menu items, 8px at least in list options); icon-only buttons center it. Replace the arrow of a
  native select, which the browser draws against the edge (recipe in [forms.md](forms.md)).

## 11. New rules in this file

| ID | Rule | Verification |
|---|---|---|
| TOK-08 | Every `action` fill has `on-action` content and every `accent` fill has `on-accent` content; `accent` is for text, icons and indicators, `action` for primary fills and the active item | S: each `bg-action` element sets `text-on-action`; each `bg-accent` sets `text-on-accent` |
| TOK-09 | Media queries only at 640/768/1024/1280/1536 (`min-width`); 1000 only on the landing | S: every `@media` width value is in the set |
| TOK-10 | Shadows only on floating layers (sm selection bar; lg popover, tooltip, dialog; xl sheet, drawer, menu; showcase landing mockups and pricing card) | S: `box-shadow`/`shadow-*` found only on those components |
| TYP-05 | One line height per size (12/16, 14/20, 16/24, 18/28, 20/28, 24/32, 30/36); 1.375 only on overlay titles, 1.625 only on descriptions and help; landing values only on landing elements | S/B: computed line height matches the pair or the allowed exception |
| SPC-02 | Gaps follow the relation map (2 title/meta, 4 h1/subtitle, 8 label/control, 16 page rhythm and fields, 20 sheet body, 24 sections) | B: probe distances equal the map ±1px |
| SPC-03 | Icons keep the inline padding of their component, never touching its border; native select arrows are replaced | S: every single `<select>` has `appearance: none` and its own chevron; B: probe, icon ≥ 8px from the border |
| SPC-04 | Neighboring components keep a comfortable distance: ≥ 8px between controls side by side, 12px between a label and the field on its line; parts of one component ≥ 4px | B: probe; `gap()` |
| RAD-02 | `rounded-full` only on avatars, dots, switch, progress tracks, counters, search pill, eyebrow pill | S: 0 other elements with radius ≥ 9999px |
