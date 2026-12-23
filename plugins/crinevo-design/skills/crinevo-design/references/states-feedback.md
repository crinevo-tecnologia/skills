# States and feedback

Loading, empty, error, permission, business-rule, limit, conflict, dependency and connection states, the state
panel and notice recipes, and the timing that keeps screens from flickering. Read it whenever a screen fetches
data or an action can fail or be blocked.

## Contents

1. Choosing the state
2. State panel and notice
3. Loading
4. Empty
5. Errors
6. Permission and read-only
7. Business rules and limits
8. Conflict, missing dependency and connection
9. Timing without flicker
10. Rules added in this file

## 1. Choosing the state

| Situation | Pattern | Tone | Action |
|---|---|---|---|
| First load, known shape | Skeleton with the final sizes | — | — |
| Point action running | Spinner replaces the control's icon | — | — |
| Refetch with data shown | Keep the data + refresh indicator | — | — |
| No data yet | Empty panel | neutral | Create {entity} |
| No results for search or filters | Empty panel | neutral | Clear filters |
| Transient failure, nothing shown | Error panel | danger | Try again |
| Transient failure, data shown | Keep the data + notice or stale-data strip | danger / neutral | Try again |
| No permission (401/403 on a resource) | Blocked panel | warning | none; say who can grant access |
| Can view, can't change | Read-only strip + disabled controls | info | — |
| Business rule blocks an action | Notice or disabled control with the reason | warning | the solution, if any |
| Limit reached | Badge + usage + disabled create + notice | warning | the way out |
| Conflict (409) | Notice above the form | danger | Refresh data |
| Missing dependency | Notice | info | Open required setting |
| Unstable connection or offline | Degraded panel or stale-data strip | warning | Try again |

- "Try again" only for transient failures: network error, timeout, HTTP 5xx, 429 after the wait [STA-06].
- Business rules and missing permission use the warning tone with cause + solution, never danger, never a retry
  [STA-07].

## 2. State panel and notice

**State panel — use when** a whole area (page body, listing rows, sheet section) has nothing else to show.
**Anatomy:** icon · title · description · action (optional), centered.

| Part | Value |
|---|---|
| Box | radius 12, 1px border, padding 24, flex column, centered, `text-align: center` [STA-10] |
| Icon | 32, 12 above the title, `aria-hidden="true"` |
| Title | 16px/600, line-height 24, `--color-text`; `h2`, or `h1` when it replaces the whole page content |
| Description | 14px, line-height 20, `--color-text-secondary`, max-width 65ch, 8 below the title |
| Action | 16 below the description |
| Inside a listing frame | replaces the rows under the toolbar; drops its own border and radius (the frame has them) |

| Tone | Background | Border | Icon | Role |
|---|---|---|---|---|
| neutral (empty) | `--color-surface` | `--color-border-subtle` | `--color-text-secondary` | `status` |
| danger (error) | `--color-status-surface` | `--color-danger-border` | `--color-danger` | `alert` |
| warning (blocked, limit, connection) | `--color-status-surface` | `--color-warning-border` | `--color-warning` | `status` |
| info (read-only, dependency) | `--color-status-surface` | `--color-info-border` | `--color-info` | `status` |

Color goes only to border, icon and text [TOK-05]. Icons: the entity icon or FolderOpen (empty), Search (no results),
TriangleAlert (error), LockKeyhole (blocked), CloudOff (connection), Info (read-only, dependency).

**Notice** (inline, above the content it concerns): radius 12, 1px tone border, `--color-status-surface`, padding
16, gap 12, icon 20 offset 2 from the top, title 14px/600 line-height 1.375, message 14px line-height 1.625 4
below, action 12 below the message, or at the end when the notice is at least 576px wide (container query). A notice that comes or
goes on a loaded screen opens and closes with `reveal()`; a panel that replaces rows sits in their `heightTransition()` [MOT-12].
Icon in the tone color; title and message in `--color-text`. Danger notices use `role="alert"`, others `status`.

```css
.c-notice { display: flex; gap: 12px; padding: 16px; font-size: 0.875rem; border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-surface); background: var(--color-status-surface); color: var(--color-text); }
.c-notice[data-tone="danger"] { border-color: var(--color-danger-border); }
.c-notice[data-tone="warning"] { border-color: var(--color-warning-border); }
.c-notice[data-tone="info"] { border-color: var(--color-info-border); }
.c-notice[data-tone="danger"] .c-notice__icon { color: var(--color-danger); }
.c-notice[data-tone="warning"] .c-notice__icon { color: var(--color-warning); }
.c-notice[data-tone="info"] .c-notice__icon { color: var(--color-info); }
.c-notice__icon { flex: none; width: 20px; height: 20px; margin-top: 2px; }
.c-notice__title { margin: 0; font-weight: 600; line-height: 1.375; }
.c-notice__message { margin: 4px 0 0; line-height: 1.625; }
.c-notice__action { margin-top: 12px; }
```

```css
.c-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px;
  text-align: center; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-surface);
  background: var(--color-surface); }
.c-state[data-tone] { background: var(--color-status-surface); }
.c-state[data-tone="danger"] { border-color: var(--color-danger-border); }
.c-state[data-tone="warning"] { border-color: var(--color-warning-border); }
.c-state[data-tone="info"] { border-color: var(--color-info-border); }
.c-state__icon { width: 32px; height: 32px; margin-bottom: 12px; color: var(--color-text-secondary); }
.c-state[data-tone="danger"] .c-state__icon { color: var(--color-danger); }
.c-state[data-tone="warning"] .c-state__icon { color: var(--color-warning); }
.c-state[data-tone="info"] .c-state__icon { color: var(--color-info); }
.c-state__title { margin: 0; font-size: 1rem; line-height: 1.5rem; font-weight: 600; color: var(--color-text); }
.c-state__description { max-width: 65ch; margin: 8px 0 0; font-size: 0.875rem; line-height: 1.25rem;
  color: var(--color-text-secondary); }
.c-state__action { margin-top: 16px; }
```

```html
<section role="status" class="flex flex-col items-center justify-center rounded-surface border border-border-subtle bg-surface p-6 text-center">
  <svg class="mb-3 size-8 text-text-secondary" aria-hidden="true">…</svg>
  <h2 class="text-base font-semibold text-text">No projects yet</h2>
  <p class="mt-2 max-w-prose text-sm text-text-secondary">…</p>
  <div class="mt-4">…</div>
</section>
```

## 3. Loading

- Content with a known shape loads with a skeleton that mirrors the final layout: same grid, header 44 and rows 60
  in tables, same line heights, same widths for fixed columns; the swap to content has CLS 0 [STA-01].
- Skeleton blocks: `--color-skeleton`, radius 6, `aria-hidden="true"`, opacity pulse loop (none with reduced
  motion). The region carries `aria-busy="true"` and an sr-only `role="status"` "Loading…".
- Route-level fallbacks render the page skeleton: page header, toolbar, frame with skeleton rows (last known count, or
  as many as fit the visible area), so few records do not collapse the page when they arrive.
- Spinners only for point actions: a button running its action (LoaderCircle replaces its icon, gerund label
  "Saving…"), a trigger preparing an overlay, the dialog title indicator [STA-02]. Never a full-page or full-table
  spinner; never replace loaded data with a spinner [PAG-03].
- Refetch (page, filter, background refresh): keep the previous data; show a 2px `--color-accent` bar at 70%
  opacity along the bottom edge of the toolbar (the top edge of a region without one) + sr-only status, only after
  700ms, visible at least 400ms, absolutely positioned so nothing moves [STA-03].
- A revalidation that returns the same data changes nothing in the DOM: stable keys, structural sharing, no
  remount [STA-08].

## 4. Empty

| | No data yet | No results |
|---|---|---|
| When | the collection is empty | search or filters exclude everything |
| Title | No projects yet | No results |
| Description | what the entity is for and how to start (1 sentence) | Adjust your search or filters. |
| Action | Create project (primary, Plus) | Clear filters (secondary, X) |

- Never use the same panel for both [STA-04]. In no-results, the toolbar stays visible; "Clear filters" clears
  search and filters, keeps page size and sort, returns to page 1 and moves focus to the search field [LST-09].
- Without permission to create, the action stays visible and disabled with the reason [BTN-05].

## 5. Errors

| Failure | Pattern | Action |
|---|---|---|
| Network error, timeout, 5xx | error panel, or notice when data is shown | Try again (RefreshCw) |
| 429 | warning notice "Wait {seconds} seconds before trying again." | Try again, after the wait |
| 400 / 422 | field errors inline [FRM-04] | none |
| 401 (session ended) | "Your session has ended. Log in again to continue." | Log in |
| 403 | blocked panel (section 6) | none |
| 404 | neutral panel "Content not found" | Back to the list (ArrowLeft) |
| 409 | conflict notice (section 8) | Refresh data |

- Nothing shown yet: danger panel, title = what happened ("Unable to load projects"), message = what to do ("Try
  again in a moment. If the problem persists, contact support.") [TXT-06].
- Data already shown: keep it and add a danger notice above it [STA-05].
- Background refresh failing with data shown: stale-data strip, neutral, radius 8, 1px `--color-border-subtle`,
  padding 4/12, 14px `--color-text-secondary`: "Couldn't refresh. Showing the last loaded data." + "Try again" text
  button. While retrying: "Trying to refresh…" with a spinning RefreshCw for at least 800ms [STA-13].
- Action failures (save, delete) appear where the action lives: a notice at the end of the form or dialog body, above
  the footer [FRM-15]; a toast only when that place has closed. No codes, status numbers or exception names in the
  text [TXT-10].

## 6. Permission and read-only

- Area without permission: blocked panel, warning tone, LockKeyhole. Title says what is blocked ("You don't have
  access to reports"); description gives cause + who can grant it ("Your role doesn't include reports. Ask an
  administrator for access."); no action [STA-07].
- Controls the user can't use stay visible and disabled with the reason (tooltip, control hint or the 12px reason
  in menus); never hidden [LAY-06, MNU-02, BTN-05].
- Read-only area: info strip at the top of the content (Info icon, 14px): "You can view these settings, but you
  can't change them."; fields inside `<fieldset disabled>`; Save visible and disabled [STA-14].

## 7. Business rules and limits

- Business-rule block: warning tone, cause + solution, no retry. Example: "This category is used by 8 projects.
  Move them to another category before deleting it." In menus, the item is disabled with this reason [MNU-02].
- Inactive and archived states are neutral; warning only when the user must act.
- Limit reached [STA-11]: warning badge "Limit reached" next to the page title; usage "10 of 10 in use" with tabular
  numbers; create action disabled with the reason; warning notice above the content with the way out ("Archive a
  project or ask an administrator to raise the limit.").

## 8. Conflict, missing dependency and connection

- Conflict 409 on save [STA-12]: keep the form and the user's values; danger notice at the top of the form (it concerns
  every field, unlike other failures), title
  "This item changed while you were editing", message "Refresh the data to see the latest version, then apply your
  changes again.", action "Refresh data" (RefreshCw). With unsaved changes, refreshing goes through the discard
  flow with the action "Discard changes and reload" (see [overlays.md](overlays.md)).
- Missing dependency [STA-15]: info notice "Add a location before creating projects." + text link "Open required
  setting"; the dependent action stays disabled with the same reason.
- Unstable connection or offline: CloudOff, warning tone, `role="status"` (not `alert`), title "Unstable
  connection", "Try again". With data shown, use the stale-data strip: "Unstable connection. Showing the last
  loaded data."

## 9. Timing without flicker

| Element | Delay before showing | Minimum visible |
|---|---|---|
| Any intermediate state (spinner, "Saving…", indicator) | as needed | 300ms, or never shown [STA-09] |
| Refresh indicator | 700ms | 400ms [STA-03] |
| Global notice while preparing an overlay | 250ms | — ([overlays.md](overlays.md)) |
| Stale-data retry ("Trying to refresh…") | 0 | 800ms [STA-13] |
| First-load skeleton | 0 (first paint) | until the content is ready |
| Client-side change (tab, page, filter) | no skeleton; previous content stays | — |

- Hold a state until its minimum elapses, then swap once; never show → hide → show within 300ms.
- Probe: during a revalidation with unchanged data, a MutationObserver on the region records 0 mutations [STA-08];
  layout-shift entries during the skeleton → content swap total 0 [STA-01].

## 10. Rules added in this file

| ID | Rule | Criterion |
|---|---|---|
| STA-10 | State panel: radius 12, 1px border, padding 24, icon 32 with 12 below, title 16/600, description 14 at 8, action at 16 | B: computed styles |
| STA-11 | Limit reached: warning badge next to the page title + "x of y in use" + create disabled with the reason + warning notice | M |
| STA-12 | Conflict 409 keeps the user's input and offers "Refresh data", never "Try again" | M |
| STA-13 | Stale-data retry feedback stays visible at least 800ms and never hides the shown data | B: timing of `aria-busy` |
| STA-14 | Read-only: info strip at the top + controls visible and disabled | B/M |
| STA-15 | Missing dependency: info notice with a link to the required setup; the dependent action is disabled with the same reason | M |
