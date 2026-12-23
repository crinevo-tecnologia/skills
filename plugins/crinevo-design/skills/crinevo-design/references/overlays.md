# Overlays

Sheets, dialogs, confirmations, the discard flow, data preparation, menus, popovers, the three hint levels and
toasts. Read it before building or auditing anything that floats above the page.

## Contents

1. Choosing dialog or sheet
2. Shared behavior
3. Sheet
4. Dialog
5. Destructive confirmation
6. Discard changes
7. Stacked overlays and layers
8. Preparing data before opening
9. Menu
10. Popover
11. Tooltip, info hint and control hint
12. Toast
13. Rules added in this file

## 1. Choosing dialog or sheet

| Use a **dialog** | Use a **sheet** |
|---|---|
| Confirmation or alert | Create or edit with sections |
| Short form: up to ~5 fields, no sections, fits a 768px-high viewport without inner scroll | Record details (read view) |
| A single choice or short pick | Advanced filters ("Filters (N)") |
| | Wizards and multi-step flows |
| | History, activity, audit trail |

- Decide by content, not by habit: if it needs sections, tabs or scrolling at 768px of height, it is a sheet [OVL-08].
- Left-side panels are for navigation only (the shell drawer); content sheets always open on the right [OVL-01].
- Stack at most one overlay on top of another, and only for confirmations, the discard flow or a short pick.

## 2. Shared behavior

Applies to sheets, dialogs and confirmations.

- `role="dialog"` (`alertdialog` for confirmations), `aria-modal="true"`, `aria-labelledby` = title,
  `aria-describedby` = description. Lock page scroll; the overlay scrolls inside with `overscroll-behavior: contain`.
- Trap focus: everything else is `inert`, so Tab cannot reach the page behind. ESC closes unless busy [OVL-06].
- Initial focus: first field in forms; the title (`tabindex="-1"`) in read views; Cancel in destructive confirmations
  [OVL-17].
- On close, return focus to the trigger. If the trigger is gone or hidden (deleted row, collapsed menu), focus a
  stable fallback: the next row's action trigger, the list heading (`tabindex="-1"`) or the page `h1` [OVL-06].
- Animate in **and** out on every close path: X, Back, Cancel, ESC, outside click, programmatic [OVL-04].
- Keep the overlay mounted until the exit animation ends; mark it `inert` while closing so it no longer takes
  focus or input [OVL-05].
- `preventClose` while busy: ESC, outside click, X and Back do nothing until the request settles [OVL-15].
- Unsaved changes: any close path opens the discard dialog (section 6) and `beforeunload` guards reload or tab
  close [FRM-09].
- Reduced motion: animations run at 1ms (see [base.css](../assets/base.css)); the unmount still waits for `animationend`.

One script does all of this, for sheets, dialogs and confirmations: `overlay.js` in
[implementation-css.md](implementation-css.md) §7. Headless libraries such as Radix behave the same way.

## 3. Sheet

**Use when:** see section 1. **Anatomy (edge to edge):** overlay · panel → header (title, subtitle, close X) ·
body (scrolls alone) · footer ("Back" left, actions right). Separators span the full panel width; each block
carries its own horizontal padding [OVL-02].

**Measurements**

| Part | Value |
|---|---|
| Panel | right 0, top 0, `100dvh`, radius 0, `--shadow-xl`, `--color-background` [OVL-01] |
| Width | `--sheet-sm` 640 · `--sheet-md` 768 (default) · `--sheet-lg` 896; 100% when the viewport is narrower |
| Overlay | `--color-overlay` (first level), `--z-overlay`; panel `--z-modal` |
| Header | padding top 24, sides 24, bottom 16; below 640: top 16, sides 16; right padding 64 always |
| Title / subtitle | 20px/600, line-height 1.375 / 14px, line-height 1.625, `--color-text-secondary`, 8 below title |
| Header separator | 1px `--color-border-subtle`, full width |
| Close | 44×44, radius 8, icon 16 (X), 12 from top and right, accessible name "Close" [OVL-14] |
| Body | `flex: 1`, `overflow-y: auto`, `overscroll-behavior: contain`, padding 20 vertical, 24 sides (16 below 640); sections 20 apart |
| Footer | min-height 80, 1px `--color-border-subtle` top, full width, padding 16 vertical, 24/16 sides |
| Footer content | "Back" text button (ArrowLeft) left; actions right, gap 12, secondary before primary [OVL-03] |
| Footer below 544px of container | actions take a full row as a 2-column grid; one action spans both columns [OVL-16] |
| Motion | slide `translateX(100%)` + fade, 250ms `--ease-standard`, in and out; overlay fade 250ms |

**States:** open · busy (primary shows LoaderCircle + "Saving…", close paths blocked) · dirty (close → discard
dialog) · closing (`data-state="closed"`, `inert`). A sheet opens with its data ready [OVL-12]; only secondary
blocks such as history may load inside it, with a skeleton.

**Behavior:** "Back" closes through the same path as X (never "Close" or "Cancel" in the footer). Enter in a field
submits the form. Optional URL state (`?project=new`, `?project=42`) lets the sheet survive reload and be linked:
read it on load, remove it after the exit animation ends.

**CSS**

```css
.c-overlay { position: fixed; inset: 0; z-index: var(--z-overlay); background: var(--color-overlay); }
.c-sheet { position: fixed; inset-block: 0; right: 0; z-index: var(--z-modal); display: flex;
  flex-direction: column; height: 100dvh; width: min(100%, var(--sheet-md)); container: sheet / inline-size; outline: none;
  background: var(--color-background); box-shadow: var(--shadow-xl); }
.c-sheet[data-size="sm"] { width: min(100%, var(--sheet-sm)); }
.c-sheet[data-size="lg"] { width: min(100%, var(--sheet-lg)); }
.c-sheet__header { position: relative; padding: 16px 64px 16px 16px; border-bottom: 1px solid var(--color-border-subtle); }
.c-sheet__title { margin: 0; font-size: 1.25rem; font-weight: 600; line-height: 1.375; }
.c-sheet__subtitle { margin: 8px 0 0; font-size: 0.875rem; line-height: 1.625; color: var(--color-text-secondary); }
.c-icon-button.c-sheet__close { position: absolute; top: 12px; right: 12px; }
:is(.c-sheet__close, .c-dialog__close).c-icon-button > svg { width: 16px; height: 16px; }
.c-sheet__form { display: flex; flex: 1; flex-direction: column; min-height: 0; }  /* a <form> around body and footer */
.c-sheet__body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 20px 16px;
  display: flex; flex-direction: column; gap: 20px; --collapse-gap: 20px; }
.c-sheet__footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
  min-height: 80px; padding: 16px; border-top: 1px solid var(--color-border-subtle); }
.c-sheet__actions { display: flex; gap: 12px; margin-left: auto; }
@container sheet (width < 544px) { .c-sheet__actions { display: grid; grid-template-columns: 1fr 1fr; width: 100%; } }
@container sheet (min-width: 640px) {
  .c-sheet__header { padding: 24px 64px 16px 24px; }
  .c-sheet__body, .c-sheet__footer { padding-inline: 24px; }
}
.c-sheet[data-state="open"] { animation: c-sheet-in var(--duration-layout) var(--ease-standard); }
.c-sheet[data-state="closed"] { animation: c-sheet-out var(--duration-layout) var(--ease-standard) forwards; }
.c-overlay[data-state="open"] { animation: c-fade-in var(--duration-layout) var(--ease-standard); }
.c-overlay[data-state="closed"] { animation: c-fade-out var(--duration-layout) var(--ease-standard) forwards; }
@keyframes c-sheet-in { from { transform: translateX(100%); opacity: 0; } }
@keyframes c-sheet-out { to { transform: translateX(100%); opacity: 0; } }
@keyframes c-fade-in { from { opacity: 0; } }  @keyframes c-fade-out { to { opacity: 0; } }
```

**Tailwind v4** (motion: reuse the keyframes above, e.g. `data-[state=open]:animate-[c-sheet-in_250ms_var(--ease-standard)]`)

```html
<div class="fixed inset-0 z-(--z-overlay) bg-overlay"></div>
<section class="@container fixed inset-y-0 right-0 z-(--z-modal) flex h-dvh w-full max-w-(--sheet-md) flex-col bg-background shadow-xl">
  <header class="relative shrink-0 border-b border-border-subtle pt-4 pr-16 pb-4 pl-4 @min-[640px]:pt-6 @min-[640px]:pl-6">
    <h2 class="text-xl font-semibold leading-snug text-text">…</h2>
    <p class="mt-2 text-sm leading-relaxed text-text-secondary">…</p>
    <button class="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-control text-text-secondary hover:bg-surface">…</button>
  </header>
  <div class="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-4 py-5 @min-[640px]:px-6">…</div>
  <footer class="flex min-h-20 shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-4 py-4 @min-[640px]:px-6">
    <!-- Back text button -->
    <div class="ml-auto flex gap-3 @max-[34rem]:grid @max-[34rem]:w-full @max-[34rem]:grid-cols-2">…</div>
  </footer>
</section>
```

## 4. Dialog

**Use when:** see section 1. **Anatomy:** overlay · centered box → title (+ processing indicator) · description ·
body · footer · close X.

**Measurements**

| Part | Value |
|---|---|
| Width | `calc(100% − 32px)` up to `--dialog-sm` 448 · `--dialog-md` 512 (default) · `--dialog-lg` 672 [OVL-07] |
| Height | max `calc(100dvh − 32px)`; the box scrolls inside, `overscroll-behavior: contain` |
| Box | radius 12, 1px `--color-border`, padding 20, `--shadow-lg`, `--color-background`, `--z-modal` |
| Title | 18px/600, line-height 1.375, right padding 44 (72 when the processing indicator is present) |
| Close | 44×44, radius 8, icon 16, 8 from top and right [OVL-14] |
| Description | 14px, line-height 1.625, `--color-text-secondary`, 8 below title; states the dialog's own task, never the page subtitle [OVL-13] |
| Body | 20 below the description; when its content can change, it sits in a `heightTransition()` so the dialog resizes smoothly [MOT-12] |
| Footer, form | 1px `--color-border-subtle` top; 16 above the line, 16 below it |
| Footer, confirmation | no separator; 20 below the description |
| Buttons | right-aligned, gap 8, secondary then primary (primary last) [OVL-07] |
| Below 640px | full-width stack with the primary on top; or a 2-column grid (primary right) when both labels fit one line [OVL-16] |
| Motion | box fade + scale 0.95 → 1, 150ms, in and out; overlay fade 150ms, always animated [OVL-04] |

**States:** open · busy (LoaderCircle 16 at the end of the title + sr-only "Processing…" in `role="status"`, primary
shows spinner + gerund, close paths blocked) [OVL-15] · dirty (discard flow) · closing (`inert`).

**CSS**

```css
.c-dialog { position: fixed; top: 50%; left: 50%; translate: -50% -50%; z-index: var(--z-modal);
  width: calc(100% - 32px); max-width: var(--dialog-md); max-height: calc(100dvh - 32px); overflow-y: auto;
  overscroll-behavior: contain; padding: 20px; border: 1px solid var(--color-border);
  border-radius: var(--radius-surface); background: var(--color-background); box-shadow: var(--shadow-lg); outline: none; }
.c-dialog[data-size="sm"] { max-width: var(--dialog-sm); }
.c-dialog[data-size="lg"] { max-width: var(--dialog-lg); }
.c-dialog__title { margin: 0; padding-right: 44px; font-size: 1.125rem; font-weight: 600; line-height: 1.375; }
.c-dialog__description { margin: 8px 0 0; font-size: 0.875rem; line-height: 1.625; color: var(--color-text-secondary); }
.c-dialog__body { margin-top: 20px; }
.c-icon-button.c-dialog__close { position: absolute; top: 8px; right: 8px; }
.c-dialog__footer { display: flex; flex-direction: column-reverse; gap: 8px; margin-top: 20px; }
.c-dialog__footer[data-separator] { margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--color-border-subtle); }
@media (min-width: 640px) { .c-dialog__footer { flex-direction: row; justify-content: flex-end; } }  /* the box follows the viewport */
.c-dialog[data-state="open"] { animation: c-pop-in var(--duration-micro) var(--ease-out); }
.c-dialog[data-state="closed"] { animation: c-pop-out var(--duration-micro) var(--ease-out) forwards; }
.c-overlay[data-kind="dialog"][data-state] { animation-duration: var(--duration-micro); animation-timing-function: var(--ease-out); }
@keyframes c-pop-in { from { opacity: 0; scale: 0.95; } }  @keyframes c-pop-out { to { opacity: 0; scale: 0.95; } }
```

**Tailwind v4**

```html
<div role="dialog" aria-modal="true" class="fixed top-1/2 left-1/2 z-(--z-modal) max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-(--dialog-md) -translate-1/2 overflow-y-auto overscroll-contain rounded-surface border border-border bg-background p-5 shadow-lg">
  <h2 class="pr-11 text-lg font-semibold leading-snug text-text">…</h2>
  <p class="mt-2 text-sm leading-relaxed text-text-secondary">…</p>
  <div class="mt-5">…</div>
  <div class="mt-4 flex flex-col-reverse gap-2 border-t border-border-subtle pt-4 sm:flex-row sm:justify-end">…</div>
</div>
```

## 5. Destructive confirmation

Template [OVL-09]: title = verb + object + "?" · description = consequence (what is lost, what stays) + "This
action can't be undone." (only when true) · Cancel (secondary, X) + the same verb and object in
danger (Trash2): "Delete project", never "Delete" alone [TXT-01, BTN-06].

| Part | en | pt-BR | es |
|---|---|---|---|
| Title | Delete project? | Excluir projeto? | ¿Eliminar proyecto? |
| Consequence | The project “Website” and its 12 tasks will be deleted. Members keep their accounts. | O projeto “Website” e suas 12 tarefas serão excluídos. Os membros mantêm suas contas. | El proyecto “Website” y sus 12 tareas se eliminarán. Los miembros conservan sus cuentas. |
| Closing | This action can't be undone. | Esta ação não pode ser desfeita. | Esta acción no se puede deshacer. |
| Buttons | Cancel · Delete project | Cancelar · Excluir projeto | Cancelar · Eliminar proyecto |
| Toast after | Project deleted. | Projeto excluído. | Proyecto eliminado. |

- No X here: Cancel is the way out. Width `--dialog-md` 512; layer `--z-confirm`; no footer separator; initial focus on Cancel; outside click does
  not confirm or close [OVL-17]; ESC equals Cancel.
- While the request runs: action shows LoaderCircle + "Deleting…", close paths blocked [OVL-15]. Success closes the
  dialog and shows the toast; failure keeps it open with an inline danger notice above the footer.
- Focus after success goes to the fallback (the deleted row's trigger no longer exists).

## 6. Discard changes

One flow for every sheet or dialog with unsaved data (a filter sheet has none: it closes without asking) [OVL-10]; no "Keep editing", "Close" or "Cancel" variants.

| Part | en | pt-BR | es |
|---|---|---|---|
| Title | Discard changes? | Descartar alterações? | ¿Descartar cambios? |
| Description | Changes you haven't saved will be lost. | As alterações ainda não salvas serão perdidas. | Se perderán los cambios que no hayas guardado. |
| Buttons | Back (ArrowLeft) · Discard changes (danger, Trash2) | Voltar · Descartar alterações | Volver · Descartar cambios |

- Opens from X, Back, ESC, outside click and in-app navigation while dirty. ESC inside it equals Back.
- Back closes only the discard dialog and returns focus to the field being edited. Discard closes both; the
  underlying sheet or dialog runs its normal exit animation and focus returns to its trigger.
- Reload, tab close and external navigation use the native `beforeunload` prompt [FRM-09].

## 7. Stacked overlays and layers

| Level | Overlay token | Layer | Used by |
|---|---|---|---|
| First | `--color-overlay` (light 40%, dark 50%) | overlay `--z-overlay` 250, content `--z-modal` 251 | sheet, dialog |
| Stacked | `--color-overlay-stacked` (light 24%, dark 30%) | overlay and content `--z-confirm` 255 (overlay first in DOM) | confirmation, discard over a sheet or dialog |

- Only these two overlay tokens exist; no blur, no per-screen opacity [OVL-11]. A confirmation opened from the page
  (no overlay below) uses the first-level token at `--z-confirm`.
```css
.c-overlay[data-level="confirm"], .c-dialog[data-level="confirm"] { z-index: var(--z-confirm); }
.c-overlay[data-stacked] { background: var(--color-overlay-stacked); }  /* another overlay is open below */
```

- Menus and popovers inside overlays use `--z-popover` 260, tooltips `--z-tooltip` 270, toasts `--z-toast` 290,
  control hints `--z-hint` 300, all above confirmations. Never invent intermediate values [ZIX-01].

## 8. Preparing data before opening

A dialog or sheet that needs data opens only when the data is ready; never an empty shell with a spinner [OVL-12].

| Phase | Behavior |
|---|---|
| Preparing | LoaderCircle 16 (spinning) replaces the trigger's icon in the same box (no shift); trigger gets `aria-busy="true"` and ignores repeated clicks, Enter and Space; sr-only `role="status"` "Loading details…" |
| No trigger icon | Trigger missing, removed or opened from a URL/shortcut: global notice after 250ms, top center, 12 from top, max 448, radius 12, 1px `--color-border-subtle`, padding 12/16, 14px, `--shadow-lg`, LoaderCircle 16 + "Loading…", `role="status"`, `--z-toast` |
| Cancel | ESC, a click outside the trigger, browser Back, route or language change cancel silently; nothing opens later |
| Failure | Nothing opens; danger toast "Details couldn't be loaded. Try again." |
| Ready | Opens with its normal entry animation; focus rules of section 2 apply |

## 9. Menu

**Use when:** record actions, overflow ("More actions"), account menu. Not for navigation lists or form selection.
**Anatomy:** trigger · content → items (icon + label [+ disabled reason]) · separators.

| Part | Value |
|---|---|
| Trigger | 44×44, radius 8, icon 20 (EllipsisVertical), `aria-label` "Actions for {name}"; hover and open state `--color-surface` [MNU-03] |
| Content | aligned to the end, offset 4, min-width 192, max-width `calc(100vw − 32px)`, max-height = available space (scrolls inside) [MNU-03] |
| Surface | radius 12, 1px `--color-border-subtle`, padding 6, `--shadow-xl`, `--color-background`, `--z-popover` [MNU-01] |
| Item | min-height 44, padding 8/12, gap 12, radius 8, 14px, icon 16 [MNU-01] |
| Highlight | `--color-surface` on hover and keyboard focus |
| Disabled item | opacity 50%, `cursor: not-allowed`, reason 12px line-height 1.625 below the label, max-width 224 [MNU-02] |
| Destructive item | `--color-danger` text and icon; last group, preceded by a separator [MNU-01] |
| Separator | 1px `--color-border-subtle`, margin 4 vertical |
| Motion | enter fade + scale 0.95 → 1, 150ms `--ease-out`, origin at the trigger side; exit fade 150ms |

**Behavior:** Enter, Space or ArrowDown opens and focuses the first item; arrows, Home, End and typeahead move; ESC
and Tab close and return focus to the trigger. Order: frequent actions first (View details, Change…), then
secondary, separator, destructive. Items without permission stay visible and disabled with a reason [MNU-02]. An
item that opens a dialog closes the menu first; when the dialog closes, focus returns to the menu trigger [MNU-04].

```css
.c-menu { position: fixed; z-index: var(--z-popover); min-width: 192px; max-width: calc(100vw - 32px); padding: 6px; overflow-y: auto;
  border: 1px solid var(--color-border-subtle); border-radius: var(--radius-surface);
  background: var(--color-background); box-shadow: var(--shadow-xl); transform-origin: top right; }
.c-menu[data-state="open"] { animation: c-pop-in var(--duration-micro) var(--ease-out); }
.c-menu[data-state="closed"] { animation: c-fade-out var(--duration-micro) var(--ease-out) forwards; }
.c-menu__item { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 44px; padding: 8px 12px; border: 0;
  border-radius: var(--radius-control); background: none; color: var(--color-text); font: 400 0.875rem/1.25rem var(--font-sans);
  text-align: left; cursor: pointer; }
.c-menu__item:is([data-highlighted], :hover, :focus-visible) { background: var(--color-surface); }
.c-menu__item:is([data-disabled], [aria-disabled="true"]) { opacity: 0.5; cursor: not-allowed; }
.c-menu__item[data-tone="danger"] { color: var(--color-danger); }
.c-menu__reason { display: block; max-width: 224px; margin-top: 4px; font-size: 0.75rem; line-height: 1.625; }
.c-menu__separator { margin-block: 4px; border-top: 1px solid var(--color-border-subtle); }
```

```html
<div role="menu" class="z-(--z-popover) max-w-[calc(100vw-32px)] min-w-48 overflow-y-auto rounded-surface border border-border-subtle bg-background p-1.5 shadow-xl">
  <div role="menuitem" class="flex min-h-11 items-center gap-3 rounded-control px-3 py-2 text-sm data-highlighted:bg-surface data-disabled:cursor-not-allowed data-disabled:opacity-50">…</div>
</div>
```

Placement and keyboard in plain JavaScript: `floating.js` in [implementation-css.md](implementation-css.md) §7.

## 10. Popover

Non-modal surface for small pickers, previews and info hints. Width 288 (max `calc(100vw − 16px)`), radius 12, 1px
`--color-border`, `--shadow-lg`, padding 12 for text content, offset 4, collision padding 8, `--z-popover`; fade +
scale 0.95, 150ms in and out. ESC and outside click close it; focus returns to the trigger when it was inside.

## 11. Tooltip, info hint and control hint

Three levels, never the `title` attribute [TIP-02]. Hints never carry essential content: touch users may never see
them [TIP-01].

| | Tooltip | Info hint | Control hint |
|---|---|---|---|
| Purpose | name of an icon-only control or one short fact [TIP-01] | explain a concept, field or rule (1–3 sentences) [TIP-03] | icon name or why a control is blocked [TIP-04] |
| Opens on | hover after 400ms, `:focus-visible` (not focus restored by a click) | hover, focus, click/tap | hover and `:focus-visible`, no delay |
| Trigger | the control itself | Info button with a 44×44 target, icon 16, `aria-label` "About {topic}", `aria-expanded`; negative margins (−14px block, −6px start) leave the icon 8px from its label | wrapper around the control |
| Size | max `min(320px, 100vw − 32px)`, padding 8/12, 14px | popover 288, padding 12, 14px line-height 1.625 `--color-text-secondary` | max 288, padding 8/12, 12px |
| Surface | radius 8, 1px `--color-border-subtle`, `--shadow-lg`, offset 8 | popover (section 10), offset 4 | radius 8, 1px `--color-border-subtle`, offset 8 |
| Layer · motion | `--z-tooltip` · fade 150ms | `--z-popover` · fade + scale 150ms | `--z-hint` · fade 150ms |
| Accessibility | `aria-describedby` or the control's name | content focusable; ArrowDown moves focus into it; ESC returns focus | visual only (`aria-hidden`); the same text is in the control's name or `aria-describedby` |

- Disabled controls that need a hint use `aria-disabled="true"` (stays focusable) instead of `disabled`, or a
  focusable wrapper. Tooltips close on ESC, pointer leave and blur, and contain no interactive elements.

```css
.c-tooltip { position: fixed; z-index: var(--z-tooltip); max-width: min(320px, calc(100vw - 32px)); padding: 8px 12px;
  border: 1px solid var(--color-border-subtle); border-radius: var(--radius-control); background: var(--color-background);
  box-shadow: var(--shadow-lg); font-size: 0.875rem; line-height: 1.25rem; animation: c-fade-in var(--duration-micro) var(--ease-out); }
.c-tooltip[data-state="closed"] { animation: c-fade-out var(--duration-micro) var(--ease-out) forwards; }
```

## 12. Toast

```css
.c-toasts { position: fixed; top: max(12px, env(safe-area-inset-top)); left: 50%; z-index: var(--z-toast); display: grid;
  gap: 8px; width: min(448px, 100% - 32px); translate: -50% 0; }
.c-toast { display: flex; align-items: center; gap: 12px; padding: 4px 4px 4px 16px; border: 1px solid var(--color-success-border);
  border-radius: var(--radius-surface); background: var(--color-status-surface); box-shadow: var(--shadow-lg); }
.c-toast { animation: c-toast-in var(--duration-state) var(--ease-out); }
.c-toast[data-state="closed"] { animation: c-toast-out var(--duration-state) var(--ease-out) forwards; }
@keyframes c-toast-in { from { opacity: 0; translate: 0 -8px; } }  @keyframes c-toast-out { to { opacity: 0; translate: 0 -8px; } }
.c-toast > svg { flex-shrink: 0; width: 16px; height: 16px; color: var(--color-success); }  /* other tones: same pattern */
.c-toast__text { flex: 1; min-width: 0; padding-block: 8px; font-size: 0.875rem; line-height: 1.25rem; font-weight: 500; }
```

- Top center, `max(12px, env(safe-area-inset-top))` from the top, `--z-toast`, gap 8 between toasts [TST-01].
- Duration 4s; +2s with a description; +4s with an action ("Undo", "View project"); timer pauses on hover and focus.
- `.c-toasts` is mounted empty with the page as the polite live region, and each toast is added inside it; a danger toast
  carries its own `role="alert"` [A11Y-08].
- Leaving, by time or by X: exit first, then the others glide up [MOT-12]. `toast()` in [component-parts.md](component-parts.md) §4
  does all of this.
- Always a close button: 44×44 target, icon 16, accessible name "Close" [TST-03].
- Surface: max-width 448, radius 12, `--color-status-surface`, 1px border in the tone's `-border` token, padding
  12/16, icon 16 in the tone color (CircleCheck, Info, TriangleAlert), title 14px/500 `--color-text`, description
  14px `--color-text-secondary`, `--shadow-lg` [TOK-05].
- Roles: `role="status"` for success, info and warning; `role="alert"` for danger [TST-03].
- Copy: object + past participle + period, at most 7 words, no "successfully" ("Project created.", "Changes saved.")
  [TST-01, TXT-04, TXT-05]. See [content-writing.md](content-writing.md).
- Use for outcomes that have no place on screen (an overlay closed, a background job finished, a menu action
  failed). Form and validation errors stay inline next to the field, never in a toast [TST-02, FRM-04].

## 13. Rules added in this file

| ID | Rule | Criterion |
|---|---|---|
| OVL-13 | Dialog description states the dialog's task and never repeats the page subtitle | M: description text ≠ page subtitle |
| OVL-14 | Close X is 44×44 with an accessible name; sheet: 12 from top/right with header right padding 64; dialog: 8 from top/right with title right padding 44 | B: computed box and padding |
| OVL-15 | While busy, ESC, outside click, X and Back do nothing and the busy state is visible (button spinner; dialog title spinner + sr-only "Processing…") | B: ESC during a pending request leaves the overlay open |
| OVL-16 | Sheet actions become a 2-column grid below 544px of container; dialog buttons stack with the primary on top (or 2 columns) below 640px | B: layout at 375 and 768 |
| OVL-17 | Destructive confirmations focus Cancel first and do not close on outside click | B: `activeElement` on open; click on overlay keeps it open |
| MNU-03 | Menu trigger 44×44, icon 20, `aria-label` naming the record; content aligned to the end, offset 4, min 192, max `100vw − 32` | B/S |
| MNU-04 | A menu item that opens an overlay closes the menu first; focus returns to the menu trigger when the overlay closes | B: `activeElement` after closing the overlay |
| TIP-03 | Info hint: 44×44 trigger, icon 8px from the label, labeled "About {topic}", opens on hover, focus and click/tap, 288px popover reachable by keyboard | B |
| TIP-04 | Control hint only names an icon or explains a block, opens without delay at 12px, and its text is also in the control's accessible name or description | S/B |
| TST-02 | Validation and form errors never appear as toasts | M: no toast call in submit-validation paths |
| TST-03 | Toasts have a 44×44 close button with a name; `role="alert"` only for danger, `role="status"` otherwise | S/B |
