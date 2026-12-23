# Responsive behavior

Bands, test sizes and what changes in each band; when to use container queries or media queries; how to keep layout
stable from the first paint. Read it with `layout-shell.md` whenever a screen must work from 320px to 2560px.

## Contents

- Bands and test sizes
- What changes per band
- Container queries or media queries
- Layout before the first paint
- Composition without holes
- Reflow, zoom and overflow
- Touch and pointer
- Safe areas
- Rules

## Bands and test sizes

| Band | Width | Tailwind prefix | Shell |
|---|---|---|---|
| Phone | ≤ 639px | (none) | drawer navigation, padding 16, stacked page header |
| Large phone | 640–767px | `sm:` | drawer, padding 16 |
| Tablet | 768–1023px | `md:` | drawer, padding 24, header popovers |
| Small desktop | 1024–1279px | `lg:` | drawer, docked help panel |
| Desktop | 1280–1535px | `xl:` | sidebar 320/72, search 208 |
| Wide | ≥ 1536px | `2xl:` | sidebar 320/72, search 240 |

- Use only these breakpoints (640, 768, 1024, 1280, 1536), mobile first; no `3xl` alias [TOK-09]. Landing sections
  add one layout breakpoint at 1000px (`landing.md`).
- Test sizes: 2560×1440, 1920×1080, 1536×864, 1366×768, 1280×720; tablets 768×1024, 1024×768 and 820×1180;
  phones 360–430px wide (360×800, 390×844, 430×932); 200% zoom at 1280px (640 CSS px); reflow at 320 CSS px. Run
  each in light, dark and system themes.
- Usable content widths to design for (wide content, default padding):

| Viewport | Sidebar | Usable width |
|---|---|---|
| 1920 | expanded 320 | 1552px |
| 1366 | expanded 320 | 998px |
| 1280 | expanded 320 / compact 72 | 912px / 1160px |
| 1024 | drawer | 976px |
| 768 | drawer | 720px |
| 375 | drawer | 343px |

## What changes per band

| Element | ≤ 639 | 640–767 | 768–1023 | 1024–1279 | 1280–1535 | ≥ 1536 |
|---|---|---|---|---|---|---|
| Navigation | drawer | drawer | drawer | drawer | sidebar | sidebar |
| Content padding | 16 | 16 | 24 | 24 | 24 | 24 |
| Header search | icon | icon | icon | icon | field 208 | field 240 |
| Header panels | full-screen sheet | full-screen sheet | popover 480 | popover 480 | popover 480 | popover 480 |
| Help panel (optional) | modal sheet 100% | modal sheet 496 | modal sheet 496 | docked 496 | docked 528 | docked 560 |
| Breadcrumb | "‹ parent" | full trail | full trail | full trail | full trail | full trail |
| Page header | stacked, 2-column action grid, "More actions" | row | row | row | row | row |
| Toolbar secondary buttons | icon only | icon only | icon + text | icon + text | icon + text | icon + text |
| Dialogs | `calc(100% - 32px)` | own width (448 / 512 / 672), max `calc(100% - 32px)` | same | same | same | same |
| Sheets | 100% | 100% below their own width (640 / 768 / 896), that width above it | same | same | same | same |
| Footer | 2 lines below a 376px container | 1 line | 1 line | 1 line | 1 line | 1 line |

Driven by the component's container, not by the viewport:

| Component | Rule |
|---|---|
| Form grid | 1 column below a 640px container, 2 columns (gap 16) from 640px [FRM-08] |
| Listing | table from a 636px frame, list below it; low-priority columns hide below 796px [LST-10] |
| Pagination | 1 column below a 640px frame; 2 rows from 640px; `[1fr auto 1fr]` from 800px (`listings.md`) |
| Cards, KPI rows | `repeat(auto-fit, minmax(min(100%, 208px), 1fr))` or container steps; never fixed column counts per viewport |

- Toolbar buttons that turn icon-only below 768px keep an `aria-label` with the full text and show it in a tooltip on
  hover and focus [RSP-04]. Primary actions keep their text at every width.
- Sheets use `width: min(var(--sheet-md), 100%)`; dialogs use `width: min(var(--dialog-md), calc(100% - 32px))` and
  `max-height: calc(100dvh - 32px)` [OVL-01, OVL-07].

## Container queries or media queries

- **Media queries** only for the shell and page-level layout: navigation mode, content padding, header search, help
  panel docking, page header stacking, toolbar labels, dialog footer stacking, landing section grids [RSP-06].
- **Container queries** for every component that can live in areas of different widths: listing frames, forms, cards,
  KPI rows, sheet and dialog bodies, the footer text, landing mockups. A form inside a 640px sheet on a 1536px screen
  must lay out like a phone.
- Name containers when they nest (`container-name: listing`), so an inner query never reads the wrong ancestor.

```css
.panel { container: panel / inline-size; }
.panel__grid { display: grid; gap: 16px; }
@container panel (min-width: 640px) { .panel__grid { grid-template-columns: 1fr 1fr; } }
```

```html
<div class="@container">
  <div class="grid gap-4 @min-[40rem]:grid-cols-2">…</div>
</div>
```

## Layout before the first paint

- Server HTML and CSS decide every width-dependent layout. JavaScript never chooses a layout during the first render
  or hydration [RSP-01].
- Not allowed: `useMediaQuery`, `window.innerWidth` or `matchMedia` deciding which layout renders; "mounted" flags that
  swap layouts; reading `localStorage` in render to size things. Each of these paints one layout, then jumps.
- Allowed: reading the width at interaction time (when a panel opens, choose popover or sheet) and for behavior that
  does not move content.
- Render the same DOM in every band and switch with CSS (`display: none`, grid changes). When two presentations are
  needed (table and list), restyle one markup by container query or render both and hide one in CSS.
- Persisted preferences that change layout (sidebar mode, density) come from a cookie on the server or are applied by
  the head script as `data-*` on `<html>` before the first paint [LAY-07].
- Hydration must not change layout: the hydrated tree equals the server tree. `suppressHydrationWarning` only on
  `<html>` for the theme class.
- Reserve space for anything that loads later: images and mockups with `width`/`height` or `aspect-ratio`; skeletons
  with the final measurements [STA-01]; fonts with metric-adjusted fallbacks (`size-adjust`; `next/font` generates
  them).
- Target CLS 0, measured with a `PerformanceObserver` for `layout-shift` (`crinevoProbe.cls()`) at 375, 768 and
  1280px, on load and after interactions.

## Composition without holes

- No empty column or area wider than 25% of the usable width in any band [RSP-05].
- Typical fixes: put reading and settings pages on the 1280px narrow width instead of stretching a form; let grids
  fill with `auto-fit`; span a lone last item across the row; move a side panel under the content below 1024px
  instead of leaving its column empty; center empty states inside their frame.
- Check every band with the probe and a screenshot; the probe cannot judge intent, so review manually as well.

## Reflow, zoom and overflow

- No horizontal page scroll from 320px to 2560px nor at 200% zoom [RSP-02]; content reflows at 320 CSS px
  (1280px at 400%) without loss [A11Y-06].
- Only tables declared dense scroll horizontally, inside their frame, with the actions column sticky [LST-11].
- Give flex and grid children `min-width: 0`; break user content with `overflow-wrap: anywhere`; never set fixed widths
  wider than 320px on anything that is not inside a scroller.
- Font sizes in `rem`, so browser text scaling works; layout widths may stay in px.

## Touch and pointer

- No hover-only affordances: anything revealed on hover is also visible on `:focus-within` and always visible under
  `@media (hover: none)`; row action menus are always visible [RSP-07].
- Hover only repeats, with color or underline, what is already visible; a color that stays after a tap is acceptable.
- Targets ≥ 44×44px [BTN-02]; tooltips also open on focus and never hold information needed to finish a task.
- Every drag interaction has a single-pointer alternative (buttons, menus).
- Editable fields use 16px text, which also prevents automatic zoom on mobile browsers [FRM-02].

## Safe areas

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` [RSP-08].
- Pad edge-touching fixed elements with `env(safe-area-inset-*)`: footer `padding-bottom: calc(12px +
  env(safe-area-inset-bottom))`; drawer `padding-left: env(safe-area-inset-left)`; sheets top and bottom; sticky
  landing header `padding-inline: max(16px, env(safe-area-inset-left))`; toasts `top: max(12px,
  env(safe-area-inset-top))`.
- Full-height frames, sheets and drawers use `100dvh`, never `100vh`.

## Rules

| ID | Rule | Check |
|---|---|---|
| RSP-01 | Width decisions only in CSS (media or container queries); no layout from JS state on the first render | S/B: CLS = 0 at 375/768/1280 |
| RSP-02 | No horizontal page scroll in any band (320–2560) nor at 200% zoom | B |
| RSP-03 | Below 640px: secondary page-header actions go into "More actions"; the primary keeps its text; 2 actions in a 2-column grid | B/M |
| RSP-04 | Below 768px: secondary toolbar buttons turn icon-only, with `aria-label` and tooltip | B/M |
| RSP-05 | No empty column or area wider than 25% of the usable width in any band | B: probe + M |
| RSP-06 | Components adapt with container queries; media queries only for the shell and page-level layout | S: no width `@media` in component styles besides the page-level list above |
| RSP-07 | No hover-only affordances | B: with `(hover: none)` emulated, every action is visible and reachable |
| RSP-08 | Safe areas respected | S: `viewport-fit=cover` and `env(safe-area-inset-*)` on fixed edges; B: at 390×844 no control under the notch or home indicator |
