# Listings and pagination

The complete recipe for a listing screen: frame, toolbar, search, filters, table, columns, sorting, selection, row
actions, responsive list, loading and pagination. Read it before you build or audit any screen that lists records.

## Contents

- Recipe at a glance
- Frame and toolbar
- Search
- Table
- Columns: alignment and width
- Sorting and selection
- Clickable rows and row actions
- Responsive: fewer columns, then a list
- Dense data tables
- Loading, empty and error
- Pagination
- Accessibility
- CSS and Tailwind v4
- New rules in this file

## Recipe at a glance

1. Page header: h1, subtitle, actions on the right; the frame starts 16px below [LAY-05] (layout-shell.md).
2. Frame: radius 12, 1px `--color-border-subtle`, bg `--color-background`, clipped overflow [LST-01].
3. Toolbar **inside** the frame, at the top: search, quick filter, "Filters (N)", active filter chips [LST-01].
4. Optional sticky selection bar, then the table (or the list on narrow containers).
5. Pagination **inside** the frame, in its footer [PAG-01].

```html
<section class="c-listing" aria-labelledby="page-title">
  <div class="c-listing__toolbar">search · quick filter · Filters (N) · progress bar · sr-only status
    <div class="c-collapse" id="active-filters" data-state="closed" inert><div>
      <div class="c-chips"><div class="c-chips__list" id="chips">…</div><button class="c-action-link">Clear filters</button></div></div></div></div>
  <div class="c-collapse c-listing__selection" data-state="closed" inert><div><div class="c-selection">…</div></div></div>
  <div id="rows-box"><div id="rows">
    <table class="c-listing__table"><caption class="sr-only">Projects</caption>…</table>
    <ul class="c-listing__list">…</ul></div></div>
  <div class="c-pagination">items per page · navigation · total</div>
</section>
```

## Frame and toolbar

| Part | Value |
|---|---|
| Frame | radius 12, 1px `--color-border-subtle`, bg `--color-background`, `overflow: clip`, `container: listing / inline-size`, `isolation: isolate` |
| Toolbar | border-bottom 1px subtle; padding 12 (container < 640), 16 (≥ 640); `position: relative` |
| First row | grid `minmax(0,1fr) 208px auto`, gap 8: search · quick filter select (208) · "Filters (N)"; below 640: search on its own row |
| Controls | 48px high: search field, select, "Filters (N)" (secondary tone, Filter icon, min-height 48) |
| Chips row | margin-top 12, padding-top 12, border-top 1px subtle; flex-wrap, gap 8 |
| Chip | `<button>`, min-height 44, padding 0 12, radius 8, 1px `--color-border`, bg `--color-surface`, 14px, "Status: Active" + X 16, gap 8 |
| Clear filters | action link with X at the end of the chips row (`margin-left: auto`) [BTN-04] |

- Use `overflow: clip`, not `hidden`: `clip` does not create a scroll container, so the sticky selection bar keeps
  sticking to the page scroller while the corners stay clipped.
- Filters have visible labels inside the sheet, live in the URL and reset the page; chips are ≥ 44px and the row ends
  with "Clear filters" [LST-09]. The quick filter has `aria-label` and a first option that names the dimension
  ("All statuses" / "Todos os status" / "Todos los estados").
- "Filters (N)" counts the criteria set in the sheet (when it turns icon-only below 768px, the count becomes a counter
  badge and stays in the accessible name), reserves the width of its widest label (`min-width: 136px`) so the search field
  does not move when the count appears [MOT-12], has `aria-haspopup="dialog"` and opens a 640px sheet
  (`--sheet-sm`, overlays.md); closing it returns focus to the button [OVL-06].
- Each chip is named "Remove filter Status: Active" (pt-BR "Remover filtro Status: Ativo", es "Quitar filtro Estado:
  Activo"). After a removal, focus goes to the next chip, or to the search field when none remain. "Clear filters"
  (pt-BR "Limpar filtros", es "Limpiar filtros") resets criteria and search and focuses the search field.
- Optional, on a second row: a column chooser (Columns3, menu of checkboxes; the main and actions columns cannot be
  hidden) and a saved-views select.

**Motion [MOT-12].** Applying the first filter, removing one and "Clear filters" never make the listing jump, wherever the
filter came from (toolbar, sheet, a KPI card). The same goes for the selection bar and for the rows themselves:

```js
// chip(filter) returns the button with data-key · focusKey: the chip that takes the focus after a removal
async function renderFilters(filters, focusKey) {
  const region = document.getElementById('active-filters'), list = document.getElementById('chips');
  if (filters.length) {
    flip(list, () => list.replaceChildren(...filters.map(chip))); reveal(region, true);
    if (focusKey) list.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)?.focus();
    return;
  }
  if (region.contains(document.activeElement)) document.getElementById('search').focus({ preventScroll: true });
  if (await reveal(region, false)) list.replaceChildren(); // the chips stay while the row closes
}
heightTransition(document.getElementById('rows-box'), document.getElementById('rows')); // once: rows, empty and no-results states
// After replacing the rows: rows.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'cubic-bezier(0, 0, 0.2, 1)' }), unless motion is reduced
```

`reveal()` and `flip()`: [motion.md](motion.md) §5 and §9; `heightTransition()`: [implementation-css.md](implementation-css.md) §8.

## Search

- Debounce 350ms (±50) after the last keystroke; Enter applies at once and cancels the pending timer; nothing is
  scheduled during IME composition (`compositionstart` → `compositionend`), and Enter with `isComposing` is ignored;
  the value is trimmed; the state lives in the URL [LST-08].
- Never send the same normalized value twice (trailing spaces change nothing); an empty value removes the parameter.
- Field: 48px, Search icon 16, `type="search"` with the native cancel button hidden, clear button 44px that applies the
  empty value and returns focus [FRM-12]; `aria-label` and placeholder "Search projects" / "Buscar projetos" / "Buscar
  proyectos".
- Search, filter, sort and page-size changes go back to page 1 and rewrite the URL with history replace, without
  scrolling [LST-19].

## Table

| Part | Value |
|---|---|
| Header row | 44 (`--table-header`), bg `--color-surface`, 14/20 500 `--color-text-secondary`, border-bottom 1px subtle |
| Body row | 60 (`--table-row`), 1px `--color-border-subtle` dividers |
| Cell | padding 8/12, `vertical-align: middle`, 14/20 `--color-text` |
| Layout | `table-layout: fixed`; widths on the header cells (the fixed algorithm reads the first row) |
| Main cell | `<th scope="row">`: one link or button around name 14/20 600 + meta 12/16 secondary, gap 2, min-height 44, so the target covers the stack [BTN-02] |

- Header 44, rows 60, cells padded 12 horizontally and centered vertically, 1px subtle dividers [LST-02].
- `table-layout: fixed`, an elastic main column and widths by content type for the rest [LST-04].
- The main name never truncates (`overflow-wrap: anywhere`); meta and long single-line values truncate with an
  ellipsis and a tooltip with the full value (never `title`); an empty cell shows "—" in `--color-text-secondary`
  with a `.sr-only` "Not set" [LST-06] [TIP-02].
- No cell grows past 2 lines; free text clamps at 2 lines (`line-clamp: 2`) with the tooltip [LST-07].
- Tags stay on one line: as many badges as fit the column, at most 3, then a "+N" button on the same line whose tooltip
  or popover lists the rest ("2 more tags") [LST-15].
- Badges are pills with padding 2/6 [BTN-10]; numbers use `tabular-nums` [TYP-04]; dates are numeric through `Intl`
  (en-US 12/18/2026, pt-BR and es 18/12/2026); relative time only for recent events, with the full date in a tooltip.

## Columns: alignment and width

| Content | Horizontal alignment | Width |
|---|---|---|
| Selection | center | 60 |
| Main name + meta | left | elastic, at least 240 |
| Secondary text (email, owner, category) | left | 160–240, truncates |
| Free text (description, notes) | left | elastic or 240–320, max 2 lines |
| Status badge, short enum | center | longest label in every supported language: 96–128 |
| Fixed-format value (code, ID, document number) | center | fits the format |
| Date / date + time | center | 128 / 160 |
| Counter | center, `tabular-nums` | 96 |
| Amount with decimals | right, `tabular-nums` | fits the largest expected value |
| Actions | center | 96 |

- Center badges, dates, counters, fixed-format values and short enums; left-align free text; vertical alignment is
  always middle [LST-05]. Header cells follow their column's alignment.
- Size a status column for its longest label in all languages ("Archived" / "Arquivado" / "Archivado"), within 96–128.

## Sorting and selection

**Sorting**

- Put a `<button>` inside the `<th>`: min-height 44, gap 8, header text + icon 16. Active column: ArrowUp or
  ArrowDown in `--color-accent`; other sortable columns: ArrowUpDown in `--color-text-secondary` at 60% opacity. Only
  the active column carries `aria-sort="ascending|descending"` [LST-18] [LST-12].
- The button's name starts with its visible text and says what a click does ("Name, sort descending") [A11Y-04]; a click
  toggles the direction.

**Selection**

- Selection column 60 (padding-inline 8): a 16px checkbox inside a 44×44 `<label>`. Rows: "Select Project Alpha".
  Header: "Select all on this page", checked when every row on the page is selected, `indeterminate` when some are
  [LST-14].
- Selection bar, opened with `reveal()` from one selected row and closed with it at zero [MOT-12]: between toolbar and
  table, 8px inset from the frame edges, sticky (on the `.c-collapse`, local to the isolated frame), radius 12, 1px `--color-info-border`,
  bg `--color-background`, padding 12, `--shadow-sm`, gap 12. Content: ListChecks 20 in `--color-info`, "3 selected"
  (14/600, `role="status"`), "Select all 52 items" (ghost, sm) when the whole page is selected and more exist, then on
  the right a clear-selection icon button (X) and the bulk actions (sm; destructive in the danger tone).

## Clickable rows and row actions

- A row click opens the record only for a primary-button click without Ctrl, Meta, Shift or Alt, with no text
  selected, and not from an inner control (`a, button, input, select, textarea, label, summary, [role="button"],
  [role="checkbox"], [role="menuitem"], [contenteditable="true"], [data-row-interactive]`) [LST-13].
- The main cell holds a real link (record page) or button (sheet), so the row works from the keyboard and a
  Ctrl-click or Cmd-click opens a new tab natively; the row click is only a mouse shortcut [LST-17].
- Hover and `:focus-within`: bg `color-mix(in oklab, var(--color-surface) 50%, var(--color-background))`, pointer
  cursor; sticky cells use the same opaque color. Rows that cannot open get neither [LST-16].

```js
// row-click.js [LST-13]
export function onRowClick(event, open) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.target.closest('a, button, input, select, textarea, label, summary, [role="button"], [role="checkbox"], [role="menuitem"], [contenteditable="true"], [data-row-interactive]')) return;
  if (window.getSelection()?.toString()) return;
  open();
}
```

**Actions column**

- Always the last column, 96px, centered, border-left 1px subtle, padding-inline 16; header "Actions" / "Ações" /
  "Acciones" [LST-03].
- Trigger, the same in every row and listing even with a single action: icon-only button 44×44, radius 8, EllipsisVertical 20 `--color-text-secondary`, `data-row-interactive`,
  named "Actions for Project Alpha" / "Ações para Project Alpha" / "Acciones para Project Alpha" [BTN-09] [MNU-03].
- Menu: aligned to the trigger's end, offset 4, min-width 192, radius 12, 1px subtle, padding 6, `--shadow-xl`; items
  44px, icon 16, 14px; a separator before destructive items, which come last in danger [MNU-01]; unavailable items
  stay visible and disabled with the reason 12px below (max 224) [MNU-02].

## Responsive: fewer columns, then a list

- Decide with a container query on the frame, in CSS only (no JavaScript width checks, no layout shift) [LST-10]
  [RSP-01].
- Threshold for the table = sum of the fixed column widths + 240 (minimum main column). Give each optional column a
  priority and drop the lowest first; when only essential columns remain and the threshold is not met, switch to the
  list. Example: selection 60 + owner 160 (low priority) + status 112 + updated 128 + actions 96 → full table from
  796px, without owner from 636px, list below 636px.
- The numbers in the CSS below belong to that example: recompute them for your columns and override them in your own
  stylesheet, after `components.css`; with more than one column to drop, each level has its own query. Table from 712px:
  `@container listing (width < 712px) { .c-listing__table { display: none; } .c-listing__list { display: block; } .c-sort-by { display: flex; } }`.
- The list keeps every function of the table: below the threshold the toolbar shows "Sort by" (native select) and, with
  selection, "Select all on this page". The checkbox gets a −14px start margin, so its box lines up with the fields.
- The list lives inside the frame, between toolbar and pagination [LST-20]:

| Part | Value |
|---|---|
| List | `<ul>`, items divided by 1px `--color-border-subtle` |
| Item | padding 16; same click rules and hover as rows |
| Head row | flex, gap 12, centered: [checkbox in 44 label] · title (14/20 600, link or button, min-height 44, wraps) · badge · 44px menu |
| Fields | `<dl>` 12px below the head; 1 column, 2 columns from 480px of container; gap 12/16 |
| Label / value | `dt` 12/16 `--color-text-secondary`, `dd` 14/20 `--color-text`, `overflow-wrap: anywhere` |

## Dense data tables

- Only a table declared dense (reports, wide comparisons) may scroll horizontally, and only inside the frame; the page
  never scrolls sideways [LST-11] [RSP-02].
- Wrapper: `overflow-x: auto`, `role="region"`, `aria-label`, `tabindex="0"`, focus outline inset (offset −2px); the
  table's `min-width` is the sum of its column widths.
- The actions column sticks to the right (`position: sticky; right: 0`) with an opaque background (body
  `--color-background`, header `--color-surface`) and its left border; the hover color matches the row.
- Below 640px of container width dense tables switch to the list like any other.

## Loading, empty and error

- First load: the frame with the toolbar, the real header row and skeleton rows of 60px, as many as the last known
  count for this view or, without one, as fit the visible area (never more than the page size):
  main bar 14px high at 60% width plus meta bar 12px at 40%, badge pill 64×20, empty actions cell; bars radius 6,
  `--color-skeleton`, `aria-hidden="true"`; `aria-busy="true"` on the frame and a `.sr-only` status "Loading
  projects…" [STA-01] (states-feedback.md).
- Next page, new filter or search: keep the current rows; show a 2px `--color-accent` bar at 70% opacity along the
  bottom edge of the toolbar plus a `.sr-only` `role="status"` "Updating results…" / "Atualizando resultados…" /
  "Actualizando resultados…", with the delay and minimum of STA-03; never swap the table for a spinner [PAG-03].
- No data yet ("No projects yet" + create) differs from no results ("No results" + "Clear filters"); both render
  inside the frame in place of the table, and the toolbar stays while search or filters are active [STA-04].
- An error with data keeps the rows and adds an inline alert [STA-05]; errors without data and permission blocks:
  states-feedback.md.

## Pagination

| Part | Value |
|---|---|
| Footer | inside the frame, border-top 1px subtle, padding 12 (inline 12 / 16 like the toolbar), 14px `--color-text-secondary` |
| Page size | gap 12 [SPC-04]: `<label>` "Items per page" / "Itens por página" / "Elementos por página" + native select 88×44, 16px text, in the `.c-select` of forms.md: chevron 16, 12px from the right |
| Navigation | `<nav aria-label="Pagination">`: First, Previous, page input, "of N", Next, Last; gap 8; First and Last hide below a 352px container so the rest keeps its room |
| Buttons | 44×44, radius 8, 1px `--color-border`, icon 16 secondary (ChevronFirst, ChevronLeft, ChevronRight, ChevronLast); hover bg surface; disabled 50% |
| Page input | 56×44, centered, 16px, 1px `--color-border`, radius 8, `inputmode="numeric"`; "of 3" 8px after it |
| Total | "1–20 of 52 items" / "1–20 de 52 registros" / "1–20 de 52 registros"; `role="status"`, `aria-live="polite"`, `Intl` numbers, `tabular-nums` |

| Container width | Layout |
|---|---|
| < 640 | one column, centered: page size, navigation, total |
| 640–799 | two columns: page size left, total right; navigation on a second row spanning both, centered |
| ≥ 800 | `minmax(0,1fr) auto minmax(0,1fr)`: page size left, navigation centered, total right |

- Compose the footer as page size · navigation · total, the total announced politely [PAG-01]. Keep buttons 44×44
  (radius 8, gap 8), the page input 56×44, the size select 88×44, and switch layouts by container width [PAG-06].
- Sizes 10, 20, 50, 100; default 20; an unknown size falls back to 20 and an invalid page to 1. Keep `page` and
  `pageSize` in the URL (omit defaults), update it with history replace and never scroll the page [PAG-02].
- Changing pages keeps search, filters and sort; changing the size goes back to page 1 [LST-19].
- Page input: digits only; Enter goes to the page, clamped to 1…N; blur restores the current page.
- While the next page loads, mark the controls `aria-disabled="true"` and ignore activation (focus stays put); if the
  pressed button becomes disabled at a boundary (Next on the last page), move focus to the page input [PAG-07].
- A page beyond the last one (deleted records, edited URL) shows the last page and replaces the URL [PAG-04].
- Cursor-based APIs: First, Previous, Next only, no page input and no Last; the total becomes "20 items on this page" /
  "20 registros nesta página" / "20 registros en esta página" [PAG-05].
- Keep the footer with a single page; the size select and the total still inform.

## Accessibility

- A `<caption>` names the data (`.sr-only` allowed); `scope="col"` on header cells, `scope="row"` on the main cell;
  `aria-sort` on the sorted column [LST-12].
- Names on every control: row checkboxes, the master checkbox, sort buttons, row menus, chips, pagination buttons
  ("First page", "Previous page", "Next page", "Last page", "Current page").
- Live regions: total, selection count and update status. The list uses `ul`/`li` and `dl`/`dt`/`dd`.

## CSS and Tailwind v4

```css
.c-listing { container: listing / inline-size; isolation: isolate; min-width: 0;
  border: 1px solid var(--color-border-subtle); border-radius: var(--radius-surface);
  background: var(--color-background); overflow: clip; }
.c-listing__toolbar { position: relative; padding: 12px; border-bottom: 1px solid var(--color-border-subtle); }
.c-listing__toolbar-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
.c-listing__toolbar-row > :first-child { grid-column: 1 / -1; }
.c-chips { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px 16px; margin-top: 12px; padding-top: 12px;
  border-top: 1px solid var(--color-border-subtle); }
.c-chips > .c-action-link { flex-shrink: 0; }
.c-chips__list { position: relative; display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; }
.c-chip { display: inline-flex; align-items: center; gap: 8px; min-height: var(--target-min); padding: 0 12px; border: 1px solid var(--color-border);
  border-radius: var(--radius-control); background: var(--color-surface); color: var(--color-text); font-size: 0.875rem; cursor: pointer; }
.c-chip > svg { flex-shrink: 0; width: 16px; height: 16px; }
.c-listing__selection { position: sticky; top: 0; z-index: 1; }
.c-selection { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 8px; padding: 12px;
  border: 1px solid var(--color-info-border); border-radius: var(--radius-surface); background: var(--color-background); box-shadow: var(--shadow-sm); }
.c-sort { display: inline-flex; align-items: center; gap: 8px; min-height: var(--target-min); padding: 0; border: 0; background: none;
  color: inherit; font: inherit; cursor: pointer; }
.c-listing__progress { position: absolute; inset: auto 0 0; height: 2px; background: var(--color-accent);
  opacity: 0; transition: opacity var(--duration-micro) var(--ease-standard); }
.c-listing[data-updating] .c-listing__progress { opacity: 0.7; }
.c-listing__table { display: none; width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 0.875rem; line-height: 1.25rem; }
.c-listing__table thead { background: var(--color-surface); color: var(--color-text-secondary); }
.c-listing__table thead th { height: var(--table-header); padding: 0 12px; font-weight: 500; text-align: left;
  vertical-align: middle; border-bottom: 1px solid var(--color-border-subtle); }
.c-listing__table tbody tr { height: var(--table-row); }
.c-listing__table tbody tr + tr { border-top: 1px solid var(--color-border-subtle); }
.c-listing__table tbody :is(th, td) { padding: 8px 12px; vertical-align: middle; text-align: left; font-weight: 400; }
.c-listing__table [data-align="center"] { text-align: center; }
.c-listing__main { display: flex; flex-direction: column; justify-content: center; gap: 2px; width: 100%;
  min-height: var(--target-min); padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: left;
  text-decoration: none; cursor: pointer; }  /* the link or button around name and meta */
.c-listing__name { font-weight: 600; overflow-wrap: anywhere; }
.c-listing__meta { font-size: 0.75rem; line-height: 1rem; color: var(--color-text-secondary); }
.c-listing__table .c-listing__select { width: 60px; padding-inline: 8px; }
.c-listing__table .c-listing__actions { width: 96px; padding-inline: 16px; text-align: center; border-left: 1px solid var(--color-border-subtle); }
.c-listing__table tr[data-clickable] { cursor: pointer; }
.c-listing__table tr[data-clickable]:is(:hover, :focus-within) { background: color-mix(in oklab, var(--color-surface) 50%, var(--color-background)); }
.c-listing__list { margin: 0; padding: 0; list-style: none; }
.c-listing__item { padding: 16px; }
.c-listing__item + .c-listing__item { border-top: 1px solid var(--color-border-subtle); }
.c-listing__fields { display: grid; gap: 12px 16px; margin: 12px 0 0; }
.c-listing__fields dt { font-size: 0.75rem; line-height: 1rem; color: var(--color-text-secondary); }
.c-listing__fields dd { margin: 2px 0 0; overflow-wrap: anywhere; }
.c-pagination { display: grid; gap: 12px; align-items: center; justify-items: center; padding: 12px;
  border-top: 1px solid var(--color-border-subtle); color: var(--color-text-secondary); font-size: 0.875rem; }
.c-pagination nav { display: flex; align-items: center; gap: 8px; }
.c-pagination label { display: flex; align-items: center; gap: 12px; }
.c-pagination .c-select { width: 88px; }
.c-pagination .c-select > select { height: var(--target-min); }
@container listing (width < 352px) { .c-pagination [data-edge] { display: none; } }  /* First and Last */
@container listing (min-width: 480px) { .c-listing__fields { grid-template-columns: 1fr 1fr; } }
@container listing (min-width: 640px) {
  .c-listing__toolbar { padding: 16px; }
  .c-listing__toolbar-row { grid-template-columns: minmax(0, 1fr) 208px auto; }
  .c-listing__toolbar-row > :first-child { grid-column: auto; }
  .c-pagination { grid-template-columns: 1fr 1fr; padding-inline: 16px; }
  .c-pagination > :first-child { justify-self: start; }
  .c-pagination > :last-child { justify-self: end; }
  .c-pagination nav { order: 3; grid-column: 1 / -1; }
}
@container listing (min-width: 636px) { .c-listing__table { display: table; } .c-listing__list { display: none; } }
@container listing (width < 796px) { .c-listing__table [data-priority="low"] { display: none; } }
:root:has(.c-sidebar[data-switched]) .c-listing__table [data-priority] { animation: c-fade-in var(--duration-micro) var(--ease-out); }  /* [MOT-12] */
@container listing (min-width: 800px) {
  .c-pagination { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); }
  .c-pagination nav { order: 0; grid-column: auto; }
}
```

```text
frame:     @container/listing isolate min-w-0 overflow-clip rounded-surface border border-border-subtle bg-background
filters button: min-w-34 (reserves "Filters (N)")
toolbar:   relative border-b border-border-subtle p-3 @min-[640px]/listing:p-4
row 1:     grid grid-cols-[minmax(0,1fr)_auto] gap-2 @min-[640px]/listing:grid-cols-[minmax(0,1fr)_13rem_auto]
filters:   the .c-collapse of motion.md §5 > mt-3 flex items-start justify-between gap-x-4 gap-y-2 border-t border-border-subtle pt-3
chip:      inline-flex min-h-11 items-center gap-2 rounded-control border border-border bg-surface px-3 text-sm
progress:  pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-accent opacity-0 transition-opacity data-[on]:opacity-70
table:     hidden w-full table-fixed border-collapse text-sm @min-[636px]/listing:table
thead:     bg-surface text-text-secondary   th: h-11 px-3 font-medium align-middle border-b border-border-subtle
tbody:     divide-y divide-border-subtle    tr: h-15 hover:bg-surface/50 focus-within:bg-surface/50
td:        px-3 py-2 align-middle           actions: w-24 border-l border-border-subtle px-4 text-center
main cell: flex min-h-11 w-full flex-col justify-center gap-0.5 text-left   name: font-semibold   meta: text-xs text-text-secondary
low prio:  @max-[796px]/listing:hidden      list: @min-[636px]/listing:hidden divide-y divide-border-subtle
pagination: grid items-center gap-3 border-t border-border-subtle p-3 text-sm text-text-secondary
            @min-[640px]/listing:grid-cols-2 @min-[640px]/listing:px-4
            @min-[800px]/listing:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]
pager nav: flex items-center justify-center gap-2 @min-[640px]/listing:order-3 @min-[640px]/listing:col-span-2
           @min-[800px]/listing:order-none @min-[800px]/listing:col-span-1
page size: flex items-center gap-3 > relative w-22 > select h-11 w-full appearance-none pr-10 pl-3 text-base + chevron absolute right-3 size-4
page btn:  grid size-11 place-items-center rounded-control border border-border text-text-secondary
           hover:bg-surface aria-disabled:opacity-50
```

## New rules in this file

| ID | Rule | Verification |
|---|---|---|
| LST-14 | Selection column 60px with a 16px checkbox in a 44×44 label; indeterminate master; sticky selection bar with the count | B: column width 60, label 44×44, master `indeterminate` on partial selection |
| LST-15 | Tags on one line: at most 3, then a "+N" button listing the rest | B: ≤ 3 tag badges per cell, all with the same top |
| LST-16 | Clickable rows get the 50% surface background on hover and focus-within; sticky cells use the same opaque color | B: computed backgrounds equal on hover |
| LST-17 | The row's primary action is reachable by keyboard through a real link or button in the main cell | S: each clickable row contains an `a[href]` or `button` in its `th[scope=row]` |
| LST-18 | Sortable headers hold a button ≥ 44px with a 16px icon (active accent, inactive secondary 60%) | B: button height ≥ 44; `aria-sort` on one column only |
| LST-19 | Search, filter, sort and size changes reset to page 1 and use history replace without scrolling | B: history length unchanged, `scrollY` unchanged, `page` absent or 1 |
| LST-20 | Narrow list items: padding 16; head row title, badge, menu; `dl` 1 → 2 columns at 480px of container | B: item padding 16; `dl` columns at 479 and 480px |
| PAG-04 | An out-of-range page shows the last page and corrects the URL | B: `?page=999` ends on page N with `page=N` in the URL |
| PAG-05 | Cursor pagination has no Last button and no page input, and states the count on the page | S/B: 3 navigation buttons, no page input |
| PAG-06 | Pagination controls: buttons 44×44 radius 8 gap 8; page input 56×44; size select 88×44; layout by container width | B: computed sizes; one, two or three columns at 639/640/800px |
| PAG-07 | Navigating keeps keyboard focus: `aria-disabled` while loading; a button disabled at a boundary hands focus to the page input | B: after the last Next, `document.activeElement` is the page input |
