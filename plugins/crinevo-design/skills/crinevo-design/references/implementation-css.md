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

- `assets/components.css` and `assets/components.js`: every recipe of the references, ready to copy whole, after the two
  below; how, also for a single HTML file: [component-parts.md](component-parts.md) §1.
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

One head script for the theme and the sidebar mode, used by every variant of the skeleton. Preferences live in a
cookie for 1 year (a server render can read it) and in localStorage (static sites); the script reads both. Put it in
`<head>` after the `theme-color` metas and before the stylesheet links, so it runs before the first paint without
waiting for CSS [TOK-07] [LAY-07].

```html
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#fefeff">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#151618">
<script>
(function () {
  var COLORS = { light: '#fefeff', dark: '#151618' }; // --color-background of each theme
  var root = document.documentElement, os = matchMedia('(prefers-color-scheme: dark)');
  function read(key) {
    var c = document.cookie.match(new RegExp('(?:^|; )' + key + '=([a-z]+)'));
    try { return c ? c[1] : localStorage.getItem(key); } catch (e) { return null; }
  }
  function save(key, value) {
    document.cookie = key + '=' + value + '; path=/; max-age=31536000; samesite=lax';
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function valid(v) { return v === 'light' || v === 'dark' ? v : 'system'; }
  function applyTheme(pref) {
    var mode = pref === 'system' ? (os.matches ? 'dark' : 'light') : pref;
    root.classList.remove('light', 'dark'); root.classList.add(mode);
    root.style.colorScheme = mode; root.dataset.themePreference = pref;
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      var own = /dark/.test(m.getAttribute('media') || '') ? 'dark' : 'light';
      m.setAttribute('content', COLORS[pref === 'system' ? own : mode]);
    });
  }
  function refresh() { applyTheme(valid(read('theme'))); }
  function applySidebar(mode) { root.dataset.sidebar = mode === 'compact' ? 'compact' : 'expanded'; }
  refresh(); applySidebar(read('sidebar'));
  document.addEventListener('DOMContentLoaded', refresh); // theme-color metas a framework adds after this script
  os.addEventListener('change', refresh);
  window.setThemePreference = function (pref) { save('theme', valid(pref)); refresh(); };
  window.setSidebarMode = function (mode) { save('sidebar', mode); applySidebar(mode); };
})();
</script>
```

- The theme selector calls `setThemePreference('light' | 'dark' | 'system')` and the collapse button
  `setSidebarMode('compact' | 'expanded')`, no reload. `system` follows OS changes live; an explicit choice sets both
  `theme-color` metas to its own background.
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

- No font files at hand (no network, no license decision)? The fallback stack is ready to use: leave SKL-02 open in the
  report. From `file://`, an inline `<script type="module">` runs, but `import` of another file and `<script type="module" src>` do not.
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
- One owner per class: each recipe is written in full in its component reference (`actions.md`, `forms.md`,
  `listings.md`, `overlays.md`…); this file only holds what they share. Do not redefine a class in a second place.
- Values only from tokens: `var(--color-*)` [TOK-01], radii [RAD-01], layers [ZIX-01], motion [MOT-01]
  [MOT-02]; spacing in px multiples of 4 [SPC-01]. Variants change properties or component-local variables (`--tone`),
  never token names. One class plus attributes per selector; no IDs; no `!important` outside `base.css`.

## 5. Reduced motion

- `base.css` cuts every CSS animation and transition to 1ms under `prefers-reduced-motion: reduce`, including
  `::backdrop` and `::details-content`, which `*` alone does not match [MOT-05].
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
overlay click, X, "Back" [OVL-04] [OVL-05]. Scrim and panel are siblings that carry `data-state`, `hidden` and `inert`;
their CSS and keyframes are in [overlays.md](overlays.md) §3, §4 and §7.

```html
<div id="app">…</div>
<div class="c-overlay" data-state="closed" hidden></div>
<section class="c-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1" data-state="closed" hidden>…</section>
<div class="c-overlay" data-kind="dialog" data-level="confirm" data-state="closed" hidden></div>
<section class="c-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text"
  tabindex="-1" data-level="confirm" data-state="closed" hidden>…</section>
```

- `forwards` in the closing animations holds the last frame until the nodes are hidden. A confirmation takes
  `data-level="confirm"`, plus `data-stacked` on its scrim when another overlay is open below [OVL-11].

**Native `<dialog>` alternative.** `showModal()` uses the top layer, makes the page inert and fires `cancel` on Esc.

Same class, no `data-state`: these rules add to `.c-dialog` and undo the browser's own centering.

```css
dialog.c-dialog, dialog.c-dialog::backdrop { transition-property: opacity, scale, overlay, display;
  transition-duration: var(--duration-micro); transition-timing-function: var(--ease-out);
  transition-behavior: allow-discrete; }
dialog.c-dialog { right: auto; bottom: auto; margin: 0; color: inherit; opacity: 0; scale: 0.95; }
dialog.c-dialog::backdrop { opacity: 0; background: var(--color-overlay); }
dialog.c-dialog[open], dialog.c-dialog[open]::backdrop { opacity: 1; scale: 1; }
@starting-style { dialog.c-dialog[open], dialog.c-dialog[open]::backdrop { opacity: 0; } dialog.c-dialog[open] { scale: 0.95; } }
```

- Backdrop click: `dialog.addEventListener('click', (e) => e.target === dialog && dialog.close())`, padding on
  an inner element. While busy, `preventDefault()` on `cancel` (Chromium may still close on a repeated Esc).
  Restore focus to the trigger on `close` explicitly.
- Support (check current tables): `@starting-style` and `transition-behavior` ship in Chromium 117+, Safari 17.4–17.5+
  and Firefox 129+. The `overlay` property, which keeps the dialog in the top layer while it leaves, was Chromium-only
  when written: elsewhere the exit is cut or drawn under other layers, so treat it as an enhancement and prefer the
  controller of §7 when the exit must always play [OVL-05]. Tooltips and menus inside a modal `<dialog>` must be in
  the top layer too (`popover="manual"`) or children of it. `::backdrop` reads custom properties only in recent
  engines (Chromium 122, Firefox 120, Safari
  17.4). `display`/`overlay` only delay the switch; the motion stays opacity and scale [MOT-06].

## 7. Focus management and scroll lock

- Mount overlays as siblings of the app root (`<body>` > `#app` + overlays). While open, the layer below gets
  `inert` (`#app`, or the sheet under a confirmation): focus cannot leave and the rest is hidden from assistive
  technology [OVL-06]. Initial focus: `[data-autofocus]` (first field, or the title with `tabindex="-1"`).
- Esc, overlay click, X and "Back" share one close that refuses while `data-busy="true"` and asks before discarding
  unsaved changes [FRM-09]. Initial focus of a destructive confirmation: Cancel [OVL-17]. Focus returns to the trigger
  as the exit starts, or to
  `<main tabindex="-1">` when the trigger is gone (deleted row).

```js
// overlay.js: exit animation, focus, scroll lock for [role=dialog] and [role=alertdialog] [OVL-04] [OVL-05] [OVL-06]
let locks = 0;
const scroller = () => document.querySelector('main') ?? document.documentElement;
const lock = () => { if (locks++ === 0) scroller().dataset.scrollLocked = ''; };
const unlock = () => { if (--locks === 0) delete scroller().dataset.scrollLocked; };

// scrim: the .c-overlay sibling · below: what becomes inert (#app, or the sheet under a confirmation)
// dismissible: false keeps a destructive confirmation open on outside click [OVL-17]
// beforeClose: return false to keep it open, for example to ask about unsaved changes [FRM-09]
export function overlay(panel, { scrim = null, below = document.getElementById('app'), dismissible = true, beforeClose = () => true } = {}) {
  const parts = scrim ? [scrim, panel] : [panel];
  let trigger = null, current = below;
  const expand = (on) => { if (trigger?.matches('[aria-expanded]:not([aria-haspopup="menu"])')) trigger.setAttribute('aria-expanded', on); };
  // Pass the button: Safari does not focus it on click. under: another layer to make inert, when it varies.
  function open(from = document.activeElement, under = below) {
    trigger = from === document.body ? null : from; current = under; if (panel.hidden) lock();
    for (const el of parts) { el.hidden = false; el.inert = false; el.dataset.state = 'open'; }
    current.inert = true; expand(true);
    (panel.querySelector('[data-autofocus]') ?? panel).focus();
  }
  function close({ instant = false } = {}) { // instant: the window grew past the width where the drawer exists
    if (panel.dataset.state !== 'open') return;
    for (const el of parts) { el.dataset.state = 'closed'; el.inert = true; }
    current.inert = false; expand(false);
    const usable = trigger?.isConnected && trigger.getClientRects().length && !trigger.closest('[inert]');
    (usable ? trigger : current.querySelector('main') ?? current).focus({ preventScroll: true }); // [MOT-08]
    if (instant) for (const el of parts) el.getAnimations().forEach((animation) => animation.finish());
    const exits = parts.flatMap((el) => el.getAnimations()).map((animation) => animation.finished);
    Promise.allSettled(exits).then(() => {
      if (panel.hidden || panel.dataset.state !== 'closed') return; // reopened during the exit
      for (const el of parts) el.hidden = true;
      unlock();
    });
  }
  const requestClose = () => { if (panel.dataset.busy !== 'true' && beforeClose()) close(); };
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); requestClose(); } });
  scrim?.addEventListener('mousedown', (e) => e.preventDefault()); // focus stays in the panel, so Esc keeps working
  scrim?.addEventListener('click', () => { if (dismissible) requestClose(); });
  return { open, requestClose, close }; // close() skips busy and beforeClose: after saving or discarding
}
```

```css
/* The element that scrolls: <main> in the app shell [LAY-01], <html> on pages that scroll as a whole. */
:is(html, main)[data-scroll-locked] { overflow: hidden; }
main { scrollbar-gutter: stable; }
```

- `scrollbar-gutter: stable` keeps the gutter under `overflow: hidden`, so nothing moves when the lock starts
  (cost: a blank gutter on short pages with classic scrollbars). Without support, set `padding-inline-end` to
  the scrollbar width (`offsetWidth - clientWidth`) while locked. Unlock after the exit, never at its start.
- Sheet and dialog bodies use `overscroll-behavior: contain` so the page does not scroll at their ends.

`overlay()` is for modal layers. **Menus, popovers and tooltips** are not modal: they float in `body` (a listing frame would clip them) and stay inside the viewport.
Rows share one menu: `menu(tbody, list, { selector: '[aria-haspopup="menu"]', fill: (trigger, list) => … })`.

```js
// floating.js: place(), menus [MNU-01..04] and tooltips [TIP-01]. CSS: overlays.md §9 to §11.
export function place(el, anchor, { offset = 4, align = 'end', side = 'block' } = {}) {
  const a = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, edge = 8;
  if (side === 'right') { el.style.left = `${a.right + offset}px`; el.style.top = `${Math.max(edge, a.top + (a.height - h) / 2)}px`; return; }
  const below = a.bottom + offset + h + edge <= innerHeight || a.top < h + offset + edge;
  const x = align === 'end' ? a.right - w : align === 'center' ? a.left + (a.width - w) / 2 : a.left;
  el.style.left = `${Math.max(edge, Math.min(x, innerWidth - w - edge))}px`;
  el.style.top = `${below ? a.bottom + offset : a.top - offset - h}px`;
}
export function menu(root, list, { selector = null, fill = () => {}, ...position } = {}) { // position: options of place() · root: the button, or with selector what holds the buttons
  let trigger = selector ? null : root;
  const items = () => [...list.querySelectorAll('[role^="menuitem"]')];
  const move = (i) => { const all = items(); all[(i + all.length) % all.length]?.focus(); };
  function set(open, refocus = true) {
    if (!trigger || open === (list.dataset.state === 'open')) return;
    trigger.setAttribute('aria-expanded', open); list.dataset.state = open ? 'open' : 'closed';
    if (open) { fill(trigger, list); list.hidden = false; list.inert = false; place(list, trigger, position); move(0); return; }
    list.inert = true; if (refocus) trigger.focus({ preventScroll: true });
    Promise.allSettled(list.getAnimations().map((a) => a.finished)).then(() => { if (list.dataset.state === 'closed') list.hidden = true; });
  }
  const press = (e, toggle) => {
    const next = selector ? e.target.closest(selector) : root;
    if (!next || !root.contains(next)) return;
    e.preventDefault();
    if (next === trigger && list.dataset.state === 'open') { if (toggle) set(false); return; }
    set(false, false); trigger = next; set(true);
  };
  root.addEventListener('click', (e) => press(e, true));
  root.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') press(e, false); });
  list.addEventListener('keydown', (e) => {
    const i = items().indexOf(document.activeElement);
    const go = { ArrowDown: () => move(i + 1), ArrowUp: () => move(i - 1), Home: () => move(0), End: () => move(-1), Escape: () => set(false), Tab: () => set(false) }[e.key];
    if (go) { if (e.key !== 'Tab') e.preventDefault(); e.stopPropagation(); return go(); }
    if (e.key.length === 1 && e.key !== ' ') { // typeahead: next item that starts with the letter
      const all = items(), hit = [...all.slice(i + 1), ...all].find((el) => el.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
      hit?.focus();
    }
  });
  list.addEventListener('click', (e) => { if (e.target.closest('[role^="menuitem"]:not([aria-disabled="true"])')) set(false); });
  addEventListener('pointerdown', (e) => { if (!list.contains(e.target) && !trigger?.contains(e.target)) set(false, false); });
  document.addEventListener('scroll', (e) => { if (!list.contains(e.target)) set(false, false); }, true);
}
export function tooltips(tip) { // one <div class="c-tooltip" role="tooltip" hidden> for every [data-tooltip]
  let timer;
  const compact = (el) => 'tooltipCompact' in el.dataset; // sidebar items: only while it is compact, to the right, at once
  const cut = (el) => [el, ...el.querySelectorAll('*')].some((node) => node.clientWidth > 1 && node.scrollWidth > node.clientWidth + 1);
  const repeated = (el) => !compact(el) && el.innerText?.trim() === el.dataset.tooltip && !cut(el); // the whole label is already on screen
  const show = (el, wait) => { clearTimeout(timer); if (repeated(el)) return hide(); if (compact(el) && (document.documentElement.dataset.sidebar !== 'compact' || !el.closest('.c-sidebar'))) return hide(); timer = setTimeout(() => { tip.textContent = el.dataset.tooltip; tip.hidden = false; tip.dataset.state = 'open'; place(tip, el, { offset: 8, align: 'center', side: compact(el) ? 'right' : 'block' }); }, compact(el) ? 0 : wait); };
  const hide = () => {
    clearTimeout(timer); if (tip.hidden || tip.dataset.state === 'closed') return;
    tip.dataset.state = 'closed'; Promise.allSettled(tip.getAnimations().map((a) => a.finished)).then(() => { if (tip.dataset.state === 'closed') tip.hidden = true; });
  };
  document.addEventListener('pointerover', (e) => { const el = e.target.closest?.('[data-tooltip]'); if (el) show(el, 400); else if (!tip.contains(e.target)) hide(); });
  document.addEventListener('focusin', (e) => { const el = e.target.closest('[data-tooltip]'); if (el?.matches(':focus-visible')) show(el, 0); else hide(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  addEventListener('blur', hide); document.addEventListener('scroll', hide, true);
}
```

## 8. Height animation

**A region appears or disappears** (filters, dependent fields, errors, submenus): `.c-collapse` and `reveal()` in
[motion.md](motion.md) §5 [MOT-03] [MOT-12]. **Items of a group change** (chips, tags, files): `flip()`, §9 there.

**Content is swapped or resized** (tabs, rows after a filter or page, the body of a dialog) [MOT-04] [MOT-12]:
`<div id="box"><div id="content">…</div></div>` and `heightTransition(box, content)`. The wrapper animates
from the old height to the new one; the first measurement, width changes and reduced motion switch instantly.
`content` uses `display: flow-root` so child margins count; new content fades in with `c-fade-in` at 150 ms.

```js
// height-transition.js [MOT-04] [MOT-05] [MOT-06]
export function heightTransition(box, content) {
  const css = getComputedStyle(document.documentElement);
  const time = css.getPropertyValue('--duration-layout').trim(); // minifiers turn 250ms into .25s
  const duration = parseFloat(time) * (time.endsWith('ms') ? 1 : 1000) || 250;
  const easing = css.getPropertyValue('--ease-emphasized').trim() || 'cubic-bezier(0.22, 1, 0.36, 1)';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let height = -1, width = -1, current = null;
  const observer = new ResizeObserver(() => {
    const next = content.offsetHeight, nextWidth = content.offsetWidth;
    const from = current?.playState === 'running' ? box.getBoundingClientRect().height : height;
    const nested = content.getAnimations({ subtree: true }).some((a) => a.transitionProperty === 'grid-template-rows' || a.id === 'height');
    const instant = nested || height < 0 || nextWidth !== width || reduce.matches || Math.abs(from - next) < 1;
    height = next; width = nextWidth; if (instant) return;
    current?.cancel(); box.style.overflow = 'clip'; box.style.overflowClipMargin = '5px';
    const animation = box.animate([{ height: `${from}px` }, { height: `${next}px` }], { duration, easing, id: 'height' });
    current = animation;
    animation.onfinish = animation.oncancel = () => { if (current === animation) box.style.overflow = ''; };
  });
  observer.observe(content);
  return () => { observer.disconnect(); current?.cancel(); };
}
```

## 9. Container queries and layout without JavaScript

Listings and forms follow their own width, which the sidebar and side panels change [LST-10] [FRM-08].

- Recipes: `.c-listing` in listings.md (table or list, column priorities), `.c-form` in forms.md (two columns from
  640 px of container). A container cannot query itself: rules target its descendants. When the narrow
  layout needs other markup (list inside the frame), render both; the query shows one.
- `container-type: inline-size` stops the element from sizing to its content: use it on block-level, full-width
  wrappers, never on inline-block, floated or `max-content` elements (they collapse to 0 width).

Width decisions live only in CSS; JavaScript never picks a layout on the first render [RSP-01] [LAY-02]; see the
shell in [layout-shell.md](layout-shell.md).

- Persisted layout preferences (compact sidebar) apply before the first paint, from the head script
  (§2) or a server-read cookie. No markup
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
