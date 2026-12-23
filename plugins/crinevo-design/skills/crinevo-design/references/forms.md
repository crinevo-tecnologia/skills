# Forms

Field anatomy, form layout, inputs, textareas, selects, comboboxes, switches, checkboxes, radios, validation, saving
and permission-locked forms. Read it before you build or audit an editor, a settings page or a filter sheet.

## Contents

- Field anatomy
- Form layout
- Text input
- Textarea
- Select and combobox
- Switch row
- Checkbox and radio
- Validation and saving
- Read-only by permission
- New rules in this file

## Field anatomy

Order: label → control → help, warning or error, 8px apart, in a flex column: a grid would keep the
gap of a closed message. Fields side by side stay aligned at the top when one of them shows a message.

| Part | Value |
|---|---|
| Label | `<label for>`, min-height 24, 14px 500, line-height snug, `--color-text`; an optional label action ("Forgot password?") sits at the end of the same row |
| Required mark | `*` 4px after the label text, `--color-danger`, `aria-hidden="true"`; the control has `required` (`aria-required="true"` on custom controls) |
| Help | 12px, line-height 1.625, `--color-text-secondary` |
| Warning | 14px, line-height 1.625, `--color-warning`; control border `--color-warning-border` |
| Error | 14px, line-height 1.625, `--color-danger`, `role="alert"`; control `aria-invalid="true"`, border `--color-danger` |
| Placeholder | `--color-text-muted`; an example value, never the label or an instruction |

- Give every control a visible label; 8px between label, control and message; 16px between fields; 24px between
  sections [FRM-01].
- Mark required fields with the asterisk plus `required`; never mix in "(optional)" markers [FRM-05].
- Put the error below the control in 14px danger with `role="alert"`, link it with `aria-describedby`, set
  `aria-invalid="true"` and a danger border [FRM-04]. Use `--color-danger` for that border: `--color-danger-border`
  is a decorative status border and stays below 3:1 in the default palette [TOK-04].
- Show one message tier at a time: an error hides the warning and the help; `aria-describedby` lists only the messages
  on screen [FRM-14].

```html
<div class="c-field">
  <label class="c-field__label" for="project-name">Name<span class="c-field__required" aria-hidden="true">*</span></label>
  <input class="c-input" id="project-name" name="name" required aria-invalid="true" aria-describedby="project-name-error">
  <div class="c-collapse" data-state="open"><div>
    <p class="c-field__error" id="project-name-error" role="alert">Use up to 80 characters.</p></div></div>
</div>
```

- Help, warning and error open and close with `reveal()`, so the fields below glide [MOT-12]: write the message, open it;
  when the value becomes valid, close it and empty the text after the exit.
- **Fields that depend on an option** (delivery method, "Other", a switch) live in a `.c-collapse` that is a child of
  `.c-form__section`, between two `.c-form__grid`, never inside a grid [MOT-03]. `inert` keeps the closed ones out of the tab order; also disable them
  (`<fieldset disabled>`) so they are neither validated nor submitted. Two options with different fields: one region each,
  the old one closes while the new one opens. Repeated groups (line items, contacts) enter and leave with `flip()`.

```css
.c-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; --collapse-gap: 8px; }
.c-field__label { display: inline-flex; align-items: center; min-height: 24px; font-size: 0.875rem; font-weight: 500; line-height: 1.375; }
.c-field__required { margin-left: 4px; color: var(--color-danger); }
.c-field__help { margin: 0; font-size: 0.75rem; line-height: 1.625; color: var(--color-text-secondary); }
.c-field__warning, .c-field__error { margin: 0; font-size: 0.875rem; line-height: 1.625; }
.c-field__warning { color: var(--color-warning); }
.c-field__error { color: var(--color-danger); }
.c-field[data-state="warning"] .c-input { border-color: var(--color-warning-border); }
```

## Form layout

- Space fields 16px apart and sections 24px apart [FRM-01]. A section starts with a 16/600 title and an optional
  14px secondary description 4px below it; the first field sits 16px under the section header.
- Lay fields out in one column below 640px of **container** width and two columns from 640px, gap 16 [FRM-08]. The
  container query makes the same form work in a 640px sheet and on a page.
- Span both columns (`grid-column: 1 / -1`) with textareas, switch rows, checkbox groups and fields with long help.
  Keep related pairs side by side (start and end date, first and last name). Leave no empty half rows [RSP-05].
- Settings pages use the narrow content width [LAY-04]. Footers of sheets and dialogs: overlays.md. On a page, the
  actions close the form on the right, secondary first, primary last, gap 8 [BTN-03].

```css
.c-form { container: form / inline-size; display: flex; flex-direction: column; gap: 24px; --collapse-gap: 24px; }
.c-form__section { display: flex; flex-direction: column; gap: 16px; min-width: 0; --collapse-gap: 16px; }
.c-form__grid { display: grid; gap: 16px; align-items: start; }
@container form (min-width: 640px) {
  .c-form__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .c-form__grid > [data-span="2"] { grid-column: 1 / -1; }
}
```

```html
<form class="@container/form flex flex-col gap-6">
  <section class="flex min-w-0 flex-col gap-4">
    <h2 class="text-base font-semibold">Details</h2>
    <div class="grid items-start gap-4 @min-[640px]/form:grid-cols-2">
      <div class="flex min-w-0 flex-col gap-2">…</div>
      <div class="flex min-w-0 flex-col gap-2 @min-[640px]/form:col-span-2">…</div>
    </div>
  </section>
</form>
```

## Text input

**Use when** the value is one line of free text, a number, a date, an email, a URL, a search or a password.

| Part | Value |
|---|---|
| Box | height 48 (`--control-height`), radius 8, 1px `--color-border`, bg `--color-background` |
| Text | 16px for every editable control, `--color-text`; padding inline 12 |
| Leading icon | 16px, 12px from the left, centered, `--color-text-secondary`, `aria-hidden`; text starts at 40px |
| Clear button | 44×44 at the right edge, X 16, `--color-text-secondary`, hover bg `--color-surface`; text padding-right 48 |
| Password toggle | 4px from the right, min 44×44, Eye/EyeOff 16 + visible text 12px 500 secondary, gap 8 |

| State | Value |
|---|---|
| Focus (`:focus`, mouse included) | border `--color-accent` + 4px ring of the accent at 25% [FRM-03] |
| Invalid | border `--color-danger`; focused: 4px ring of the danger color at 20% [FRM-04] |
| Warning | border `--color-warning-border` |
| Disabled | bg `--color-surface`, border `--color-border-subtle`, `cursor: not-allowed`; text stays `--color-text` |
| Read-only | bg `--color-surface`, border `--color-border-subtle`; focusable and selectable |

- Make editable controls 48px high with 16px text; smaller text makes iOS zoom on focus [FRM-02].
- The ring replaces the 2px outline only on text-entry controls; keep `outline: 2px solid transparent` so the focus
  stays visible in forced-colors mode [A11Y-01].
- Show the clear button only when the field has a value; it clears, applies (search) and returns focus to the field;
  name it after the field ("Clear search" / "Limpar busca" / "Limpiar búsqueda") [FRM-12].
- Password toggle: visible text "Show" / "Hide" (pt-BR "Mostrar" / "Ocultar", es "Mostrar" / "Ocultar"),
  `aria-controls`; the label itself changes, so no `aria-pressed`. Its accessible name starts with the visible word
  ("Show password").
- Set `type`, `inputmode` and `autocomplete` so mobile keyboards and autofill match (`email`, `tel`, `url`,
  `inputmode="numeric"` for codes). Date inputs get `max="9999-12-31"` so the year stops at four digits.

```css
.c-input {
  width: 100%; height: var(--control-height); padding: 0 12px;
  border: 1px solid var(--color-border); border-radius: var(--radius-control);
  background: var(--color-background); color: var(--color-text); font: 400 1rem/1.5rem var(--font-sans);
  transition: border-color var(--duration-state) var(--ease-standard), box-shadow var(--duration-state) var(--ease-standard);
}
.c-input::placeholder { color: var(--color-text-muted); }
.c-input:focus { outline: 2px solid transparent; border-color: var(--color-accent);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--color-accent) 25%, transparent); }
.c-input[aria-invalid="true"] { border-color: var(--color-danger); }
.c-input[aria-invalid="true"]:focus { box-shadow: 0 0 0 4px color-mix(in oklab, var(--color-danger) 20%, transparent); }
.c-input:is(:disabled, [readonly]) { background: var(--color-surface); border-color: var(--color-border-subtle); }
.c-input:disabled { cursor: not-allowed; }
.c-input-wrap { position: relative; }
.c-input-wrap > svg { position: absolute; left: 12px; top: 50%; width: 16px; height: 16px; translate: 0 -50%;
  color: var(--color-text-secondary); pointer-events: none; }
.c-input-wrap > svg ~ .c-input { padding-left: 40px; }
.c-input-wrap > .c-icon-button { position: absolute; right: 0; top: 50%; translate: 0 -50%; } /* X 16px */
```

```text
input:  h-12 w-full rounded-control border border-border bg-background px-3 text-base text-text
        placeholder:text-text-muted outline-2 outline-transparent transition-[border-color,box-shadow] duration-200
        focus:border-accent focus:ring-4 focus:ring-accent/25
        aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/20
        disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-surface
icon:   pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-secondary  (input: pl-10)
clear:  absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center rounded-control
        text-text-secondary hover:bg-surface  (input: pr-12)
```

## Textarea

| Part | Value |
|---|---|
| Box | min-height 96, padding 10/12, 16px, line-height 1.625, `resize: vertical`; border, focus, invalid and disabled as the input |
| Counter | from 80% of `maxlength`: below the control, right-aligned, 12px `--color-text-secondary` |
| Counter text | "12 characters left" / "Restam 12 caracteres" / "Quedan 12 caracteres", number formatted with `Intl.NumberFormat` |

- Link the counter with `aria-describedby`; do not make it a live region (no announcement per keystroke).
- Textareas span both columns of the form grid.

```css
.c-textarea { min-height: 96px; height: auto; padding: 10px 12px; line-height: 1.625; resize: vertical; } /* + .c-input */
```

## Select and combobox

| Control | Use when |
|---|---|
| Native `<select>` | short static lists; page size and quick filters; best on touch screens |
| Custom select (listbox) | options need an icon, a description or groups, and the list is known and short |
| Combobox (async select) | the options come from the server or the list is too long to scan without search |

**Trigger** (all three): min-height 48, padding 8/12, gap 12, 16px text, border, radius, focus and invalid as the
input; ChevronDown 16 `--color-text-secondary` at the right. Long values wrap; the selected value never truncates.

**Native select:** always `appearance: none` with a ChevronDown 16 placed 12px from the right and padding-right 40: the
arrow the browser draws sits against the border [SPC-03]. Options are drawn by the operating system.

```html
<span class="c-select"><select class="c-input" id="status">…</select><svg aria-hidden="true">…ChevronDown…</svg></span>
```

```css
.c-select { position: relative; display: block; }
.c-select > select { appearance: none; padding-right: 40px; text-overflow: ellipsis; cursor: pointer; }
.c-select > svg { position: absolute; right: 12px; top: 50%; width: 16px; height: 16px; translate: 0 -50%;
  color: var(--color-text-secondary); pointer-events: none; }
```

```text
wrapper: relative block   select: the input classes + appearance-none pr-10
chevron: pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-text-secondary
```

**Listbox popup:** 4px from the trigger, min-width = trigger width, max-width `calc(100vw - 32px)`, max-height =
available space, radius 8, 1px `--color-border`, bg `--color-background`, `--shadow-lg`, padding 4,
`z-index: var(--z-popover)`; fade and scale .95 → 1 in 150ms. Options: min-height 44, padding 8/12, padding-left 36,
14px; the selected option shows Check 16 at 8px from the left; highlighted bg `--color-surface`; disabled 50%.
Keyboard: arrows, Home/End, type-ahead, Enter or Space selects, Esc closes; focus returns to the trigger [OVL-06].

**Combobox:**

- Trigger: `role="combobox"`, `aria-expanded`, `aria-haspopup="listbox"`, `aria-controls`.
- Popup: min-width 240, max-height `min(384px, available space)`, padding 8; a 48px search field on top with the
  listing search behavior (350ms debounce, Enter, IME) [LST-08]; ArrowDown moves from the search to the first option.
- List: `role="listbox"` with `aria-busy="true"` while loading; options 44px (56px with a description line), check on
  the left as in the select; group labels 12px 500 secondary, groups separated by a 1px `--color-border-subtle` line.
- Inside the popup: loading (`role="status"`, "Loading…"), empty (`role="status"`, "No results"), error
  (`role="alert"` + secondary "Try again" with RefreshCw), more pages ("Load more", secondary, ChevronDown, spinner
  while loading), optional footer action ("Create category", Plus) 48px high in accent below a subtle top border.
- Help, warning and error use the field anatomy above: no other ring widths or error sizes.

```html
<button type="button" role="combobox" aria-expanded="false" aria-haspopup="listbox" aria-controls="owner-options"
  class="flex min-h-12 w-full items-center justify-between gap-3 rounded-control border border-border bg-background
  px-3 py-2 text-left text-base focus:border-accent focus:ring-4 focus:ring-accent/25">
  <span class="min-w-0 flex-1">Select an owner</span><svg class="size-4 shrink-0 text-text-secondary" aria-hidden="true">…</svg>
</button>
```

## Switch row

**Use when** a setting is on or off. For a choice between named values use radios or a select.

| Part | Value |
|---|---|
| Row container | 1px `--color-border-subtle`, radius 12, bg `--color-surface` at 50%; rows inside separated by 1px subtle lines |
| Main row | min-height 44, padding 8/16, gap 12; label (14px 500, `<label for>`) on the left, switch on the right |
| Help (optional) | below the main row, border-top 1px subtle, padding 12/16, 12px secondary, line-height 1.625; linked with `aria-describedby` |
| Target | 48×44 |
| Track | 44×24, pill, 2px border; off: bg `--color-text-secondary` at 30%, border `--color-border`; on: bg and border `--color-accent` |
| Thumb | 16px, 6px from the target's left edge, moves 20px; off `--color-text`, on `--color-on-accent` |
| Motion | transform and colors 200ms `--ease-standard`; nothing with reduced motion [MOT-05] |
| Focus, disabled | global 2px outline offset 2 on the target; disabled 50%, `cursor: not-allowed`, reason visible |

- Keep the 48×44 target, the 44×24 track and the 16px thumb moving 20px in 200ms; label left, switch right [FRM-13].
- Markup: `<button type="button" role="switch" aria-checked="false">` labelled by its `<label for>`; Space and Enter
  toggle it.

```css
.c-switch { position: relative; flex-shrink: 0; width: 48px; height: 44px; padding: 0; border: 0;
  border-radius: 9999px; background: none; cursor: pointer; }
.c-switch::before { content: ""; position: absolute; left: 2px; top: 10px; width: 44px; height: 24px;
  border: 2px solid var(--color-border); border-radius: 9999px;
  background: color-mix(in oklab, var(--color-text-secondary) 30%, transparent);
  transition: background-color var(--duration-state) var(--ease-standard), border-color var(--duration-state) var(--ease-standard); }
.c-switch__thumb { position: absolute; left: 6px; top: 14px; width: 16px; height: 16px; border-radius: 9999px;
  background: var(--color-text); transition: transform var(--duration-state) var(--ease-standard); }
.c-switch[aria-checked="true"]::before { background: var(--color-accent); border-color: var(--color-accent); }
.c-switch[aria-checked="true"] .c-switch__thumb { transform: translateX(20px); background: var(--color-on-accent); }
.c-switch:disabled { opacity: 0.5; cursor: not-allowed; }
```

```text
row:    overflow-hidden rounded-surface border border-border-subtle bg-surface/50
main:   flex min-h-11 items-center justify-between gap-3 px-4 py-2
help:   border-t border-border-subtle px-4 py-3 text-xs leading-relaxed text-text-secondary
switch: relative h-11 w-12 shrink-0 rounded-full before:absolute before:top-2.5 before:left-0.5 before:h-6
        before:w-11 before:rounded-full before:border-2 before:border-border before:bg-text-secondary/30
        aria-checked:before:border-accent aria-checked:before:bg-accent disabled:opacity-50
thumb:  absolute top-3.5 left-1.5 size-4 rounded-full bg-text transition-transform duration-200 ease-standard
        group-aria-checked:translate-x-5 group-aria-checked:bg-on-accent   (add `group` to the switch)
```

## Checkbox and radio

- Use native inputs, 16×16, `accent-color: var(--color-accent)`, inside a target of at least 44px: the `<label>`
  wraps the input and its text with min-height 44, gap 8, 14px text [BTN-02]. Without visible text (table cells) the
  label is a 44×44 box and the input carries an `aria-label`.
- Group related options in a `<fieldset>` whose `<legend>` looks like a field label (14px 500); group help and error
  go below the options.
- A master checkbox for partial selections sets `input.indeterminate = true`.
- Focus uses the global 2px outline, offset 2 [A11Y-01].

```html
<label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
  <input type="checkbox" class="size-4 accent-accent"> Notify members</label>
```

## Validation and saving

- Validate on submit: show every error at once and move focus to the first invalid field. After that first attempt,
  re-validate a field on each change and remove its error as soon as the value is valid; do not validate while the
  user types before the first submit [FRM-06].
- Write the rule or the fix, in at most 18 words, ending with a period; never "Invalid field" [TXT-05] [TXT-06]:

| Case | en | pt-BR | es |
|---|---|---|---|
| Required | Enter the project name. | Informe o nome do projeto. | Ingresa el nombre del proyecto. |
| Length | Use up to 80 characters. | Use até 80 caracteres. | Usa hasta 80 caracteres. |
| Range | Choose an end date after the start date. | Escolha uma data final posterior à inicial. | Elige una fecha final posterior a la inicial. |

- Attach field errors returned by the server to their fields with the same wiring. Show any other API error at the
  end of the form body, above the footer, as an inline danger alert (`role="alert"`) that says what happened and what
  to do, scrolled into view; the typed values stay [FRM-15]. "Try again" only for transient failures [STA-06].
- Disable Save only while the form is pristine or saving [FRM-07]. With a value missing or invalid it stays enabled:
  submitting is what shows the errors and takes the user to them [FRM-06].
- While saving: spinner and "Saving…" in the button [BTN-07], fields locked with `<fieldset disabled>`, the
  button outside it so focus stays; on failure,
  unlock them and keep the values.
- Treat the form as changed only while its values differ from the last saved ones; editing a field back to its
  original value makes it pristine again [FRM-10].
- Guard unsaved changes: closing the sheet or dialog, "Back", Esc, an overlay click or a route change asks "Discard
  changes?" with "Back" and "Discard changes" (Trash2) [OVL-10]; `beforeunload` guards reloads and closed tabs while
  the form is changed [FRM-09]. A successful save turns the guard off.
- After saving, close the sheet or dialog and show a toast ("Project saved." / "Projeto salvo." / "Proyecto
  guardado.") [TST-01]; a page form keeps the saved values as its new baseline.

## Read-only by permission

- When the user may view but not change the data, keep every control visible and wrap them in `<fieldset disabled>`
  (reset `min-width: 0; margin: 0; padding: 0; border: 0`). Show the reason at the top of the form in an info banner
  (en "You can view these settings but not change them." / pt-BR "Você pode consultar estas configurações, mas não
  alterá-las." / es "Puedes consultar esta configuración, pero no modificarla.") and point the disabled Save button
  at it with `aria-describedby` [FRM-11] [BTN-08].
- A single option blocked by a business rule stays visible and disabled, with the reason as help text below it
  (states-feedback.md).

## New rules in this file

| ID | Rule | Verification |
|---|---|---|
| FRM-10 | The form counts as changed only while values differ from the last saved values | B: change a field, then restore it: Save is disabled again and closing asks nothing |
| FRM-11 | Read-only by permission: controls visible inside `fieldset disabled`, with a visible reason and Save disabled | B/M: no control hidden; reason text on screen; Save `aria-describedby` points to it |
| FRM-12 | The clear button is 44×44, appears only when the field has a value, and returns focus to the field | B: after a click on clear, `document.activeElement` is the input and its value is empty |
| FRM-13 | Switch: target 48×44, track 44×24, thumb 16 moving 20px in 200ms; label on the left, switch on the right | B: computed sizes and transition duration; switch is the row's last element |
| FRM-14 | An error hides the field's help and warning; `aria-describedby` references only rendered messages | S/B: no field shows an error together with help or warning; every referenced id exists |
| FRM-15 | API errors not tied to a field appear at the end of the form body, above the footer, with `role="alert"` | B: the alert is the last child of the body and precedes the footer |
