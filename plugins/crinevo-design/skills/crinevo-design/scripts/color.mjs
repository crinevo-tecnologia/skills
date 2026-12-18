// Color math shared by generate-palette.mjs and check-contrast.mjs.
// Pure Node.js (18+), no dependencies. OKLab/OKLCH conversion follows Björn Ottosson's
// published reference matrices; contrast follows WCAG 2.x relative luminance.

const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const linearToSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function oklchToLinearRgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function linearRgbToOklch([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C, H };
}

const inGamut = (rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

/** OKLCH → hex, reducing chroma (keeping L and H) until the color fits in sRGB. */
export function oklchToHex(L, C, H) {
  let lin = oklchToLinearRgb(L, C, H);
  if (!inGamut(lin)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 30; i += 1) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinearRgb(L, mid, H))) lo = mid;
      else hi = mid;
    }
    lin = oklchToLinearRgb(L, lo, H);
  }
  return rgbToHex(lin.map((v) => linearToSrgb(Math.min(1, Math.max(0, v)))));
}

export function rgbToHex(rgb) {
  return `#${rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** Parses #rgb, #rrggbb, rgb()/rgba(), hsl()/hsla() and oklch(). Returns { rgb: [0..1]x3, alpha } or null. */
export function parseColor(input) {
  const value = String(input).trim().toLowerCase();
  let match = value.match(/^#([0-9a-f]{3,8})$/);
  if (match) {
    let hex = match[1];
    if (hex.length === 3 || hex.length === 4) hex = [...hex].map((c) => c + c).join('');
    if (hex.length !== 6 && hex.length !== 8) return null;
    const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const alpha = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { rgb, alpha };
  }
  match = value.match(/^rgba?\(([^)]+)\)$/);
  if (match) {
    const parts = match[1].split(/[\s,/]+/).filter(Boolean);
    const rgb = parts.slice(0, 3).map((p) => (p.endsWith('%') ? parseFloat(p) / 100 : parseFloat(p) / 255));
    const alpha = parts[3] === undefined ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    return rgb.some(Number.isNaN) ? null : { rgb, alpha };
  }
  match = value.match(/^hsla?\(([^)]+)\)$/);
  if (match) {
    const parts = match[1].split(/[\s,/]+/).filter(Boolean);
    const h = parseFloat(parts[0]);
    const s = parseFloat(parts[1]) / 100;
    const l = parseFloat(parts[2]) / 100;
    const alpha = parts[3] === undefined ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return { rgb: [f(0), f(8), f(4)], alpha };
  }
  match = value.match(/^oklch\(([^)]+)\)$/);
  if (match) {
    const parts = match[1].split(/[\s,/]+/).filter(Boolean);
    const L = parts[0].endsWith('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
    const C = parseFloat(parts[1]);
    const H = parseFloat(parts[2]) || 0;
    const alpha = parts[3] === undefined ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    const hex = oklchToHex(L, C, H);
    return { rgb: parseColor(hex).rgb, alpha };
  }
  return null;
}

export function hexToOklch(hex) {
  const parsed = parseColor(hex);
  if (!parsed) throw new Error(`Invalid color: ${hex}`);
  return linearRgbToOklch(parsed.rgb.map(srgbToLinear));
}

export function relativeLuminance(rgb) {
  const [r, g, b] = rgb.map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Composites a translucent color over an opaque background (both { rgb, alpha }). */
export function composite(top, bottom) {
  const a = top.alpha ?? 1;
  return { rgb: top.rgb.map((v, i) => v * a + bottom.rgb[i] * (1 - a)), alpha: 1 };
}

/** WCAG 2.x contrast ratio between two colors (strings or parsed). Translucent colors are composited over `bg`. */
export function contrast(fg, bg) {
  const back = typeof bg === 'string' ? parseColor(bg) : bg;
  let front = typeof fg === 'string' ? parseColor(fg) : fg;
  if (!front || !back) throw new Error(`Cannot parse colors: ${fg} / ${bg}`);
  if ((front.alpha ?? 1) < 1) front = composite(front, back);
  const l1 = relativeLuminance(front.rgb);
  const l2 = relativeLuminance(back.rgb);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export const round2 = (n) => Math.round(n * 100) / 100;
