# Accessibility

WCAG 2.2 level AA applied to this design system, with the exact values and markup each component must use. Read it
when building any interactive screen and when auditing; component files repeat only what is specific to them.

## Contents

1. Contrast
2. Focus
3. Targets and pointer
4. Keyboard
5. Structure and language
6. Names, icons and states
7. Live regions
8. Forms
9. Tables
10. Dialogs, sheets, menus and tooltips
11. Reflow, zoom and text spacing
12. Motion
13. Color is never the only carrier
14. Disabled and unavailable controls
15. New rules in this file

## 1. Contrast

- Text ≥ 4.5:1; text ≥ 24px, or ≥ 18.66px at 600+, ≥ 3:1 [TOK-03]. Control borders, icons that carry meaning and the
  focus outline ≥ 3:1 against what is next to them [TOK-04]. Verify with `scripts/check-contrast.mjs` and in the
  browser; ratios of the default palette are in [color-system.md](color-system.md).
- `text-muted` never on `status-surface` (4.39:1); `border-subtle` (1.57:1) never the only outline of a control.
- Placeholders use `text-muted` (5.54:1) but never replace the label. Text over images or gradients sits on a solid
  token surface.
- Disabled controls are exempt from contrast, but the text explaining why they are disabled is not.

## 2. Focus

- One style everywhere: `outline: 2px solid var(--color-focus); outline-offset: 2px`, 4px offset on text links without
  padding; ≥ 3:1 against the background [A11Y-01]. Show it on `:focus-visible` only; never remove it without a
  replacement.
- Fields replace the outline with an `accent` border plus a 4px ring at 25 % [FRM-03] and keep a transparent outline so
  the focus stays visible in forced-colors mode, where box shadows are removed [A11Y-10].
- A focused element is never hidden under sticky layers: in the app shell only `main` scrolls, so the header cannot
  cover it; pages with a sticky header (landing) set `scroll-padding-top` to the header height + 16px [A11Y-12].

```css
:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
a:focus-visible { outline-offset: 4px; }
.c-input:focus-visible { outline: 2px solid transparent; border-color: var(--color-accent);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--color-accent) 25%, transparent); }
```

## 3. Targets and pointer

- Every target ≥ 44 × 44px [BTN-02]; links inside running text are the only exception, at ≥ 24px (WCAG 2.5.8).
- Small visuals get the full target through padding or a pseudo-element: checkbox 16px in a 44px cell, sort icon 16px in
  a 44px header button, chip remove icon in a ≥ 44px chip [LST-09]. Adjacent targets never overlap.
- Anything done by dragging (reordering, resizing, moving between groups) also works with single clicks or a menu
  ("Move up", "Move down", "Move to…") [A11Y-13].
- Actions fire on pointer up (native `click`), so a press can be cancelled by moving away.

## 4. Keyboard

- Everything works with the keyboard in visual order; no positive `tabindex` [A11Y-02].
- `Enter` and `Space` activate buttons; `Esc` closes the topmost overlay, one layer per press, except while it is busy
  [OVL-06].
- Composite widgets (tabs, menus, radio groups, segmented controls, listboxes) take one Tab stop and move with the
  arrow keys; `Home` and `End` go to the first and last item.
- Keyboard shortcuts use a modifier (for example `Ctrl K` / `⌘ K` for search) and are shown with `<kbd>`; no
  single-character shortcuts.
- After an action removes the focused element (deleting a row, closing an overlay whose trigger is gone), move focus to
  the next row, the list heading or another stable element; never let it fall to `body`.
- A clickable row keeps a real link or button for its main action; the row click is an extra [LST-13].

## 5. Structure and language

- Skip link "Skip to content" is the first focusable element, visible on focus at 12px from the corner, above
  everything (`--z-skip-link` 500), and targets `<main id="content" tabindex="-1">` [A11Y-03].
- Landmarks: one `header`, `nav` with `aria-label` ("Main"), exactly one `main`, `footer`, `aside` for side panels.
- One `h1` per page (the page title); `h2` for sections and for dialog and sheet titles; no skipped levels.
- `<html lang>` matches the interface language and changes with it; language names in a language selector carry their
  own `lang` ("Português" `lang="pt-BR"`). Each page has its own `<title>`.

## 6. Names, icons and states

- Decorative icons have `aria-hidden="true"`; icons that carry meaning have text next to them or an accessible name
  [A11Y-04].
- Icon-only buttons have `aria-label` with verb + object ("Edit project", "Actions for Project Alpha") and a tooltip
  with the same text [TIP-01]. When a control has visible text, its accessible name starts with that text.
- Expose state with ARIA, not only with style: `aria-expanded` + `aria-controls` on disclosures, `aria-pressed` on
  toggles, `aria-selected` on tabs, `aria-current="page"` on the active navigation item, `aria-busy="true"` on a trigger
  that is preparing data [OVL-12].
- Link text says where it goes; no "click here". Mockups and decorative frames are `aria-hidden`.

## 7. Live regions

Announce every asynchronous change [A11Y-05]:

| Change | Announcement |
|---|---|
| Results after search, filter or page change | `role="status"` total in the pagination footer [PAG-01] |
| Background refresh of a list | visually hidden `role="status"` next to the 2px progress bar |
| Saving or processing | button text "Saving…"; in a dialog title, spinner + visually hidden "Processing…" |
| Field errors after submit | `role="alert"` on each error text [FRM-04]; focus moves to the first invalid field |
| Sign-in failure | alert at the top of the card receives focus [ACC-03] |
| Toast | polite region; a toast with an action pauses while hovered or focused, and the action also exists elsewhere |
| Chart tooltip | visually hidden `aria-live="polite"` copy of the tooltip text [DAT-03] |

- Mount every live region empty with the page and change only its text; a region inserted together with its text
  is often not announced. Use polite by default; `role="alert"` only for errors that block the task [A11Y-08].
- Do not re-announce text that did not change (a background refresh with the same data stays silent) [STA-08].

## 8. Forms

- Every field has a visible `<label for>` [FRM-01]; help and error texts are linked with `aria-describedby`; invalid
  fields get `aria-invalid="true"` and a `danger` border [FRM-04].
- Required fields: `required` attribute + asterisk with `aria-hidden="true"` (the attribute is already announced)
  [FRM-05].
- Group radios, checkboxes and form sections with `fieldset` + `legend`; disable a whole section without permission
  with `<fieldset disabled>`.
- Personal-data fields declare `autocomplete` (`name`, `email`, `tel`, `current-password`, `new-password`,
  `one-time-code`); password fields allow paste and password managers; "Show password" is a button with visible text
  [A11Y-14].
- Error text states the rule or the fix [FRM-06]; data already entered in a flow is never asked again.

## 9. Tables

- Every data table has a `<caption>` (visually hidden is fine), `scope="col"` on header cells, the main name cell as
  `<th scope="row">`, and `aria-sort="ascending"` or `"descending"` only on the sorted column [LST-12].
- Sorting is a `<button>` inside the `<th>`; the actions column header has text ("Actions").
- Selection checkboxes are labelled "Select {name}"; the master checkbox "Select all on this page" uses the native
  indeterminate state.
- Below the table breakpoint the list version is a `ul` of items whose label/value pairs use `dl` [LST-10].
- Never use tables for layout.

## 10. Dialogs, sheets, menus and tooltips

- Dialogs and sheets: `role="dialog"` (`role="alertdialog"` for confirmations), `aria-modal="true"`,
  `aria-labelledby` → title, `aria-describedby` → description, the rest of the page `inert` while open [A11Y-09].
- Focus is trapped inside; initial focus goes to the first field, otherwise the title (`tabindex="-1"`); in a
  destructive confirmation, to "Cancel"; on close it returns to the trigger [OVL-06]. While the exit animation runs the
  panel is `inert` and focus is already back on the trigger [MOT-08].
- Close button: 44 × 44px, `aria-label="Close"`. Content scrolls inside the panel; the page behind does not scroll.
- Native `<dialog>` with `showModal()` provides the inert background and `Esc`; libraries such as Radix or React Aria
  are equally valid.
- Menus return focus to their trigger on `Esc` or after choosing an item.
- Tooltips (`role="tooltip"`, linked with `aria-describedby`) open on hover and keyboard focus, stay open while the
  pointer moves onto them, close on `Esc`, and never hold information that exists nowhere else (WCAG 1.4.13).

## 11. Reflow, zoom and text spacing

- At 320 CSS px wide and at 200 % zoom nothing is lost and the page never scrolls horizontally [A11Y-06]; only a
  declared dense table may scroll inside its frame [LST-11].
- With WCAG text spacing applied (line height 1.5, paragraph spacing 2×, letter spacing 0.12em, word spacing 0.16em) no
  text is clipped or overlaps: text containers use `min-height`, never a fixed `height` with `overflow: hidden`
  [A11Y-11].
- Never block zoom (`user-scalable=no`, `maximum-scale`) or lock orientation. Font sizes in `rem`.

## 12. Motion

- With `prefers-reduced-motion: reduce`, nothing animates longer than 1ms; counters and charts show final values
  [MOT-05]. JavaScript animations check `matchMedia` themselves; see [motion.md](motion.md).
- Nothing flashes more than 3 times per second. Anything that moves on its own for more than 5s (looping mockup,
  ticker) has a pause control.

## 13. Color is never the only carrier

- Status = icon + text in the tone; required = asterisk + `required`; selected tab = fill + `aria-selected`; active
  navigation = fill + `aria-current`; sort direction = icon shape; chart series = line style or marker [TOK-06],
  [DAT-04].
- Links inside running text are underlined (offset 4px); standalone text buttons underline on hover [BTN-04].

## 14. Disabled and unavailable controls

- Controls the user cannot use stay visible and disabled, never hidden [LAY-06], [MNU-02]; 50 % opacity [BTN-05].
- When the reason is not obvious, it is real text: below the label in menus (12px), as help text under a field, or in
  a control hint linked with `aria-describedby`. Never the `title` attribute [TIP-02].
- Native `disabled` removes the control from the Tab order, so its reason must be visible text. When the reason lives
  in a hint that opens on focus, use `aria-disabled="true"`, keep the control focusable and ignore activation in the
  handler [A11Y-07].
- An obvious state needs no reason (Save disabled while nothing changed [FRM-07]).

## 15. New rules in this file

| ID | Rule | Verification |
|---|---|---|
| A11Y-07 | A disabled control whose reason is not obvious exposes it as text linked by `aria-describedby`; a reason shown only on focus requires `aria-disabled` on a focusable control; never `title` | S: disabled controls with a reason reference an existing element; 0 `title` |
| A11Y-08 | Live regions are mounted empty with the page, polite by default; `role="alert"` only for blocking errors | S: `aria-live`/`role=status` elements are not rendered conditionally |
| A11Y-09 | Dialogs and sheets have `role`, `aria-modal`, `aria-labelledby`, `aria-describedby` and an inert background | S/B: attributes present; outside elements `inert` while open |
| A11Y-10 | Fields that show focus with a box-shadow ring also set a transparent 2px outline | B: focus visible on fields with forced colors emulated |
| A11Y-11 | WCAG text spacing causes no clipping or overlap | B: probe with the four overrides finds 0 clipped text boxes |
| A11Y-12 | Focused elements are never covered by sticky layers | B: tabbing through the page, each focused box is fully inside the visible area |
| A11Y-13 | Every drag interaction has a click or menu alternative | M |
| A11Y-14 | Personal-data fields have `autocomplete`; password fields allow paste | S: inputs of type email, tel, password and name fields carry `autocomplete`; no paste blocking |
