---
type: llm
---
In the code, the fields that depend on the delivery method and the insured value open AND close with an animation of their
height (for example `grid-template-rows` 0fr/1fr or an animated height), so the content below them glides. Toggling only
`hidden`, `display` or conditional markup, or animating only the opening, fails.
