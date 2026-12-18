# Changelog — crinevo-design

All notable changes to this plugin are documented here. The project follows [Semantic Versioning](https://semver.org/).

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
