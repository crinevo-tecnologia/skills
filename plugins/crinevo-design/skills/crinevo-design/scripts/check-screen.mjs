#!/usr/bin/env node
// check-screen.mjs — crinevo-design. Static review of a screen, for when no browser is available. Read-only.
//   node scripts/check-screen.mjs <file or folder>...
// 1. Fails (exit 1) when markup uses a c-* class without its rule: none at all, or only variations of it while the recipe
//    in assets/components.css has a main rule (".c-input { … }"). A block was left out.
// 2. Lists the lines that show, hide, replace or remove something, for the motion inventory [MOT-12]. Each one needs its
//    animation in and out; the script cannot tell, so it never fails on them.
// Exit codes: 0 ok, 1 classes without a rule, 2 nothing to read.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { isMain } from './is-main.mjs';

const EXTENSIONS = new Set(['.html', '.css', '.js', '.mjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage', '.turbo', '.vercel']);
const CHANGES = [
  [/\.hidden\s*=(?!=)|toggleAttribute\(\s*['"]hidden|\bsetAttribute\(\s*['"]hidden/, 'hidden'],
  [/\.style\.(display|visibility)\s*=(?!=)/, 'display'],
  [/\.innerHTML\s*=(?!=)|\.replaceChildren\(|\.replaceWith\(/, 'content replaced'],
  [/(?<!classList|sessionStorage|localStorage)\.remove\(\)/, 'element removed'],
  [/\{[^{}]*&&\s*\(?\s*<|\{[^{}]*\?\s*\(?\s*</, 'conditional rendering'],
  [/\bv-if=|\{#if\b/, 'conditional rendering'],
];

function collect(path, out = []) {
  if (statSync(path).isFile()) return EXTENSIONS.has(extname(path)) && !path.endsWith('.min.js') ? [...out, path] : out;
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (SKIP.has(entry.name) || entry.name.startsWith('.')) continue;
    out = collect(join(path, entry.name), out);
  }
  return out;
}

/** Classes named in any selector, and those that have a rule of their own (".c-input", alone or in a list). */
function rules(css) {
  const any = new Set(), main = new Set();
  for (const [, prelude] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{/g)) {
    for (const [, name] of prelude.matchAll(/\.(c-[a-z][\w-]*)/g)) any.add(name);
    for (const selector of prelude.split(',')) {
      const name = selector.trim().match(/^\.(c-[a-z][\w-]*)$/)?.[1];
      if (name) main.add(name);
    }
  }
  return { any, main };
}

const RECIPES = new URL('../assets/components.css', import.meta.url);
const recipes = existsSync(RECIPES) ? rules(readFileSync(RECIPES, 'utf8')).main : new Set();

// Lines of the ready-made script were reviewed once: only the project's own are listed.
const SCRIPT = new URL('../assets/components.js', import.meta.url);
const known = new Set(existsSync(SCRIPT) ? readFileSync(SCRIPT, 'utf8').split('\n').map((line) => line.trim().replace(/^export /, '')) : []);

export function review(sources) {
  const defined = new Set(), own = new Set(), used = new Map(), changes = [];
  for (const { file, text } of sources) {
    const isCss = file.endsWith('.css');
    const css = isCss ? text : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    const found = rules(css);
    found.any.forEach((name) => defined.add(name));
    found.main.forEach((name) => own.add(name));
    if (isCss) continue;
    // Blank out the styles, keeping the line numbers.
    const code = text.replace(/<style[^>]*>[\s\S]*?<\/style>/g, (block) => block.replace(/[^\n]/g, ' '));
    code.split('\n').forEach((line, index) => {
      const at = `${file}:${index + 1}`;
      for (const [, list] of line.matchAll(/class(?:Name)?\s*=\s*\\?["'`]([^"'`]*)/g)) {
        for (const name of list.split(/\s+/)) if (/^c-[a-z][\w-]*$/.test(name) && !used.has(name)) used.set(name, at);
      }
      if (/^\s*(\/\/|\*|<!--)/.test(line) || known.has(line.trim().replace(/^export /, ''))) return;
      for (const [pattern, kind] of CHANGES) if (pattern.test(line)) { changes.push({ at, kind, code: line.trim().slice(0, 120) }); break; }
    });
  }
  return { missing: [...used].filter(([name]) => !defined.has(name) || (recipes.has(name) && !own.has(name))).map(([name, at]) => ({ name, at })), used: used.size, changes };
}

function main() {
  const paths = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  const files = paths.filter(existsSync).flatMap((path) => collect(path));
  if (!files.length) {
    console.error('Usage: node check-screen.mjs <file or folder>... (html, css, js, jsx, tsx, vue, svelte, astro)');
    process.exit(2);
  }
  const { missing, used, changes } = review(files.map((path) => ({ file: relative(process.cwd(), path) || path, text: readFileSync(path, 'utf8') })));
  console.log(`# Screen check: ${files.length} file(s), ${used} c-* classes\n`);
  if (missing.length) {
    console.log('## Classes without a rule: a recipe is missing (copy assets/components.css whole)\n');
    for (const { name, at } of missing) console.log(`- .${name}  ${at}`);
  } else console.log(used ? 'Every c-* class has a rule.' : 'No c-* classes: nothing to compare.');
  console.log(`\n## Lines that show, hide, replace or remove something: ${changes.length} to review [MOT-12]\n`);
  for (const { at, kind, code } of changes) console.log(`- ${at}  ${kind}: ${code}`);
  if (changes.length) console.log('\nEach one needs its animation in and out (references/motion.md §0), unless it runs before the first paint or after an exit.');
  process.exit(missing.length ? 1 : 0);
}

if (isMain(import.meta.url)) main();
