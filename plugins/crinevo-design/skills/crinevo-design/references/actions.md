# Actions, badges and cards

Buttons, text buttons, icon-only buttons, action groups, badges, cards and keyboard keys. Read it before you add,
restyle or audit anything clickable, any status label or any card container.

## Contents

- Button
- Text button (action link)
- Icon-only button
- Action groups and "More actions"
- Badges
- Cards
- Keyboard keys
- New rules in this file

## Button

**Use when** the user triggers an operation (save, create, delete, open a sheet). Going to another page is a link
(`<a>`), styled as a button only when it is the primary call to action of its area.

**Anatomy:** `<button>` → icon (16px, `aria-hidden="true"`, left by default; after the label when it points onward:
ArrowRight in "Next" or "Start free trial", ExternalLink, disclosure chevrons) → label (verb + object, see content-writing.md).

- Give every button an icon and a visible label; a button without visible text has an `aria-label` [BTN-01].
- Keep every target at least 44×44px; only buttons inside running text may go down to 24px [BTN-02].
- Keep the label on one line: give the button room, stack the group or shorten the text before letting it wrap.
- Use one filled `action` button per area: page header, card, toolbar, sheet footer, dialog footer [BTN-03].
- Pick the icon that repeats the verb: Trash2 for delete, ArrowLeft for back, X for cancel [BTN-06].

**Measurements**

| Size | Min height | Padding block / inline | Text | Min width | Typical use |
|---|---|---|---|---|---|
| xs | 44 | 8 / 10 | 12/16 | 44 | dense toolbars, inline in cards |
| sm | 44 | 8 / 12 | 14/20 | 44 | toolbars, selection bars |
| md (default) | 44 | 8 / 16 | 14/20 | — | page header, sheet and dialog actions |
| lg | 48 | 8 / 20 | 16/24 | — | next to 48px fields, sign-in forms |
| xl | 56 | 14 / 24 | 16/24 | — | standalone calls to action |

The heights include the border: a taller block padding would push lg to 50px, 2px off the 48px field beside it.
All sizes: `inline-flex`, centered, gap 8, weight 500, radius 8 (`--radius-control`), 1px border (transparent when the
tone has none, so every tone has the same height), icon 16, color/background/border transition 200ms
(`--duration-state`, `--ease-out`).

**Variants and tones**

| Variant · tone | Rest | Hover |
|---|---|---|
| filled · action | bg `--color-action`, text `--color-on-action` | bg `--color-action-hover` |
| filled · secondary | bg `--color-surface`, border `--color-border`, text `--color-text` | bg `--color-border-subtle` |
| filled · danger | bg `--color-status-surface`, border and text `--color-danger` | bg `--color-surface` |
| filled · success | bg `--color-status-surface`, border and text `--color-success` | bg `--color-surface` |
| outline · action | transparent, border and text `--color-accent` | bg `--color-action`, text `--color-on-action` |
| outline · secondary | transparent, border `--color-border`, text `--color-text` | bg `--color-surface` |
| ghost · action / secondary | transparent, text `--color-accent` / `--color-text-secondary` | bg `--color-surface` |
| soft · action | bg accent at 10%, text `--color-accent`; on `--color-background` | 15% (pressed 20%) |
| text | see Text button | underline |

- **action** is the single primary; **secondary** is every other button beside it (Cancel, Export).
- **danger** confirms destructive operations and never uses the filled action color; **success** is for positive state
  changes (Activate, Approve). Their hover background, `--color-surface`, sits between `--color-background` and
  `--color-status-surface` in lightness, so the text stays ≥ 4.5:1 [TOK-03].
- **outline**, **ghost** and **soft** are low-emphasis actions inside cards, panels and empty states.

**States**

- Focus: the global `:focus-visible` outline, 2px `--color-focus`, offset 2 [A11Y-01].
- Disabled: opacity 50%, `cursor: not-allowed`, no hover change [BTN-05]. When the reason is not obvious, keep the
  button focusable with `aria-disabled="true"`, ignore activation, and point `aria-describedby` at the reason, shown
  as text near the control or in a control hint (overlays.md). Never use the `title` attribute [BTN-08] [TIP-02].
- Busy: a rotating spinner (LoaderCircle) replaces the icon, the label becomes the gerund with a typographic
  ellipsis (en "Saving…" / pt-BR "Salvando…" / es "Guardando…") and the button is disabled until the request
  settles [BTN-07]. Prefer `aria-disabled="true"` over `disabled` here so keyboard focus stays on the button; set a
  `min-width` that fits the longer label so neighbors do not move.

**Behavior**

- `type="button"` unless it submits its form. Enter and Space activate it natively.
- Toggle buttons expose `aria-pressed`; menu triggers `aria-haspopup="menu"` + `aria-expanded`; sheet and dialog
  triggers `aria-haspopup="dialog"`.
- A trigger that must load data before its dialog opens shows the spinner in the icon slot and `aria-busy="true"`
  [OVL-12].
- Reduced motion: the spinner stops (base.css); the label still says "Saving…" [MOT-05].

**Icons by verb** [BTN-06]

| Verb (en / pt-BR / es) | Icon |
|---|---|
| Create, Add / Criar, Adicionar / Crear, Agregar | Plus |
| Change, Edit / Alterar, Editar / Cambiar, Editar | Pencil |
| Save / Salvar / Guardar | Save |
| Delete, Discard changes / Excluir, Descartar alterações / Eliminar, Descartar cambios | Trash2 |
| Remove, unlink / Remover / Quitar | CircleMinus |
| Back / Voltar / Volver | ArrowLeft |
| Cancel, Close / Cancelar, Fechar / Cancelar, Cerrar | X |
| Confirm, Apply / Confirmar, Aplicar / Confirmar, Aplicar | Check |
| Try again / Tentar novamente / Intentar de nuevo | RefreshCw |
| Filters, More actions | Filter, EllipsisVertical |

**Icons by function** [BTN-14]. Every icon says what its control does or where it leads, not only in buttons:

| Function | Icon | Function | Icon |
|---|---|---|---|
| Notifications | Bell | Row actions, More actions | EllipsisVertical |
| Search | Search | Filters | Filter |
| Settings | Settings | Help | CircleQuestionMark |
| Account | CircleUser | Sign out | LogOut |
| Language | Languages | Theme | Monitor, Sun, Moon |
| Open navigation | Menu | Collapse, expand sidebar | PanelLeftClose, PanelLeftOpen |
| Import, Export | Upload, Download | Copy | Copy |
| History | History | Opens a new tab | ExternalLink |

- One meaning per icon and one icon per meaning across the product: Plus only creates or adds, never a stand-in.
- Navigation icons depict the area (a folder for projects, a chart for reports); no two items share one.
- Copy the drawings from the project's icon package or from lucide.dev (ISC license). Without either, draw simple 24×24
  strokes and list them in the report as provisional.
- No icon fits? Use a text label alone in the control and say so in the report; do not pick an unrelated one. Names are
  Lucide's; with another set, take the equivalent drawing.

**CSS**

```css
.c-button {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: var(--target-min); padding: 8px 16px;
  border: 1px solid transparent; border-radius: var(--radius-control);
  font: 500 0.875rem/1.25rem var(--font-sans); text-decoration: none; white-space: nowrap; cursor: pointer;
  transition-property: color, background-color, border-color;
  transition-duration: var(--duration-state); transition-timing-function: var(--ease-out);
}
.c-button > svg { width: 16px; height: 16px; flex-shrink: 0; }
.c-button[data-size="xs"] { min-width: 44px; padding-inline: 10px; font-size: 0.75rem; line-height: 1rem; }
.c-button[data-size="sm"] { min-width: 44px; padding-inline: 12px; }
.c-button[data-size="lg"] { min-height: 48px; padding: 8px 20px; font-size: 1rem; line-height: 1.5rem; }
.c-button[data-size="xl"] { min-height: 56px; padding: 14px 24px; font-size: 1rem; line-height: 1.5rem; }
.c-button[data-tone="action"] { background: var(--color-action); color: var(--color-on-action); }
.c-button[data-tone="secondary"] { background: var(--color-surface); border-color: var(--color-border); color: var(--color-text); }
.c-button[data-tone="danger"] { background: var(--color-status-surface); border-color: var(--color-danger); color: var(--color-danger); }
.c-button[data-tone="success"] { background: var(--color-status-surface); border-color: var(--color-success); color: var(--color-success); }
.c-button[data-variant="outline"] { background: transparent; border-color: var(--color-border); color: var(--color-text); }
.c-button[data-variant="outline"]:hover:not(:disabled, [aria-disabled="true"]) { background: var(--color-surface); }
.c-button[data-tone="action"]:hover:not(:disabled, [aria-disabled="true"]) { background: var(--color-action-hover); }
.c-button[data-tone="secondary"]:hover:not(:disabled, [aria-disabled="true"]) { background: var(--color-border-subtle); }
.c-button[data-tone="danger"]:hover:not(:disabled, [aria-disabled="true"]) { background: var(--color-surface); }
.c-button:is(:disabled, [aria-disabled="true"]) { opacity: 0.5; cursor: not-allowed; }
.c-spinner { animation: c-spin 1s linear infinite; }
@keyframes c-spin { to { transform: rotate(360deg); } }
```

**Tailwind v4**

```text
base (md):
inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-transparent px-4 py-2
text-sm font-medium transition-colors duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-50
aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0
action:    bg-action text-on-action not-aria-disabled:enabled:hover:bg-action-hover
secondary: border-border bg-surface text-text not-aria-disabled:enabled:hover:bg-border-subtle
danger:    border-danger bg-status-surface text-danger not-aria-disabled:enabled:hover:bg-surface
outline:   border-accent bg-transparent text-accent not-aria-disabled:enabled:hover:bg-action
           not-aria-disabled:enabled:hover:text-on-action
ghost:     bg-transparent text-accent not-aria-disabled:enabled:hover:bg-surface
soft:      bg-accent/10 text-accent not-aria-disabled:enabled:hover:bg-accent/15 not-aria-disabled:enabled:active:bg-accent/20
busy icon: size-4 animate-spin (replaces the regular icon)
```

## Text button (action link)

**Use when** an action needs less weight than a button: "Back" in sheet footers, "Clear filters", "View all", inline
card actions. Links inside running text are plain `<a>` elements (base.css), not this recipe.

| Property | Value |
|---|---|
| Height | min 44, no inline padding, no background |
| Content | icon 16 + label, gap 8 |
| Text | 14/20, 500, `--color-accent`; destructive: `--color-danger` |
| Hover | underline, `text-underline-offset: 4px` |
| Focus | outline 2px `--color-focus`, offset 4 because the link has no padding [A11Y-01] |
| Disabled | opacity 50%, no underline |

- Keep it 44px high, without inline padding, in accent, underlined on hover, with a 16px icon [BTN-04].

```css
.c-action-link {
  display: inline-flex; align-items: center; gap: 8px; min-height: var(--target-min);
  padding: 0; border: 0; background: none; color: var(--color-accent);
  font: 500 0.875rem/1.25rem var(--font-sans); text-underline-offset: 4px; cursor: pointer;
}
.c-action-link:hover:not(:disabled) { text-decoration: underline; }
.c-action-link > svg { flex-shrink: 0; width: 16px; height: 16px; }
.c-action-link:focus-visible { outline-offset: 4px; }
.c-action-link[data-tone="danger"] { color: var(--color-danger); }
.c-action-link:disabled { opacity: 0.5; cursor: not-allowed; }
```

```html
<button type="button" class="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent
  underline-offset-4 enabled:hover:underline focus-visible:outline-offset-4 disabled:opacity-50">…</button>
```

## Icon-only button

**Use when** space is short and the icon is unambiguous: close (X), row menus, header tools, pagination, toolbar
buttons below 768px [RSP-04].

| Property | Value |
|---|---|
| Box | 44×44, radius 8, transparent background |
| Icon | 20px, `--color-text-secondary` (16px inside bordered pagination buttons) |
| Hover, open | bg `--color-surface`, icon `--color-text`; open = `aria-expanded="true"` |
| Name | `aria-label` with the action ("Close", "Actions for Project Alpha") |
| Tooltip | the same text, after 400ms on hover and on keyboard focus [TIP-01] |

- Keep icon-only buttons at 44×44 with radius 8 and a 20px icon; name them with `aria-label` and repeat that name in
  the tooltip [BTN-09] [A11Y-04].

```css
.c-icon-button {
  position: relative; display: inline-grid; place-items: center; width: 44px; height: 44px; padding: 0;
  border: 0; border-radius: var(--radius-control); background: none;
  color: var(--color-text-secondary); cursor: pointer;
  transition: color var(--duration-micro) var(--ease-out), background-color var(--duration-micro) var(--ease-out), opacity var(--duration-micro) var(--ease-out);
}
.c-icon-button > svg { width: 20px; height: 20px; }
.c-icon-button:is(:hover, [aria-expanded="true"]) { background: var(--color-surface); color: var(--color-text); }
```

```html
<button type="button" aria-label="Close" class="inline-grid size-11 place-items-center rounded-control
  text-text-secondary hover:bg-surface hover:text-text aria-expanded:bg-surface">…</button>
```

## Action groups and "More actions"

- Space buttons 8px apart; secondary actions first, the filled primary last (rightmost) [BTN-03].
- Page header actions sit to the right of the title [LAY-05]. Below 640px the secondary ones move into a "More
  actions" menu: a filled secondary button with EllipsisVertical and the visible label (en "More actions" / pt-BR
  "Mais ações" / es "Más acciones"); the primary keeps its text; two remaining buttons share a 2-column grid [RSP-03].
- Below 768px, toolbar secondary buttons become icon-only with `aria-label` and tooltip [RSP-04].
- Menu items: 44px, icon 16, destructive items last after a separator, in danger [MNU-01]; items without permission
  stay visible, disabled, with the reason [MNU-02]. Focus returns to the trigger when the menu closes [OVL-06].
- Sheet and dialog footers ("Back" on the left, actions on the right, primary on top when stacked): overlays.md.
- A destructive action never uses the action tone: danger tone in footers, danger item in menus, and a confirmation
  dialog before it runs [OVL-09].

## Badges

**Use when** a record needs a short status or category (1–2 words). Badges are not interactive; filters use chips
(listings.md).

| Property | Value |
|---|---|
| Text | 12px, 600, line-height 1.375 (snug) |
| Padding (block / inline) | xs 2/6, sm 2/8 |
| Radius | 6 (`--radius-badge`) or pill (9999px); always pill with 2/6 inside tables |
| Background | the tone at 10%; 15% only for badges that always sit on `--color-background` |
| Text color | the tone; neutral uses `--color-text-secondary` |
| Outline | transparent, 1px `--color-border`, text `--color-text-secondary` |

- Set badge text at 12px 600, radius 6 or pill (pill inside tables), padding 2/6 or 2/8, tint 10% [BTN-10].
- Map states consistently: active or healthy → success; inactive, archived, draft → neutral; warning only when the
  user must act (expiring, incomplete setup, limit reached); danger for failures; accent for informative markers
  ("Default", "New") [BTN-11].
- The label carries the meaning; color only reinforces it [TOK-06]. Text stays ≥ 4.5:1 on the tint [TOK-03] [TOK-05].
- Badges wrap instead of overflowing (`max-width: 100%`); size status columns by the longest label (listings.md).

```css
.c-badge {
  --tone: var(--color-text-secondary);
  display: inline-flex; align-items: center; max-width: 100%; padding: 2px 6px;
  border-radius: var(--radius-badge); color: var(--tone);
  background: color-mix(in oklab, var(--tone) 10%, transparent);
  font-size: 0.75rem; font-weight: 600; line-height: 1.375; overflow-wrap: anywhere;
}
.c-badge[data-size="sm"] { padding-inline: 8px; }
.c-badge[data-shape="pill"], .c-listing__table .c-badge { border-radius: 9999px; padding-inline: 6px; }
.c-badge[data-tone="accent"] { --tone: var(--color-accent); }
.c-badge[data-tone="success"] { --tone: var(--color-success); }
.c-badge[data-tone="warning"] { --tone: var(--color-warning); }
.c-badge[data-tone="danger"] { --tone: var(--color-danger); }
.c-badge[data-variant="outline"] { background: transparent; border: 1px solid var(--color-border); }
```

```html
<span class="inline-flex max-w-full items-center rounded-full bg-success/10 px-1.5 py-0.5 text-xs leading-snug
  font-semibold text-success">Active</span>
<!-- neutral: bg-text-secondary/10 text-text-secondary · warning: bg-warning/10 text-warning · rounded-badge outside tables -->
```

## Cards

**Use when** related content forms one block on a page: settings sections, summaries, dashboard blocks. Records in a
collection go in a listing, not in a grid of cards, unless the content is visual (files, images).

| Part | Value |
|---|---|
| Container | radius 12 (`--radius-surface`), 1px `--color-border-subtle`, bg `--color-background` |
| Padding | 16 (dense grids), 20 (section cards, inside sheets), 24 (default), 32 (standalone, onboarding) |
| Header | flex, gap 16; optional icon 20 with gap 12; actions on the right, gap 8 |
| Title | 18/600, line-height snug; section cards 16/600; a real heading at the right level |
| Subtitle | 14/20, `--color-text-secondary`, 4px below the title |
| Body | 16px below the header |
| Footer | 16px below the body, border-top 1px `--color-border-subtle`, padding-top 16, actions right, gap 8 |

- Use radius 12, a 1px subtle border and one of the four paddings; separate the footer with a top border [BTN-12].
- Clickable card (`position: relative`): the title holds the real link and its `::after` covers the card; inner
  buttons stay above it (`position: relative`); hover turns the border to `--color-border` in 150ms. Never nest interactive cards.
- KPI cards (label 14/500, value 30/36 600 `tabular-nums`, padding 16): data-viz.md [DAT-06].

```css
.c-card {
  display: flex; flex-direction: column; gap: 16px; padding: 24px;
  border: 1px solid var(--color-border-subtle); border-radius: var(--radius-surface);
  background: var(--color-background);
}
.c-card[data-padding="16"] { padding: 16px; }  /* also 20 and 32 */
.c-card__title { margin: 0; font-size: 1.125rem; font-weight: 600; line-height: 1.375; }
.c-card__subtitle { margin: 4px 0 0; font-size: 0.875rem; line-height: 1.25rem; color: var(--color-text-secondary); }
.c-card__footer { padding-top: 16px; border-top: 1px solid var(--color-border-subtle); }
```

```html
<section class="flex flex-col gap-4 rounded-surface border border-border-subtle bg-background p-6">
  <header class="flex items-start justify-between gap-4">
    <div><h2 class="text-lg leading-snug font-semibold">Billing</h2>
      <p class="mt-1 text-sm text-text-secondary">Plan, invoices and payment method.</p></div>
  </header>
  …
  <footer class="flex justify-end gap-2 border-t border-border-subtle pt-4">…</footer>
</section>
```

## Keyboard keys

**Use when** showing a shortcut next to a control or inside a menu item.

| Property | Value |
|---|---|
| Key | height 20 (24 large), min-width equal to the height, padding 0 6, radius 6 |
| Look | 1px `--color-border-subtle`, bg `--color-surface`, 12px 500, line-height 1, `--color-text-secondary` |
| Group | gap 4 between keys |

- Hide the symbol from assistive technology and give each key a spoken name: `<kbd><span aria-hidden="true">⌘</span>
  <span class="sr-only">Command</span></kbd>` [BTN-13].

```html
<kbd class="inline-flex h-5 min-w-5 items-center justify-center rounded-badge border border-border-subtle bg-surface
  px-1.5 text-xs leading-none font-medium text-text-secondary">…</kbd>
```

## New rules in this file

| ID | Rule | Verification |
|---|---|---|
| BTN-08 | A control disabled for a non-obvious reason stays focusable (`aria-disabled="true"`) and exposes the reason through `aria-describedby`; no `title` | S: every `aria-describedby` on a disabled control resolves to non-empty text; 0 `title` attributes on controls |
| BTN-09 | Icon-only buttons are 44×44, radius 8, icon 20, with an `aria-label` and a tooltip with the same text | S: buttons without text have `aria-label`; B: box 44×44, tooltip on hover and focus |
| BTN-10 | Badges use 12px 600, radius 6 or pill (pill inside tables), padding 2/6 or 2/8, background tinted at 10% (15% only on the page background) | B: computed font-size 12, weight 600; in `td` border-radius ≥ 9999px |
| BTN-11 | Inactive, archived and draft states are neutral; warning only when the user must act | M: every warning badge names something the user can do |
| BTN-12 | Cards use radius 12, 1px border-subtle, padding 16/20/24/32; the footer has a top border and padding-top 16 | B: computed radius 12, padding ∈ {16, 20, 24, 32} |
| BTN-13 | Shortcut hints use `<kbd>` with the symbol `aria-hidden` and a spoken key name in `.sr-only` | S: each `kbd` contains an `.sr-only` name |
| BTN-14 | Every icon represents the function of its control; the same function always uses the same icon and no icon stands for two functions | M: list each icon with its control; no placeholder, no repeated meaning |
