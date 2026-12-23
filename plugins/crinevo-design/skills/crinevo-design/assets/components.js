// components.js — every JavaScript recipe of crinevo-design, generated from references/*.md. ES module, no dependencies.
// Import what you use, or paste it whole at the top of an inline <script type="module">.

// motion.js (safe during server rendering)
const query = typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => Boolean(query?.matches);
export const motionMs = (ms) => (prefersReducedMotion() ? 0 : ms); // and scroll 'auto' instead of 'smooth'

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

// row-click.js [LST-13]
export function onRowClick(event, open) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.target.closest('a, button, input, select, textarea, label, summary, [role="button"], [role="checkbox"], [role="menuitem"], [contenteditable="true"], [data-row-interactive]')) return;
  if (window.getSelection()?.toString()) return;
  open();
}

// reveal.js: opens or closes a .c-collapse; resolves to true when it ended in that state [MOT-12]
export async function reveal(region, open) {
  const state = open ? 'open' : 'closed';
  void region.offsetHeight; // a region inserted just now starts from the closed state
  region.dataset.state = state;
  region.inert = !open;
  await Promise.allSettled(region.getAnimations().map((animation) => animation.finished));
  return region.dataset.state === state;
}

// delayed-indicator.js [STA-03] [MOT-10]
export function delayedIndicator(show, hide, { delay = 700, min = 400 } = {}) {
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

// flip.js: flip(list, () => { /* add, remove or reorder the children */ }) [MOT-11] [MOT-12]
export function flip(list, update) {
  const items = () => new Map([...list.children].filter((el) => el.dataset.key).map((el) => [el.dataset.key, el]));
  const old = items(), boxes = new Map();
  for (const [key, el] of old) boxes.set(key, { rect: el.getBoundingClientRect(), left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
  update();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const timing = { duration: 200, easing: 'cubic-bezier(0, 0, 0.2, 1)' }, now = items();
  for (const [key, el] of now) {
    const from = boxes.get(key)?.rect, to = el.getBoundingClientRect();
    if (!from) el.animate([{ opacity: 0 }, { opacity: 1 }], timing);
    else if (Math.abs(from.left - to.left) + Math.abs(from.top - to.top) > 1) el.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: '0 0' }], timing);
  }
  for (const [key, el] of old) {
    if (now.has(key) || el.dataset.state === 'closed') continue; // it already played its own exit
    const ghost = el.cloneNode(true), box = boxes.get(key), fields = 'input:not([type="file"]), select, textarea';
    const values = [...el.querySelectorAll(fields)].map((field) => field.value); // cloneNode forgets what was typed
    ghost.querySelectorAll(fields).forEach((field, i) => { field.value = values[i]; field.required = false; field.removeAttribute('name'); });
    delete ghost.dataset.key; ghost.inert = true;
    for (const node of [ghost, ...ghost.querySelectorAll('[id]')]) node.removeAttribute('id');
    Object.assign(ghost.style, { position: 'absolute', margin: 0, left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    list.append(ghost);
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], timing).finished.finally(() => ghost.remove());
  }
}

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

// sidebar-toggle.js [LAY-02] [LAY-07]: needs setSidebarMode() of the head script
export function sidebarToggle(button, sidebar, { collapse, expand }) {
  const compact = () => document.documentElement.dataset.sidebar === 'compact';
  const name = () => { button.setAttribute('aria-label', compact() ? expand : collapse); button.dataset.tooltip = compact() ? expand : collapse; };
  let timer;
  button.addEventListener('click', () => {
    delete sidebar.dataset.switched; void sidebar.offsetWidth; sidebar.dataset.switched = ''; // the content fades in again each time
    clearTimeout(timer); timer = setTimeout(() => { delete sidebar.dataset.switched; }, 500);
    window.setSidebarMode(compact() ? 'expanded' : 'compact'); name();
  });
  name();
}

// popover.js: a panel that is not modal, such as notifications [LAY-09] [MOT-12]
// panel: <section class="c-popover" role="dialog" aria-labelledby="…" data-state="closed" hidden>, title with tabindex="-1"
export function popover(trigger, panel, { offset = 8, align = 'end' } = {}) {
  const wide = matchMedia('(min-width: 768px)');
  const position = () => { panel.style.left = panel.style.top = ''; if (wide.matches) place(panel, trigger, { offset, align }); };
  function set(open, refocus = true) {
    if (open === (panel.dataset.state === 'open')) return;
    trigger.setAttribute('aria-expanded', open); panel.dataset.state = open ? 'open' : 'closed'; panel.inert = !open;
    if (open) { panel.hidden = false; position(); panel.querySelector('[tabindex="-1"]')?.focus(); return; }
    if (refocus) trigger.focus({ preventScroll: true });
    Promise.allSettled(panel.getAnimations().map((a) => a.finished)).then(() => { if (panel.dataset.state === 'closed') panel.hidden = true; });
  }
  trigger.addEventListener('click', () => set(panel.dataset.state !== 'open'));
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); set(false); } });
  addEventListener('pointerdown', (e) => { if (!panel.contains(e.target) && !trigger.contains(e.target)) set(false, false); });
  addEventListener('resize', () => { if (!panel.hidden) position(); });
  return { open: () => set(true), close: () => set(false) };
}

// toast.js: toast(stack, 'Project created.', { tone, icon, closeIcon, closeLabel }) [TST-01] [TST-03] [MOT-12]
// stack: <div class="c-toasts" role="status"></div>, empty in the page · icon and closeIcon: SVG strings from the project
export function toast(stack, text, { tone = 'success', icon = '', closeIcon = '×', closeLabel = 'Close', ms = 4000 } = {}) {
  const el = document.createElement('div');
  let timer, left = ms, since = 0;
  el.className = 'c-toast'; el.dataset.tone = tone; el.dataset.key = crypto.randomUUID?.() ?? String(Math.random());
  if (tone === 'danger') el.setAttribute('role', 'alert');
  el.innerHTML = `${icon}<p class="c-toast__text"></p><button class="c-icon-button" type="button">${closeIcon}</button>`;
  el.querySelector('p').textContent = text;
  const button = el.querySelector('button');
  button.setAttribute('aria-label', closeLabel);
  const run = () => { clearTimeout(timer); since = performance.now(); timer = setTimeout(close, left); };
  const pause = () => { clearTimeout(timer); left = Math.max(1000, left - (performance.now() - since)); };
  async function close() {
    if (el.dataset.state === 'closed') return;
    clearTimeout(timer); el.dataset.state = 'closed'; el.inert = true;
    await Promise.allSettled(el.getAnimations().map((animation) => animation.finished));
    flip(stack, () => el.remove()); // the ones below glide up
  }
  el.addEventListener('pointerenter', pause); el.addEventListener('pointerleave', run);
  el.addEventListener('focusin', pause); el.addEventListener('focusout', run);
  button.addEventListener('click', close);
  stack.append(el); run();
  return close;
}
