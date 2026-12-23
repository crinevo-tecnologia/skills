# Ready-made components and parts

What to copy instead of retyping, and the small parts that complete the recipes of the other files: sidebar brand,
labels and account, navigation drawer, footer, toolbar and pagination controls, KPI row, toasts. Read it before writing
the first line of CSS or JavaScript of a screen.

## Contents

1. Copy, do not retype
2. Sidebar, drawer and footer
3. Listing controls
4. Indicators, sheets, menus, popovers and toasts

## 1. Copy, do not retype

[assets/components.css](../assets/components.css) and [assets/components.js](../assets/components.js) hold every plain CSS and
JavaScript recipe of these references, already together and tested as a set. They are generated from the references:
the references explain, the assets are what goes into the project.

- **Project with files:** copy `tokens.css` (or the generated palette), `base.css`, `components.css` and `components.js`, in
  this order, and import what you use. With Tailwind, use the class recipes and copy only `components.js`.
- **A single HTML file:** put the three stylesheets, whole, in one `<style>` and `components.js`, whole, at the top of an
  inline `<script type="module">` (it works from `file://`). Assemble the file with a command (`cat`), never by retyping or
  picking blocks: one missing block leaves a field or a dialog without style, and nobody notices without a browser.
- The pasted script declares its names (`menu`, `place`, `lock`, `scroller`…) at the top of the module. Put your code after it
  inside a block, `{ … }`, so that a name of yours cannot clash and stop the whole script.
- **Code answered in the chat, without files:** include only the recipes the piece uses, but each one whole (its CSS block, its
  function and its reduced-motion handling).
- Then write only the markup, the data and what is particular to the screen, with another prefix (`.app-*`). Change a
  recipe through tokens or a new rule after it, never inside the copy.
- Before delivering, run `node scripts/check-screen.mjs <file or folder>`: it fails when a `c-*` class has no rule and lists
  the lines that show, hide or remove something, which is the raw material of the motion inventory [MOT-12].

| In `components.js` | For |
|---|---|
| `overlay`, `menu`, `popover`, `tooltips`, `place`, `toast` | layers |
| `reveal`, `heightTransition`, `flip` | regions, swapped content, items of a group [MOT-12] |
| `sidebarToggle` | compact and expanded sidebar |
| `animateCounter`, `revealOnce` | numbers and charts |
| `onRowClick`, `delayedIndicator`, `prefersReducedMotion`, `motionMs` | row clicks, refresh indicator, reduced motion |

## 2. Sidebar, drawer and footer

```html
<aside class="c-sidebar">
  <div class="c-sidebar__top"><span class="c-brand"><span class="c-brand__mark" aria-hidden="true">A</span><span class="c-nav__text">Acme</span></span>
    <button class="c-icon-button" type="button" id="toggle-sidebar" aria-label="Collapse navigation">…PanelLeftClose…</button></div>
  <nav class="c-nav" aria-label="Main">
    <ul class="c-nav__list"><li><a class="c-nav__item" href="/projects" aria-current="page" data-tooltip="Projects" data-tooltip-compact>
      <svg aria-hidden="true">…</svg><span class="c-nav__text">Projects</span></a></li></ul></nav>
  <div class="c-sidebar__bottom"><button class="c-account" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Account: Ana Lima">
    <span class="c-avatar" aria-hidden="true">AL</span>
    <span class="c-nav__text"><strong>Ana Lima</strong><small>Administrator</small></span><svg aria-hidden="true">…ChevronsUpDown…</svg></button></div>
</aside>
```

- `data-tooltip-compact` shows the tooltip only while the sidebar is compact, to the right and without delay [LAY-02].
- `sidebarToggle($('toggle-sidebar'), sidebar, { collapse: 'Collapse navigation', expand: 'Expand navigation' })` does the switch
  of §2 of [layout-shell.md](layout-shell.md). Both icons are in the button, `data-for="expanded"` and `data-for="compact"`.
- The drawer closes at once when the window reaches 1280px:
  `matchMedia('(min-width: 1280px)').addEventListener('change', (e) => { if (e.matches) drawer.close({ instant: true }); })`.
- The drawer repeats the same content and always shows the labels:
  `<div class="c-overlay" data-kind="drawer" data-state="closed" hidden></div><section class="c-drawer" role="dialog" aria-modal="true" …>`,
  opened with `overlay()`.

```css
.c-sidebar__top { display: flex; flex-shrink: 0; align-items: center; justify-content: space-between; gap: 12px;
  height: var(--shell-header); padding-inline: 16px; border-bottom: 1px solid var(--color-border-subtle); }
.c-drawer > .c-sidebar__top { padding-right: 12px; }
.c-sidebar__top [data-for="compact"], :root[data-sidebar="compact"] .c-sidebar__top [data-for="expanded"] { display: none; }
:root[data-sidebar="compact"] .c-sidebar__top [data-for="compact"] { display: block; }
.c-brand { display: flex; align-items: center; gap: 12px; min-width: 0; font-weight: 600; white-space: nowrap; }
.c-brand__mark { display: grid; flex-shrink: 0; place-items: center; width: 32px; height: 32px; border-radius: var(--radius-control);
  background: var(--color-action); color: var(--color-on-action); }
.c-nav__text { min-width: 0; white-space: nowrap; }
.c-sidebar__bottom { flex-shrink: 0; padding: 12px; border-top: 1px solid var(--color-border-subtle); }
.c-account { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 52px; padding: 8px 12px; border: 0;
  border-radius: var(--radius-control); background: none; color: var(--color-text); font: 400 0.875rem/1.25rem var(--font-sans); text-align: left; cursor: pointer; }
.c-account:is(:hover, [aria-expanded="true"]) { background: var(--color-surface); }
.c-account strong, .c-account small { display: block; overflow: hidden; text-overflow: ellipsis; }
.c-account strong { font-weight: 600; }
.c-account small { font-size: 0.75rem; line-height: 1rem; color: var(--color-text-secondary); }
.c-account > svg { flex-shrink: 0; width: 16px; height: 16px; margin-left: auto; color: var(--color-text-secondary); }
.c-avatar { display: grid; flex-shrink: 0; place-items: center; width: 36px; height: 36px; border: 1px solid var(--color-border-subtle);
  border-radius: 9999px; background: var(--color-surface); font-size: 0.75rem; line-height: 1rem; font-weight: 600; }
@media (min-width: 1280px) {
  :root[data-sidebar="compact"] .c-sidebar :is(.c-nav__text, .c-nav__label) { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
    overflow: hidden; clip-path: inset(50%); }
  :root[data-sidebar="compact"] .c-sidebar :is(.c-brand, .c-nav__chevron, .c-account > svg) { display: none; }
  :root[data-sidebar="compact"] .c-sidebar__top { justify-content: center; padding-inline: 0; }
  :root[data-sidebar="compact"] .c-sidebar :is(.c-nav__item, .c-account) { justify-content: center; padding-inline: 0; }
}
.c-drawer { position: fixed; inset-block: 0; left: 0; z-index: var(--z-drawer); display: flex; flex-direction: column; width: var(--shell-drawer);
  height: 100dvh; background: var(--color-background); box-shadow: var(--shadow-xl); outline: none; }
.c-overlay[data-kind="drawer"] { z-index: var(--z-drawer); }
.c-drawer[data-state="open"] { animation: c-drawer-in var(--duration-layout) var(--ease-standard); }
.c-drawer[data-state="closed"] { animation: c-drawer-out var(--duration-layout) var(--ease-standard) forwards; }
@keyframes c-drawer-in { from { translate: -100% 0; } }  @keyframes c-drawer-out { to { translate: -100% 0; } }
.c-footer { container: footer / inline-size; min-height: var(--shell-footer); padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--color-border-subtle); background: var(--color-background); color: var(--color-text-muted);
  font-size: 0.75rem; line-height: 1rem; text-align: center; }
.c-footer > span { display: block; }
.c-footer > [aria-hidden] { display: none; }
@container footer (min-width: 376px) { .c-footer > span, .c-footer > [aria-hidden] { display: inline; } }
.c-breadcrumb__parent { display: inline-flex; align-items: center; gap: 4px; font-size: 0.875rem; font-weight: 500; }
.c-breadcrumb { font-size: 0.875rem; }
.c-breadcrumb ol { display: none; }
@media (min-width: 640px) { .c-breadcrumb ol { display: flex; } .c-breadcrumb a.c-breadcrumb__parent { display: none; } }
```

Footer: `<footer class="c-footer"><span>© 2026 Acme</span><span aria-hidden="true"> · </span><span>All rights reserved.</span></footer>`.
Breadcrumb: the `ol`, then `<a class="c-breadcrumb__parent" href="…">‹ Projects</a>` for narrow screens [LAY-10].

```js
// sidebar-toggle.js [LAY-02] [LAY-07]: needs setSidebarMode() of the head script
export function sidebarToggle(button, sidebar, { collapse, expand }) {
  const compact = () => document.documentElement.dataset.sidebar === 'compact';
  const name = () => { button.setAttribute('aria-label', compact() ? expand : collapse); button.dataset.tooltip = compact() ? expand : collapse; };
  let timer;
  button.addEventListener('click', () => {
    delete sidebar.dataset.switched; void sidebar.offsetWidth; sidebar.dataset.switched = ''; // the content fades in again each time
    clearTimeout(timer); timer = setTimeout(() => { delete sidebar.dataset.switched; }, 500);
    window.setSidebarMode(compact() ? 'expanded' : 'compact'); name();
  });
  name();
}
```

## 3. Listing controls

- Search: `.c-input-wrap` with the Search icon, the input (`placeholder` set) and the clear button after it, which shows and
  hides by itself.
- "Filters (N)": `<button class="c-button c-filter-button" data-tone="secondary" data-size="lg">` with icon,
  `<span class="c-filter-button__text">Filters (2)</span>` and `<span class="c-counter" aria-hidden="true">2</span>`; below 768px
  only the icon and the counter show, and the name stays in `aria-label` [RSP-04].
- "Sort by" (`.c-sort-by`) shows only in the list layout. Pagination buttons are `.c-icon-button` with `data-bordered`; the page
  input is `.c-input c-page-field`. Amounts take `data-align="right"`.
- Item of the narrow list: `<div class="c-listing__head">` with `.c-listing__main`, the badge and the menu button, then the `dl` [LST-20].
- Rows drawn again lose the focus: note the row key before, and focus the same control of that row (or the search) after.

```css
.c-input[type="search"]::-webkit-search-cancel-button { appearance: none; }
.c-input-wrap > .c-input[type="search"] { padding-right: 48px; }
.c-input-wrap > .c-icon-button > svg { width: 16px; height: 16px; }
.c-input-wrap > .c-icon-button { transition: opacity var(--duration-micro) var(--ease-out), visibility var(--duration-micro); }
.c-input-wrap > .c-input:placeholder-shown ~ .c-icon-button { opacity: 0; visibility: hidden; }
.c-button.c-filter-button { position: relative; width: 48px; min-width: 48px; padding-inline: 0; }
.c-filter-button__text { display: none; }
.c-filter-button > .c-counter { top: -6px; right: -6px; left: auto; }
@media (min-width: 768px) {
  .c-button.c-filter-button { width: auto; min-width: 136px; padding-inline: 16px; }
  .c-filter-button__text { display: inline; }
  .c-filter-button > .c-counter { display: none; }
}
.c-sort-by { display: flex; align-items: center; gap: 12px; margin-top: 8px; font-size: 0.875rem; font-weight: 500; }
.c-sort-by > .c-select { flex: 1; }
@container listing (min-width: 636px) { .c-sort-by { display: none; } }  /* the width where the table starts */
.c-sort > svg { flex-shrink: 0; width: 16px; height: 16px; color: var(--color-text-secondary); opacity: 0.6; }
[aria-sort] > .c-sort > svg { color: var(--color-accent); opacity: 1; }
.c-listing__table thead th[data-align="right"], .c-listing__table tbody td[data-align="right"] { text-align: right; }
.c-listing__head { display: flex; align-items: center; gap: 12px; }
.c-listing__head > .c-listing__main { flex: 1; width: auto; min-width: 0; }
.c-listing__head > .c-badge { flex-shrink: 0; }
.c-listing__item[data-clickable] { cursor: pointer; }
.c-listing__item[data-clickable]:is(:hover, :focus-within) { background: color-mix(in oklab, var(--color-surface) 50%, var(--color-background)); }
.c-listing .c-state { border: 0; border-radius: 0; }
.c-icon-button[data-bordered] { border: 1px solid var(--color-border); }
.c-icon-button[data-bordered] > svg { width: 16px; height: 16px; }
.c-icon-button[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.c-input.c-page-field { width: 56px; height: var(--target-min); padding: 0 4px; text-align: center; font-variant-numeric: tabular-nums; }
```

## 4. Indicators, sheets, menus, popovers and toasts

- **Skeletons** [STA-01]: a bar inside a box with the line height it replaces, so the swap moves nothing:
  `<span class="c-line"><span class="c-skeleton"></span></span>`; `data-line="meta"` for 12px text, `"kpi"` inside
  `.c-kpi__value`, `"badge"` for a status; `data-align="center"` or `"right"` as the column.
- **Form sections:** `.c-form__title` and `.c-form__text` in the header of a `.c-form__section`.
- **Line items** (products, contacts): `.c-items` around `.c-item`: the main field, two short ones and the remove button. They
  join and leave with `flip()`, with `heightTransition()` around `.c-items`; the total goes in `.c-items__total`.
- **Notifications:** `.c-news` (`ul`) with `.c-news__item` (`a` or `button`): icon, then a `span` with `strong` and `small`.

`<section class="c-kpis" aria-label="Indicators"><div class="c-kpis__row">` around the `.c-kpi` cards: 1, 2 or 4 columns, so four
cards never leave one alone on a line [RSP-05]. With three cards, set `data-columns="3"`.

```css
.c-kpis { container: kpis / inline-size; margin-bottom: 16px; }
.c-kpis__row { display: grid; gap: 16px; }
@container kpis (min-width: 448px) { .c-kpis__row { grid-template-columns: repeat(2, minmax(0, 1fr)); } .c-kpis__row[data-columns="3"] { grid-template-columns: minmax(0, 1fr); } }
@container kpis (min-width: 720px) { .c-kpis__row[data-columns="3"] { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@container kpis (min-width: 880px) { .c-kpis__row:not([data-columns]) { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.c-line { display: flex; align-items: center; height: 1.25rem; }
.c-line > .c-skeleton { width: 60%; height: 14px; }
.c-line[data-line="meta"] { height: 1rem; }
.c-line[data-line="meta"] > .c-skeleton { width: 40%; height: 12px; }
.c-line[data-line="kpi"] { width: 96px; height: 2.25rem; }
.c-line[data-line="kpi"] > .c-skeleton { width: 100%; height: 28px; }
.c-line[data-line="badge"] > .c-skeleton { width: 64px; height: 20px; border-radius: 9999px; }
.c-line[data-align="center"] { justify-content: center; }
.c-line[data-align="right"] { justify-content: flex-end; }
.c-form__title { margin: 0; font-size: 1rem; line-height: 1.5rem; font-weight: 600; }
.c-form__text { margin: 4px 0 0; font-size: 0.875rem; line-height: 1.25rem; color: var(--color-text-secondary); }
.c-items { position: relative; display: flex; flex-direction: column; gap: 16px; }
.c-item { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 44px; gap: 16px 12px; align-items: start; padding: 16px;
  border: 1px solid var(--color-border-subtle); border-radius: var(--radius-surface); background: var(--color-background); }
.c-item > :first-child { grid-column: 1 / -1; }
.c-item > .c-icon-button { margin-top: 34px; }  /* label 24 + gap 8 + 2: centered on the 48px field */
.c-item__value { display: flex; align-items: center; min-height: var(--control-height); font-weight: 600; font-variant-numeric: tabular-nums; }
@container form (min-width: 640px) {
  .c-item { grid-template-columns: minmax(0, 1fr) 112px 128px 44px; }
  .c-item > :first-child { grid-column: auto; }
}
.c-items__total { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
.c-news { margin: 0; padding: 0; list-style: none; }
.c-news__item { display: flex; align-items: flex-start; gap: 12px; width: 100%; min-height: 60px; padding: 12px 8px; border: 0; border-radius: var(--radius-control);
  background: none; color: var(--color-text); font: 400 0.875rem/1.25rem var(--font-sans); text-align: left; text-decoration: none; cursor: pointer; }
.c-news__item:hover { background: var(--color-surface); }
.c-news__item > svg { flex-shrink: 0; width: 20px; height: 20px; color: var(--color-text-secondary); }
.c-news__item strong, .c-news__item small { display: block; }
.c-news__item strong { font-weight: 600; }
.c-news__item small { margin-top: 2px; font-size: 0.75rem; line-height: 1rem; color: var(--color-text-secondary); }
.c-sheet__actions > :only-child { grid-column: 1 / -1; }
.c-menu__item > svg { flex-shrink: 0; width: 16px; height: 16px; }
.c-toast[data-tone="info"] { border-color: var(--color-info-border); }
.c-toast[data-tone="info"] > svg { color: var(--color-info); }
.c-toast[data-tone="warning"] { border-color: var(--color-warning-border); }
.c-toast[data-tone="warning"] > svg { color: var(--color-warning); }
.c-toast[data-tone="danger"] { border-color: var(--color-danger-border); }
.c-toast[data-tone="danger"] > svg { color: var(--color-danger); }
.c-toast > .c-icon-button > svg { width: 16px; height: 16px; }
/* Header panel (notifications) [LAY-09]: full screen on phones, popover from 768px */
.c-popover { position: fixed; inset: 0; z-index: var(--z-popover); display: flex; flex-direction: column; background: var(--color-background);
  padding-bottom: env(safe-area-inset-bottom); }
.c-popover[data-state="open"] { animation: c-sheet-in var(--duration-layout) var(--ease-standard); }
.c-popover[data-state="closed"] { animation: c-sheet-out var(--duration-layout) var(--ease-standard) forwards; }
.c-popover__header { position: relative; flex-shrink: 0; padding: 16px 64px 16px 16px; border-bottom: 1px solid var(--color-border-subtle); }
.c-popover__title { margin: 0; font-size: 1.125rem; line-height: 1.75rem; font-weight: 600; outline: none; }
.c-popover__header > p { margin: 4px 0 0; font-size: 0.875rem; color: var(--color-text-secondary); }
.c-popover__header > .c-icon-button { position: absolute; top: 8px; right: 8px; }
.c-popover__body { min-height: 0; padding: 8px; overflow-y: auto; overscroll-behavior: contain; }
@media (min-width: 768px) {
  .c-popover { inset: auto; width: min(480px, calc(100vw - 24px)); max-height: min(672px, calc(100dvh - 72px)); overflow: clip;
    border: 1px solid var(--color-border-subtle); border-radius: var(--radius-surface); box-shadow: var(--shadow-lg); transform-origin: top right; }
  .c-popover[data-state="open"] { animation: c-pop-in var(--duration-micro) var(--ease-out); }
  .c-popover[data-state="closed"] { animation: c-fade-out var(--duration-micro) var(--ease-out) forwards; }
}
```

```js
// popover.js: a panel that is not modal, such as notifications [LAY-09] [MOT-12]
// panel: <section class="c-popover" role="dialog" aria-labelledby="…" data-state="closed" hidden>, title with tabindex="-1"
export function popover(trigger, panel, { offset = 8, align = 'end' } = {}) {
  const wide = matchMedia('(min-width: 768px)');
  const position = () => { panel.style.left = panel.style.top = ''; if (wide.matches) place(panel, trigger, { offset, align }); };
  function set(open, refocus = true) {
    if (open === (panel.dataset.state === 'open')) return;
    trigger.setAttribute('aria-expanded', open); panel.dataset.state = open ? 'open' : 'closed'; panel.inert = !open;
    if (open) { panel.hidden = false; position(); panel.querySelector('[tabindex="-1"]')?.focus(); return; }
    if (refocus) trigger.focus({ preventScroll: true });
    Promise.allSettled(panel.getAnimations().map((a) => a.finished)).then(() => { if (panel.dataset.state === 'closed') panel.hidden = true; });
  }
  trigger.addEventListener('click', () => set(panel.dataset.state !== 'open'));
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); set(false); } });
  addEventListener('pointerdown', (e) => { if (!panel.contains(e.target) && !trigger.contains(e.target)) set(false, false); });
  addEventListener('resize', () => { if (!panel.hidden) position(); });
  return { open: () => set(true), close: () => set(false) };
}
```

```js
// toast.js: toast(stack, 'Project created.', { tone, icon, closeIcon, closeLabel }) [TST-01] [TST-03] [MOT-12]
// stack: <div class="c-toasts" role="status"></div>, empty in the page · icon and closeIcon: SVG strings from the project
export function toast(stack, text, { tone = 'success', icon = '', closeIcon = '×', closeLabel = 'Close', ms = 4000 } = {}) {
  const el = document.createElement('div');
  let timer, left = ms, since = 0;
  el.className = 'c-toast'; el.dataset.tone = tone; el.dataset.key = crypto.randomUUID?.() ?? String(Math.random());
  if (tone === 'danger') el.setAttribute('role', 'alert');
  el.innerHTML = `${icon}<p class="c-toast__text"></p><button class="c-icon-button" type="button">${closeIcon}</button>`;
  el.querySelector('p').textContent = text;
  const button = el.querySelector('button');
  button.setAttribute('aria-label', closeLabel);
  const run = () => { clearTimeout(timer); since = performance.now(); timer = setTimeout(close, left); };
  const pause = () => { clearTimeout(timer); left = Math.max(1000, left - (performance.now() - since)); };
  async function close() {
    if (el.dataset.state === 'closed') return;
    clearTimeout(timer); el.dataset.state = 'closed'; el.inert = true;
    await Promise.allSettled(el.getAnimations().map((animation) => animation.finished));
    flip(stack, () => el.remove()); // the ones below glide up
  }
  el.addEventListener('pointerenter', pause); el.addEventListener('pointerleave', run);
  el.addEventListener('focusin', pause); el.addEventListener('focusout', run);
  button.addEventListener('click', close);
  stack.append(el); run();
  return close;
}
```
