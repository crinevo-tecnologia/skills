#!/usr/bin/env node
// scan-project.mjs — crinevo-design
// Read-only scan of a web project: stack, styling, design instructions, tokens, UI components,
// raw colors, theming, fonts and languages. Feeds the precedence decision and the audit.
// Pure Node.js 18+, no dependencies. Never reads .env files, secrets or logs.
//
// Usage: node scan-project.mjs [project-dir] [--json] [--max-files 20000]
// Exit codes: 0 = scanned, 2 = invalid input.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';
import { isMain } from './is-main.mjs';

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', '.nuxt', '.svelte-kit', '.astro', '.output', 'dist', 'build', 'out', 'coverage',
  '.turbo', '.vercel', '.netlify', 'vendor', '.pnpm-store', '.yarn', '.cache', '.parcel-cache', '.secrets', '.logs',
  'logs', 'tmp', '.idea', '.vscode', '__pycache__', '.venv', 'venv', 'target', 'Pods', 'storybook-static',
]);
const SKIP_FILE = (name) => /^\.env(\..*)?$/.test(name) && name !== '.env.example';
const CODE_EXT = new Set(['.tsx', '.jsx', '.ts', '.js', '.mjs', '.vue', '.svelte', '.astro', '.html', '.css', '.scss', '.sass', '.less']);
const MAX_BYTES = 512 * 1024;

const INSTRUCTION_PATTERNS = [
  /(^|\/)CLAUDE\.md$/i, /(^|\/)AGENTS\.md$/i, /(^|\/)GEMINI\.md$/i, /(^|\/)\.github\/copilot-instructions\.md$/,
  /(^|\/)\.cursor\/rules\/.+/, /(^|\/)\.cursorrules$/, /(^|\/)\.windsurfrules$/, /(^|\/)\.clinerules(\/.+)?$/,
  /(^|\/)CONVENTIONS\.md$/i, /(^|\/)DESIGN\.md$/i, /(^|\/)docs\/design[^/]*(\/.+)?$/i, /(^|\/)\.claude\/rules\/.+\.md$/,
];
const DESIGN_WORDS = /\b(design system|design tokens?|colou?rs?|palette|typography|font|spacing|radius|tailwind|theme|dark mode|layout|sidebar|breakpoint|component library|ui kit|shadcn|figma)\b/gi;
const ROLE_NAMES = [
  'background', 'surface', 'skeleton', 'status-surface', 'text', 'text-secondary', 'text-muted', 'border',
  'border-subtle', 'accent', 'action', 'action-hover', 'on-action', 'on-accent', 'focus', 'info', 'warning',
  'danger', 'success', 'overlay',
];
const DEPENDENCIES = {
  framework: ['next', 'nuxt', '@sveltejs/kit', 'svelte', 'astro', '@angular/core', 'solid-js', 'vue', 'react', 'preact', '@remix-run/react', 'react-router', 'vite'],
  styling: ['tailwindcss', '@tailwindcss/vite', '@tailwindcss/postcss', 'sass', 'styled-components', '@emotion/react', '@vanilla-extract/css', 'class-variance-authority', 'tailwind-merge', 'clsx', 'tw-animate-css', 'tailwindcss-animate'],
  components: ['@radix-ui/react-dialog', 'radix-ui', 'react-aria-components', 'react-aria', '@headlessui/react', '@headlessui/vue', '@ark-ui/react', '@mui/material', 'antd', '@chakra-ui/react', '@mantine/core', 'vuetify', 'primevue', 'bits-ui', 'reka-ui'],
  icons: ['lucide-react', 'lucide-vue-next', 'lucide-svelte', '@heroicons/react', '@phosphor-icons/react', '@tabler/icons-react', 'react-icons'],
  i18n: ['next-intl', 'react-i18next', 'i18next', 'vue-i18n', '@nuxtjs/i18n', 'svelte-i18n', '@lingui/core', 'react-intl', 'paraglide-js', '@inlang/paraglide-js'],
  motion: ['framer-motion', 'motion', 'gsap', '@formkit/auto-animate'],
  toasts: ['sonner', 'react-hot-toast', 'react-toastify', 'vue-sonner'],
  data: ['@tanstack/react-query', '@tanstack/vue-query', 'swr', '@tanstack/react-table'],
};

function walk(root, maxFiles) {
  const files = [];
  const stack = [root];
  while (stack.length && files.length < maxFiles) {
    const dir = stack.pop();
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        if (entry.name.startsWith('.') && !['.github', '.cursor', '.claude', '.clinerules'].includes(entry.name)) continue;
        stack.push(full);
      } else if (entry.isFile() && !SKIP_FILE(entry.name)) {
        files.push(full);
      }
    }
  }
  return files;
}

function readSmall(file) {
  try {
    if (statSync(file).size > MAX_BYTES) return null;
    return readFileSync(file, 'utf8');
  } catch {
    return null;
  }
}

function scanPackages(files, root) {
  const found = {};
  const versions = {};
  const packages = files.filter((f) => basename(f) === 'package.json');
  for (const file of packages) {
    let pkg;
    try {
      pkg = JSON.parse(readSmall(file) ?? '{}');
    } catch {
      continue;
    }
    const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
    for (const [group, names] of Object.entries(DEPENDENCIES)) {
      for (const name of names) {
        if (deps[name]) {
          (found[group] ??= new Set()).add(name);
          versions[name] = deps[name];
        }
      }
    }
  }
  return {
    packageFiles: packages.map((f) => relative(root, f)),
    dependencies: Object.fromEntries(Object.entries(found).map(([k, v]) => [k, [...v].map((n) => `${n}@${versions[n]}`)])),
  };
}

function scanInstructions(files, root) {
  const out = [];
  for (const file of files) {
    const rel = relative(root, file).split('\\').join('/');
    if (!INSTRUCTION_PATTERNS.some((p) => p.test(rel))) continue;
    const text = readSmall(file) ?? '';
    const hits = text.match(DESIGN_WORDS) ?? [];
    out.push({ path: rel, designMentions: hits.length, lines: text.split('\n').length });
  }
  return out.sort((a, b) => b.designMentions - a.designMentions);
}

const COLOR_VALUE = /^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(.*|\d+(?:\.\d+)?(?:deg)?\s+\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%)$/i;

/** Splits a stylesheet into its custom properties and the values of its regular declarations. */
function readStylesheet(text, ext) {
  let css = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, 'url()');
  if (ext === '.scss' || ext === '.sass' || ext === '.less') css = css.replace(/(^|\s)\/\/.*$/gm, '$1');
  if (ext === '.sass') css = css.replace(/\n/g, ';\n');
  const variables = new Set();
  const values = [];
  // A declaration ends at ";" or "}"; "a:hover #id {" does not, so selectors are never read as values.
  for (const [, name, value] of css.matchAll(/([$@\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
    if (!/^(?:--|[$@])/.test(name)) values.push(value);
    else if (COLOR_VALUE.test(value.trim())) variables.add(name);
  }
  return { colorVariables: variables.size, values: values.join('\n') };
}

function scanStyles(files, root) {
  const tokenFiles = [];
  const rawColorFiles = [];
  const themeSignals = new Set();
  const fonts = new Set();
  const paletteClass = /\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|divide|placeholder|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d{2,3})?\b/g;
  const literal = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/g;
  const uiDirs = new Set();
  for (const file of files) {
    const rel = relative(root, file).split('\\').join('/');
    const ext = extname(file);
    if (/(^|\/)components\/ui(\/|$)/.test(rel) || /(^|\/)packages\/ui\//.test(rel)) {
      uiDirs.add(rel.replace(/(components\/ui|packages\/ui).*/, '$1'));
    }
    if (/tailwind\.config\.(js|cjs|mjs|ts)$/.test(rel)) themeSignals.add(`tailwind config: ${rel}`);
    if (/(^|\/)(design-)?tokens\.json$/.test(rel)) tokenFiles.push({ path: rel, kind: 'json tokens' });
    if (rel === 'components.json') themeSignals.add('shadcn/ui config (components.json)');
    if (!CODE_EXT.has(ext)) continue;
    const text = readSmall(file);
    if (!text) continue;
    const isStylesheet = /^\.(css|scss|sass|less)$/.test(ext);
    const sheet = isStylesheet ? readStylesheet(text, ext) : null;
    const isTokenFile = /@theme\b/.test(text) || /--color-[\w-]+\s*:/.test(text);
    if (!isTokenFile && sheet?.colorVariables >= 3) {
      tokenFiles.push({ path: rel, kind: 'own color variables', colorVariables: sheet.colorVariables });
    }
    if (isTokenFile) {
      const props = text.match(/--[\w-]+\s*:/g) ?? [];
      const roles = ROLE_NAMES.filter((r) => new RegExp(`--color-${r}\\s*:`).test(text));
      tokenFiles.push({ path: rel, kind: /@theme\b/.test(text) ? 'tailwind @theme' : 'css custom properties', customProperties: props.length, designSystemRoles: `${roles.length}/${ROLE_NAMES.length}` });
    }
    if (/\.dark\b|class="dark"|classList\.(add|toggle)\(['"]dark/.test(text)) themeSignals.add('dark mode by .dark class');
    if (/prefers-color-scheme/.test(text)) themeSignals.add('prefers-color-scheme');
    if (/data-theme/.test(text)) themeSignals.add('data-theme attribute');
    for (const m of text.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]next\/font\/google['"]/g)) {
      for (const name of m[1].split(',')) if (name.trim()) fonts.add(`next/font: ${name.trim().replace(/_/g, ' ')}`);
    }
    if (/from\s+['"]next\/font\/(google|local)['"]/.test(text)) fonts.add('next/font');
    for (const m of text.matchAll(/font-family\s*:\s*([^;}{]+)/g)) {
      const fam = m[1].trim().split(',')[0].replace(/['"]/g, '');
      if (fam && !fam.startsWith('var(') && !/inherit|initial/.test(fam)) fonts.add(fam);
    }
    for (const m of text.matchAll(/fonts\.googleapis\.com\/css2?\?family=([^&"']+)/g)) fonts.add(`Google Fonts: ${decodeURIComponent(m[1])}`);
    // Theme files are where raw colors belong; elsewhere, declaring a variable is not a use.
    const isThemeFile = isStylesheet && /(theme|tokens?|variables|palette)(\.\w+)?\.\w+$/.test(rel);
    if (!isThemeFile) {
      const literals = ((sheet ? sheet.values : text).match(literal) ?? []).length;
      const classes = (text.match(paletteClass) ?? []).length;
      if (literals + classes > 0) rawColorFiles.push({ path: rel, literals, paletteClasses: classes });
    }
  }
  rawColorFiles.sort((a, b) => b.literals + b.paletteClasses - (a.literals + a.paletteClasses));
  return {
    tokenFiles,
    themeSignals: [...themeSignals],
    uiComponentDirs: [...uiDirs],
    fonts: [...fonts].slice(0, 12),
    rawColors: {
      files: rawColorFiles.length,
      total: rawColorFiles.reduce((n, f) => n + f.literals + f.paletteClasses, 0),
      top: rawColorFiles.slice(0, 10),
    },
  };
}

function scanLanguages(files, root) {
  const langs = new Set();
  const dirs = new Set();
  const langPattern = /^[a-z]{2}(?:[-_][A-Za-z0-9]{2,4})?$/;
  for (const file of files) {
    const rel = relative(root, file).split('\\').join('/');
    const m = rel.match(/(^|\/)(locales|messages|i18n|lang|translations)\/([^/]+)/);
    if (!m) continue;
    dirs.add(rel.slice(0, rel.indexOf(m[2]) + m[2].length));
    const candidate = m[3].replace(/\.(json|ya?ml|po|ts|js)$/, '');
    if (langPattern.test(candidate)) langs.add(candidate);
  }
  return { localeDirs: [...dirs], languages: [...langs].sort() };
}

export function scanProject(dir, { maxFiles = 20000 } = {}) {
  const root = resolve(dir);
  if (!existsSync(root) || !statSync(root).isDirectory()) throw new Error(`Not a directory: ${dir}`);
  const files = walk(root, maxFiles);
  const packages = scanPackages(files, root);
  const instructions = scanInstructions(files, root);
  const styles = scanStyles(files, root);
  const languages = scanLanguages(files, root);
  const designInstructions = instructions.filter((i) => i.designMentions >= 3);
  const bestTokens = styles.tokenFiles.find((t) => t.designSystemRoles && parseInt(t.designSystemRoles, 10) >= 15);
  const hasDesignSystem = styles.tokenFiles.some((t) => t.kind !== 'own color variables') || styles.uiComponentDirs.length > 0;
  const hasOwnLook = styles.tokenFiles.length > 0 || styles.rawColors.total >= 10;
  let precedence;
  if (bestTokens) precedence = 'Project already uses this design system\'s roles: apply the rules directly.';
  else if (designInstructions.length || hasDesignSystem) {
    precedence = 'Project has its own design instructions or design system: without an explicit request, follow the project and apply only non-conflicting rules (accessibility, states, writing, motion); with an explicit request, the skill wins on visual and layout only and every conflict must be listed.';
  } else if (hasOwnLook) {
    precedence = 'No design instructions, but the project already defines its own colors: ask the user whether to follow the existing look or apply the skill in full.';
  } else precedence = 'No design instructions or design system found: the skill applies in full.';
  return {
    root: basename(root),
    filesScanned: files.length,
    truncated: files.length >= maxFiles,
    ...packages,
    instructions,
    ...styles,
    ...languages,
    precedence,
  };
}

function toMarkdown(r) {
  const lines = [`# Project scan: ${r.root}`, '', `Files scanned: ${r.filesScanned}${r.truncated ? ' (limit reached)' : ''}`, ''];
  lines.push('## Stack');
  const deps = Object.entries(r.dependencies);
  if (!deps.length) lines.push('- No package.json dependencies recognized.');
  for (const [group, list] of deps) lines.push(`- ${group}: ${list.join(', ')}`);
  lines.push('', '## Design instructions');
  if (!r.instructions.length) lines.push('- None found.');
  for (const i of r.instructions) lines.push(`- ${i.path} — ${i.designMentions} design mentions, ${i.lines} lines`);
  lines.push('', '## Tokens and theming');
  if (!r.tokenFiles.length) lines.push('- No token files found.');
  for (const t of r.tokenFiles) lines.push(`- ${t.path} (${t.kind}${t.customProperties ? `, ${t.customProperties} custom properties` : ''}${t.colorVariables ? `, ${t.colorVariables} colors` : ''}${t.designSystemRoles ? `, roles ${t.designSystemRoles}` : ''})`);
  for (const s of r.themeSignals) lines.push(`- ${s}`);
  lines.push('', '## UI components', r.uiComponentDirs.length ? r.uiComponentDirs.map((d) => `- ${d}`).join('\n') : '- No shared UI component folder found.');
  lines.push('', '## Fonts', r.fonts.length ? r.fonts.map((f) => `- ${f}`).join('\n') : '- Not detected.');
  lines.push('', '## Raw colors outside theme files', `- ${r.rawColors.total} occurrences in ${r.rawColors.files} files`);
  for (const f of r.rawColors.top) lines.push(`  - ${f.path}: ${f.literals} literals, ${f.paletteClasses} palette classes`);
  lines.push('', '## Languages', r.languages.length ? `- ${r.languages.join(', ')} (${r.localeDirs.join(', ')})` : '- No locale folders found.');
  lines.push('', '## Precedence', `- ${r.precedence}`);
  return `${lines.join('\n')}\n`;
}

function main() {
  const argv = process.argv.slice(2);
  let dir = '.';
  let json = false;
  let maxFiles = 20000;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--json') json = true;
    else if (argv[i] === '--max-files') maxFiles = Number(argv[(i += 1)]);
    else if (argv[i] === '--help' || argv[i] === '-h') {
      console.log('Usage: node scan-project.mjs [project-dir] [--json] [--max-files 20000]');
      return;
    } else dir = argv[i];
  }
  let report;
  try {
    report = scanProject(dir, { maxFiles });
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  process.stdout.write(json ? `${JSON.stringify(report, null, 2)}\n` : toMarkdown(report));
}

if (isMain(import.meta.url)) main();
