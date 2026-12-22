# Changelog — crinevo-design

All notable changes to this plugin are documented here. The project follows [Semantic Versioning](https://semver.org/).

## [1.1.0] — 2026-12-22

If you used 1.0.0: regenerate the palette when it came from a brand color. If you copied the app shell, add
`grid-column: 2` (Tailwind: `col-start-2`) to the content column and `position: relative` to `main`. If you copied
`revealOnce()`, take the new version.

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
- App shell: a second scrollbar appeared on pages with text for screen readers below the fold; the probe now reports it
  (LAY-01).
- Charts and counters could stay empty, or at 0, depending on how the page loaded (for example in a background tab).
- Landing: the section eyebrow lost its color and size to another rule; the caption no longer covers the mockup; anchor
  offsets are set once; looser letter spacing, so titles stay readable in the fallback font; more room at the page edges.
- Large buttons are 48px high with their border, level with the fields beside them (they were 50px).
- Breadcrumb separators are centered with the text; tags stay on one line; tabs are as wide as their labels.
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
- Navigation: every item has an icon on the left, and an item with a submenu has its chevron at the right end (LAY-11).
- Every icon represents the function of its control, with a table for the usual ones (BTN-14): Bell for notifications,
  Plus only to create or add.
- Icons never touch the border of their component (SPC-03): native selects, the page size included, have a recipe with
  their own chevron 12px from the edge, and the probe checks it.
- Nothing sits glued to its neighbor (SPC-04): at least 8px between controls and 12px between a label and the field on
  its line. Pagination buttons go from 4 to 8px apart, navigation items from 2 to 4px, and the probe checks it.
- The row menu button always uses the vertical ellipsis (LST-03).
- One head script for theme and sidebar mode, kept in `implementation-css.md`.
- References no longer define the same class twice, and contradicting values were aligned.
- `check-contrast.mjs` exits with 2 when no pair could be checked.
- The button of a destructive confirmation always repeats the object ("Delete project"); the overlay template allowed a
  bare "Delete".

### Added
- Plain CSS and JavaScript recipes for what every project had to improvise: menu placement and keyboard, tooltips, toasts,
  tabs, chips, selection bar, breadcrumb, landing header and hero, access card, and a small reset in `base.css`.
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
