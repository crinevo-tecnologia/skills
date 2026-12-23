# Data visualization

Charts, KPI cards and animated numbers: colors, marks, motion, tooltips and accessible alternatives. Read it before
building or auditing any chart (hand-written SVG or any chart library) or metric card. General motion rules are in
[motion.md](motion.md).

## Contents

1. Principles
2. Colors and marks
3. Motion
4. Tooltip and accessible alternatives
5. KPI card
6. Animated counters
7. New rules in this file

## 1. Principles

- The same rules apply to hand-written SVG and to libraries. With a library, set its animation to the timings below or
  disable it and animate yourself; disable it under reduced motion.
- A chart sits in a card (radius 12, 1px `border-subtle`, padding 16) with a title 18/28 600 and an optional
  description 14/20 `text-secondary` 4px below it.
- The chart area keeps its final size before data arrives (skeleton with the same height); axes and gridlines render
  at once; only the marks animate [STA-01].
- Every number is formatted with `Intl.NumberFormat` in the interface locale and uses `tabular-nums` [TYP-04].

## 2. Colors and marks

| Element | Value |
|---|---|
| Main series | `accent`; line stroke 2.5px, round joins; bars filled `accent` |
| Comparison series (previous period, target, other group) | neutral: `text-secondary` or `border`; lines dashed `7 4` |
| Series whose meaning is a status (overdue, failed, completed) | `danger`, `warning` or `success`, only then |
| Gridlines | `border-subtle`, 1px, three lines (0, half, maximum) |
| Axis labels | 12px, `text-muted`, `tabular-nums`; y labels right-aligned next to the axis |
| Active point | vertical guide in `border` dashed `3 4`; dot with `background` fill and 3px stroke in the series color |
| Horizontal value bars | track `surface`, 8px high, `rounded-full`; fill in the series color |
| Legend | 12–14px `text-secondary`; swatch 16px wide drawn with the series stroke style |

- Use `accent` for the main series, neutrals for comparison, and status colors only when the series means that status
  [DAT-05]. Data marks need ≥ 3:1 against the background: `accent` 6.97, `text-secondary` 8.51, `border` 4.18 (light);
  never `border-subtle` (1.57) for a mark.
- Distinguish every series without color: line style (solid vs dashed `7 4`), markers or direct labels, repeated in
  the legend and the tooltip [DAT-04], [TOK-06].

## 3. Motion

| Mark | Animation | Duration · easing |
|---|---|---|
| Line | `pathLength="1"`, `stroke-dasharray: 1`, `stroke-dashoffset: 1 → 0` | 700ms · ease-out |
| Bars | `scale` 0 → 1 from the baseline (`transform-origin: bottom`, `transform-box: fill-box` in SVG) | 700ms · ease-out |
| Each additional series | same animation, starts 90ms after the previous one | — |
| Point markers | fade in when the line has been drawn | 200ms · ease-out |

- Draw lines with `stroke-dashoffset` and grow bars with `scale`, never by animating `width`, `height` or `points`
  [DAT-01], [MOT-06].
- Start when 55 % of the chart is visible, after 180ms, once per context [DAT-02], [MOT-07]:
  - For a chart taller than the viewport, use the threshold `min(0.55, 0.8 × available height ÷ chart height)`, with a
    bottom root margin of −64px; cancel the pending start if it leaves the view or the page becomes hidden.
  - Context = the data scope (period, filter, entity). A new context re-creates the chart and plays again; a refresh in
    the same context updates the marks in place without replaying.
  - With reduced motion, show the final state immediately.
  - Never leave a visible chart empty or a number at 0 waiting for an event that may not come: after loading in a
    background tab, the reveal starts when the page is shown.
- Draw the SVG at the measured width of its box (`ResizeObserver`), with 1 unit = 1px; a scaled `viewBox` would shrink the
  12px labels. Anchor the first axis label to the start and the last to the end, so none leaves the plot area.

```css
.c-chart__grid { stroke: var(--color-border-subtle); }
.c-chart__axis { fill: var(--color-text-muted); font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.c-chart__line { fill: none; stroke: var(--color-accent); stroke-width: 2.5; stroke-dasharray: 1; stroke-dashoffset: 1; }
.c-chart__line--compare { stroke: var(--color-text-secondary); stroke-dasharray: 7 4; stroke-dashoffset: 0; }
.c-chart__bar { transform-box: fill-box; transform-origin: bottom; scale: 1 0; }
.c-chart[data-revealed] .c-chart__line:not(.c-chart__line--compare) { stroke-dashoffset: 0; transition: stroke-dashoffset var(--duration-data) var(--ease-out); }
.c-chart[data-revealed] .c-chart__bar { scale: 1 1; transition: scale var(--duration-data) var(--ease-out); }
.c-chart[data-revealed] :is(.c-chart__line, .c-chart__bar)[data-series="2"][data-series] { transition-delay: 90ms; }
```

A dashed comparison line cannot use the dash-offset draw (and has no `pathLength`); reveal it with
`clip-path: inset(0 100% 0 0)` → `inset(0)` over the same 700ms, or through a mask drawn with the dash-offset technique.

```js
// reveal-once.js: onShow starts what CSS cannot, for example animateCounter() [DAT-02] [DAT-07]
export function revealOnce(chart, { threshold = 0.55, delay = 180, onShow = () => {} } = {}) {
  const show = () => { chart.dataset.revealed = ''; onShow(chart); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return show();
  const ratio = Math.min(threshold, (0.8 * (innerHeight - 64)) / chart.getBoundingClientRect().height);
  let timer, inView = false;
  const check = () => {
    clearTimeout(timer);
    if (inView && !document.hidden) timer = setTimeout(() => {
      io.disconnect(); document.removeEventListener('visibilitychange', check); show();
    }, delay);
  };
  const io = new IntersectionObserver((entries) => {
    const last = entries.at(-1); // several can arrive at once: only the latest counts
    inView = last.isIntersecting && last.intersectionRatio >= ratio - 0.01; check();
  }, { threshold: [0, ratio], rootMargin: '0px 0px -64px 0px' });
  document.addEventListener('visibilitychange', check); // opened in a background tab: start when it is shown
  io.observe(chart);
}
```

## 4. Tooltip and accessible alternatives

- **Tooltip**: follows the pointer to the nearest point (`pointermove`; a tap keeps it open on touch); radius 8, 1px
  `border`, `background`, padding 12, `--shadow-lg`, 12px `text-secondary`; first line (date or category) 500 `text`;
  one row per series with its swatch, name and value (500 `text`, `tabular-nums`, right-aligned); stays inside the chart
  (aligned to the start or end near the edges); `pointer-events: none`.
- Mirror the tooltip in a visually hidden `aria-live="polite"` element mounted with the chart: "12 June: 42 created,
  37 completed" [DAT-03], [A11Y-08].
- Give the chart a text alternative [DAT-03]:
  - Wrap it in a `figure` with the visible title; the SVG has `role="img"` and an `aria-label` that summarizes type,
    measure, range and extremes, or `aria-hidden="true"` when that summary is visible text next to it.
  - Below the chart, a disclosure "Show values" opens a `<table>` (caption = chart title, visually hidden;
    `scope="col"`; numbers `tabular-nums`) inside a 288px max-height scroll area.
  - Keyboard users read the table; if the chart itself is focusable, arrow keys move the active point and update the
    live region.

| en | pt-BR | es |
|---|---|---|
| Show values · Hide values | Mostrar valores · Ocultar valores | Mostrar valores · Ocultar valores |

## 5. KPI card

**Use when** one number summarizes a measure; group 2–6 cards in a row above the charts they summarize.

**Anatomy** label row (label + info hint) · value · optional context line or progress bar [DAT-06].

| Part | Measurement |
|---|---|
| Card | radius 12, 1px `border-subtle`, `background`, padding 16, no shadow |
| Label | 14/20, 500, `text-secondary`; info hint: Info icon 16px, 8px after the label, in a 44px target, named "About {label}", opens a 288px hint |
| Value | 30/36, 600, `text`, `tabular-nums`, letter-spacing −0.025em, 8px below the label |
| Context line | 12/16, `text-secondary`, 4px below the value |
| Progress bar | 6px track `surface`, `rounded-full`, fill `accent` (`scale` 0 → value, 250ms), 12px below the value |
| Row of cards | 1, 2 or 4 columns by container width (3 for three cards), gap 16, never one card alone on a line: `.c-kpis` in [component-parts.md](component-parts.md) §4; each card spans 3 rows (label, value, context) of a `grid-template-rows: subgrid` grid so they align; context line and progress bar share the third; 2 rows when no card in the row has one |
| Card that opens or filters | the value holds a link, or a button with `aria-pressed` for a filter, named "{label}: {value}, show only these"; its target is stretched over the whole card, so hover and focus outline the card and never touch the text; icon 16 (Filter, ArrowRight) 8px after the value; an info hint stays above it (`z-index: 1`) |
| No value | "—" in `text-secondary`, no animation |

**States** loading: skeleton blocks at the label and value sizes (CLS 0); error: keep the last value with an inline
notice [STA-05]; empty: "—".

```css
.c-kpi { position: relative; display: grid; grid-row: span 3; grid-template-rows: subgrid; row-gap: 0; padding: 16px;
  border: 1px solid var(--color-border-subtle); border-radius: var(--radius-surface); background: var(--color-background); }
.c-kpi__label { font-size: 0.875rem; line-height: 1.25rem; font-weight: 500; color: var(--color-text-secondary); }
.c-kpi__value { display: flex; align-items: center; min-height: 2.25rem; margin-top: 8px; font-size: 1.875rem; line-height: 2.25rem; font-weight: 600;
  letter-spacing: -0.025em; font-variant-numeric: tabular-nums; color: var(--color-text); }
.c-kpi__action { display: inline-flex; align-items: center; gap: 8px; min-width: var(--target-min); min-height: var(--target-min); margin-block: -4px; padding: 0; border: 0;
  background: none; color: inherit; font: inherit; letter-spacing: inherit; text-decoration: none; cursor: pointer; }
.c-kpi__action::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
.c-kpi:has(> * > .c-kpi__action:hover, > * > .c-kpi__action[aria-pressed="true"]) { border-color: var(--color-accent); }
.c-kpi__action:focus-visible { outline: none; }
.c-kpi:has(> * > .c-kpi__action:focus-visible) { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.c-kpi__action > svg { width: 16px; height: 16px; color: var(--color-accent); }
.c-kpi__context { margin-top: 4px; font-size: 0.75rem; line-height: 1rem; color: var(--color-text-secondary); }
```

```html
<article class="row-span-3 grid grid-rows-subgrid gap-y-0 rounded-surface border border-border-subtle bg-background p-4">
  <div class="flex items-center gap-1.5"><h3 class="text-sm font-medium text-text-secondary">Open tasks</h3>…</div>
  <p class="mt-2 text-3xl font-semibold tracking-tight text-text tabular-nums">
    <span aria-hidden="true">1,284</span><span class="sr-only">Open tasks: 1,284</span></p>
  <div class="mt-1 text-xs text-text-secondary">12 more than last week</div>
</article>
```

## 6. Animated counters

- First reveal: count from 0 to the value in 680ms with easeOutCubic, started by the card's reveal (55 % visible,
  180ms, once per context), cards `index × 60ms` apart [DAT-07], [MOT-07].
- Update in the same context: count from the displayed value to the new one in 250ms.
- The animated digits are `aria-hidden="true"`; a visually hidden sibling holds the final formatted value. The counter
  has no live region, so intermediate frames are never announced.
- Format every frame with the final precision (integers stay integers). With reduced motion, write the final value.

Use `animateCounter()` from [implementation-css.md](implementation-css.md) §10, called from the `onShow` of `revealOnce()`:
`revealOnce(card, { onShow: () => animateCounter(digits, 1284) })`.

## 7. New rules in this file

| ID | Rule | Verification |
|---|---|---|
| DAT-01 | Lines draw with `stroke-dashoffset`, bars grow with `scale`, both 700ms ease-out; each additional series +90ms | B: transitions on the marks report 700ms, the second series a 90ms delay |
| DAT-02 | Charts start at 55 % visibility (capped for tall charts) after 180ms, once per context, in a space of final size | B: no replay on refresh in the same context; CLS 0 |
| DAT-03 | Every chart has a text summary and a values table with a caption; the tooltip is mirrored in a polite live region | S: `figure` + summary + `table > caption` + `aria-live` present |
| DAT-04 | Series are distinguishable without color (line style, markers or labels), also in legend and tooltip | M: chart readable in grayscale |
| DAT-05 | Main series `accent`, comparison neutral, status colors only for status meaning; gridlines `border-subtle`; axis labels 12px `text-muted` with `tabular-nums` | S |
| DAT-06 | KPI card: radius 12, `border-subtle`, padding 16, label 14/500 `text-secondary`, value 30/36/600 `tabular-nums` | B: probe measures the card |
| DAT-07 | Counters: 680ms easeOutCubic on first reveal, 250ms on updates; animated digits hidden from assistive technology, final value exposed; final value under reduced motion | S/B |
