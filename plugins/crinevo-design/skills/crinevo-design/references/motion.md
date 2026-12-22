# Motion

Duration and easing tokens, the properties that may animate, and the exact motion of overlays, tabs, disclosures, the
sidebar, live lists and timed feedback, with reduced motion in CSS and JavaScript. Read it before adding any
transition or animation; charts and counters are detailed in [data-viz.md](data-viz.md).

## Contents

1. Tokens
2. What may animate
3. Overlays: enter and exit
4. Tabs and content transitions
5. Disclosure and chevrons
6. Sidebar and drawer
7. Small transitions and loops
8. Anti-flicker timings
9. Live lists
10. Stagger and reveal
11. Reduced motion
12. New rules in this file

## 1. Tokens

| Token | Value | Use |
|---|---|---|
| `--duration-micro` | 150ms | hover fills, fades, dialogs, menus, popovers, tooltips, content fade, sidebar content fade, skip link |
| `--duration-state` | 200ms | chevrons, switch thumb, tab indicator, button colors, list reordering |
| `--duration-layout` | 250ms | sheets, drawer, disclosure, height transitions, sidebar width, counter updates |
| `--duration-data` | 700ms | chart drawing |
| `--duration-counter` | 680ms | first count-up of a number |
| `--stagger` | 60ms | delay between siblings that enter together |
| (theme) | 300ms | `background-color` and `color` of `body` when the theme changes (`base.css`) |

| Easing | Value | Tailwind | Use |
|---|---|---|---|
| `--ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | `ease-out` | fades, dialogs, menus, popovers, tooltips, tab indicator, charts |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | `ease-standard` | sheets, drawer, disclosure, chevrons, switch, theme colors |
| `--ease-emphasized` | `cubic-bezier(0.22, 1, 0.36, 1)` | `ease-emphasized` | sidebar width, content height transitions |
| `--ease-reveal` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | `ease-reveal` | landing reveal only |
| easeOutCubic (JS) | `1 - (1 - t) ** 3` | — | counters |

- Use only the durations above; the landing adds 650 and 800ms for its reveal and 900ms for its charts [MOT-01].
  Delays (400ms tooltip, 700ms refresh indicator) and the two loops in section 7 are not durations.
- Use only the easings above [MOT-02]. In Tailwind, durations are bare numbers: `duration-150`, `duration-250`.

## 2. What may animate

- Animate only `transform` (including `translate`, `scale`, `rotate`), `opacity`, `clip-path`, `grid-template-rows`
  and `height` through the Web Animations API [MOT-06].
- Also allowed: color properties (`color`, `background-color`, `border-color`, `fill`) on hover and state changes;
  the sidebar `width` [LAY-02]; the tab indicator's `width` and `height` (absolutely positioned, nothing reflows); a
  chart line's `stroke-dashoffset` [DAT-01].
- Never animate `top`, `left`, `margin`, `padding`, `box-shadow` or `filter`, and never animate on the first render.

## 3. Overlays: enter and exit

| Overlay | Enter | Exit | Duration · easing | Scrim |
|---|---|---|---|---|
| Sheet | `translateX(100%)` → 0 + fade | the reverse | 250ms · standard | fade 250ms |
| Navigation drawer | `translateX(-100%)` → 0 | the reverse | 250ms · standard | fade 250ms |
| Dialog, confirmation | fade + `scale(0.95)` → 1 | the reverse | 150ms · ease-out | fade 150ms, always |
| Popover, select list | fade + scale 0.95 → 1 from the trigger side | the reverse | 150ms · ease-out | none |
| Menu | fade + scale 0.95 → 1 from the trigger side | fade | 150ms · ease-out | none |
| Tooltip | fade, after a 400ms delay on hover or focus | fade | 150ms · ease-out | none |

- Animate both directions for every way of closing: `Esc`, outside click, X, "Back", after submit [OVL-04].
- On close: set `data-state="closed"`, make the panel `inert`, move focus back to the trigger, play the exit, then
  unmount when it ends [OVL-05], [MOT-08]. Reopening during the exit cancels it and removes `inert`.
- Use CSS keyframe animations (not transitions) for overlays: headless libraries such as Radix keep the element
  mounted while a keyframe animation plays. Use individual `scale`/`translate` properties when the panel is already
  positioned with `transform`.

CSS and keyframes: [overlays.md](overlays.md) §3 and §4. The close sequence: `overlay.js` in
[implementation-css.md](implementation-css.md) §7. With Tailwind:

```html
<div role="dialog" class="data-[state=open]:animate-[c-pop-in_150ms_var(--ease-out)]
  data-[state=closed]:animate-[c-pop-out_150ms_var(--ease-out)_forwards]">…</div>
```

## 4. Tabs and content transitions

- **Indicator**: one absolutely positioned element under the tab labels, moved with `translate` and sized with
  `width`/`height`, 200ms ease-out; measured with a `ResizeObserver`; hidden until its first measurement, which never
  animates [MOT-04]. The active tab scrolls into view (`behavior: 'smooth'`, `'instant'` with reduced motion).
- **List**: as wide as its tabs, never stretched over the page: 4px padding and gap, radius 12, `--color-surface`; tabs 44
  high, padding 8/16, optional icon 16. On narrow screens it scrolls sideways without a visible scrollbar.
- **Content**: wrap the panels in a content transition. When the content changes, animate the wrapper `height` from the
  old to the new value with WAAPI, 250ms emphasized, and fade the new content in over 150ms ease-out [MOT-04].
- While the next content loads (`aria-busy="true"`), hold the current height (never shrink and grow again) and keep the
  current content at 70 % opacity without pointer events; do not use `inert`, so keyboard focus stays where it was.
- Never animate the first measurement, a change caused by the container width (window resize), a wrapper whose nested
  wrapper is already animating, or anything under reduced motion [MOT-09]. Measure an inner element with
  `display: flow-root` so child margins are inside the measured height; set `overflow: hidden` only while animating.

```css
.c-tabs { position: relative; isolation: isolate; display: flex; gap: 4px; width: fit-content; max-width: 100%; padding: 4px;
  overflow-x: auto; scrollbar-width: none; border-radius: var(--radius-surface); background: var(--color-surface); }
.c-tab { display: inline-flex; flex-shrink: 0; align-items: center; gap: 8px; min-height: var(--target-min); padding: 8px 16px; border: 0;
  border-radius: var(--radius-control); background: none; color: var(--color-text-secondary); font: 500 0.875rem/1.25rem var(--font-sans);
  cursor: pointer; transition: color var(--duration-state) var(--ease-out); }
.c-tab[aria-selected="true"] { color: var(--color-on-action); }
.c-tabs:not([data-ready]) .c-tab[aria-selected="true"] { background: var(--color-action); }  /* until the indicator is measured */
.c-tab:focus-visible { outline-offset: -2px; }
.c-tabs__indicator { position: absolute; top: 4px; left: 0; z-index: -1; height: var(--target-min); border-radius: var(--radius-control);
  background: var(--color-action); }  /* width and translate from the selected tab's offsetWidth and offsetLeft */
.c-tabs[data-ready] .c-tabs__indicator { transition: translate var(--duration-state) var(--ease-out), width var(--duration-state) var(--ease-out); }
```

`heightTransition()` in [implementation-css.md](implementation-css.md) §8 implements all of this.
The same wrapper smooths any in-place content swap: period selectors, filters inside a card, paginated panels.

## 5. Disclosure and chevrons

- Expand and collapse with `grid-template-rows: 0fr ↔ 1fr` plus `opacity`, 250ms standard; the inner element has
  `min-height: 0; overflow: hidden` [MOT-03].
- The trigger is a `<button>` with `aria-expanded` and `aria-controls`; the closed panel is `inert`. If focus is inside
  when it collapses, move it to the trigger first.

| Chevron | Icon | Rotation | Duration · easing |
|---|---|---|---|
| Expand in place (disclosure, "Show values") | ChevronDown | 0 → 180° | 200ms · standard |
| Navigation group in the sidebar | ChevronRight | 0 → 90° | 200ms · standard |

```css
.c-disclosure__panel { display: grid; grid-template-rows: 0fr; opacity: 0;
  transition: grid-template-rows var(--duration-layout) var(--ease-standard),
              opacity var(--duration-layout) var(--ease-standard); }
.c-disclosure__panel[data-state="open"] { grid-template-rows: 1fr; opacity: 1; }
.c-disclosure__panel > div { min-height: 0; overflow: hidden; }
.c-disclosure__chevron { transition: rotate var(--duration-state) var(--ease-standard); }
[aria-expanded="true"] > .c-disclosure__chevron { rotate: 180deg; }
```

```html
<div class="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-250 ease-standard
  data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-100"><div class="min-h-0 overflow-hidden">…</div></div>
```

## 6. Sidebar and drawer

- Expanded 320px ↔ compact 72px: `width` 250ms emphasized; after each switch the sidebar content fades in from
  opacity 0 over 150ms ease-out [LAY-02]. No transition with reduced motion.
- The initial state (expanded or compact, sidebar or drawer) comes from CSS and the stored preference before the first
  paint; never render one state and animate to another after hydration [RSP-01].
- Below 1280px the navigation is a drawer: `translateX(-100%)` → 0, 250ms standard, with a scrim.

## 7. Small transitions and loops

| Element | What changes | Duration · easing |
|---|---|---|
| Button (all variants) | colors | 200ms · ease-out |
| Row hover, menu item highlight, link underline | colors | 150ms · ease-out |
| Switch thumb | `translate` 20px | 200ms · standard |
| Skip link | `translate` from above the viewport | 150ms · ease-out |
| Theme change | `body` `background-color`, `color` | 300ms · standard |
| Skeleton | opacity 1 → 0.5 → 1 pulse, 2s loop (Tailwind `animate-pulse`) | stops with reduced motion |
| Spinner (LoaderCircle) | `rotate` 360°, 1s linear loop (`animate-spin`) | always next to text ("Saving…") |

The skeleton pulse and the spinner are the only infinite animations.

## 8. Anti-flicker timings

No intermediate state may be visible for less than 300ms [STA-09]. Use these delays and minimum display times
[MOT-10]:

| Feedback | Show after | Keep at least | Notes |
|---|---|---|---|
| Refresh indicator while data is kept on screen | 700ms | 400ms | its width is reserved, nothing moves [STA-03] |
| Retry ("Try again" with spinner) | immediately | 800ms | the button stays disabled meanwhile |
| Global preparation notice (opening an overlay that loads data, trigger without icon) | 250ms | — | a trigger with an icon shows its spinner and `aria-busy` immediately [OVL-12] |
| Skeleton → content | — | — | skeleton has the final measurements: CLS 0 [STA-01] |

```js
function delayedIndicator(show, hide, { delay = 700, min = 400 } = {}) {
  let timer, shownAt = 0;
  return {
    start() { timer = setTimeout(() => { shownAt = performance.now(); show(); }, delay); },
    stop() {
      clearTimeout(timer);
      if (!shownAt) return;
      setTimeout(() => { shownAt = 0; hide(); }, Math.max(0, min - (performance.now() - shownAt)));
    },
  };
}
```

## 9. Live lists

Lists that change while visible (activity feeds, file upload lists, task boards) keep the reader's place [MOT-11]:

- Before applying an update, record each row's top by key and the first visible row with its offset from the top of
  the scroll container.
- After the update, before paint: restore the scroll so that row keeps its offset. A container scrolled to the top stays
  at the top (new rows appear); a new filter, sort or page resets to the top without animation.
- FLIP within the same filter, sort and page: moved rows animate `translateY(delta)` → 0, new rows fade in, removed
  rows fade out as a copy above the list; 200ms ease-out. No FLIP with reduced motion; the scroll anchor still applies.
- A refresh that returns the same data changes nothing in the DOM [STA-08].

```js
const timing = { duration: 200, easing: 'cubic-bezier(0, 0, 0.2, 1)' };
for (const row of list.querySelectorAll('[data-key]')) {
  const before = previousTops.get(row.dataset.key);
  const delta = before === undefined ? 0 : before - row.getBoundingClientRect().top;
  if (before === undefined) row.animate([{ opacity: 0 }, { opacity: 1 }], timing);
  else if (Math.abs(delta) > 1) row.animate([{ translate: `0 ${delta}px` }, { translate: '0 0' }], timing);
}
```

## 10. Stagger and reveal

- Siblings that enter together (KPI cards, chart groups) start `index × 60ms` apart, on their first reveal only; never
  on updates, pagination or filters.
- Landing reveal: 650ms for titles, 800ms for visuals, offset 10–12px, delay 150 + min(i, 3) × 70ms, `--ease-reveal`,
  once per page load, after `load`, with the space reserved; nothing under reduced motion [LND-04]. See
  [landing.md](landing.md).
- Charts and counters: 700ms and 680ms, once per context, triggered at 55 % visibility [MOT-07]; see
  [data-viz.md](data-viz.md).

## 11. Reduced motion

- CSS: `base.css` sets every animation and transition (`::backdrop` and `::details-content` included) to 1ms, one
  iteration, and `scroll-behavior: auto` under
  `prefers-reduced-motion: reduce` [MOT-05]. Components may add `motion-reduce:transition-none` or
  `motion-reduce:animate-none`, but not on an overlay whose unmount waits for `animationend` unless the code
  checks `getAnimations()`, as `overlay.js` does.
- JavaScript: the CSS rule does not reach `element.animate()`, `requestAnimationFrame` loops or `scrollTo`. Check the
  media query before each animation and listen for changes; jump counters and charts to their final values, scroll with
  `behavior: 'instant'`, show revealed content at once.
- Reduced motion removes movement, never feedback: focus still moves, states still change, spinners keep their text.

```js
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => reducedMotion.matches;
reducedMotion.addEventListener('change', () => { /* finish running animations at their end state */ });
```

## 12. New rules in this file

| ID | Rule | Verification |
|---|---|---|
| MOT-08 | A closing overlay is `inert` and focus is already on the trigger while its exit animation runs | B: during the exit, the panel has `inert` and `document.activeElement` is the trigger |
| MOT-09 | Height transitions skip the first measurement, width-driven changes and reduced motion, and hold the height while content loads | B: `getAnimations()` empty after mount and after a resize; height never decreases while `aria-busy` |
| MOT-10 | Timed feedback follows the table: refresh 700ms delay / 400ms minimum, retry 800ms minimum, preparation notice after 250ms | B: measured show delay and visible time |
| MOT-11 | Live lists keep the first visible row in place on update and animate moves only within the same filter, sort and page | B: the anchor row's top changes ≤ 1px after an update |
