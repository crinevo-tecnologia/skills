# Changelog — crinevo-design

All notable changes to this plugin are documented here. The project follows [Semantic Versioning](https://semver.org/).

## [1.1.0] — 2026-12-22

If you used 1.0.0: regenerate the palette when it came from a brand color, and add `grid-column: 2` (Tailwind:
`col-start-2`) to the content column when you copied the app shell.

### Fixed
- App shell: below 1280px the content column shrank to the width of its content, in the CSS and Tailwind recipes.
- Scripts printed nothing and exited with 0 when the skill was installed through a symlink.
- Brand palettes: accent text on its own tint (accent badges, soft buttons) could stay below 4.5:1. The generator now
  checks those pairs and darkens the accent; the action color keeps the exact brand color.
- `check-contrast.mjs` reported success without checking any pair, and `--strict` accepted a file without a dark theme.
  It also reads dark themes set by a data attribute and says how many pairs it checked.
- `scan-project.mjs` ignored raw colors in stylesheets and a project's own color variables.
- `layout-probe.js`: finds overflow inside `main`, measures faded text, reads image alternatives as names, ignores hover
  effects in `watchExit()` and skips tables restyled as lists.
- Overlays: one structure and one controller (`overlay.js`) for sheets, dialogs and confirmations. The two previous
  versions opened the sheet on the left when used together and failed with `role="alertdialog"`.
- Reduced motion now reaches `::backdrop` and `::details-content`.
- Tooltips, menus and popovers opened from a confirmation were drawn behind it.
- The menu button no longer shows next to the fixed sidebar; the current navigation item keeps its fill on hover; the
  context line of a KPI card no longer covers the value; the second chart line starts 90ms later, as documented.

### Changed
- `--z-confirm` is 255 (was 280).
- FRM-07: Save is disabled only while pristine or saving; submitting shows the errors.
- Filter chips, pagination buttons, the header search and the switch use `--color-border` (≥3:1).
- Badge tints are 10% everywhere (15% only on the page background); info hints have a 44px target; the name link of a
  listing row is at least 44px high; list skeletons follow the last known row count.
- One head script for theme and sidebar mode, kept in `implementation-css.md`.
- References no longer define the same class twice, and contradicting values were aligned.
- `check-contrast.mjs` exits with 2 when no pair could be checked.

### Added
- Tests that run the scripts through a symlink and load every CSS recipe together, a manual page that renders them, and
  evaluation cases for the tokens layer and for a request that does not name the skill.

## [1.0.0] — 2026-12-18

### Added
- Skill `crinevo-design` with three modes: create, audit (read-only report) and apply (layered, after approval).
- Verifiable rules with IDs (tokens, typography, layout, responsiveness, buttons, forms, listings, overlays,
  states, motion, writing, accessibility, landing and access screens) and a final self-audit checklist.
- Default slate indigo palette for light and dark themes, all pairs at WCAG 2.x AA or better.
- Scripts (Node.js 18+, no dependencies): `generate-palette.mjs`, `check-contrast.mjs`, `scan-project.mjs`
  and the browser `layout-probe.js`.
- Reference implementations for plain CSS custom properties and Tailwind CSS v4.
- Plugin icon and evaluation cases for `claude plugin eval` (8 cases with fictitious fixtures).
