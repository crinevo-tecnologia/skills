#!/usr/bin/env node
// check-contrast.mjs — crinevo-design
// Reads one or more CSS files, collects the color roles of the light and dark themes and
// checks every contrast pair used by the design system against WCAG 2.x AA.
// Pure Node.js 18+, no dependencies.
//
// Usage:
//   node check-contrast.mjs <file.css> [more.css] [--prefix color-] [--map roles.json] [--strict] [--json]
// Options:
//   --prefix <p>   Custom property prefix of the roles (default "color-", i.e. --color-text).
//   --map <file>   JSON object mapping role → custom property name, for projects with other names,
//                  e.g. { "text": "--foreground", "action": "--primary", "on-action": "--primary-foreground" }.
//   --strict       Treat missing roles as failures.
//   --json         Print JSON instead of a Markdown table.
// Light theme blocks: :root, :host, .light, @theme. Dark theme blocks: selectors with .dark
// (or, when no .dark block exists, @media (prefers-color-scheme: dark)).
// Exit codes: 0 = all checked pairs pass, 1 = failure (or missing roles with --strict), 2 = invalid input.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { contrast, parseColor, round2 } from './color.mjs';
import { PAIRS, ROLES } from './generate-palette.mjs';

/** Minimal CSS walker: returns [{ selector, atRules: [], declarations: Map }]. */
export function parseCssBlocks(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [];
  const stack = [];
  let prelude = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '{') {
      stack.push({ prelude: prelude.trim(), body: '' });
      prelude = '';
    } else if (ch === '}') {
      const frame = stack.pop();
      if (!frame) continue;
      const content = `${frame.body}${prelude}`;
      const declarations = new Map();
      for (const part of content.split(';')) {
        const m = part.match(/^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
        if (m) declarations.set(m[1], m[2]);
      }
      if (declarations.size) {
        blocks.push({ selector: frame.prelude, atRules: stack.map((f) => f.prelude), declarations });
      }
      prelude = '';
    } else if (ch === ';') {
      // Inside a block: a finished declaration. At the top level: a statement such as @import.
      if (stack.length) stack[stack.length - 1].body += `${prelude};`;
      prelude = '';
    } else {
      prelude += ch;
    }
  }
  return blocks;
}

function classify(block) {
  const sel = block.selector;
  const darkMedia = block.atRules.some((a) => /prefers-color-scheme\s*:\s*dark/.test(a));
  const darkClass = /\.dark\b/.test(sel.replace(/:not\([^)]*\)/g, ''));
  if (darkClass) return 'dark';
  if (darkMedia) return 'dark-media';
  if (/^@theme\b/.test(sel) || /(^|,)\s*(:root|:host|html|\.light)\b/.test(sel)) return 'light';
  return null;
}

export function collectThemes(cssTexts) {
  const light = new Map();
  const dark = new Map();
  const darkMedia = new Map();
  for (const css of cssTexts) {
    for (const block of parseCssBlocks(css)) {
      const kind = classify(block);
      const target = kind === 'light' ? light : kind === 'dark' ? dark : kind === 'dark-media' ? darkMedia : null;
      if (!target) continue;
      for (const [k, v] of block.declarations) target.set(k, v);
    }
  }
  const darkFinal = new Map([...light, ...(dark.size ? dark : darkMedia)]);
  return { light, dark: dark.size || darkMedia.size ? darkFinal : new Map() };
}

function resolveValue(name, vars, depth = 0) {
  const raw = vars.get(name);
  if (raw === undefined || depth > 10) return undefined;
  const ref = raw.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)$/);
  if (ref) return resolveValue(ref[1], vars, depth + 1) ?? ref[2]?.trim();
  return raw;
}

export function checkThemes(themes, { prefix = 'color-', map = {} } = {}) {
  const nameOf = (role) => map[role] ?? `--${prefix}${role}`;
  const report = {};
  for (const [theme, vars] of Object.entries(themes)) {
    if (!vars.size) continue;
    const colors = {};
    const missing = [];
    const unparsable = [];
    for (const role of ROLES) {
      const value = resolveValue(nameOf(role), vars);
      if (value === undefined) missing.push(role);
      else if (!parseColor(value)) unparsable.push(`${role} (${value})`);
      else colors[role] = value;
    }
    const results = [];
    for (const [fg, bg, min] of PAIRS) {
      if (!colors[fg] || !colors[bg]) continue;
      const ratio = contrast(colors[fg], colors[bg]);
      results.push({ pair: `${fg} / ${bg}`, ratio: round2(ratio), min, pass: ratio >= min });
    }
    report[theme] = { results, missing, unparsable };
  }
  return report;
}

function main() {
  const argv = process.argv.slice(2);
  const files = [];
  const opts = { prefix: 'color-', map: {} };
  let strict = false;
  let json = false;
  try {
    for (let i = 0; i < argv.length; i += 1) {
      const a = argv[i];
      if (a === '--prefix') opts.prefix = argv[(i += 1)];
      else if (a === '--map') opts.map = JSON.parse(readFileSync(resolve(argv[(i += 1)]), 'utf8'));
      else if (a === '--strict') strict = true;
      else if (a === '--json') json = true;
      else if (a === '--help' || a === '-h') {
        console.log('Usage: node check-contrast.mjs <file.css> [more.css] [--prefix color-] [--map roles.json] [--strict] [--json]');
        return;
      } else if (a.startsWith('--')) throw new Error(`Unknown option: ${a}`);
      else files.push(a);
    }
    if (!files.length) throw new Error('Pass at least one CSS file.');
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  let texts;
  try {
    texts = files.map((f) => readFileSync(resolve(f), 'utf8'));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  const report = checkThemes(collectThemes(texts), opts);
  const themes = Object.keys(report);
  if (!themes.length) {
    console.error('No light or dark theme blocks with custom properties were found.');
    process.exit(2);
  }
  const failures = themes.flatMap((t) => report[t].results.filter((r) => !r.pass).map((r) => `${t}: ${r.pair} ${r.ratio}`));
  const missing = themes.flatMap((t) => report[t].missing.map((m) => `${t}: ${m}`));
  if (json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const t of themes) {
      console.log(`\n## ${t}\n\n| Pair | Minimum | Ratio | Result |\n|---|---|---|---|`);
      for (const r of report[t].results) console.log(`| ${r.pair} | ${r.min} | ${r.ratio.toFixed(2)} | ${r.pass ? 'pass' : 'FAIL'} |`);
      if (report[t].missing.length) console.log(`\nMissing roles: ${report[t].missing.join(', ')}`);
      if (report[t].unparsable.length) console.log(`Not checked (not a plain color): ${report[t].unparsable.join(', ')}`);
    }
    console.log(failures.length ? `\nResult: ${failures.length} pair(s) below the minimum.` : '\nResult: all checked pairs pass.');
  }
  if (failures.length || (strict && missing.length)) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
