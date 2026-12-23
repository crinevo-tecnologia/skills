# Browser validation

How to validate screens visually: choosing a browser, what to measure, how to use `scripts/layout-probe.js`,
and the fallback when no browser is available. Read it before measuring anything in a browser.

## Contents
- [Choosing the browser](#choosing-the-browser)
- [Safety rules](#safety-rules)
- [The probe](#the-probe)
- [Measurement matrix](#measurement-matrix)
- [Procedures](#procedures)
- [Without a browser](#without-a-browser)
- [Recording results](#recording-results)

## Choosing the browser

Ask once per task, describing capabilities instead of tool names, for example:

> To check the screens visually I can use: (1) a browser built into your app or editor, (2) an extension in
> your own browser, (3) headless automation that runs in the background, or (4) no browser, reviewing the
> code and your screenshots. Which one should I use?

Use the answer for the rest of the task. If the chosen browser is unavailable, say so and ask before switching.

## Safety rules

- Do not persist changes: opening forms and triggering client-side validation is fine; creating, editing or
  deleting data needs the user's approval first.
- Never send messages, emails or notifications from the app under test.
- Never type passwords or secrets. When a page needs sign-in, ask the user to sign in in the browser.
- Do not start, stop or restart the user's servers or containers; stop only processes you started.
- Keep the browser visible while measuring durations: hidden tabs throttle animation frames and timers.
- The probe only reads the page and keeps results local; it sends nothing anywhere.

## The probe

Inject the content of `scripts/layout-probe.js` (console, the automation tool's evaluate function, or a
`<script>` tag in a local preview). It defines `window.crinevoProbe`:

| Call | Returns | Rules |
|---|---|---|
| `crinevoProbe.run({ root: 'main' })` | `{ meta, summary, findings[] }` with rule ID, severity, message, selector | many |
| `crinevoProbe.cls()` | cumulative layout shift since load (buffered) and the last shifts | RSP-01, STA-01 |
| `crinevoProbe.watchMutations(3000, 'main')` | Promise with the number of DOM mutations in the window | STA-08 |
| `crinevoProbe.watchExit('[role="dialog"]')` | Promise: whether the overlay, its panel or its scrim animated before leaving the DOM (hover effects inside do not count) | OVL-05 |
| `crinevoProbe.watchMotion(() => button.click())` | Promise: `{ smooth, jumps[], appeared[], vanished[] }`, what moved, resized, appeared or vanished without an animation after the action | MOT-12 |
| `crinevoProbe.animations()` | running animations with duration and easing | MOT-01, MOT-05 |
| `crinevoProbe.box(sel)` / `crinevoProbe.gap(a, b)` | rect, paddings, font / distance and alignment | spacing rules |

`run()` checks: horizontal overflow of the page, of `main` and of other scroll areas (declared dense tables and named
focusable regions are skipped), a document that scrolls behind the shell, `lang`, main landmark, skip link, CLS, targets under 44px (24px for inline text
links), interactive elements without a name, `title` used as a hint, text under 12px, text contrast against the
effective background, opacity of the element and its ancestors included (skips images, gradients and fading elements),
invisible elements reserving space, icons against the border of their control, controls and
labels glued to each other,
native select arrows, table caption/scope/layout, header 44px and rows of at least 60px, actions column
last and 96px wide, animation durations outside the scale, reduced-motion violations, page title size and weight. A
table restyled as a list is skipped. Treat `info` findings as prompts to look, not as failures.

## Measurement matrix

| Dimension | Values |
|---|---|
| Widths | 375, 768, 1024, 1280, 1536, 1920 (plus 360–430 phones and 2560 when relevant) |
| Themes | light, dark, system (emulate `prefers-color-scheme`) |
| Motion | normal and `prefers-reduced-motion: reduce` |
| Zoom | 200% (or a 640px-wide viewport at 2× text) and 320 CSS px reflow |
| States | loading, empty, no results, error, permission, read-only, long content |

Prioritize: the changed screens at 375, 1280 and 1536 in both themes; then the rest of the matrix.

## Procedures

**Layout shift on load.** Reload at each width, wait for data, run `crinevoProbe.cls()`. Expected 0 (≤0.01).
Pay special attention to the shell at 375 and 768px: layout decided after hydration is a blocker.

**Spacing and alignment.** Use `box()` and `gap()` on the page header, filters, table, sheet header/footer and
form fields; compare with the recipe tables. Report differences over 1px.

**Revalidation.** Start `watchMutations(5000)`, then trigger a background refresh (switch focus away and back,
or wait for the polling interval) without changing data. Expected 0 mutations.

**Overlays.** For each sheet, dialog and menu: open with click and keyboard, close with the close button, ESC, outside
click and the back action. Call `watchExit()` before closing; expect `exitAnimated: true`; `removed: false` is normal
for overlays that are hidden instead of removed. Check that focus returns to the trigger and that the page behind does
not scroll or shift.

**Tabs and disclosure.** Switch tabs and expand sections: the indicator moves in 200ms and the content height
changes in 250ms without jumps; with reduced motion nothing animates.

**Every change the user causes** [MOT-12]. For each control of the motion inventory, run `watchMotion()` on the action and on
its reverse (apply and clear a filter, select and deselect, pick each option, submit an empty form, add and remove an
item). Expected `smooth: true`; a jump lists the element, the distance and the time. Reduced motion must be off.

**Durations.** `animations()` while an animation runs; compare with 150/200/250/700/680ms (landing 650/800/900).

**Responsiveness.** At every width: no horizontal scroll, no empty columns larger than 25% of the usable width,
toolbar labels collapse below 768px with names kept, tables switch to lists by container width.

**Contrast and themes.** Run `run()` in light and dark; check focus rings by tabbing through the page.

## Without a browser

1. Review the code statically against rules marked S in [checklist.md](checklist.md).
2. Ask the user for screenshots at 375, 768, 1280 and 1536px in light and dark, plus any open sheet or dialog.
3. Mark rules marked B as "not measured" in the report; never claim they pass.

## Recording results

For each finding keep: rule ID, page and width, theme, selector or screenshot region, measured vs expected value.
Summarize by severity in the report (see `assets/audit-report-template.md`).
