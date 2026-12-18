# Implementation: plain CSS

How to wire the design system into any project with plain CSS and small scripts: tokens, base layer, theme,
fonts, recipe conventions, and the motion, overlay, layout and loading patterns the component references assume.
Read it before writing the first `.c-*` recipe or when one of these patterns is needed.

## Contents

1. Files, load order and regeneration
2. Theme switching without a flash
3. Fonts
4. Recipe conventions
5. Reduced motion
6. Overlay enter and exit
7. Focus management and scroll lock
8. Height animation
9. Container queries and layout without JavaScript
10. Skeletons and animated counters

## 1. Files, load order and regeneration

- `assets/tokens.css`: color roles (light in `:root, .light`, dark in `.dark`, OS fallback in
  `@media (prefers-color-scheme: dark)`) and all scales; regenerate, never edit. `assets/base.css`: box sizing,
  body, the single focus style, links, selection, `.sr-only`, `.skip-link`, `.num`, global reduced motion.
- Load `tokens.css` → `base.css` → recipes. With cascade layers, layer all three (`@import url("base.css")
  layer(base);`, recipes in `@layer components`): an unlayered `base.css` would beat layered recipes.
- Regenerate: `node <skill>/scripts/generate-palette.mjs --brand "#0f766e" --out src/styles/design --format css`
  (`json` writes `palette.json`, `all` adds the Tailwind theme, no `--out` = report only, `--colors-only` skips
  the non-color scales; exit code 1 = a contrast pair failed: do not ship). Re-check token files with
  `scripts/check-contrast.mjs <file.css>`; copy `light.background`/`dark.background` into the theme script.

## 2. Theme switching without a flash

Preference `system` (default), `light` or `dark`, kept in a cookie for 1 year when the server renders HTML and
in localStorage otherwise; the script reads both. Put it in `<head>` after the `theme-color` metas and before
the stylesheet links, so it runs before the first paint without waiting for CSS [TOK-07].

```html
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#fefeff">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#151618">
<script>
(function () {
  var KEY = 'theme', COLORS = { light: '#fefeff', dark: '#151618' };
  var root = document.documentElement, os = matchMedia('(prefers-color-scheme: dark)');
  function valid(v) { return v === 'light' || v === 'dark' ? v : 'system'; }
  function read() {
    var c = document.cookie.match(new RegExp('(?:^|; )' + KEY + '=([a-z]+)'));
    try { return valid(c ? c[1] : localStorage.getItem(KEY)); } catch (e) { return 'system'; }
  }
  function apply(pref) {
    var mode = pref === 'system' ? (os.matches ? 'dark' : 'light') : pref;
    root.classList.remove('light', 'dark'); root.classList.add(mode);
    root.style.colorScheme = mode; root.dataset.themePreference = pref;
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      var own = /dark/.test(m.getAttribute('media') || '') ? 'dark' : 'light';
      m.setAttribute('content', COLORS[pref === 'system' ? own : mode]);
    });
  }
  apply(read());
  os.addEventListener('change', function () { if (read() === 'system') apply('system'); });
  window.setThemePreference = function (pref) {
    pref = valid(pref);
    document.cookie = KEY + '=' + pref + '; path=/; max-age=31536000; samesite=lax';
    try { localStorage.setItem(KEY, pref); } catch (e) {}
    apply(pref);
  };
})();
</script>
```

- The theme selector calls `setThemePreference('light' | 'dark' | 'system')`, no reload. `system` follows OS
  changes live; an explicit choice sets both `theme-color` metas to its own background.
- Server rendering: render `class="light"` or `class="dark"` on `<html>` from the cookie for explicit choices,
  no class for `system`; without JavaScript `tokens.css` follows the OS. Frameworks that hydrate `<html>` must
  ignore what the script sets (React: `suppressHydrationWarning`); under a CSP, give the script a nonce or hash.
- Verify: 0 background color changes after the first paint, in the three modes and on reload [TOK-07].

## 3. Fonts

```css
@font-face { font-family: "Inter"; src: url("/fonts/InterVariable.woff2") format("woff2");
  font-weight: 100 900; font-display: swap; } /* file names are examples */
@font-face { font-family: "Sora"; src: url("/fonts/Sora-Variable.woff2") format("woff2");
  font-weight: 100 800; font-display: swap; }
:root { --font-inter: "Inter"; --font-sora: "Sora"; }
```

- Inter for the interface (400/500/600; 700 only for highlights), Sora for display (650/750, landing headings)
  [TYP-03]. Both use the SIL OFL 1.1: self-host them with the license text; the skill bundles no font files.
- `tokens.css` builds `--font-sans`/`--font-display` from `--font-inter`/`--font-sora` plus fallback stacks.
  Declare both on `:root`: `--font-sans` is resolved there, so values set on `<body>` are ignored. Preload only
  the Inter file used above the fold (`<link rel="preload" as="font" type="font/woff2" crossorigin>`).

## 4. Recipe conventions

- Block `.c-<component>`, parts `.c-<component>__<part>` (`.c-sheet`, `.c-sheet__panel`, `.c-sheet__footer`).
- Variants as data attributes: `data-tone="action|secondary|danger|success"`, `data-size="xs|sm|md|lg|xl"`.
  Overlay and disclosure state `data-state="open|closed"`; busy overlays `data-busy="true"`.
- Semantic states stay native or ARIA, never copied into classes: `:disabled`, `[aria-disabled="true"]`,
  `[aria-invalid="true"]`, `[aria-expanded="true"]`, `[aria-busy="true"]`, `[aria-current="page"]`, `[aria-sort]`.
- Values only from tokens: `var(--color-*)` [TOK-01], radii [RAD-01], layers [ZIX-01], motion [MOT-01]
  [MOT-02]; spacing in px multiples of 4 [SPC-01]. Variants change component-local properties (`--button-bg`),
  never token names. One class plus attributes per selector; no IDs; no `!important` outside `base.css`.

```css
.c-button { /* layout, sizes and type: actions.md */
  --button-bg: var(--color-action); --button-hover: var(--color-action-hover); --button-fg: var(--color-on-action);
  border: 1px solid var(--button-border, transparent); background: var(--button-bg); color: var(--button-fg); }
.c-button:hover:not(:disabled) { background: var(--button-hover); }
.c-button[data-tone="danger"] { --button-bg: var(--color-status-surface); --button-hover: var(--color-surface);
  --button-fg: var(--color-danger); --button-border: var(--color-danger); }
```

## 5. Reduced motion

- `base.css` cuts every CSS animation and transition to 1ms under `prefers-reduced-motion: reduce` [MOT-05].
  It is 1ms, not `none`, so `animationend`/`transitionend` still fire and exit logic keeps working. Loops
  (skeleton pulse) also get `animation: none`. `element.animate()`, `requestAnimationFrame` and smooth
  scrolling ignore CSS: check in JS.

```js
// motion.js (safe during server rendering)
const query = typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => Boolean(query?.matches);
export const motionMs = (ms) => (prefersReducedMotion() ? 0 : ms); // and scroll 'auto' instead of 'smooth'
```

- Animate only `transform` (or `translate`, `scale`, `rotate`), `opacity`, `clip-path`, `grid-template-rows`,
  and height through the Web Animations API [MOT-06].

## 6. Overlay enter and exit

Sheets, dialogs, menus and popovers stay mounted until the exit animation ends, whatever closes them: Esc,
overlay click, X, "Back" [OVL-04] [OVL-05]. The root carries `data-state`, `hidden` and `inert`.

```html
<div class="c-sheet" data-state="closed" hidden>
  <div class="c-sheet__overlay" data-overlay></div>
  <section class="c-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">…</section>
</div>
```

```css
.c-sheet { position: fixed; inset: 0; z-index: var(--z-modal); }
.c-sheet__overlay { position: absolute; inset: 0; background: var(--color-overlay); }
.c-sheet__panel { position: absolute; inset-block: 0; right: 0; width: 100%; max-width: var(--sheet-md); outline: none; }
.c-sheet[data-state="open"] .c-sheet__overlay { animation: c-fade-in var(--duration-layout) var(--ease-standard); }
.c-sheet[data-state="closed"] .c-sheet__overlay { animation: c-fade-out var(--duration-layout) var(--ease-standard) forwards; }
.c-sheet[data-state="open"] .c-sheet__panel { animation: c-slide-in var(--duration-layout) var(--ease-standard); }
.c-sheet[data-state="closed"] .c-sheet__panel { animation: c-slide-out var(--duration-layout) var(--ease-standard) forwards; }
@keyframes c-fade-in { from { opacity: 0; } }      @keyframes c-fade-out { to { opacity: 0; } }
@keyframes c-slide-in { from { translate: 100% 0; } } @keyframes c-slide-out { to { translate: 100% 0; } }
@keyframes c-zoom-in { from { opacity: 0; scale: 0.95; } } @keyframes c-zoom-out { to { opacity: 0; scale: 0.95; } }
```

- Dialog: same structure, `--duration-micro` (150 ms), `c-zoom-in`/`c-zoom-out` on a panel centered with
  `inset: 0; margin: auto; height: fit-content; width: calc(100% - 32px); max-width: var(--dialog-md);
  max-height: calc(100dvh - 32px); overflow-y: auto` (no transform to fight the keyframes).
- `forwards` holds the last frame until the node is hidden. Overlay and panel rendered as siblings use
  `--z-overlay`/`--z-modal`; a confirmation over a sheet uses `--z-confirm` and `--color-overlay-stacked` [OVL-11].

**Native `<dialog>` alternative.** `showModal()` uses the top layer, makes the page inert and fires `cancel` on Esc.

```css
.c-dialog, .c-dialog::backdrop { transition-property: opacity, scale, overlay, display;
  transition-duration: var(--duration-micro); transition-timing-function: var(--ease-standard);
  transition-behavior: allow-discrete; }
.c-dialog { opacity: 0; scale: 0.95; } .c-dialog::backdrop { opacity: 0; background: var(--color-overlay); }
.c-dialog[open], .c-dialog[open]::backdrop { opacity: 1; scale: 1; }
@starting-style { .c-dialog[open], .c-dialog[open]::backdrop { opacity: 0; } .c-dialog[open] { scale: 0.95; } }
```

- Backdrop click: `dialog.addEventListener('click', (e) => e.target === dialog && dialog.close())`, padding on
  an inner element. While busy, `preventDefault()` on `cancel` (Chromium may still close on a repeated Esc).
  Restore focus to the trigger on `close` explicitly.
- Support (check current tables): `@starting-style` and `transition-behavior` ship in Chromium 117+, Safari
  17.4–17.5+ and Firefox 129+. The `overlay` property, which keeps the dialog in the top layer while it leaves,
  was Chromium-only when written: elsewhere the exit is cut or drawn under other layers, so treat it as an
  enhancement. `::backdrop` reads custom properties only in recent engines (Chromium 122, Firefox 120, Safari
  17.4). `display`/`overlay` only delay the switch; the motion stays opacity and scale [MOT-06].

## 7. Focus management and scroll lock

- Mount overlays as siblings of the app root (`<body>` > `#app` + overlays). While open, the layer below gets
  `inert` (`#app`, or the sheet under a confirmation): focus cannot leave and the rest is hidden from assistive
  technology [OVL-06]. Initial focus: `[data-autofocus]` (first field, or the title with `tabindex="-1"`).
- Esc, overlay click, X and "Back" share one close that refuses while `data-busy="true"` and asks before
  discarding unsaved changes [FRM-09]. Focus returns to the trigger as the exit starts, or to
  `<main tabindex="-1">` when the trigger is gone (deleted row).

```js
// overlay.js: exit animation, focus, scroll lock [OVL-04] [OVL-05] [OVL-06]
let locks = 0;
const scroller = () => document.querySelector('main') ?? document.documentElement;
const lock = () => { if (locks++ === 0) scroller().dataset.scrollLocked = ''; };
const unlock = () => { if (--locks === 0) delete scroller().dataset.scrollLocked; };
export function overlay(root, below = document.getElementById('app')) {
  const panel = root.querySelector('[role="dialog"]');
  let trigger = null;
  const requestClose = () => { if (root.dataset.busy !== 'true') close(); };
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') requestClose(); });
  root.querySelector('[data-overlay]')?.addEventListener('click', requestClose);
  function open(from = document.activeElement) {
    trigger = from; if (root.hidden) lock();
    root.hidden = false; root.inert = false; root.dataset.state = 'open'; below.inert = true;
    (panel.querySelector('[data-autofocus]') ?? panel).focus();
  }
  function close() {
    if (root.dataset.state !== 'open') return;
    root.dataset.state = 'closed'; root.inert = true; below.inert = false;
    (trigger?.isConnected ? trigger : document.querySelector('main'))?.focus();
    const done = () => { if (root.dataset.state === 'closed') { root.hidden = true; unlock(); } };
    if (!panel.getAnimations().length) return done();
    panel.addEventListener('animationend', function end(e) {
      if (e.target === panel) { panel.removeEventListener('animationend', end); done(); }
    });
  }
  return { open, close: requestClose };
}
```

```css
/* The element that scrolls: <main> in the app shell [LAY-01], <html> on pages that scroll as a whole. */
.c-scroller { overflow-y: auto; scrollbar-gutter: stable; }
.c-scroller[data-scroll-locked] { overflow: hidden; }
```

- `scrollbar-gutter: stable` keeps the gutter under `overflow: hidden`, so nothing moves when the lock starts
  (cost: a blank gutter on short pages with classic scrollbars). Without support, set `padding-inline-end` to
  the scrollbar width (`offsetWidth - clientWidth`) while locked. Unlock after the exit, never at its start.
- Sheet and dialog bodies use `overscroll-behavior: contain` so the page does not scroll at their ends.

## 8. Height animation

**Disclosure: `grid-template-rows` 0fr ↔ 1fr**, 250 ms, chevron 180° in 200 ms [MOT-03].

```css
.c-disclosure__panel { display: grid; grid-template-rows: 0fr; opacity: 0;
  transition: grid-template-rows var(--duration-layout) var(--ease-standard),
    opacity var(--duration-layout) var(--ease-standard); }
.c-disclosure[data-state="open"] .c-disclosure__panel { grid-template-rows: 1fr; opacity: 1; }
.c-disclosure__content { min-height: 0; overflow: hidden; } /* the only grid row; padding goes inside it */
.c-disclosure__chevron { transition: rotate var(--duration-state) var(--ease-standard); }
.c-disclosure[data-state="open"] .c-disclosure__chevron { rotate: 180deg; }
```

- Toggle `data-state`, the trigger's `aria-expanded` and the panel's `inert` together; focus stays on the
  trigger. `grid-template-rows` interpolates in Chromium, Firefox and Safari releases since 2022.

**Content swap: height through the Web Animations API** (tabs, filters, pages) [MOT-04]. The wrapper animates
from the old height to the new one; the first measurement, width changes and reduced motion switch instantly.
`content` uses `display: flow-root` so child margins count; new content fades in with `c-fade-in` at 150 ms.

```js
// height-transition.js [MOT-04] [MOT-05] [MOT-06]
export function heightTransition(box, content) {
  const css = getComputedStyle(document.documentElement);
  const duration = parseFloat(css.getPropertyValue('--duration-layout')) || 250;
  const easing = css.getPropertyValue('--ease-standard').trim() || 'cubic-bezier(0.4, 0, 0.2, 1)';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let height = -1, width = -1, current = null;
  const observer = new ResizeObserver(() => {
    const next = content.offsetHeight, nextWidth = content.offsetWidth;
    const from = current?.playState === 'running' ? box.getBoundingClientRect().height : height;
    const instant = height < 0 || nextWidth !== width || reduce.matches || Math.abs(from - next) < 1;
    height = next; width = nextWidth; if (instant) return;
    current?.cancel(); box.style.overflow = 'hidden';
    const animation = box.animate([{ height: `${from}px` }, { height: `${next}px` }], { duration, easing });
    current = animation;
    animation.onfinish = animation.oncancel = () => { if (current === animation) box.style.overflow = ''; };
  });
  observer.observe(content);
  return () => { observer.disconnect(); current?.cancel(); };
}
```

## 9. Container queries and layout without JavaScript

Listings and forms follow their own width, which the sidebar and side panels change [LST-10] [FRM-08].

```css
.c-listing { container: listing / inline-size; }
.c-listing__table, .c-listing [data-priority="low"] { display: none; }
@container listing (min-width: 768px) { .c-listing__list { display: none; } .c-listing__table { display: table; } }
@container listing (min-width: 1100px) { .c-listing [data-priority="low"] { display: table-cell; } }
.c-form { container: form / inline-size; }
.c-form__grid { display: grid; gap: 16px; }
@container form (min-width: 640px) {
  .c-form__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .c-form__grid > [data-span="2"] { grid-column: 1 / -1; }
}
```

- Listing thresholds are examples: use the widths where the columns stop fitting (listings.md); forms switch at
  640 px of container [FRM-08]. A container cannot query itself: rules target its descendants. When the narrow
  layout needs other markup (list inside the frame), render both; the query shows one.
- `container-type: inline-size` stops the element from sizing to its content: use it on block-level, full-width
  wrappers, never on inline-block, floated or `max-content` elements (they collapse to 0 width).

Width decisions live only in CSS; JavaScript never picks a layout on the first render [RSP-01] [LAY-02].

```css
.c-shell__sidebar { display: none; }
@media (min-width: 1280px) { .c-shell__sidebar { display: flex; } .c-shell__menu-button { display: none; } }
:root[data-sidebar="compact"] .c-shell__sidebar { width: var(--shell-sidebar-compact); }
```

- Persisted layout preferences (compact sidebar) apply before the first paint, from the head script
  (`root.dataset.sidebar = localStorage.getItem('sidebar') || 'expanded'`) or a server-read cookie. No markup
  chosen by `innerWidth`, `matchMedia` or an "is mobile" state on the first render; `matchMedia` only in handlers.
- Reserve space for everything that loads: skeletons at final size [STA-01], `width`/`height` or `aspect-ratio`
  on media, fixed widths for counters and refresh indicators [STA-03]. Verify CLS = 0 at 375, 768, 1280 px.

## 10. Skeletons and animated counters

```css
.c-skeleton { display: block; border-radius: var(--radius-badge); background: var(--color-skeleton);
  animation: c-pulse 2s var(--ease-standard) infinite; }
@keyframes c-pulse { 50% { opacity: 0.5; } }
@media (prefers-reduced-motion: reduce) { .c-skeleton { animation: none; } }
```

- The skeleton is the final layout (frame, 44 px header, 60 px rows, column widths, paddings), so the swap moves
  nothing [STA-01]; text bars sit in a box with the line height they replace (20 px for 14 px text). The region
  gets `aria-busy="true"` and a sr-only `role="status"` text ("Loading projects…"); bars get
  `aria-hidden="true"`. Spinners only for point actions (saving button, dialog preparation) [STA-02].

```js
// counter.js [MOT-07] [MOT-05] [TYP-04]
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
export function animateCounter(el, to, { from = 0, duration = 680,
  format = new Intl.NumberFormat(document.documentElement.lang || undefined).format } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = format(to); return; }
  const start = performance.now();
  requestAnimationFrame(function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    el.textContent = format(Math.round(from + (to - from) * easeOutCubic(t)));
    if (t < 1) requestAnimationFrame(frame);
  });
}
```

- 680 ms easeOutCubic on first display, 250 ms (`duration: 250`) when a shown value updates; with reduced
  motion the final value is written at once [MOT-05] [MOT-07]. On landing pages start 350 ms after the number
  enters the viewport, once.
- Markup: `<span class="num" aria-hidden="true">0</span><span class="sr-only">1,284</span>`: screen readers get
  only the final value; `tabular-nums` keeps digits steady [TYP-04]; reserve the final width in `ch`.
