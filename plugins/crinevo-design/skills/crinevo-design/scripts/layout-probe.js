/* layout-probe.js — crinevo-design
 * Read-only measurements of the current page, injected into a browser (devtools console, an
 * automation tool's "evaluate", or a <script> tag in a local preview). It never sends data anywhere
 * and never changes the page, except for a hidden 1×1 canvas used to normalize colors.
 *
 *   crinevoProbe.run({ root: 'main' })          → report with findings tagged by rule ID
 *   crinevoProbe.cls()                           → cumulative layout shift since injection (+ buffered)
 *   crinevoProbe.watchMutations(3000, 'main')    → Promise<{ mutations }> (revalidation must be 0) [STA-08]
 *   crinevoProbe.watchExit('[role="dialog"]')    → Promise<{ exitAnimated, removedAfterMs }> [OVL-05]
 *   crinevoProbe.watchMotion(() => button.click()) → Promise<{ smooth, jumps, appeared, vanished }> [MOT-12]
 *   crinevoProbe.animations()                    → running animations with duration and easing [MOT-01]
 *   crinevoProbe.box('selector')                 → rect, paddings, margins and font of one element
 *   crinevoProbe.gap('selectorA', 'selectorB')   → vertical and horizontal distance between two elements
 */
(function installProbe(global) {
  'use strict';

  const ALLOWED_DURATIONS = [150, 200, 250, 300, 650, 680, 700, 800, 900];
  const LOOP_DURATIONS = [1000, 2000]; // spinner, skeleton pulse [MOT-01]
  const INTERACTIVE = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="menuitem"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="option"], [tabindex]:not([tabindex="-1"])';
  // What an overlay may animate while it leaves; hover colors of its buttons are not an exit [MOT-06].
  const EXIT_PROPERTIES = /^(opacity|transform|translate|scale|rotate|clip-path|height|overlay|display)$/;
  const ACTION_LABELS = /^(actions?|ações|acoes|acciones|opções|options)$/i;

  let clsValue = 0;
  const shifts = [];
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        clsValue += entry.value;
        shifts.push({ value: Number(entry.value.toFixed(4)), at: Math.round(entry.startTime) });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (_) {
    /* layout-shift not supported in this browser */
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();

  /** Any CSS color → [r, g, b, a] in 0–255 / 0–1, using the browser's own color conversion. */
  function rgba(color) {
    if (colorCache.has(color)) return colorCache.get(color);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const value = [r, g, b, a / 255];
    colorCache.set(color, value);
    return value;
  }

  const lin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const luminance = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const blend = (top, bottom) => {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1);
  };
  const ratio = (fg, bg) => {
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  function selectorOf(el) {
    if (!(el instanceof Element)) return '';
    if (el.id) return `#${CSS.escape(el.id)}`;
    const parts = [];
    let node = el;
    // Climb until the selector is unique (at most 8 levels) so findings point at one element.
    while (node && node.nodeType === 1 && node !== document.body) {
      let part = node.tagName.toLowerCase();
      const cls = [...node.classList].filter((c) => !/[:[\]/]/.test(c)).slice(0, 2);
      if (cls.length) part += `.${cls.map((c) => CSS.escape(c)).join('.')}`;
      const parent = node.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.tagName === node.tagName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`;
      }
      parts.unshift(part);
      if (node.id) break;
      const selector = parts.join(' > ');
      if (parts.length >= 8 || (parts.length >= 2 && document.querySelectorAll(selector).length === 1)) return selector;
      node = parent;
    }
    return parts.join(' > ');
  }

  function isVisible(el) {
    // Also false inside a closed <details>, whose content keeps a box but is not rendered.
    if (el.checkVisibility && !el.checkVisibility()) return false;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  /** Effective opaque background behind an element; null when an image or gradient is involved. */
  function backgroundOf(el) {
    const layers = [];
    let node = el;
    while (node && node.nodeType === 1) {
      const style = getComputedStyle(node);
      if (style.backgroundImage && style.backgroundImage !== 'none') return null;
      const color = rgba(style.backgroundColor);
      if (color[3] > 0) {
        layers.push(color);
        if (color[3] >= 1) break;
      }
      node = node.parentElement;
    }
    let result = rgba(getComputedStyle(document.documentElement).backgroundColor);
    if (result[3] < 1) result = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i -= 1) result = blend(layers[i], result);
    return result;
  }

  /** Text and background colors as painted, including the opacity of the element and its ancestors. */
  function paintedColors(el, style) {
    const bg = backgroundOf(el);
    if (!bg) return null;
    let fg = rgba(style.color);
    if (fg[3] < 1) fg = blend(fg, bg);
    let opacity = 1;
    let outer = null;
    for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
      const own = Number(getComputedStyle(node).opacity);
      if (own < 1) {
        opacity *= own;
        outer = node;
      }
    }
    if (!outer) return { fg, bg, opacity };
    const behind = outer.parentElement ? backgroundOf(outer.parentElement) : [255, 255, 255, 1];
    if (!behind) return null;
    const fade = (color) => blend([color[0], color[1], color[2], opacity], behind);
    return { fg: fade(fg), bg: fade(bg), opacity };
  }

  /** Color of an absolutely positioned sibling painted under the text, such as a tab or segment indicator. */
  function indicatorUnder(el) {
    const text = el.getBoundingClientRect();
    const [x, y] = [text.left + text.width / 2, text.top + text.height / 2];
    for (let node = el, level = 0; node?.parentElement && level < 4; node = node.parentElement, level += 1) {
      for (const sibling of node.parentElement.children) {
        if (sibling === node || getComputedStyle(sibling).position !== 'absolute') continue;
        const box = sibling.getBoundingClientRect();
        const color = rgba(getComputedStyle(sibling).backgroundColor);
        if (color[3] >= 1 && box.left <= x && box.right >= x && box.top <= y && box.bottom >= y) return color;
      }
    }
    return null;
  }

  const isFading = (el) => {
    for (let node = el; node && node.nodeType === 1; node = node.parentElement) if (node.getAnimations().length) return true;
    return false;
  };

  /** Scrollers that may be wider than their box: declared dense tables and named, focusable regions [LST-11]. */
  const mayScrollSideways = (el) => Boolean(el.closest('[data-dense-table]')) || /^(TEXTAREA|INPUT|SELECT|PRE|CODE)$/.test(el.tagName)
    || el.getAttribute('role') === 'tablist' || (el.tabIndex === 0 && (el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby')));

  function hasOwnText(el) {
    for (const node of el.childNodes) if (node.nodeType === 3 && node.textContent.trim()) return true;
    return false;
  }

  function isInlineTextLink(el) {
    if (el.tagName !== 'A') return false;
    const parent = el.parentElement;
    return Boolean(parent && /^(P|LI|SPAN|TD|DD|LABEL)$/.test(parent.tagName) && hasOwnText(parent));
  }

  function accessibleName(el) {
    const labelledby = el.getAttribute('aria-labelledby');
    if (labelledby) return labelledby.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim();
    const inner = [...el.querySelectorAll('img[alt], [aria-label]')].map((node) => node.getAttribute('aria-label') || node.alt || '').join(' ');
    return [el.getAttribute('aria-label'), el.textContent, inner, el.getAttribute('alt'), el.getAttribute('title'), el.value]
      .map((text) => (text || '').trim()).find(Boolean) ?? '';
  }

  function run(options = {}) {
    const root = typeof options.root === 'string' ? document.querySelector(options.root) ?? document.body : options.root ?? document.body;
    const max = options.maxElements ?? 4000;
    const findings = [];
    const add = (rule, severity, message, el, extra = {}) => findings.push({ rule, severity, message, selector: el ? selectorOf(el) : undefined, ...extra });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const all = [...root.querySelectorAll('*')].slice(0, max);

    // Page-level checks.
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth + 1) {
      const offenders = all.filter((el) => isVisible(el) && el.getBoundingClientRect().right > doc.clientWidth + 1).slice(0, 5);
      add('RSP-02', 'error', `Horizontal page overflow: ${doc.scrollWidth}px content in a ${doc.clientWidth}px viewport.`, offenders[0], { offenders: offenders.map(selectorOf) });
    }
    // A closed region must leave nothing behind, not even the gap of its parent.
    for (const el of root.querySelectorAll('.c-collapse[data-state="closed"]')) {
      const parent = getComputedStyle(el.parentElement), gap = parseFloat(parent.rowGap) || 0;
      if (!el.parentElement.getClientRects().length || el.getAnimations().length) continue;
      const left = /grid/.test(parent.display) ? gap : el.offsetHeight + (parseFloat(getComputedStyle(el).marginTop) || 0) + (/flex/.test(parent.display) && /column/.test(parent.flexDirection) ? gap : 0);
      if (left > 1) add('MOT-03', 'warning', `A closed region still takes ${Math.round(left)}px (parent: a flex column with --collapse-gap equal to its gap).`, el);
    }
    // In an app shell the document never overflows: the wide content is inside <main> or another scroller.
    const main = document.querySelector('main, [role="main"]');
    for (const el of new Set([main, root, ...all])) {
      if (!el || el === document.body || el.scrollWidth <= el.clientWidth + 1 || !isVisible(el) || mayScrollSideways(el)) continue;
      if (!/auto|scroll/.test(getComputedStyle(el).overflowX)) continue;
      const edge = el.getBoundingClientRect().left + el.clientLeft + el.clientWidth;
      const offenders = [...el.querySelectorAll('*')].filter((child) => isVisible(child) && child.getBoundingClientRect().right > edge + 1).slice(0, 5);
      add('RSP-02', el === main ? 'error' : 'warning', `Horizontal overflow inside a scroll area: ${el.scrollWidth}px content in ${el.clientWidth}px.`, el, { offenders: offenders.map(selectorOf) });
    }
    if (main && /auto|scroll/.test(getComputedStyle(main).overflowY) && doc.scrollHeight > doc.clientHeight + 1) {
      add('LAY-01', 'error', `The document scrolls as well as main: ${doc.scrollHeight}px in a ${doc.clientHeight}px viewport (is main position: relative?).`, main);
    }
    if (!doc.getAttribute('lang')) add('A11Y-03', 'error', '<html> has no lang attribute.');
    if (!document.querySelector('main, [role="main"]')) add('A11Y-03', 'warning', 'No main landmark.');
    const firstFocusable = document.querySelector(INTERACTIVE);
    if (firstFocusable && !(firstFocusable.tagName === 'A' && (firstFocusable.getAttribute('href') || '').startsWith('#'))) {
      add('A11Y-03', 'info', 'The first focusable element is not a skip link.', firstFocusable);
    }
    if (clsValue > 0.01) add('RSP-01', 'error', `Cumulative layout shift ${clsValue.toFixed(3)} (expected 0).`, null, { shifts: shifts.slice(-10) });

    for (const el of all) {
      if (!isVisible(el)) {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        // Only in-flow boxes reserve space; absolutely positioned transparent controls (native selects layered over
        // a custom face) are hit targets, not placeholders.
        const inFlow = style.position !== 'absolute' && style.position !== 'fixed';
        const reserves = inFlow && rect.width * rect.height > 400 && (Number(style.opacity) === 0 || style.visibility === 'hidden');
        if (reserves && !el.getAnimations().length && !el.closest('[data-reveal]')) {
          add('STA-09', 'info', 'Invisible element reserves space (intended?).', el, { size: `${Math.round(rect.width)}×${Math.round(rect.height)}` });
        }
        continue;
      }
      const style = getComputedStyle(el);

      if (el.matches(INTERACTIVE) && !el.closest('[aria-hidden="true"]') && style.pointerEvents !== 'none') {
        const rect = el.getBoundingClientRect();
        const min = isInlineTextLink(el) ? 24 : 44;
        if ((rect.width < min || rect.height < min) && el.type !== 'checkbox' && el.type !== 'radio') {
          add('BTN-02', 'error', `Target ${Math.round(rect.width)}×${Math.round(rect.height)}px is smaller than ${min}×${min}px.`, el);
        }
        if (!accessibleName(el) && !el.labels?.length) add('A11Y-04', 'error', 'Interactive element without an accessible name.', el);
      }

      // Icons against the border [SPC-03]: the native arrow of a select, or an icon at the edge of a visible control.
      if (el.tagName === 'SELECT' && !el.multiple && el.size <= 1 && style.appearance !== 'none' && style.appearance !== 'base-select') {
        add('SPC-03', 'warning', 'Native select arrow sits against the border; use appearance: none and a chevron 12px from the edge.', el);
      }
      if (el.matches('button, a[href], summary, [role="button"], [role="combobox"], [role="menuitem"]') && (parseFloat(style.borderLeftWidth) > 0 || rgba(style.backgroundColor)[3] > 0)) {
        const outer = el.getBoundingClientRect();
        for (const icon of el.querySelectorAll('svg')) {
          const inner = icon.getBoundingClientRect();
          const space = Math.min(inner.left - outer.left, outer.right - inner.right);
          if (inner.width > 0 && space < 7.5) add('SPC-03', 'warning', `Icon ${Math.max(0, Math.round(space))}px from the border of its control (minimum 8px).`, el);
        }
      }

      // Neighbors on the same line [SPC-04]: a boxed control and the next one, a field and its label.
      const boxed = (node) => {
        const s = getComputedStyle(node);
        return parseFloat(s.borderLeftWidth) > 0 || rgba(s.backgroundColor)[3] > 0;
      };
      const next = el.nextElementSibling;
      if (el.matches(INTERACTIVE) && next?.matches(INTERACTIVE) && isVisible(next) && boxed(el) && boxed(next)
        && !el.closest('[role="tablist"], [role="menu"], [role="radiogroup"], [role="listbox"], nav ul')) {
        const [a, b] = [el.getBoundingClientRect(), next.getBoundingClientRect()];
        const space = Math.max(a.left, b.left) - Math.min(a.right, b.right);
        if (Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) && space < 7.5) add('SPC-04', 'warning', `Controls ${Math.round(space)}px apart (minimum 8px).`, el);
      }
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(checkbox|radio|hidden)$/.test(el.type)) {
        const field = el.getBoundingClientRect();
        for (const label of el.labels ?? []) {
          for (const node of label.childNodes) {
            if (node.nodeType !== 3 && !(node instanceof Element && !node.contains(el) && hasOwnText(node))) continue;
            if (!node.textContent.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            const text = range.getBoundingClientRect();
            const sameLine = Math.min(text.bottom, field.bottom) > Math.max(text.top, field.top);
            const space = Math.max(field.left - text.right, text.left - field.right);
            if (text.width > 1 && sameLine && space > -1 && space < 11.5) add('SPC-04', 'warning', `Label ${Math.round(space)}px from its field (minimum 12px on the same line).`, el);
          }
        }
      }

      if (el.hasAttribute('title') && !/^(ABBR|IFRAME|LINK|STYLE|TITLE)$/.test(el.tagName) && !(el instanceof SVGElement)) {
        add('TIP-02', 'warning', 'The title attribute is used as a hint; use a tooltip or visible text.', el, { title: el.getAttribute('title').slice(0, 80) });
      }

      if (hasOwnText(el)) {
        const size = parseFloat(style.fontSize);
        if (size < 12) add('TYP-02', 'error', `Text at ${size}px (minimum 12px).`, el, { text: el.textContent.trim().slice(0, 40) });
        const painted = paintedColors(el, style);
        if (painted && painted.opacity > 0) {
          let contrast = ratio(painted.fg, painted.bg);
          const under = contrast < 4.5 ? indicatorUnder(el) : null;
          if (under) contrast = ratio(painted.fg, under);
          const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
          const minimum = large ? 3 : 4.5;
          const disabled = el.closest('[disabled], [aria-disabled="true"]');
          if (contrast < minimum && !disabled && (painted.opacity === 1 || !isFading(el))) {
            const faded = painted.opacity < 1 ? ` at ${Math.round(painted.opacity * 100)}% opacity` : '';
            add('TOK-03', 'error', `Text contrast ${contrast.toFixed(2)}:1${faded} (minimum ${minimum}:1).`, el, { text: el.textContent.trim().slice(0, 40), color: style.color });
          }
        }
      }
    }

    // Tables [LST-02, LST-03, LST-04, LST-12].
    for (const table of root.querySelectorAll('table')) {
      // Value tables of charts and closed panels are not listings.
      if (!isVisible(table) || table.closest('figure, [inert]')) continue;
      if (!table.querySelector('caption') && !table.getAttribute('aria-label') && !table.getAttribute('aria-labelledby')) {
        add('LST-12', 'warning', 'Table without caption or accessible name.', table);
      }
      const ths = [...table.querySelectorAll('thead th')];
      if (ths.length && ths.some((th) => !th.getAttribute('scope'))) add('LST-12', 'info', 'Header cells without scope.', table);
      const headRow = table.querySelector('thead tr');
      // A table restyled as a list on narrow containers hides its header: table measurements do not apply [LST-10].
      if (headRow && (!isVisible(headRow) || headRow.getBoundingClientRect().height <= 1 || getComputedStyle(headRow).display !== 'table-row')) continue;
      if (getComputedStyle(table).tableLayout !== 'fixed' && !table.closest('[data-dense-table]')) add('LST-04', 'warning', 'Table layout is not fixed.', table);
      if (headRow) {
        const h = headRow.getBoundingClientRect().height;
        if (Math.abs(h - 44) > 1) add('LST-02', 'warning', `Header row ${Math.round(h)}px (expected 44px).`, headRow);
      }
      const rows = [...table.querySelectorAll('tbody tr')].filter(isVisible).slice(0, 20);
      const heightOf = (r) => Math.round(r.getBoundingClientRect().height * 10) / 10;
      const short = rows.filter((r) => heightOf(r) < 58.5);
      const tall = rows.filter((r) => heightOf(r) > 61.5);
      if (short.length) add('LST-02', 'warning', `${short.length} body row(s) under 60px.`, short[0], { heights: short.map(heightOf) });
      if (tall.length) add('LST-02', 'info', `${tall.length} body row(s) over 60px (fine when a name or text wraps).`, tall[0], { heights: tall.map(heightOf) });
      const last = ths[ths.length - 1];
      const actionIndex = ths.findIndex((th) => ACTION_LABELS.test(th.textContent.trim()));
      if (actionIndex >= 0 && actionIndex !== ths.length - 1) add('LST-03', 'error', 'The actions column is not the last column.', ths[actionIndex]);
      if (last && ACTION_LABELS.test(last.textContent.trim())) {
        const w = last.getBoundingClientRect().width;
        if (Math.abs(w - 96) > 2) add('LST-03', 'warning', `Actions column ${Math.round(w)}px (expected 96px).`, last);
      }
    }

    // Motion [MOT-01, MOT-05].
    for (const a of animations()) {
      if (reduced && a.duration > 1) add('MOT-05', 'error', `Animation of ${a.duration}ms with reduced motion on.`, a.element);
      else if (!reduced && a.duration && !(a.infinite ? LOOP_DURATIONS : ALLOWED_DURATIONS).includes(Math.round(a.duration))) {
        add('MOT-01', 'warning', `${a.infinite ? 'Looping animation' : 'Animation'} duration ${a.duration}ms is outside the scale.`, a.element);
      }
    }

    // Headings [LAY-05].
    const h1 = root.querySelector('h1');
    if (h1 && isVisible(h1) && !h1.closest('[data-landing]')) {
      const s = getComputedStyle(h1);
      if (parseFloat(s.fontSize) !== 24 || Number(s.fontWeight) !== 600) add('LAY-05', 'info', `Page title ${s.fontSize}/${s.fontWeight} (expected 24px/600).`, h1);
    }

    const summary = { error: 0, warning: 0, info: 0 };
    for (const f of findings) summary[f.severity] += 1;
    return {
      meta: {
        url: location.pathname,
        viewport: `${innerWidth}×${innerHeight}`,
        theme: doc.classList.contains('dark') ? 'dark' : doc.classList.contains('light') ? 'light' : 'unset',
        prefersDark: matchMedia('(prefers-color-scheme: dark)').matches,
        reducedMotion: reduced,
        elementsChecked: all.length,
        cls: Number(clsValue.toFixed(4)),
      },
      summary,
      findings,
    };
  }

  function animations() {
    return document.getAnimations().map((anim) => {
      const timing = anim.effect?.getComputedTiming?.() ?? {};
      const target = anim.effect?.target;
      return {
        name: anim.animationName ?? anim.transitionProperty ?? anim.constructor.name,
        duration: typeof timing.duration === 'number' ? Math.round(timing.duration) : 0,
        easing: anim.effect?.getTiming?.().easing,
        infinite: timing.iterations === Infinity,
        element: target instanceof Element ? target : null,
        selector: target instanceof Element ? selectorOf(target) : undefined,
      };
    });
  }

  function watchMutations(ms = 3000, selector = 'main') {
    const target = document.querySelector(selector) ?? document.body;
    let count = 0;
    const samples = [];
    const observer = new MutationObserver((records) => {
      count += records.length;
      for (const r of records.slice(0, 5)) if (samples.length < 10) samples.push({ type: r.type, target: selectorOf(r.target.nodeType === 1 ? r.target : r.target.parentElement) });
    });
    observer.observe(target, { subtree: true, childList: true, characterData: true, attributes: true });
    return new Promise((resolve) => setTimeout(() => {
      observer.disconnect();
      resolve({ rule: 'STA-08', mutations: count, samples });
    }, ms));
  }

  function watchExit(selector, timeout = 5000) {
    return new Promise((resolve) => {
      const el = document.querySelector(selector);
      if (!el) {
        resolve({ rule: 'OVL-05', error: `No element matches ${selector}` });
        return;
      }
      let closedAt = null;
      let animated = false;
      // Only the overlay itself, its panel or its scrim count, and only for properties that make it leave.
      const covers = (node) => node.parentElement === el && node.offsetWidth * node.offsetHeight >= (el.offsetWidth * el.offsetHeight) / 2;
      const isPart = (node) => node === el || (node instanceof Element && (node.matches('[role="dialog"], [role="alertdialog"], [role="menu"], [data-overlay]') || covers(node)));
      const isExit = (a) => {
        if (!isPart(a.effect?.target) || a.effect.getComputedTiming().iterations === Infinity) return false;
        const names = a.transitionProperty ? [a.transitionProperty]
          : a.effect.getKeyframes().flatMap((k) => Object.keys(k)).map((n) => n.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
        return names.some((n) => EXIT_PROPERTIES.test(n));
      };
      const onStart = (event) => {
        if (closedAt !== null && isPart(event.target) && (!event.propertyName || EXIT_PROPERTIES.test(event.propertyName))) animated = true;
      };
      el.addEventListener('animationstart', onStart, true);
      el.addEventListener('transitionstart', onStart, true);
      const attrObserver = new MutationObserver(() => {
        if (closedAt === null && (el.getAttribute('data-state') === 'closed' || el.hidden || el.getAttribute('open') === null && el.tagName === 'DIALOG')) {
          closedAt = performance.now();
          animated = animated || el.getAnimations({ subtree: true }).some(isExit);
        }
      });
      attrObserver.observe(el, { attributes: true });
      // CSS animations fire events, but WAAPI animations (element.animate) do not: sample every frame too.
      // Call watchExit after the overlay has finished opening.
      let frame = requestAnimationFrame(function sample() {
        if (!el.isConnected) return;
        if (el.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && isExit(a))) {
          animated = true;
          if (closedAt === null) closedAt = performance.now();
        }
        frame = requestAnimationFrame(sample);
      });
      const parentObserver = new MutationObserver(() => {
        if (!el.isConnected) {
          const now = performance.now();
          if (closedAt === null) closedAt = now;
          finish({ exitAnimated: animated, removedAfterMs: Math.round(now - closedAt) });
        }
      });
      parentObserver.observe(document.body, { childList: true, subtree: true });
      const timer = setTimeout(() => finish({ exitAnimated: animated, removed: false }), timeout);
      function finish(result) {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        attrObserver.disconnect();
        parentObserver.disconnect();
        resolve({ rule: 'OVL-05', ...result });
      }
    });
  }

  /**
   * What an action changes on screen without animating it [MOT-12]. Runs the action, samples every frame and reports
   * boxes that jumped, appeared or vanished. A step counts as motion only when a running animation explains it: a layout
   * animation (height, grid rows, width) anywhere, or a transform on the element or an ancestor.
   */
  function watchMotion(action, { root = 'body', ms = 1500, threshold = 8 } = {}) {
    const LAYOUT = /^(height|width|grid-?template-?rows)$/i;
    const MOVE = /^(transform|translate|scale|rotate)$/i;
    const scope = typeof root === 'string' ? document.querySelector(root) : root;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const properties = (a) => (a.transitionProperty ? [a.transitionProperty] : (a.effect?.getKeyframes?.() ?? []).flatMap((k) => Object.keys(k)));

    function sample() {
      const running = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target instanceof Element && a.effect.getComputedTiming().iterations !== Infinity);
      const names = running.map((a) => [a.effect.target, properties(a)]);
      const shot = {
        at: performance.now(),
        layout: names.some(([, list]) => list.some((n) => LAYOUT.test(n))),
        resizing: new Set(names.filter(([, list]) => list.some((n) => LAYOUT.test(n))).map(([el]) => el)),
        moving: new Set(names.filter(([, list]) => list.some((n) => MOVE.test(n))).map(([el]) => el)),
        animated: new Set(names.map(([el]) => el)),
        boxes: new Map(),
      };
      (function visit(el, opacity, scrolled) {
        if (shot.boxes.size > 4000 || !(el instanceof HTMLElement || el.tagName === 'svg')) return;
        const style = getComputedStyle(el);
        const alpha = opacity * Number(style.opacity);
        if (style.display === 'none' || alpha < 0.05) return;
        const rect = el.getBoundingClientRect();
        if (rect.width > 1 && rect.height > 1 && style.visibility === 'visible') {
          const boxed = style.borderTopWidth !== '0px' || rgba(style.backgroundColor)[3] > 0;
          shot.boxes.set(el, { top: rect.top + scrolled, left: rect.left, width: rect.width, height: rect.height, alpha, boxed, painted: boxed || hasOwnText(el) || /^(svg|img|picture|video|canvas|input|select|textarea|button)$/i.test(el.tagName), parent: el.parentElement });
        }
        // Scrolling is not a jump: positions are measured inside the scroller.
        const inside = style.position === 'fixed' ? 0 : scrolled;
        if (el.tagName !== 'svg') for (const child of el.children) visit(child, alpha, inside + el.scrollTop);
      })(scope, 1, 0);
      return shot;
    }
    const covered = (el, set, parents) => {
      for (let node = el; node; node = node.parentElement ?? parents?.get(node)?.parent) if (set.has(node)) return true;
      return false;
    };

    return new Promise((resolve) => {
      const shots = [sample()];
      const start = performance.now();
      if (typeof action === 'function') action(); else (typeof action === 'string' ? document.querySelector(action) : action)?.click();
      // Sample after each paint: a ResizeObserver starts its animation later than requestAnimationFrame callbacks run.
      const painted = new MessageChannel();
      painted.port1.onmessage = () => {
        shots.push(sample());
        const elapsed = performance.now() - start, last = shots.at(-1);
        const settled = elapsed >= ms && shots.length > 4 && !last.animated.size;
        if (settled || elapsed > ms + 6000) resolve(analyze(shots)); else frame();
      };
      const frame = () => requestAnimationFrame(() => painted.port2.postMessage(0));
      frame();
    });

    function analyze(shots) {
      const jumps = new Map(), appeared = new Map(), vanished = new Map(), travel = new Map();
      const steps = shots.slice(1).map((next, i) => [shots[i], next]);
      const delta = (a, b) => {
        const side = a.boxed || b.boxed ? [b.left - a.left, b.width - a.width] : [0, 0]; // text grows with its content
        return [b.top - a.top, b.height - a.height, ...side];
      };
      const size = (d) => Math.max(...d.map(Math.abs));
      for (const [a, b] of steps) for (const [el, box] of b.boxes) if (a.boxes.has(el)) travel.set(el, (travel.get(el) ?? 0) + size(delta(a.boxes.get(el), box)));
      for (const [a, b] of steps) {
        const share = Math.min(1, (5 * (b.at - a.at + 8)) / 250); // steepest part of the documented curves, half a frame of slack
        const layout = a.layout || b.layout;
        // A node rendered again in the same place (new element, same box) is not a change on screen.
        const same = (one, other) => ['top', 'left', 'width', 'height'].every((k) => Math.abs(one[k] - other[k]) <= threshold);
        const gone = [...a.boxes].filter(([el]) => !b.boxes.has(el)), came = [...b.boxes].filter(([el]) => !a.boxes.has(el));
        const redrawn = new Set();
        for (const [el, box] of came) {
          const twin = gone.find(([old, oldBox]) => !redrawn.has(old) && old.tagName === el.tagName && same(oldBox, box));
          if (twin) redrawn.add(twin[0]).add(el);
        }
        for (const [el, box] of b.boxes) {
          const before = a.boxes.get(el);
          if (!before) {
            const animated = redrawn.has(el) || covered(el, a.animated) || covered(el, b.animated);
            if (!animated && box.painted && box.alpha > 0.9 && box.height >= 24 && box.width >= 40 && !appeared.has(box.parent)) appeared.set(el, Math.round(b.at - shots[0].at));
            continue;
          }
          const d = delta(before, box), step = size(d);
          if (step <= threshold) continue;
          // The content of a box whose height is animating takes its final size at once, clipped by the box.
          if (Math.abs(d[0]) <= threshold && (covered(box.parent, a.resizing) || covered(box.parent, b.resizing))) continue;
          const explained = layout || covered(el, a.moving) || covered(el, b.moving);
          if (explained && step <= travel.get(el) * share + threshold) continue;
          const parent = jumps.get(box.parent);
          if (parent?.painted && size(d.map((v, i) => v - parent.d[i])) <= 1) { if (!jumps.has(el)) jumps.set(el, { ...parent, inherited: true, painted: true }); continue; }
          if (!jumps.has(el)) jumps.set(el, { d, painted: box.painted, at: Math.round(b.at - shots[0].at) });
        }
        for (const [el, box] of a.boxes) {
          if (b.boxes.has(el) || redrawn.has(el) || !box.painted || box.alpha <= 0.9 || box.height < 24 || box.width < 40 || vanished.has(box.parent)) continue;
          if (!covered(el, a.animated, a.boxes) && !covered(el, b.animated, a.boxes)) vanished.set(el, Math.round(b.at - shots[0].at));
        }
      }
      const name = (el) => (el.isConnected ? selectorOf(el) : `${el.tagName.toLowerCase()}${el.classList.length ? `.${[...el.classList].join('.')}` : ''} (removed)`);
      const jumped = [...jumps].filter(([, j]) => !j.inherited && j.painted).map(([el, j]) => ({
        selector: name(el), moved: Math.round(j.d[0]), resized: Math.round(j.d[1]), sideways: Math.round(Math.abs(j.d[2]) > Math.abs(j.d[3]) ? j.d[2] : j.d[3]), atMs: j.at,
      }));
      const list = (map) => [...map].map(([el, at]) => ({ selector: name(el), atMs: at }));
      const gaps = steps.map(([a, b]) => b.at - a.at).sort((x, y) => x - y);
      const result = {
        rule: 'MOT-12', smooth: !reduced && !jumped.length && !appeared.size && !vanished.size,
        jumps: jumped.slice(0, 12), appeared: list(appeared).slice(0, 12), vanished: list(vanished).slice(0, 12), frames: shots.length - 1,
      };
      if (reduced) result.note = 'Reduced motion is on: turn it off to measure.';
      else if ((gaps[Math.floor(gaps.length / 2)] ?? 999) > 40) result.note = 'Few frames were drawn: bring the page to the front, or a jump during another animation can go unnoticed.';
      return result;
    }
  }

  function box(selector) {
    const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return {
      selector: selectorOf(el),
      x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height),
      padding: s.padding, margin: s.margin, gap: s.gap, radius: s.borderRadius,
      font: `${s.fontSize}/${s.lineHeight} ${s.fontWeight}`, color: s.color, background: s.backgroundColor,
    };
  }

  function gap(a, b) {
    const ea = typeof a === 'string' ? document.querySelector(a) : a;
    const eb = typeof b === 'string' ? document.querySelector(b) : b;
    if (!ea || !eb) return null;
    const ra = ea.getBoundingClientRect();
    const rb = eb.getBoundingClientRect();
    return {
      vertical: Math.round(rb.top - ra.bottom),
      horizontal: Math.round(rb.left - ra.right),
      leftAligned: Math.abs(ra.left - rb.left) < 1,
      centerAligned: Math.abs(ra.top + ra.height / 2 - (rb.top + rb.height / 2)) < 1,
    };
  }

  global.crinevoProbe = {
    version: '1.2.0',
    run,
    cls: () => ({ cls: Number(clsValue.toFixed(4)), shifts: shifts.slice() }),
    watchMutations,
    watchExit,
    watchMotion,
    animations: () => animations().map(({ element, ...rest }) => rest),
    box,
    gap,
  };
})(window);
