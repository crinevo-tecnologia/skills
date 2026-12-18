# Design audit — {{project or screen}}

> Mode: audit (read-only, no files changed) · Date: {{date}} · Scope: {{screens, flows or folders}}
> Validation: {{browser used / static review only}} · Widths: {{…}} · Themes: {{light, dark}}

## Summary

{{Two to four sentences: overall state, the biggest risks and the recommended first layer.}}

| Area | Score (0–5) | Blockers | Important | Adjustments |
|---|---|---|---|---|
| Tokens and color | | | | |
| Typography and spacing | | | | |
| Shell and responsiveness | | | | |
| Actions and forms | | | | |
| Listings | | | | |
| Overlays | | | | |
| States and feedback | | | | |
| Motion | | | | |
| Writing | | | | |
| Accessibility | | | | |

## Precedence

{{What wins in this project and why (explicit request, project instructions, implemented design).}}
{{Conflicts: project rule → skill rule → proposed resolution.}}

## Findings

| # | Rule | Severity | Evidence | Expected | Proposed fix | Layer | Effort |
|---|---|---|---|---|---|---|---|
| 1 | {{LST-03}} | {{Important}} | {{src/…/list.tsx:42 · or 1280px dark: 120px}} | {{96px, last column}} | {{…}} | {{base components}} | {{S}} |

## Not measured

{{Rules that need a browser or data that was not available, and why.}}

## Plan by layer

1. **Tokens** — {{files and changes}}
2. **Base components** — {{files and changes}}
3. **Screens** — {{files and changes}}

Shall I apply the changes? Choose the layer to start from: tokens, base components or screens (I recommend {{tokens}}).
