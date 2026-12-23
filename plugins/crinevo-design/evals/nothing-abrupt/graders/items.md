---
type: llm
---
In the code, adding a package to the list and removing one are both animated: the new item enters with an animation, and the
removed one leaves with an animation (it is taken out of the page only after its exit, or a copy of it fades out). Removing it
at once with `remove()` or by rendering the list again without any exit fails.
