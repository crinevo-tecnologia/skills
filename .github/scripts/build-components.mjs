#!/usr/bin/env node
// build-components.mjs — joins the CSS and JavaScript recipes of the crinevo-design references into the two assets that
// projects copy: assets/components.css and assets/components.js. The references stay the only source.
// Usage: node .github/scripts/build-components.mjs [--check]   (--check exits 1 when an asset is out of date)

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SKILL = new URL('../../plugins/crinevo-design/skills/crinevo-design/', import.meta.url);
// Order matters: parts complete the recipes that come before them.
const FILES = ['implementation-css', 'layout-shell', 'actions', 'forms', 'listings', 'overlays', 'states-feedback', 'motion',
  'data-viz', 'landing', 'access-screens', 'component-parts'];
const read = (name) => readFileSync(new URL(`references/${name}.md`, SKILL), 'utf8');
const blocks = (name, language) => [...read(name).matchAll(new RegExp('```' + language + '\\n([\\s\\S]*?)```', 'g'))].map((m) => m[1].trimEnd());

const css = [
  '/* components.css — every plain CSS recipe of crinevo-design, generated from references/*.md. Copy it whole, after',
  '   tokens.css and base.css. Adapt through tokens or in your own stylesheet, never here. */',
];
for (const name of FILES) {
  // Tailwind-only and per-project blocks stay out.
  const list = blocks(name, 'css').filter((block) => !/@custom-variant|@font-face/.test(block));
  if (list.length) css.push('', `/* ---------- ${name}.md ---------- */`, list.join('\n\n'));
}

const js = [
  '// components.js — every JavaScript recipe of crinevo-design, generated from references/*.md. ES module, no dependencies.',
  '// Import what you use, or paste it whole at the top of an inline <script type="module">.',
];
const seen = new Map();
for (const name of FILES) {
  // A block that starts with "// file-name.js" is a helper; the others are usage examples.
  for (const block of blocks(name, 'js').filter((code) => /^\/\/ [\w-]+\.js\b/.test(code))) {
    for (const [, id] of block.matchAll(/^(?:export )?(?:async )?(?:function|const|let) (\w+)/gm)) {
      if (seen.has(id)) throw new Error(`${id} is declared in ${seen.get(id)}.md and ${name}.md`);
      seen.set(id, name);
    }
    js.push('', block);
  }
}

const check = process.argv.includes('--check');
let stale = false;
for (const [file, lines] of [['components.css', css], ['components.js', js]]) {
  const url = new URL(`assets/${file}`, SKILL);
  const content = `${lines.join('\n')}\n`;
  if (!check) {
    writeFileSync(url, content);
    console.log(`${fileURLToPath(url)}: ${content.split('\n').length - 1} lines`);
  } else if (!existsSync(url) || readFileSync(url, 'utf8') !== content) {
    stale = true;
    console.error(`assets/${file} is out of date: run node .github/scripts/build-components.mjs`);
  }
}
if (stale) process.exit(1);
if (check) console.log('build-components: assets are up to date.');
