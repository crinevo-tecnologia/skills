# Color system

How to obtain the brand color, generate an accessible light and dark palette from it, the default palette with its
contrast ratios, and the rules for using each color. Read it when starting a project, changing the brand color,
auditing colors or adapting a project whose variables have other names. Role meanings: [tokens.md](tokens.md).

## Contents

1. Getting the brand color
2. Generating the palette
3. Default palette (slate indigo)
4. Contrast ratios
5. Usage rules
6. Projects with other variable names
7. Do not
8. New rules in this file

## 1. Getting the brand color

- Ask once, in the user's language, for the brand color as a hex value; without an answer, use the default palette and
  say so [TOK-11]. Example: "What is your brand color as a hex value (for example `#0f766e`)? Without one I will use
  the default slate indigo palette."
- If the user gives only a logo, do not sample it silently. Propose the dominant non-neutral color as a hex value and
  generate only after the user confirms it.
- The script also accepts `rgb()`, `hsl()` and `oklch()`; convert other formats to hex first.
- One brand color is enough. Warning, danger and success are fixed and never derived from the brand; info follows
  the accent.

## 2. Generating the palette

`scripts/generate-palette.mjs` (Node.js 18+, no dependencies) converts the brand to OKLCH, builds every role for both
themes, checks every contrast pair and writes the files.

```sh
node scripts/generate-palette.mjs                                   # default palette, report only
node scripts/generate-palette.mjs --brand "#0f766e"                 # report only, nothing written
node scripts/generate-palette.mjs --brand "#0f766e" --out src/styles/theme
node scripts/generate-palette.mjs --brand "#0f766e" --out src/styles/theme --format tailwind --colors-only
```

| Option | Effect |
|---|---|
| `--brand <color>` | brand color; omit for the default slate indigo |
| `--neutral-hue <deg>` | hue of the neutral ramp (default 264) |
| `--out <dir>` | write files to `<dir>` (created if missing); without it nothing is written |
| `--format all\|css\|tailwind\|json` | which files to write (default `all`) |
| `--colors-only` | omit fonts, radii, shadows, motion, layers and layout from `tokens.css` and `theme.tailwind.css` |
| `--json` | print `palette.json` to stdout instead of the report |

| Output | Content |
|---|---|
| `tokens.css` | all roles: light in `:root, .light`, dark in `.dark`, `prefers-color-scheme` fallback, derived tints |
| `theme.tailwind.css` | `@theme` with `--color-*: initial` + roles, `@custom-variant dark`, dark overrides |
| `palette.json` | roles per theme, every contrast result, warnings, `preservedBrand`, `monochrome` |
| `contrast-report.md` | always written with `--out`: the pair table and the warnings |

| Exit code | Meaning | What to do |
|---|---|---|
| 0 | every pair passes | use the files |
| 1 | a pair still fails after adjustment | read the report; try a different `--neutral-hue` or brand tone |
| 2 | invalid input (bad color, unknown option) | fix the command |

**What the script does with the brand**

- Light `action` keeps the exact brand hex when white text on it reaches 4.5:1 and it reaches 4.5:1 on the
  background; vivid brands such as `#e11d48` or `#2563eb` stay as they are. Otherwise the lightness moves until white
  text reaches about 6.75:1 (band 6.0–7.5) with the same hue and chroma, and the report says so.
- Light `accent`, `focus` and `info` start equal to `action`. `accent` is then darkened, when needed, until it reaches
  4.5:1 on `surface` and on its own tints (10 % on `surface`, 15 % and 20 % on `background`: accent badges and soft
  buttons); the brand stays exact on `action` and the report says when they differ. `action-hover` is 0.045 darker in
  OKLCH lightness.
- Dark theme: `accent`, `focus` and `info` at lightness 0.80 with 65 % of the chroma; `action` at 0.46; `on-accent`
  a dark tone of the brand hue. Derived chroma is clamped to 0.04–0.16.
- Monochrome mode: a brand with chroma below 0.03 (a gray) keeps accent and focus on the neutral ramp; the report says
  "monochrome".
- Hue collision: when the brand hue is within 25° of danger (25°), warning (46°) or success (154°), the report warns.
  Then use the brand only for actions and accents, never next to that status; for example `#e11d48` warns about
  danger.
- An accent too close to the text color (below 2:1 against it) triggers a warning: underline links and never mark
  selection by color alone.
- Every failing pair is nudged in 0.005 lightness steps until it passes; if it cannot, exit code 1.

## 3. Default palette (slate indigo)

Generated without `--brand` (`assets/palette.json`). Neutral hue 264, accent hue 272.

| Role | Light | Dark |
|---|---|---|
| `background` | `#fefeff` | `#151618` |
| `surface` | `#edeef1` | `#202224` |
| `skeleton` | `#e8e9ec` | `#2a2c2f` |
| `status-surface` | `#e3e4e8` | `#292b2e` |
| `text` | `#17181b` | `#eaebee` |
| `text-secondary` | `#4b4c50` | `#afb3bb` |
| `text-muted` | `#66686c` | `#888c95` |
| `border` | `#787b87` | `#727683` |
| `border-subtle` | `#c9cddb` | `#2d2f35` |
| `accent` | `#465594` | `#afbdeb` |
| `action` | `#465594` | `#45538b` |
| `action-hover` | `#3a4886` | `#3a477c` |
| `on-action` | `#ffffff` | `#ffffff` |
| `on-accent` | `#ffffff` | `#181e33` |
| `focus` | `#465594` | `#afbdeb` |
| `info` / `info-border` | `#465594` / `#465594` | `#afbdeb` / `#727ea9` |
| `warning` / `warning-border` | `#984515` / `#984515` | `#d9a04e` / `#a97339` |
| `danger` / `danger-border` | `#b32228` / `#e4a5a2` | `#e6797b` / `#96484a` |
| `success` / `success-border` | `#10703e` / `#10703e` | `#75b992` / `#579672` |
| `overlay` | `rgba(17, 18, 22, 0.4)` | `rgba(0, 0, 0, 0.5)` |
| `overlay-stacked` | `rgba(17, 18, 22, 0.24)` | `rgba(0, 0, 0, 0.3)` |

Derived in both themes: `tint` = background 96 % + accent; `panel` = background 98 % + text; `accent-soft` =
background 92 % + accent; `selection` = accent at 28 % (all `color-mix(in oklab, …)`).

## 4. Contrast ratios

From `assets/contrast-report.md` (WCAG 2.x); every pair passes.

| Pair | Minimum | Light | Dark |
|---|---|---|---|
| text / background · surface | 4.5 | 17.61 · 15.30 | 15.19 · 13.39 |
| text-secondary / background · surface | 4.5 | 8.51 · 7.39 | 8.61 · 7.59 |
| text-muted / background · surface | 4.5 | 5.54 · 4.81 | 5.37 · 4.74 |
| border / background · surface | 3 | 4.18 · 3.63 | 4.00 · 3.52 |
| accent / background · surface | 4.5 | 6.97 · 6.06 | 9.74 · 8.59 |
| accent / its tint: 10 % on surface · 15 % · 20 % on background | 4.5 | 5.27 · 5.58 · 5.15 | 6.97 · 7.19 · 6.36 |
| on-action / action · action-hover | 4.5 | 7.03 · 8.57 | 7.33 · 8.85 |
| on-accent / accent | 4.5 | 7.03 | 8.88 |
| focus / background · surface | 3 | 6.97 · 6.06 | 9.74 · 8.59 |
| info / background · status-surface | 4.5 | 6.97 · 5.53 | 9.74 · 7.64 |
| warning / background · status-surface | 4.5 | 6.52 · 5.17 | 7.84 · 6.14 |
| danger / background · status-surface | 4.5 | 6.56 · 5.20 | 6.37 · 4.99 |
| success / background · status-surface | 4.5 | 6.11 · 4.85 | 7.86 · 6.16 |

Pairs outside the report, computed with the same formula, that explain the usage rules:

| Pair | Light | Dark | Consequence |
|---|---|---|---|
| border-subtle / background | 1.57 | 1.35 | decorative only |
| danger-border / background | 2.04 | 2.86 | decorative only; invalid fields use `danger` |
| text-muted / status-surface | 4.39 | 4.21 | fails: use `text-secondary` (6.75) on status boxes |
| tone text / its 10 % tint on background · surface | ≥ 5.29 · ≥ 4.61 | ≥ 5.56 · ≥ 4.83 | 10 % badges pass everywhere |
| tone text / its 15 % tint on background · surface | ≥ 4.91 · ≥ 4.30 | ≥ 5.13 · ≥ 4.46 | 15 % only on `background` |

## 5. Usage rules

- **Status boxes**: `status-surface` fill, 1px `*-border`, icon in the tone, title in `text`, body text in
  `text` or `text-secondary` [TOK-05]. Never a saturated fill with white text for a status.
- **Badges**: fill `color-mix(in oklab, var(--color-danger) 10%, transparent)`, text in the tone, radius 6 [TOK-05].
  Use 10 % by default; 15 % only on `background` (on `surface` the danger and success text drops to 4.30–4.46:1).
  Neutral states such as "Inactive" use `text-secondary` at 10 %; reserve `warning` for states that ask for an
  action.
- **Accent vs action**: `accent` colors text, links, icons, indicators and the main chart series; `action` fills the
  primary button, the active navigation item and the tab indicator. In the dark theme they differ (`#afbdeb` vs
  `#45538b`): white on `accent` is 1.86:1, so never swap them [TOK-08].
- **Focus**: one 2px `focus` outline, offset 2px (4px on text links); ≥ 6.06:1 on `background` and `surface` [A11Y-01].
- **`border-subtle`** separates areas that are already identified by content (frames, dividers, cards); every control
  keeps a `border` outline (≥ 3:1) [TOK-04].
- **Invalid inputs**: border `danger` (6.56:1), never `danger-border` (2.04:1), plus text and icon [FRM-04], [TOK-04].
- **Muted text** only on `background`, `surface`, `tint` or `panel` [TOK-03].
- **Scrims**: `overlay` under the first modal layer, `overlay-stacked` under a stacked confirmation [OVL-11].
- **Links** in running text: `accent` with an underline (`text-underline-offset: 4px`), so color is not the only cue
  [TOK-06].

Recipes: `.c-notice` in `states-feedback.md`, `.c-badge` in `actions.md`.

```html
<div class="rounded-surface border border-warning-border bg-status-surface text-text">…</div>
<span class="rounded-badge bg-danger/10 px-1.5 text-xs font-semibold text-danger">Overdue</span>
```

## 6. Projects with other variable names

`scripts/check-contrast.mjs` checks any token CSS against the same pairs without renaming anything.

```sh
node scripts/check-contrast.mjs src/app/globals.css --map roles.json
node scripts/check-contrast.mjs src/styles/theme.css --prefix theme-   # roles named --theme-text, --theme-surface…
```

```json
{ "background": "--background", "text": "--foreground", "text-muted": "--muted-foreground",
  "action": "--primary", "on-action": "--primary-foreground", "danger": "--destructive",
  "border": "--input", "border-subtle": "--border", "focus": "--ring" }
```

- Light blocks: `:root`, `:host`, `html`, `.light`, `@theme`. Dark blocks: selectors with `.dark` or a data attribute
  such as `[data-theme="dark"]`, or `@media (prefers-color-scheme: dark)` when there is neither. `var()` references are
  resolved.
- The generated files switch on the `.dark` class. In a project that switches on `data-theme`, keep the attribute and
  let the theme script set the class too; never edit the generated selectors [TOK-12].
- Values that are not plain colors (channel triplets such as `222 47% 11%`, `color-mix()`) are listed as "not
  checked"; check those pairs by hand or convert them.
- `--strict` also fails on missing roles, on a missing dark theme and on roles the dark theme only inherits from the
  light one; `--json` prints JSON. Exit codes: 0 pass, 1 failure, 2 invalid input or no pair could be checked. The last
  line says how many pairs were checked: "pass" covers only those.
- To adopt the system, alias the project names (`--color-text: var(--foreground);`) or regenerate and migrate in the
  tokens layer first; never mix both naming schemes inside components.

## 7. Do not

- Do not edit generated colors by hand; change the brand or `--neutral-hue` and regenerate [TOK-12].
- Do not use the brand color for status meaning, or a status color as the brand.
- Do not put white text on `accent` in the dark theme, or `text-muted` on `status-surface`.
- Do not outline a control only with `border-subtle`, or mark an invalid field with `danger-border`.
- Do not add colors outside the roles (for example a raw purple for one chart); add a role in both themes first.
- Do not use opacity on text to make it lighter; pick `text-secondary` or `text-muted`.

## 8. New rules in this file

| ID | Rule | Verification |
|---|---|---|
| TOK-11 | Ask for the brand color once as hex; without an answer use the default palette; sample a logo only after the user confirms the color | M: one question; sampled value confirmed before generating |
| TOK-12 | Palette files come from `generate-palette.mjs` and are not edited by hand; `check-contrast.mjs` passes on the project's token files | S: `check-contrast.mjs` exits 0; generated header present |
