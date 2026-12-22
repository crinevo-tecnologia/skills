import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildPalette, renderCss, renderTailwind } from '../plugins/crinevo-design/skills/crinevo-design/scripts/generate-palette.mjs';
import { checkThemes, collectThemes } from '../plugins/crinevo-design/skills/crinevo-design/scripts/check-contrast.mjs';
import { composite, contrast, oklchToHex, parseColor } from '../plugins/crinevo-design/skills/crinevo-design/scripts/color.mjs';

const ASSETS = new URL('../plugins/crinevo-design/skills/crinevo-design/assets/', import.meta.url);
const failures = (p) => [...p.light.failures, ...p.dark.failures];

test('default palette passes every pair and matches the committed assets', () => {
  const palette = buildPalette();
  assert.deepEqual(failures(palette), []);
  const committed = JSON.parse(readFileSync(new URL('palette.json', ASSETS), 'utf8'));
  assert.deepEqual(palette.light.colors, committed.light);
  assert.deepEqual(palette.dark.colors, committed.dark);
});

test('brand palettes reach WCAG AA for 24 hues x 3 chroma levels', () => {
  for (let hue = 0; hue < 360; hue += 15) {
    for (const [L, C] of [[0.55, 0.05], [0.6, 0.12], [0.65, 0.22]]) {
      const brand = oklchToHex(L, C, hue);
      assert.deepEqual(failures(buildPalette({ brand })), [], `brand ${brand}`);
    }
  }
});

test('edge-case brands pass and produce warnings where expected', () => {
  for (const brand of ['#ff0000', '#facc15', '#808080', '#f5f5ff', '#0a0a1a', '#000000', '#ffffff', 'rgb(29 78 216)', 'hsl(160 84% 39%)', 'oklch(0.7 0.2 140)']) {
    assert.deepEqual(failures(buildPalette({ brand })), [], `brand ${brand}`);
  }
  assert.ok(buildPalette({ brand: '#808080' }).meta.monochrome);
  assert.ok(buildPalette({ brand: '#ff0000' }).meta.warnings.some((w) => w.includes('danger')));
});

test('a brand that already works with white text is kept as-is', () => {
  const palette = buildPalette({ brand: '#0f766e' });
  assert.equal(palette.light.colors.action, '#0f766e');
  assert.ok(palette.meta.preservedBrand);
});

test('an unusable brand is adjusted into the 6.0–7.5:1 band', () => {
  const palette = buildPalette({ brand: '#facc15' });
  const ratio = contrast('#ffffff', palette.light.colors.action);
  assert.ok(ratio >= 6 && ratio <= 7.5, `ratio ${ratio}`);
});

test('accent text passes on its own tints, and only the accent moves', () => {
  for (const brand of [undefined, '#e11d48', '#dc2626', '#2563eb', '#0f766e']) {
    const { light, dark } = buildPalette({ brand });
    if (brand) assert.equal(light.colors.action, brand);
    for (const { colors } of [light, dark]) {
      for (const [background, share] of [['surface', 0.1], ['background', 0.15], ['background', 0.2]]) {
        const { rgb } = parseColor(colors.accent);
        const tint = composite({ rgb, alpha: share }, parseColor(colors[background]));
        const ratio = contrast(parseColor(colors.accent), tint);
        assert.ok(ratio >= 4.5, `${brand} accent on ${share * 100}% tint over ${background}: ${ratio}`);
      }
    }
  }
  assert.equal(buildPalette().light.colors.accent, '#465594');
});

test('floating layers opened from a confirmation sit above it', () => {
  const css = renderCss(buildPalette());
  const z = (name) => Number(css.match(new RegExp(`--z-${name}: (\\d+)`))[1]);
  assert.ok(z('modal') < z('confirm') && z('confirm') < z('popover') && z('popover') < z('tooltip') && z('tooltip') < z('toast'));
});

test('invalid brand colors are rejected', () => {
  assert.throws(() => buildPalette({ brand: 'not-a-color' }));
});

test('generated CSS and Tailwind theme pass check-contrast', () => {
  const palette = buildPalette({ brand: '#7c3aed' });
  for (const css of [renderCss(palette), renderTailwind(palette)]) {
    const report = checkThemes(collectThemes([css]));
    for (const theme of ['light', 'dark']) {
      assert.equal(report[theme].missing.length, 0, `${theme} missing ${report[theme].missing}`);
      assert.deepEqual(report[theme].results.filter((r) => !r.pass), []);
    }
  }
});

test('check-contrast reports failing pairs and maps custom names', () => {
  const css = ':root { --fg: #777; --bg: #fff; --primary: #9ab; --on-primary: #fff; } .dark { --fg: #eee; --bg: #111; }';
  const map = { text: '--fg', background: '--bg', action: '--primary', 'on-action': '--on-primary' };
  const report = checkThemes(collectThemes([css]), { map });
  const failed = report.light.results.filter((r) => !r.pass).map((r) => r.pair);
  assert.deepEqual(failed.sort(), ['on-action / action', 'text / background']);
  // The dark block inherits light values it does not override, so only its own text pair changes.
  assert.ok(report.dark.results.find((r) => r.pair === 'text / background').pass);
});
