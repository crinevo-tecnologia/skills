// The references are read one by one but used together: these tests load every CSS block they contain and check
// that the recipes compose and follow the rules they illustrate.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const REFERENCES = new URL('../plugins/crinevo-design/skills/crinevo-design/references/', import.meta.url);
const BASE = readFileSync(new URL('../assets/base.css', REFERENCES), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const files = readdirSync(REFERENCES).filter((f) => f.endsWith('.md'));
const read = (file) => readFileSync(new URL(file, REFERENCES), 'utf8');

/** Flat rule list: [{ file, context, selector, declarations: Map }]. Keyframes are kept under their own name. */
function rules(file) {
  const out = [];
  for (const [, block] of read(file).matchAll(/```css\n([\s\S]*?)```/g)) {
    const text = block.replace(/\/\*[\s\S]*?\*\//g, '');
    const stack = [];
    let buffer = '';
    for (const ch of text) {
      if (ch === '{') {
        stack.push({ prelude: buffer.trim().replace(/\s+/g, ' '), body: '' });
        buffer = '';
      } else if (ch === '}') {
        const frame = stack.pop();
        const declarations = new Map();
        for (const part of `${frame.body}${buffer}`.split(';')) {
          const at = part.indexOf(':');
          if (at > 0) declarations.set(part.slice(0, at).trim(), part.slice(at + 1).trim().replace(/\s+/g, ' '));
        }
        if (declarations.size) out.push({ file, context: stack.map((s) => s.prelude).join(' '), selector: frame.prelude, declarations });
        buffer = '';
      } else if (ch === ';' && stack.length) {
        stack.at(-1).body += `${buffer};`;
        buffer = '';
      } else buffer += ch;
    }
  }
  return out;
}

const all = files.flatMap(rules);
const only = (selector, context = '') => all.filter((r) => r.selector === selector && r.context === context);

test('a component class is defined in one reference only', () => {
  const owners = new Map();
  for (const rule of all) {
    if (!/^(\.c-[\w-]+|@keyframes c-[\w-]+)$/.test(rule.context.startsWith('@keyframes') ? rule.context : rule.selector)) continue;
    const name = rule.context.startsWith('@keyframes') ? rule.context : rule.selector;
    if (!owners.has(name)) owners.set(name, new Set());
    owners.get(name).add(rule.file);
  }
  // Keyframes repeat on purpose in the Tailwind file, which replaces the plain CSS ones.
  const shared = [...owners].map(([name, set]) => [name, [...set].filter((f) => !(name.startsWith('@') && f === 'implementation-tailwind-v4.md'))])
    .filter(([, list]) => list.length > 1);
  assert.deepEqual(shared, []);
});

test('no selector gets two different values for one property across references', () => {
  const seen = new Map();
  const conflicts = [];
  for (const rule of all) {
    if (!rule.selector.includes('.c-')) continue;
    for (const [property, value] of rule.declarations) {
      const key = `${rule.context} ${rule.selector} { ${property} }`;
      const previous = seen.get(key);
      if (previous && previous.file !== rule.file && previous.value !== value) conflicts.push(`${key}: ${previous.value} (${previous.file}) × ${value} (${rule.file})`);
      else seen.set(key, { value, file: rule.file });
    }
  }
  assert.deepEqual(conflicts, []);
});

test('the shell content column stays in the flexible track when the sidebar is hidden', () => {
  assert.equal(only('.c-shell__column')[0].declarations.get('grid-column'), '2');
  assert.match(read('layout-shell.md'), /<div class="col-start-2 flex min-h-0 min-w-0 flex-col">/);
});

test('the menu button is hidden with enough specificity to beat .c-icon-button', () => {
  assert.equal(only('.c-icon-button.c-menu-button', '@media (min-width: 1280px)')[0]?.declarations.get('display'), 'none');
});

test('media queries are mobile first and use the documented widths [TOK-09]', () => {
  for (const file of files) {
    for (const [, block] of read(file).matchAll(/```css\n([\s\S]*?)```/g)) {
      for (const [query] of block.matchAll(/@media [^{]*(?:width)[^{]*/g)) {
        const width = query.match(/^@media \(min-width: (\d+)px\) ?$/)?.[1];
        const allowed = ['640', '768', '1024', '1280', '1536', ...(file === 'landing.md' ? ['1000'] : [])];
        assert.ok(allowed.includes(width), `${file}: ${query.trim()}`);
      }
    }
  }
});

test('reduced motion reaches the pseudo-elements the recipes animate [MOT-05]', () => {
  const reduced = BASE.slice(BASE.indexOf('@media (prefers-reduced-motion: reduce)'));
  for (const selector of ['*::backdrop', '*::details-content']) assert.ok(reduced.includes(selector), selector);
  // An unknown pseudo-element invalidates its whole selector list, so it must not share one.
  assert.match(reduced, /\}\s*\*::details-content \{/);
});

test('selects replace the native arrow and keep the chevron away from the border [SPC-03]', () => {
  const select = only('.c-select > select')[0].declarations;
  assert.equal(select.get('appearance'), 'none');
  assert.equal(select.get('padding-right'), '40px');
  assert.equal(only('.c-select > svg')[0].declarations.get('right'), '12px');
});

test('navigation items with a submenu push the chevron to the right end [LAY-11]', () => {
  assert.equal(only('.c-nav__item > .c-nav__chevron')[0].declarations.get('margin-left'), 'auto');
  assert.equal(only('.c-nav__item[aria-expanded="true"] > .c-nav__chevron')[0].declarations.get('rotate'), '90deg');
});

test('main contains its absolutely positioned children, so only main scrolls [LAY-01]', () => {
  assert.equal(only('.c-main')[0].declarations.get('position'), 'relative');
  assert.match(read('layout-shell.md'), /<main id="main-content" tabindex="-1" class="relative /);
});

test('regions that open and close share one recipe, in both directions [MOT-12]', () => {
  const region = only('.c-collapse')[0].declarations;
  assert.equal(region.get('grid-template-rows'), '0fr');
  assert.match(region.get('transition'), /grid-template-rows var\(--duration-layout\).*opacity/);
  assert.equal(only('.c-collapse[data-state="open"]')[0].declarations.get('grid-template-rows'), '1fr');
  // Padding or a minimum height here would keep a closed region visible.
  const clip = only('.c-collapse > div')[0].declarations;
  assert.equal(clip.get('min-height'), '0');
  assert.ok(!clip.has('padding') && !region.has('padding'));
});

test('the recipes that show or hide something use it [MOT-12]', () => {
  assert.match(read('listings.md'), /class="c-collapse" id="active-filters"/);
  assert.match(read('listings.md'), /class="c-collapse c-listing__selection"/);
  // A grid keeps the gap of an empty row, so whatever holds a region with a gap is a flex column [MOT-03].
  for (const [selector, gap] of [['.c-field', '8px'], ['.c-form', '24px'], ['.c-form__section', '16px'], ['.c-sheet__body', '20px'], ['.c-auth-card__body', '20px']]) {
    const parent = only(selector)[0].declarations;
    assert.equal(parent.get('flex-direction'), 'column', selector);
    assert.deepEqual([parent.get('gap'), parent.get('--collapse-gap')], [gap, gap], selector);
  }
  assert.match(read('forms.md'), /class="c-collapse"[^>]*><div>\s*<p class="c-field__error"/);
  assert.match(read('layout-shell.md'), /class="c-collapse" id="nav-reports"/);
  for (const name of ['.c-toast', '.c-tooltip', '.c-sheet', '.c-dialog', '.c-menu']) assert.ok(all.some((r) => r.selector.startsWith(`${name}[data-state="closed"]`) && r.declarations.has('animation')), `${name} has no exit`);
});

test('the motion rule stays where every task reads it [MOT-12]', () => {
  const skill = readFileSync(new URL('../SKILL.md', REFERENCES), 'utf8');
  const rules = skill.slice(skill.indexOf('## Non-negotiable rules'));
  assert.ok(rules.indexOf('MOT-12') > 0 && rules.indexOf('MOT-12') < rules.indexOf('TOK-01'), 'MOT-12 opens the non-negotiable rules');
  assert.match(read('workflows.md'), /\*\*Motion inventory\*\* \[MOT-12\]/);
  assert.match(read('checklist.md'), /\| MOT-12 \| \*\*Not negotiable/);
});
