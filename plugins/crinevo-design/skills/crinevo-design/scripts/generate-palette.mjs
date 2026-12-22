#!/usr/bin/env node
// generate-palette.mjs — crinevo-design
// Builds the light and dark color roles from an optional brand color, verifies every
// contrast pair against WCAG 2.x AA and writes CSS, Tailwind v4 and JSON outputs.
// Pure Node.js 18+, no dependencies.
//
// Usage:
//   node generate-palette.mjs                          # default palette, report only (no files)
//   node generate-palette.mjs --brand "#0f766e"        # brand palette, report only
//   node generate-palette.mjs --brand "#0f766e" --out src/styles/theme [--format all|css|tailwind|json]
//   node generate-palette.mjs --json                   # print palette JSON to stdout
// Options:
//   --brand <color>        Brand color (hex, rgb(), hsl() or oklch()). Omit for the default slate indigo.
//   --neutral-hue <deg>    Hue of the neutral ramp (default 264).
//   --out <dir>            Write files to <dir> (created if missing).
//   --format <f>           all (default) | css | tailwind | json
//   --colors-only          Omit the non-color scales from tokens.css and theme.tailwind.css.
// Exit codes: 0 = ok, 1 = a contrast pair failed after adjustment, 2 = invalid input.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { composite, contrast, hexToOklch, oklchToHex, parseColor, rgbToHex, round2 } from './color.mjs';
import { isMain } from './is-main.mjs';

export const DEFAULT_BRAND = { L: 0.467, C: 0.104, H: 272 };
export const DEFAULT_NEUTRAL_HUE = 264;

/** Ordered role list; the order is also the output order. */
export const ROLES = [
  'background', 'surface', 'skeleton', 'status-surface',
  'text', 'text-secondary', 'text-muted',
  'border', 'border-subtle',
  'accent', 'action', 'action-hover', 'on-action', 'on-accent', 'focus',
  'info', 'info-border', 'warning', 'warning-border', 'danger', 'danger-border', 'success', 'success-border',
  'overlay', 'overlay-stacked',
];

/**
 * Contrast pairs checked in both themes: [foreground, background, minimum, role to adjust, tint].
 * With a tint, the text sits on that share of its own color over the background (accent badges, soft buttons).
 */
export const PAIRS = [
  ['text', 'background', 4.5, 'text'],
  ['text', 'surface', 4.5, 'text'],
  ['text-secondary', 'background', 4.5, 'text-secondary'],
  ['text-secondary', 'surface', 4.5, 'text-secondary'],
  ['text-muted', 'background', 4.5, 'text-muted'],
  ['text-muted', 'surface', 4.5, 'text-muted'],
  ['border', 'background', 3, 'border'],
  ['border', 'surface', 3, 'border'],
  ['accent', 'background', 4.5, 'accent'],
  ['accent', 'surface', 4.5, 'accent'],
  ['accent', 'surface', 4.5, 'accent', 0.1],
  ['accent', 'background', 4.5, 'accent', 0.15],
  ['accent', 'background', 4.5, 'accent', 0.2],
  ['on-action', 'action', 4.5, 'action'],
  ['on-action', 'action-hover', 4.5, 'action-hover'],
  ['on-accent', 'accent', 4.5, 'on-accent'],
  ['focus', 'background', 3, 'focus'],
  ['focus', 'surface', 3, 'focus'],
  ['info', 'background', 4.5, 'info'],
  ['info', 'status-surface', 4.5, 'info'],
  ['warning', 'background', 4.5, 'warning'],
  ['warning', 'status-surface', 4.5, 'warning'],
  ['danger', 'background', 4.5, 'danger'],
  ['danger', 'status-surface', 4.5, 'danger'],
  ['success', 'background', 4.5, 'success'],
  ['success', 'status-surface', 4.5, 'success'],
];

export const pairName = ([fg, bg, , , tint]) => (tint ? `${fg} / its ${tint * 100}% tint on ${bg}` : `${fg} / ${bg}`);

/** Contrast ratio of a pair, given a function that returns the CSS color of a role. */
export function pairRatio([fg, bg, , , tint], colorOf) {
  const front = parseColor(colorOf(fg));
  const back = parseColor(colorOf(bg));
  return contrast(front, tint ? composite({ rgb: front.rgb, alpha: tint }, back) : back);
}

const STATUS_HUES = { warning: 46, danger: 25, success: 154 };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const hueDistance = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

const WHITE = { hex: '#ffffff' };
const lch = (L, C, H) => ({ L, C, H });

function lightAction(brand, chroma, background) {
  const preserved = brand.hex && contrast('#ffffff', brand.hex) >= 4.5 && contrast(brand.hex, background) >= 4.5;
  if (preserved) return { spec: { ...hexToOklch(brand.hex), hex: brand.hex }, preserved: true };
  // Search the lightness that gives white text a 6.75:1 contrast (middle of the 6.0–7.5 band).
  let lo = 0.2;
  let hi = 0.8;
  for (let i = 0; i < 40; i += 1) {
    const mid = (lo + hi) / 2;
    if (contrast('#ffffff', oklchToHex(mid, chroma, brand.H)) > 6.75) lo = mid;
    else hi = mid;
  }
  return { spec: lch(lo, chroma, brand.H), preserved: false };
}

/** Returns { light, dark } maps of role → spec ({L,C,H} or {hex} or {rgba}) plus metadata. */
export function derivePalette({ brand: brandInput, neutralHue = DEFAULT_NEUTRAL_HUE } = {}) {
  let brand;
  if (brandInput) {
    const parsed = parseColor(brandInput);
    if (!parsed) throw new Error(`Invalid brand color: ${brandInput}`);
    const hex = rgbToHex(parsed.rgb);
    brand = { ...hexToOklch(hex), hex };
  } else {
    brand = { ...DEFAULT_BRAND, hex: oklchToHex(DEFAULT_BRAND.L, DEFAULT_BRAND.C, DEFAULT_BRAND.H) };
  }
  const monochrome = brand.C < 0.03;
  const chroma = monochrome ? brand.C : clamp(brand.C, 0.04, 0.16);
  const H = brand.H;
  const N = neutralHue;
  const tint = (max) => (monochrome ? Math.min(max, brand.C) : Math.min(max, chroma));

  const light = {
    background: lch(0.997, 0.002, N),
    surface: lch(0.949, 0.004, N),
    skeleton: lch(0.935, 0.004, N),
    'status-surface': lch(0.92, 0.005, N),
    text: lch(0.21, 0.006, N),
    'text-secondary': lch(0.417, 0.006, N),
    'text-muted': lch(0.518, 0.006, N),
    border: lch(0.585, tint(0.019), monochrome ? N : H),
    'border-subtle': lch(0.85, tint(0.02), monochrome ? N : H),
    'on-action': WHITE,
    'on-accent': WHITE,
    warning: lch(0.49, 0.125, STATUS_HUES.warning),
    'warning-border': lch(0.49, 0.125, STATUS_HUES.warning),
    danger: lch(0.5, 0.18, STATUS_HUES.danger),
    'danger-border': lch(0.78, 0.075, 22),
    success: lch(0.48, 0.115, STATUS_HUES.success),
    'success-border': lch(0.48, 0.115, STATUS_HUES.success),
    overlay: { rgba: 'rgba(17, 18, 22, 0.4)' },
    'overlay-stacked': { rgba: 'rgba(17, 18, 22, 0.24)' },
  };
  const action = lightAction(brand, chroma, oklchToHex(0.997, 0.002, N));
  light.action = action.spec;
  light.accent = { ...action.spec };
  light.focus = { ...action.spec };
  light.info = { ...action.spec };
  light['info-border'] = { ...action.spec };
  light['action-hover'] = lch(action.spec.L - 0.045, Math.min(action.spec.C, chroma), action.spec.H);

  const dark = {
    background: lch(0.201, 0.004, N),
    surface: lch(0.25, 0.005, N),
    skeleton: lch(0.292, 0.006, N),
    'status-surface': lch(0.287, 0.006, N),
    text: lch(0.941, 0.004, N),
    'text-secondary': lch(0.766, 0.012, N),
    'text-muted': lch(0.64, 0.014, N),
    border: lch(0.567, tint(0.02), monochrome ? N : H),
    'border-subtle': lch(0.304, tint(0.012), monochrome ? N : H),
    accent: lch(0.803, chroma * 0.65, H),
    action: lch(0.458, chroma * 0.9, H),
    'action-hover': lch(0.413, chroma * 0.86, H),
    'on-action': WHITE,
    'on-accent': lch(0.24, chroma * 0.4, H),
    focus: lch(0.803, chroma * 0.65, H),
    info: lch(0.803, chroma * 0.65, H),
    'info-border': lch(0.6, chroma * 0.65, H),
    warning: lch(0.745, 0.12, 74),
    'warning-border': lch(0.6, 0.1, 66),
    danger: lch(0.7, 0.135, 20),
    'danger-border': lch(0.5, 0.105, 20),
    success: lch(0.73, 0.09, 158),
    'success-border': lch(0.62, 0.085, 158),
    overlay: { rgba: 'rgba(0, 0, 0, 0.5)' },
    'overlay-stacked': { rgba: 'rgba(0, 0, 0, 0.3)' },
  };

  const warnings = [];
  if (!monochrome) {
    for (const [status, hue] of Object.entries(STATUS_HUES)) {
      if (hueDistance(H, hue) < 25) {
        warnings.push(`The brand hue (${Math.round(H)}°) is close to the ${status} hue (${hue}°). Use the brand only for actions and accents, never next to ${status} messages.`);
      }
    }
  }
  if (monochrome) warnings.push('The brand color is almost gray: monochrome mode (accent and focus follow the neutral ramp).');
  if (contrast(specToHex(light.accent), specToHex(light.text)) < 2) {
    warnings.push('The accent is close to the text color: underline links and never rely on color alone for selection or state.');
  }
  if (brandInput && !action.preserved) {
    warnings.push('The brand color could not be used as-is for buttons with white text; its lightness was adjusted to reach WCAG AA.');
  }
  return { light, dark, meta: { brand: brandInput ?? null, monochrome, preservedBrand: action.preserved, neutralHue: N, warnings } };
}

export const specToHex = (spec) => spec.hex ?? spec.rgba ?? oklchToHex(spec.L, spec.C, spec.H);

/** Resolves specs to colors, nudging lightness until every pair passes. Returns { colors, results, failures }. */
export function resolveTheme(specs, theme) {
  const working = Object.fromEntries(Object.entries(specs).map(([k, v]) => [k, { ...v }]));
  const direction = (role) => {
    // Light theme: foregrounds get darker, except buttons (action gets darker too).
    // Dark theme: foregrounds get lighter; action and on-accent get darker.
    if (theme === 'light') return -1;
    return role === 'action' || role === 'action-hover' || role === 'on-accent' ? -1 : 1;
  };
  for (let pass = 0; pass < 80; pass += 1) {
    let changed = false;
    for (const pair of PAIRS) {
      const [, , min, adjust] = pair;
      if (pairRatio(pair, (role) => specToHex(working[role])) >= min) continue;
      const spec = working[adjust];
      if (spec.L === undefined) {
        if (!spec.hex) continue;
        Object.assign(spec, hexToOklch(spec.hex));
      }
      delete spec.hex;
      spec.L = clamp(spec.L + 0.005 * direction(adjust), 0, 1);
      changed = true;
    }
    if (!changed) break;
  }
  const colors = Object.fromEntries(ROLES.map((role) => [role, specToHex(working[role])]));
  const results = PAIRS.map((pair) => {
    const ratio = pairRatio(pair, (role) => colors[role]);
    return { pair: pairName(pair), ratio: round2(ratio), min: pair[2], pass: ratio >= pair[2] };
  });
  return { colors, results, failures: results.filter((r) => !r.pass) };
}

export function buildPalette(options = {}) {
  const { light, dark, meta } = derivePalette(options);
  const palette = { meta, light: resolveTheme(light, 'light'), dark: resolveTheme(dark, 'dark') };
  const { accent, action } = palette.light.colors;
  if (accent !== action) {
    meta.warnings.push(`The light accent (${accent}) is darker than the action color (${action}): accent text also sits on its own tint (badges, soft buttons) and must reach 4.5:1 there.`);
  }
  return palette;
}

// ---------- Output ----------

const SCALES = [
  ['Typography', [
    ['--font-sans', 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'],
    ['--font-display', 'var(--font-sora, "Sora"), var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif'],
  ]],
  ['Radii', [
    ['--radius-badge', '6px'], ['--radius-control', '8px'], ['--radius-surface', '12px'],
    ['--radius-auth-card', '16px'], ['--radius-feature', '24px'],
  ]],
  ['Shadows', [
    ['--shadow-sm', '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)'],
    ['--shadow-lg', '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)'],
    ['--shadow-xl', '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'],
    ['--shadow-showcase', '0 16px 56px -26px color-mix(in oklab, var(--color-text) 24%, transparent)'],
  ]],
  ['Motion', [
    ['--ease-out', 'cubic-bezier(0, 0, 0.2, 1)'], ['--ease-standard', 'cubic-bezier(0.4, 0, 0.2, 1)'],
    ['--ease-emphasized', 'cubic-bezier(0.22, 1, 0.36, 1)'], ['--ease-reveal', 'cubic-bezier(0.22, 0.61, 0.36, 1)'],
    ['--duration-micro', '150ms'], ['--duration-state', '200ms'], ['--duration-layout', '250ms'],
    ['--duration-data', '700ms'], ['--duration-counter', '680ms'], ['--stagger', '60ms'],
  ]],
  ['Layers', [
    ['--z-header', '40'], ['--z-drawer', '200'], ['--z-overlay', '250'], ['--z-modal', '251'], ['--z-confirm', '255'],
    ['--z-popover', '260'], ['--z-tooltip', '270'], ['--z-toast', '290'], ['--z-hint', '300'], ['--z-skip-link', '500'],
  ]],
  ['Layout', [
    ['--shell-header', '56px'], ['--shell-footer', '44px'], ['--shell-sidebar', '320px'],
    ['--shell-sidebar-compact', '72px'], ['--shell-drawer', 'min(90vw, 320px)'],
    ['--content-wide', '1792px'], ['--content-narrow', '1280px'], ['--content-padding', '16px'],
    ['--sheet-sm', '640px'], ['--sheet-md', '768px'], ['--sheet-lg', '896px'],
    ['--dialog-sm', '448px'], ['--dialog-md', '512px'], ['--dialog-lg', '672px'],
    ['--control-height', '48px'], ['--target-min', '44px'], ['--table-header', '44px'], ['--table-row', '60px'],
  ]],
];

const DERIVED = [
  ['--color-tint', 'color-mix(in oklab, var(--color-background) 96%, var(--color-accent))'],
  ['--color-panel', 'color-mix(in oklab, var(--color-background) 98%, var(--color-text))'],
  ['--color-accent-soft', 'color-mix(in oklab, var(--color-background) 92%, var(--color-accent))'],
  ['--color-selection', 'color-mix(in oklab, var(--color-accent) 28%, transparent)'],
];

const header = (palette, kind) => {
  const brand = palette.meta.brand ? `brand ${palette.meta.brand}` : 'default slate indigo palette';
  return `/* ${kind} — generated by crinevo-design/scripts/generate-palette.mjs (${brand}).\n   Regenerate instead of editing colors by hand; check with scripts/check-contrast.mjs. */\n`;
};
const colorLines = (colors, indent) => ROLES.map((r) => `${indent}--color-${r}: ${colors[r]};`).join('\n');

export function renderCss(palette, { colorsOnly = false } = {}) {
  const out = [header(palette, 'tokens.css')];
  if (!colorsOnly) {
    out.push(':root {');
    for (const [title, entries] of SCALES) {
      out.push(`  /* ${title} */`);
      for (const [name, value] of entries) out.push(`  ${name}: ${value};`);
    }
    out.push('}\n');
    out.push('@media (min-width: 768px) {\n  :root { --content-padding: 24px; }\n}\n');
  }
  out.push(`:root,\n.light {\n  color-scheme: light;\n${colorLines(palette.light.colors, '  ')}\n}\n`);
  out.push(`.dark {\n  color-scheme: dark;\n${colorLines(palette.dark.colors, '  ')}\n}\n`);
  out.push('/* "System" theme before the theme script runs (or without JavaScript). */');
  out.push(`@media (prefers-color-scheme: dark) {\n  :root:not(.light):not(.dark) {\n    color-scheme: dark;\n${colorLines(palette.dark.colors, '    ')}\n  }\n}\n`);
  out.push(`:root {\n${DERIVED.map(([n, v]) => `  ${n}: ${v};`).join('\n')}\n}\n`);
  return out.join('\n');
}

export function renderTailwind(palette, { colorsOnly = false } = {}) {
  const themeScales = new Set(['Typography', 'Radii', 'Motion']);
  const out = [header(palette, 'theme.tailwind.css')];
  out.push('/* Import after `@import "tailwindcss";`. Utilities: bg-background, text-text, text-text-secondary,');
  out.push('   border-border-subtle, bg-action, text-on-action, rounded-control, rounded-surface, ease-standard… */\n');
  out.push('@custom-variant dark (&:where(.dark, .dark *));\n');
  // `static` emits every variable even when no utility uses it: the dark theme and plain CSS rely on them.
  out.push('@theme static {\n  --color-*: initial;');
  out.push(colorLines(palette.light.colors, '  '));
  out.push(DERIVED.map(([n, v]) => `  ${n}: ${v};`).join('\n'));
  if (!colorsOnly) {
    for (const [title, entries] of SCALES) {
      if (!themeScales.has(title)) continue;
      // Fonts go to `@theme inline`; durations are plain variables (Tailwind has no duration namespace).
      const kept = entries.filter(([name]) => !(name.startsWith('--font-') || name.startsWith('--duration') || name === '--stagger'));
      if (!kept.length) continue;
      out.push(`  /* ${title} */`);
      for (const [name, value] of kept) out.push(`  ${name}: ${value};`);
    }
    out.push('  --shadow-showcase: 0 16px 56px -26px color-mix(in oklab, var(--color-text) 24%, transparent);');
  }
  out.push('}\n');
  if (!colorsOnly) {
    out.push('@theme inline {\n  --font-sans: var(--font-inter, "Inter"), ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n  --font-display: var(--font-sora, "Sora"), var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif;\n}\n');
    out.push(':root {');
    for (const [title, entries] of SCALES) {
      if (!['Motion', 'Layers', 'Layout'].includes(title)) continue;
      for (const [name, value] of entries) {
        if (name.startsWith('--ease')) continue;
        out.push(`  ${name}: ${value};`);
      }
    }
    out.push('}\n');
    out.push('@media (min-width: 768px) {\n  :root { --content-padding: 24px; }\n}\n');
  }
  out.push(':root,\n.light {\n  color-scheme: light;\n}\n');
  out.push(`.dark {\n  color-scheme: dark;\n${colorLines(palette.dark.colors, '  ')}\n}\n`);
  out.push(`@media (prefers-color-scheme: dark) {\n  :root:not(.light):not(.dark) {\n    color-scheme: dark;\n${colorLines(palette.dark.colors, '    ')}\n  }\n}\n`);
  return out.join('\n');
}

export function renderReport(palette) {
  const lines = ['# Contrast report (WCAG 2.x)', ''];
  lines.push(`Brand: ${palette.meta.brand ?? 'none (default slate indigo)'}${palette.meta.preservedBrand ? ' — kept as-is' : ''}`);
  if (palette.meta.monochrome) lines.push('Mode: monochrome');
  lines.push('', '| Pair | Minimum | Light | Dark |', '|---|---|---|---|');
  palette.light.results.forEach((r, i) => {
    const d = palette.dark.results[i];
    const mark = (x) => `${x.ratio.toFixed(2)}${x.pass ? '' : ' FAIL'}`;
    lines.push(`| ${r.pair} | ${r.min} | ${mark(r)} | ${mark(d)} |`);
  });
  if (palette.meta.warnings.length) lines.push('', '## Warnings', ...palette.meta.warnings.map((w) => `- ${w}`));
  const failures = palette.light.failures.length + palette.dark.failures.length;
  lines.push('', failures ? `Result: ${failures} pair(s) below the minimum.` : 'Result: all pairs pass.');
  return `${lines.join('\n')}\n`;
}

export function renderJson(palette) {
  return `${JSON.stringify({
    generator: 'crinevo-design/generate-palette',
    brand: palette.meta.brand,
    monochrome: palette.meta.monochrome,
    preservedBrand: palette.meta.preservedBrand,
    neutralHue: palette.meta.neutralHue,
    light: palette.light.colors,
    dark: palette.dark.colors,
    contrast: { light: palette.light.results, dark: palette.dark.results },
    warnings: palette.meta.warnings,
  }, null, 2)}\n`;
}

function parseArgs(argv) {
  const args = { format: 'all' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => {
      i += 1;
      if (argv[i] === undefined) throw new Error(`Missing value for ${a}`);
      return argv[i];
    };
    if (a === '--brand') args.brand = next();
    else if (a === '--neutral-hue') args.neutralHue = Number(next());
    else if (a === '--out') args.out = next();
    else if (a === '--format') args.format = next();
    else if (a === '--colors-only') args.colorsOnly = true;
    else if (a === '--json') args.json = true;
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  if (!['all', 'css', 'tailwind', 'json'].includes(args.format)) throw new Error(`Invalid --format: ${args.format}`);
  if (args.neutralHue !== undefined && !Number.isFinite(args.neutralHue)) throw new Error('--neutral-hue must be a number');
  return args;
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  if (args.help) {
    console.log('Usage: node generate-palette.mjs [--brand <color>] [--neutral-hue <deg>] [--out <dir>] [--format all|css|tailwind|json] [--colors-only] [--json]');
    return;
  }
  let palette;
  try {
    palette = buildPalette({ brand: args.brand, neutralHue: args.neutralHue });
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  const report = renderReport(palette);
  if (args.out) {
    const dir = resolve(args.out);
    mkdirSync(dir, { recursive: true });
    const write = (name, content) => {
      writeFileSync(join(dir, name), content);
      console.log(`wrote ${join(dir, name)}`);
    };
    const opts = { colorsOnly: args.colorsOnly };
    if (['all', 'css'].includes(args.format)) write('tokens.css', renderCss(palette, opts));
    if (['all', 'tailwind'].includes(args.format)) write('theme.tailwind.css', renderTailwind(palette, opts));
    if (['all', 'json'].includes(args.format)) write('palette.json', renderJson(palette));
    write('contrast-report.md', report);
  }
  if (args.json) process.stdout.write(renderJson(palette));
  else process.stdout.write(report);
  if (palette.light.failures.length || palette.dark.failures.length) process.exit(1);
}

if (isMain(import.meta.url)) main();
