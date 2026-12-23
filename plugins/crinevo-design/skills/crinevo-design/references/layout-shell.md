# Layout shell

The frame of every signed-in screen: viewport shell, sidebar, header, footer, content widths, page header,
breadcrumb and theme. Read it before creating or auditing an authenticated screen; `responsive.md` lists what changes
per band.

## Contents

- Shell frame
- Sidebar
- Header
- Footer
- Content width and padding
- Page header
- Breadcrumb
- Theme
- Rules

## Shell frame

```
skip link (first focusable element, hidden until focused)
┌──────────────── .c-shell: height 100dvh, overflow hidden ────────────────┐
│ sidebar 320 / 72 │ header 56                                              │
│ (≥ 1280px)       │ global notice strip (optional)                         │
│                  │ main#main-content  ← the only element that scrolls     │
│                  │   content: max 1792 / 1280, padding 16 / 24, centered  │
├──────────────────┴────────────────────────────────────────────────────────┤
│ footer 44 (full width, below sidebar and content)                         │
└────────────────────────────────────────────────────────────────────────────┘
```

- Lock the frame to the viewport: `height: 100dvh; overflow: hidden`. The document never scrolls; `main` does [LAY-01].
- `main` carries `id="main-content"`, `tabindex="-1"`, `position: relative`, `min-height: 0`, `overflow-y: auto`. It is the skip-link
  target, so programmatic focus shows no outline [A11Y-03].
- Skip link: first focusable element, "Skip to content" (pt-BR "Pular para o conteúdo", es "Saltar al contenido"),
  fixed 12px from the top-left corner, z `--z-skip-link`, slides in on focus in 150ms (`.skip-link` in
  `assets/base.css`).
- Global notice strip (optional, for app-wide conditions such as "Read-only mode until the import finishes."): between
  header and `main`, outside the scroll area, full width of the content column. Padding 8px vertical, content padding
  horizontal; 14/20 text and 16px icon in the tone color; background `--color-status-surface`; border-bottom 1px in
  the tone's `-border` role [TOK-05]. Keep it mounted as an empty `role="status"` region (`sr-only`) so messages are
  announced; render it with the page when the condition is known at load, so it does not push content later.

```css
.c-shell { display: grid; grid-template: minmax(0, 1fr) auto / auto minmax(0, 1fr);
  height: 100dvh; overflow: hidden; background: var(--color-background); }
/* Column 2 on purpose: with the sidebar hidden below 1280px, auto-placement would put it in the auto track. */
.c-shell__column { grid-column: 2; display: flex; flex-direction: column; min-width: 0; min-height: 0; }
/* relative: without it, absolutely positioned children (.sr-only) stretch the document and add a second scrollbar. */
.c-main { position: relative; flex: 1; min-height: 0; overflow-y: auto; }
.c-main:focus, .c-main:focus-visible { outline: none; }
.c-content { width: 100%; max-width: var(--content-wide); margin-inline: auto; padding: var(--content-padding); }
.c-content[data-width="narrow"] { max-width: var(--content-narrow); }
.c-shell > .c-footer { grid-column: 1 / -1; }
```

```html
<div class="grid h-dvh grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] overflow-hidden bg-background">
  <aside class="…sidebar…"></aside>
  <div class="col-start-2 flex min-h-0 min-w-0 flex-col">
    <header class="…header…"></header>
    <main id="main-content" tabindex="-1" class="relative min-h-0 flex-1 overflow-y-auto focus:outline-none">
      <div class="mx-auto w-full max-w-(--content-wide) p-(--content-padding)">…</div>
    </main>
  </div>
  <footer class="col-span-full …footer…"></footer>
</div>
```

## Sidebar

**Use when** the app has more than one area. **Anatomy** (top to bottom): top area (logo + collapse button) ·
context switcher (optional: workspace, account) · `nav` with ungrouped items, then titled sections · account menu.

| Part | Measurement |
|---|---|
| Width | 320px expanded, 72px compact (`--shell-sidebar`, `--shell-sidebar-compact`); border-right 1px `--color-border-subtle` |
| Top area | 56px high, aligned with the header's bottom border; padding-inline 16; border-bottom 1px subtle; collapse button 44×44, icon 20 |
| Context switcher | 48px control; area padding 16 (12 compact); border-bottom 1px subtle |
| Navigation | padding 16px 12px; scrolls on its own; sections 16px apart, no separators; 4px between items |
| Section label | 12/16, 600, uppercase, letter-spacing 0.05em, `--color-text-secondary`, padding 0 12px 8px |
| Item | min-height 44, padding 8px 12px, gap 12, icon 20 on the left of every item, text 14/20 500, radius 8 |
| Item with a submenu | the same, plus a ChevronRight 16 at the right end, 12px from the edge like any icon [LAY-11] |
| Submenu items | indented 32px; icon 16 on the left, gap 8; 4px apart |
| Account menu | trigger area padding 12, border-top 1px subtle; menu 320px (max `calc(100vw - 32px)`), opens upward, offset 8 |

| State | Look |
|---|---|
| Default | text `--color-text-secondary`, no background |
| Hover | background `--color-surface`, text `--color-text` |
| Current page | background `--color-action`, text `--color-on-action`, `aria-current="page"` |
| Group holding the current page | background `--color-surface` + 3px inset left marker in `--color-accent` (≥ 3:1) |
| No permission | visible, opacity 50%, `aria-disabled="true"`, does not navigate, reason in its tooltip [LAY-06] |

**Behavior**

- Collapse and expand with the top-area button ("Collapse navigation" / "Expand navigation"). Width animates 250ms
  `--ease-emphasized`; the panel content fades in over 150ms after the switch; with reduced motion both are instant
  [LAY-02]. The sidebar width is the only layout property allowed to animate (exception to MOT-06): pause expensive
  re-measuring (charts, virtual lists) until `transitionend`.
- Persist the mode with `setSidebarMode('compact' | 'expanded')`; the head script applies it before the first paint as
  `data-sidebar="compact"` on `<html>` (see Theme) [LAY-07].
- Groups (items with a submenu): a button with `aria-expanded` and `aria-controls`: icon, label, then the chevron pushed
  to the right end; it points right when closed and rotates 90° in 200ms. One group open at a
  time; the group holding the current page opens on navigation. Content opens with `grid-template-rows: 0fr → 1fr` +
  opacity, 250ms `--ease-standard` [MOT-03]; closed content is `inert`; Esc inside a group closes it and focuses its button.
- Compact (72px): item and section labels become `sr-only` and chevrons hide; items center with no inline padding; each item shows its
  label in a tooltip on hover and focus, without delay [TIP-01]. A group button opens a popover to the right (offset
  12, collision padding 12) with the group title (14/600) and its children; choosing a child closes it. There
  `aria-expanded` and `aria-controls` refer to the popover, and the inline panel stays closed.
- Below 1280px the sidebar leaves the grid. A menu button (44×44, Menu 20, "Open navigation", `aria-expanded`) at the
  header's left opens a left drawer `--shell-drawer` = min(90vw, 320px): full height, shadow xl, slides in and out
  in 250ms `--ease-standard` over `--color-overlay`. Focus is trapped; Esc, the overlay and the X (44×44, 12px from
  the right, centered in the 56px top area) close it; following a link closes it; focus returns to the menu button. The drawer always uses the
  expanded layout. Overlay and panel share `--z-drawer`; the panel comes later in the DOM. Crossing 1280px while it
  is open closes it without animation (listen to `matchMedia('(min-width: 1280px)')`): the drawer is an overlay,
  the layout itself never depends on JavaScript state [RSP-01].
- Account menu: trigger with avatar 36, name 14/600, a 12px muted second line and chevron 16; the menu opens upward
  (side top, align start), radius 12, padding 8, sections titled 12/500 muted and separated by 1px subtle borders,
  items 44 [MNU-01].

```css
.c-sidebar { display: none; flex-direction: column; width: var(--shell-sidebar); min-height: 0;
  border-right: 1px solid var(--color-border-subtle); background: var(--color-background);
  transition: width var(--duration-layout) var(--ease-emphasized); }
@media (min-width: 1280px) {
  .c-sidebar { display: flex; } .c-icon-button.c-menu-button { display: none; }
  :root[data-sidebar="compact"] .c-sidebar { width: var(--shell-sidebar-compact); }  /* the drawer below stays expanded */
}
.c-nav { position: relative; flex: 1; min-height: 0; overflow: hidden auto; padding: 16px 12px; }
.c-nav__section { margin-top: 16px; }
.c-nav__label { padding: 0 12px 8px; font-size: 0.75rem; line-height: 1rem; font-weight: 600;
  letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-text-secondary); }
.c-nav__list { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.c-nav__item { display: flex; align-items: center; gap: 12px; min-height: var(--target-min); padding: 8px 12px;
  border-radius: var(--radius-control); font-size: 0.875rem; line-height: 1.25rem; font-weight: 500;
  color: var(--color-text-secondary); text-decoration: none; }
.c-nav__item:not([aria-disabled="true"], [aria-current="page"]):hover { background: var(--color-surface); color: var(--color-text); }
.c-nav__item[aria-current="page"] { background: var(--color-action); color: var(--color-on-action); }
.c-nav__item[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.c-nav__item > svg { flex-shrink: 0; width: 20px; height: 20px; }
button.c-nav__item { width: 100%; border: 0; background: none; font-family: inherit; text-align: left; cursor: pointer; }
.c-nav__item > .c-nav__chevron { width: 16px; height: 16px; margin-left: auto;
  transition: rotate var(--duration-state) var(--ease-standard); }
.c-nav__item[aria-expanded="true"] > .c-nav__chevron { rotate: 90deg; }
.c-nav__submenu { display: grid; gap: 4px; margin: 0; padding: 4px 0 0 32px; list-style: none; }
.c-nav__submenu .c-nav__item { gap: 8px; }
.c-nav__submenu .c-nav__item > svg { width: 16px; height: 16px; }
.c-nav__submenu .c-nav__item:focus-visible { outline-offset: -2px; }  /* the closing panel clips what leaves it */
.c-sidebar[data-switched] > * { animation: c-fade-in var(--duration-micro) var(--ease-out); }  /* set by the toggle, never on load */
```

```html
<li>
  <button class="c-nav__item" type="button" aria-expanded="false" aria-controls="nav-reports">
    <svg aria-hidden="true">…ChartLine…</svg>Reports<svg class="c-nav__chevron" aria-hidden="true">…ChevronRight…</svg></button>
  <div class="c-collapse" id="nav-reports" data-state="closed" inert><div><ul class="c-nav__submenu">…</ul></div></div>
</li>
```

```css
/* Tailwind v4: add once to the stylesheet */
@custom-variant sidebar-compact (&:where([data-sidebar=compact] *));
```

```html
<aside class="hidden w-(--shell-sidebar) flex-col border-r border-border-subtle bg-background transition-[width]
  duration-250 ease-emphasized xl:flex sidebar-compact:w-(--shell-sidebar-compact)">
<a class="flex min-h-11 items-center gap-3 rounded-control px-3 py-2 text-sm font-medium text-text-secondary
  hover:bg-surface hover:text-text aria-[current=page]:bg-action aria-[current=page]:text-on-action
  aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:hover:text-text-secondary">
<!-- With a submenu: icon size-5, label, chevron at the right end -->
<button class="flex min-h-11 w-full items-center gap-3 rounded-control px-3 py-2 text-left text-sm font-medium
  text-text-secondary hover:bg-surface hover:text-text" aria-expanded="false">
  <svg class="size-5 shrink-0" aria-hidden="true">…</svg><span class="min-w-0 flex-1">Reports</span>
  <svg class="size-4 shrink-0 transition-[rotate] duration-200 ease-standard in-aria-expanded:rotate-90" aria-hidden="true">…</svg></button>
```

## Header

**Anatomy**: start (menu button below 1280px; page context or breadcrumb, which below 640px is the link to the parent) · end, pushed right with
`margin-left: auto` (context controls, search, panel buttons, help, theme selector; groups may be split by a 1×20px
`--color-border-subtle` divider).

| Part | Measurement |
|---|---|
| Bar | 56px (`--shell-header`), border-bottom 1px subtle, background `--color-background`, z `--z-header`, gap 12 |
| Side padding | equal to the content padding: 16 below 768px, 24 from 768px [LAY-03] |
| End group | gap 8 (4 below 640px) |
| Icon button | 44×44, radius 8, icon 20 `--color-text-secondary`; hover and open: background surface, text `--color-text`; `aria-label` + tooltip |
| Search, ≥ 1536 / 1280–1535 | pill-shaped button 240 / 208px wide, 44 high, fully rounded, border 1px `--color-border`, background surface, padding 0 16, gap 8, Search 16, placeholder 14 secondary (truncated), shortcut hint at the end (⌘K on macOS, Ctrl K elsewhere) |
| Search, < 1280 | icon button with tooltip "Search (Ctrl K)"; the shortcut works at every width |
| Counter | 18px high, min-width 18, padding 0 4px, fully rounded, 12/18 600 `tabular-nums`, background `--color-accent`, text `--color-on-accent`, 2px `outline` in `--color-background` (not a shadow), pinned to the icon's top-right; above 99 shows "99+"; hidden at 0 [LAY-08] |
| Header panel, ≥ 768 | popover 480px (max `calc(100vw - 24px)`), max-height min(672px, available space), align end, offset 8, radius 12, border subtle, shadow lg |
| Header panel, < 768 | full-screen sheet from the right, 250ms [LAY-09] |
| Help panel (optional), ≥ 1024 | docked right under the header (top 56, bottom 0), 496 / 528 / 560px at 1024–1279 / 1280–1535 / ≥ 1536; border-left subtle, shadow xl, slides 250ms |

**Behavior**

- Icons follow the function table of `actions.md`: Bell for notifications, Search, CircleQuestionMark for help, Monitor,
  Sun or Moon for the theme [BTN-14].
- Search opens a dialog (672px) with a search field and grouped results; help opens the help panel, or a menu of links when
  there is no help content.
- Panel buttons (notifications, activity) use `aria-haspopup="dialog"` + `aria-expanded`. On open, focus
  moves to the panel title (`tabindex="-1"`); Esc, an outside click and the X (44×44, 8px from top and right) close
  it; focus returns to the button. Panel header: title 18/600, subtitle 14 secondary 4px below, padding 16 with 64px
  on the right to clear the X, border-bottom subtle; only the body scrolls (`overscroll-behavior: contain`) [LAY-09].
- The counter's number is part of the button's accessible name ("Notifications, 3 unread"); the badge is
  `aria-hidden`. Format numbers with `Intl.NumberFormat` [LAY-08].
- Help panel: no overlay, not modal; the page stays interactive and outside clicks do not close it; Esc closes it while
  focus is inside; its trigger shows the open state. Below 1024px it becomes a modal sheet from the right (100% below
  640px, 496px from 640px) with overlay and focus trap.

`.c-icon-button` comes from `actions.md`.

```css
.c-header { position: relative; z-index: var(--z-header); display: flex; align-items: center; gap: 12px;
  height: var(--shell-header); flex-shrink: 0; padding-inline: var(--content-padding);
  border-bottom: 1px solid var(--color-border-subtle); background: var(--color-background); }
.c-header__end { display: flex; align-items: center; gap: 8px; min-width: 0; margin-left: auto; }
.c-counter { position: absolute; top: 2px; left: 24px; min-width: 18px; height: 18px; padding-inline: 4px;
  border-radius: 9999px; background: var(--color-accent); color: var(--color-on-accent);
  outline: 2px solid var(--color-background); font-size: 0.75rem; line-height: 18px; font-weight: 600;
  font-variant-numeric: tabular-nums; text-align: center; transition: opacity var(--duration-micro) var(--ease-out); }
.c-counter[data-empty] { opacity: 0; }  /* at 0: keep the last number while it fades, never `hidden` [MOT-12] */
```

```html
<header class="relative z-(--z-header) flex h-(--shell-header) shrink-0 items-center gap-3 border-b
  border-border-subtle bg-background px-4 md:px-6">
<button class="relative inline-flex size-11 items-center justify-center rounded-control text-text-secondary
  hover:bg-surface hover:text-text aria-expanded:bg-surface aria-expanded:text-text">
```

## Footer

- Min-height 44 (`--shell-footer`); padding 12px 16px `calc(12px + env(safe-area-inset-bottom))`; border-top 1px
  subtle; background `--color-background`; 12/16 `--color-text-muted`, centered [LAY-03].
- Content: "© 2026 Company · All rights reserved." on one line. The footer is a size container
  (`container-type: inline-size`); below a 376px container the two parts stack on two lines and the `aria-hidden`
  "·" separator hides.

## Content width and padding

| Width | Max (includes padding) | Use for |
|---|---|---|
| Wide (default) | 1792px `--content-wide` | listings, dashboards, boards, operational screens |
| Narrow | 1280px `--content-narrow` | reading, linear settings pages, long single-column forms |

- Center with `margin-inline: auto`; padding `--content-padding` on all sides: 16 below 768px, 24 from 768px [LAY-04].
- 16px between page blocks (page header, toolbar, listing, sections) [SPC-01].
- Canvas-type editors may use the full width of `main`; they keep header and footer.

## Page header

**Use when**: every page (one `h1` per page). **Anatomy**: text block (`h1` + optional subtitle) · actions
(secondary first, primary last, on the right).

| Part | Measurement |
|---|---|
| `h1` | 24/32, 600, `--color-text` |
| Subtitle | 14/20, `--color-text-secondary`, 4px below the `h1`; says what the page is for |
| Content below | 16px from the header |
| Text ↔ actions | gap 16 in a row; stacked with gap 12 below 640px |
| Actions | gap 8; buttons 44px (md); primary filled with icon + verb + object ("Create project") [BTN-03] |

**States and behavior** [LAY-05, RSP-03]

- From 640px: one row; actions top-aligned at the right; they wrap under the text only when they do not fit.
- Below 640px: text, then actions in a full-width grid of 2 equal columns, or 1 when a label would wrap (button labels
  stay on one line). The primary keeps its text; secondary
  actions move into a "More actions" menu (EllipsisVertical 16). A single action spans both columns.

| en | pt-BR | es |
|---|---|---|
| Create project | Criar projeto | Crear proyecto |
| More actions | Mais ações | Más acciones |

```css
.c-page-header { display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px; }
.c-page-header h1 { margin: 0; font-size: 1.5rem; line-height: 2rem; font-weight: 600; }
.c-page-header p { margin: 4px 0 0; font-size: 0.875rem; line-height: 1.25rem; color: var(--color-text-secondary); }
.c-page-header__actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 156px), 1fr)); gap: 8px; width: 100%; }
.c-page-header__actions > :only-child { grid-column: 1 / -1; }
.c-page-header [data-secondary] { display: none; }   /* listed in "More actions" below 640px */
@media (min-width: 640px) {
  .c-page-header { flex-direction: row; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px; }
  .c-page-header__actions { display: flex; flex-wrap: wrap; width: auto; }
  .c-page-header [data-secondary] { display: inline-flex; }
  .c-page-header [data-more] { display: none; }
}
```

```html
<header class="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
  <div class="min-w-0">
    <h1 class="text-2xl font-semibold text-text">Projects</h1>
    <p class="mt-1 text-sm text-text-secondary">Create and organize the projects your team works on.</p>
  </div>
  <div class="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,156px),1fr))] gap-2 sm:flex sm:w-auto">
    <button class="hidden sm:inline-flex …">Import projects</button>
    <button class="inline-flex sm:hidden …">More actions</button>
    <button class="…">Create project</button>
  </div>
</header>
```

## Breadcrumb

- `nav aria-label="Breadcrumb"` › `ol`; 14px; links `--color-text-secondary`, min-height 44, hover `--color-text` with
  underline (offset 4); separators ChevronRight 16 `--color-text-muted`, `aria-hidden`; gap 4. The last item is
  `aria-current="page"` in `--color-text` and truncates with a tooltip (never `title`) [TIP-02].
- Below 640px the trail collapses to one link to the parent: ChevronLeft 16 + parent name, 14/500 ("‹ Projects").
  Every link keeps a 44px target [LAY-10].

```css
.c-breadcrumb ol, .c-breadcrumb li { display: flex; align-items: center; gap: 4px; min-width: 0; margin: 0; padding: 0; list-style: none; }
.c-breadcrumb a { display: inline-flex; align-items: center; min-width: var(--target-min); min-height: var(--target-min);
  color: var(--color-text-secondary); text-decoration: none; }
.c-breadcrumb a:hover { color: var(--color-text); text-decoration: underline; }
.c-breadcrumb svg { flex-shrink: 0; width: 16px; height: 16px; color: var(--color-text-muted); }
```

## Theme

| Item | Rule |
|---|---|
| Preferences | System (default), Light, Dark |
| Storage | cookies `theme` and `sidebar` (`path=/; max-age=31536000; samesite=lax`, so a server render can read them) mirrored in `localStorage` for static sites |
| Applying | the head script of [implementation-css.md](implementation-css.md) §2, the only version: after the `theme-color` metas and before the stylesheets it sets `light` or `dark` and the sidebar mode on `<html>` before the first paint; without JavaScript, `@media (prefers-color-scheme)` in the tokens covers System [TOK-07] [LAY-07] |
| Meta | `<meta name="color-scheme" content="light dark">`; two `theme-color` metas with `media="(prefers-color-scheme: …)"`, each set to that scheme's `--color-background` |
| System changes | while the preference is System, listen to `matchMedia('(prefers-color-scheme: dark)')` and swap the class |
| Changing | `setThemePreference('light' \| 'dark' \| 'system')` from that script; `assets/base.css` transitions body colors on theme changes, never on load (the class exists before the first paint) |

- Selector, cycle variant (header): icon button 44×44, icon 20 (Monitor for System, Sun, Moon); order System → Light →
  Dark; `aria-label` and tooltip "Theme: System. Switch to Light." (pt-BR "Tema: Sistema. Mudar para Claro.", es
  "Tema: Sistema. Cambiar a Claro.").
- Selector, menu variant (settings, auth and landing preferences): trigger 44; menu min-width 208, label "Theme"
  12/600 muted, three `menuitemradio` items 44px with icon 16 and a Check 16 in `--color-accent` on the selected one.

## Rules

| ID | Rule | Check |
|---|---|---|
| LAY-01 | Shell `100dvh`; only `main` scrolls | B: body `scrollHeight` = viewport height |
| LAY-02 | Sidebar 320/72px; collapse 250ms `(.22,1,.36,1)`; below 1280px a drawer `min(90vw, 320px)` | B |
| LAY-03 | Header 56px; footer 44px; side padding equal to the content's (16 < 768; 24 ≥ 768) | B |
| LAY-04 | Content max 1792 (default) or 1280 (reading, settings), centered | B |
| LAY-05 | Page header: `h1` 24/32 600, subtitle 4px below, content 16px below, actions right; stacks < 640 | B |
| LAY-06 | Navigation items without permission stay visible and disabled, with the reason | M |
| LAY-07 | Sidebar mode is persisted and applied before the first paint | B: reload at 1280px with compact stored → 72px in the first frame, CLS 0 |
| LAY-08 | Header counters 18px, 12/600 `tabular-nums`, capped at "99+", count in the button's accessible name | S/B |
| LAY-09 | Header panels: popover 480px ≥ 768, full-screen sheet < 768; focus to the title, back to the trigger | B |
| LAY-10 | Breadcrumb collapses to "‹ parent" below 640px; every link has a 44px target | B |
| LAY-11 | Every navigation item has an icon on the left; an item with a submenu also has ChevronRight 16 at the right end, 90° when open | S/B: first child of each item is an icon; the chevron ends 12px from the item's right edge |
