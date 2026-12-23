# Checklist

Every verifiable rule of the system, by area, with how to check it. Run it at the end of Create and Apply, and
use it as the scope of an Audit. Mark each item `ok`, `n/a` or `deviation` (reason + user approval).
Check: **S** static (code), **B** browser (`scripts/layout-probe.js` or measurement), **M** manual review.

## Contents
- [Tokens and color](#tokens-and-color)
- [Typography and scales](#typography-and-scales)
- [Shell and responsiveness](#shell-and-responsiveness)
- [Buttons and actions](#buttons-and-actions)
- [Forms](#forms)
- [Listings and pagination](#listings-and-pagination)
- [Overlays, menus and hints](#overlays-menus-and-hints)
- [States](#states)
- [Motion](#motion)
- [Writing](#writing)
- [Accessibility](#accessibility)
- [Landing and access screens](#landing-and-access-screens)
- [Data visualization](#data-visualization)
- [Project skeleton](#project-skeleton)

## Tokens and color
| ID | Rule | Check |
|---|---|---|
| TOK-01 | Screens use semantic tokens only; no raw colors outside theme files | S: 0 hex/rgb/hsl/oklch literals and palette classes outside themes (the theme-color metas and the head script need literals) |
| TOK-02 | Every role exists in light and dark | S: `check-contrast --strict` exits 0 |
| TOK-03 | Text ≥4.5:1; text ≥24px (or ≥18.66px bold) ≥3:1 | S/B: `check-contrast`, probe |
| TOK-04 | Control borders and focus ≥3:1 against the adjacent background | S/B |
| TOK-05 | Status messages: neutral status surface, color only in border, icon and text; badges tinted 10% (15% only on the page background); muted text never on the status surface | S/M |
| TOK-06 | Color is never the only carrier of meaning | M |
| TOK-07 | System/light/dark themes without a flash on load | B: no background change after first paint |
| TOK-08 | Every action fill carries on-action content and every accent fill on-accent; accent for text, icons and indicators, action for primary fills and the active item | S |
| TOK-09 | Media queries only at 640/768/1024/1280/1536 (min-width); 1000 only on the landing | S |
| TOK-10 | Shadows only on floating layers (sm selection bar; lg popover, tooltip, dialog; xl sheet, drawer, menu; showcase landing mockups) | S |
| TOK-11 | Ask for the brand color once (hex); without an answer use the default palette; sample a logo only after the user confirms | M |
| TOK-12 | Palette files come from generate-palette.mjs and are not edited by hand; check-contrast.mjs passes on the project's tokens with every pair checked | S |

## Typography and scales
| ID | Rule | Check |
|---|---|---|
| TYP-01 | Sizes from the scale 12/14/16/18/20/24/30 (landing uses its defined clamps) | S |
| TYP-02 | No text under 12px | B |
| TYP-03 | Weights 400/500/600 in the app; 650/750 only for display text | S |
| TYP-04 | Numbers in tables, KPIs and counters use tabular figures | S |
| TYP-05 | One line height per size; 1.375 only for overlay titles, 1.625 only for descriptions and help; landing values only on the landing | S/B |
| SPC-01 | Spacing in multiples of 4 (2 only inside title/meta stacks) | S/B |
| SPC-02 | Gaps follow the relation map: 2 title/meta, 4 h1/subtitle, 8 label/control, 16 page rhythm and fields, 20 sheet body, 24 sections (±1px) | B |
| SPC-03 | Icons never touch the border of their component: they keep its inline padding (12px in fields, selects, navigation and menu items; ≥8px elsewhere) or are centered; native select arrows are replaced by a chevron 12px from the right | S/B: probe |
| SPC-04 | Nothing glued to its neighbor: ≥8px between controls side by side, 12px between a label and the field on its line, ≥4px between parts of one component (navigation items, tabs) | B: probe |
| RAD-01 | Radius 8 controls, 12 surfaces, 0 sheets, 16/24 only for the defined highlights | S |
| RAD-02 | Full radius only on avatars, dots, switches, progress tracks, counters, the search pill and the eyebrow pill | S |
| ZIX-01 | Layers only from the named `--z-*` scale | S |

## Shell and responsiveness
| ID | Rule | Check |
|---|---|---|
| LAY-01 | `100dvh` shell; only `main` scrolls | B |
| LAY-02 | Sidebar 320/72px, collapses in 250ms emphasized easing; below 1280px a drawer `min(90vw, 320px)` | B |
| LAY-03 | Header 56px, footer 44px, side padding equal to the content (16 below 768, 24 above) | B |
| LAY-04 | Content max 1792px (default) or 1280px (reading, linear settings), centered | B |
| LAY-05 | Page header: h1 24/32 600, subtitle 4px below, content 16px below, actions right, stacked below 640 | B |
| LAY-06 | Navigation items without permission stay visible and disabled | M |
| LAY-07 | The sidebar mode (expanded/compact) is stored and applied before the first paint | B |
| LAY-08 | Header counters: 18px, 12/600 tabular, capped at "99+", count included in the button's accessible name | S/B |
| LAY-09 | Header panels: 480px popover from 768px, full-screen sheet below; focus to the panel title and back to the trigger | B |
| LAY-10 | Breadcrumb collapses to "‹ parent" below 640px; every link has a 44px target | B |
| LAY-11 | Every navigation item has an icon on the left; items with a submenu also have a ChevronRight 16 at the right end, 90° when open | S/B |
| RSP-01 | Width-based layout decided in CSS; nothing laid out by JS state on first render | S/B: CLS 0 at 375/768/1280 |
| RSP-02 | No horizontal page scroll from 320 to 2560px and at 200% zoom | B |
| RSP-03 | Below 640: secondary header actions move to "More actions", the primary keeps its text, two actions share a 2-column grid | B/M |
| RSP-04 | Below 768: secondary toolbar buttons become icon-only with an accessible name and a tooltip | B/M |
| RSP-05 | No holes: no empty column or area over 25% of the usable width at any band | B/M |
| RSP-06 | Components adapt with container queries; media queries only for the shell and page-level layout (list in responsive.md) | S |
| RSP-07 | No hover-only affordances | B |
| RSP-08 | Safe areas respected on fixed edges (viewport-fit=cover, env(safe-area-inset-*)) | S/B |

## Buttons and actions
| ID | Rule | Check |
|---|---|---|
| BTN-01 | Every button has a 16px icon and a label (or `aria-label` when icon-only) | S |
| BTN-02 | Targets ≥44×44px (inline text links ≥24px) | B |
| BTN-03 | One filled primary per area | M |
| BTN-04 | Text button: 44px high, no side padding, accent color, underline on hover, 16px icon | B |
| BTN-05 | Disabled: 50% opacity plus an accessible reason when not obvious | M |
| BTN-06 | The icon matches the verb (trash for delete, arrow for back, X for cancel) | M |
| BTN-07 | Saving: spinner replaces the icon, label ends with "…", button ignores activation (aria-disabled) and keeps focus | B |
| BTN-08 | A control disabled for a non-obvious reason stays focusable (aria-disabled) and exposes the reason through aria-describedby; no title | S |
| BTN-09 | Icon-only button: 44×44, radius 8, icon 20, aria-label and a tooltip with the same text | S/B |
| BTN-10 | Badge: 12/600, radius 6 or pill (pill inside tables), padding 2/6 or 2/8, tinted background 10% (15% only on the page background) | B |
| BTN-11 | Inactive, archived and draft are neutral; warning only when the user must act | M |
| BTN-12 | Card: radius 12, subtle border, padding 16/20/24/32, footer with top border and 16px top padding | B |
| BTN-13 | Keyboard keys: symbol aria-hidden and the spoken name in visually hidden text | S |
| BTN-14 | Every icon represents the function of its control (Bell for notifications, Plus only to create or add); same function, same icon; no placeholder icons | M |

## Forms
| ID | Rule | Check |
|---|---|---|
| FRM-01 | Visible label; 8px label→control→help; 16px between fields; 24px between sections | B |
| FRM-02 | Editable controls 48px high with 16px text | B |
| FRM-03 | Focus: accent border plus a 4px ring at 25% | B |
| FRM-04 | Error: 14px danger text below the field, `role="alert"`, `aria-describedby` + `aria-invalid`, danger border | S/B |
| FRM-05 | Required fields: asterisk + `required`; no mixed "(optional)" markers | S |
| FRM-06 | Validate on submit, clear on edit; messages state the rule or the fix | M |
| FRM-07 | Save disabled only while pristine or saving; with invalid values it stays enabled and submitting shows the errors | B |
| FRM-08 | One column below 640px of container width, two above, gap 16 | B |
| FRM-09 | Unsaved changes: confirm before closing and guard `beforeunload` | B/M |
| FRM-10 | A form is dirty only while values differ from the saved ones | B |
| FRM-11 | Read-only by permission: fieldset disabled, visible reason, Save disabled and linked to the reason | B/M |
| FRM-12 | Clear button 44×44, shown only with a value, returns focus to the field | B |
| FRM-13 | Switch: target 48×44, track 44×24, thumb 16 moving 20px in 200ms; label on the left | B |
| FRM-14 | An error hides help and warning; aria-describedby references only rendered messages | S/B |
| FRM-15 | API errors without a field go at the end of the body, above the footer, with role="alert" | B |

## Listings and pagination
| ID | Rule | Check |
|---|---|---|
| LST-01 | Frame radius 12 with subtle border; search and filters inside it, at the top, with a separator | B |
| LST-02 | Header 44px; rows 60px (taller only when a name or text wraps); cell padding 12px; vertically centered; 1px subtle dividers | B |
| LST-03 | "Actions" is the last column, 96px, centered, left border; every row has a 44px button with the EllipsisVertical icon that opens the menu | S/B |
| LST-04 | Fixed table layout; elastic main column; other widths by content type | S/B |
| LST-05 | Badges, dates, counters, codes and short enums centered; free text left-aligned | B |
| LST-06 | The main name never truncates; meta and long text truncate with a tooltip; empty cell "—" | B/M |
| LST-07 | No long text in cells (max 2 lines) | B |
| LST-08 | Search debounced 350ms ±50, Enter applies at once, IME-safe, trimmed, state in the URL | B |
| LST-09 | Filters with visible labels, in the URL, reset the page; chips ≥44px plus "Clear filters" | B |
| LST-10 | Table → list by container query; low-priority columns drop first; the list stays inside the frame | B |
| LST-11 | Horizontal scroll only for declared dense tables, with a sticky actions column | B |
| LST-12 | Caption (may be visually hidden), `scope` on headers, `aria-sort` on sortable columns | S |
| LST-13 | Clickable rows respect modifier keys, text selection and inner controls | M |
| LST-14 | Selection column 60px, 16px checkbox in a 44px label, indeterminate master, sticky selection bar | B |
| LST-15 | Tags on one line: as many as fit, at most 3, then "+N" on the same line | B |
| LST-16 | Hover and focus-within use surface at 50%; sticky cells use the same opaque color | B |
| LST-17 | The row's main action is reachable by keyboard through a link or button in the main cell, ≥44px high around name and meta | S/B |
| LST-18 | Sorting: ≥44px button in the header cell, 16px icon (accent active, secondary 60% inactive), aria-sort only on the active column | B |
| LST-19 | Search, filter, sort and page size return to page 1 and update the URL with history replace, without scrolling | B |
| LST-20 | Narrow-list item: padding 16; title, badge and menu; definition list 1→2 columns at 480px | B |
| PAG-01 | Pagination in the frame footer: rows per page · navigation · total with `aria-live` | B |
| PAG-02 | 10/20/50/100, default 20; state in the URL; no scroll jump | B |
| PAG-03 | Changing page or filters keeps rows visible with a discreet indicator | B: no spinner replaces the rows |
| PAG-04 | An out-of-range page shows the last page and corrects the URL | B |
| PAG-05 | Cursor pagination: no "Last" and no page field, shows "N items on this page" | S/B |
| PAG-06 | Buttons 44×44 (radius 8, gap 8), page field 56×44, select 88×44, layout by container width | B |
| PAG-07 | Focus preserved: aria-disabled while loading; a button disabled at the edge hands focus to the page field | B |

## Overlays, menus and hints
| ID | Rule | Check |
|---|---|---|
| OVL-01 | Sheet on the right, 640/768/896px (100% below), full height, no radius | B |
| OVL-02 | Sheet edge to edge: fixed header (title 20/600, subtitle 14 at 8px, separator) and footer (min 80px, separator); only the body scrolls | B |
| OVL-03 | Sheet footer: "Back" text button with arrow on the left; actions on the right (gap 12), primary last | B/M |
| OVL-04 | Open and close animated (sheet 250ms, dialog 150ms), including ESC and outside click | B |
| OVL-05 | Overlays leave the DOM only after the exit animation | B: `watchExit` |
| OVL-06 | Focus trapped; ESC closes (unless busy); focus returns to the trigger | B |
| OVL-07 | Dialog 448/512/672px, radius 12, padding 20, title 18/600, primary on the right | B |
| OVL-08 | Dialogs for confirmations and short forms (≤ ~5 fields, no sections); everything else in a sheet | M |
| OVL-09 | Destructive confirmation: title with "?", consequence, "can't be undone", same verb in danger | M |
| OVL-10 | One discard flow: "Back" + "Discard changes" | M |
| OVL-11 | One first-level overlay; stacked overlays use the lighter overlay | S |
| OVL-12 | Dialogs open only with their data ready; the trigger shows a spinner and `aria-busy` | B |
| OVL-13 | The dialog description states the dialog's own task and never repeats the page subtitle | M |
| OVL-14 | Close button 44×44 with a name; sheet 12px from top/right (header right padding 64), dialog 8px (title right padding 44) | B |
| OVL-15 | While busy, ESC, outside click, X and Back do nothing and the busy state is visible | B |
| OVL-16 | Sheet actions in a 2-column grid below 544px of container; dialog buttons stacked (primary on top) or 2 columns below 640px | B |
| OVL-17 | Destructive confirmations focus Cancel first and do not close on outside click | B |
| MNU-01 | Menu: radius 12, padding 6, items 44px, 16px icons, separator before destructive items, 150ms entry | B |
| MNU-02 | Items without permission stay visible and disabled with a reason | M |
| MNU-03 | Menu trigger 44×44, icon 20, aria-label naming the record; content end-aligned, offset 4, min 192px, max 100vw−32px | B/S |
| MNU-04 | A menu item that opens an overlay closes the menu first; focus returns to the menu trigger afterwards | B |
| TIP-01 | Tooltips only for icon names and short info; 400ms delay; hover and focus; 150ms fade | B |
| TIP-02 | No `title` attribute used as a hint | S |
| TIP-03 | Info hint: 44×44 trigger (icon 16, 8px from its label) named "About {topic}", opens on hover, focus and click/tap; 288px popover reachable by keyboard | B |
| TIP-04 | Control hints only name an icon or explain a block, show without delay at 12px, and repeat in the accessible name or description | S/B |
| TST-01 | Toasts top center, 4s (+2s with description, +4s with action), close button, object + past participle | M |
| TST-02 | Validation and form errors never appear as toasts | M |
| TST-03 | Toasts have a 44×44 named close button; role="alert" only for danger, role="status" otherwise | S/B |

## States
| ID | Rule | Check |
|---|---|---|
| STA-01 | Known layouts load with skeletons at the final size; list rows follow the last known count or the visible area | B: CLS 0 from skeleton to content |
| STA-02 | Spinners only for point actions (a button, opening a dialog) | M |
| STA-03 | Refresh indicator after 700ms, visible at least 400ms, space reserved | B |
| STA-04 | Empty without data (create action) differs from no results ("Clear filters") | M |
| STA-05 | Errors with data already shown keep the data and add an inline notice | B |
| STA-06 | "Try again" only for transient failures (network, 5xx, timeout) | M |
| STA-07 | Business rules and missing permission use the warning tone with cause and solution | M |
| STA-08 | Revalidation without DOM mutations when nothing changed | B: `watchMutations` = 0 |
| STA-09 | Nothing flickers: no intermediate state visible for less than 300ms | B |
| STA-10 | State panel: radius 12, 1px border, padding 24, icon 32 with 12 below, title 16/600, description 14 at 8, action at 16 | B |
| STA-11 | Limit reached: warning badge by the title + "x of y in use" + create disabled with the reason + warning notice | M |
| STA-12 | A 409 conflict keeps the user's input and offers "Refresh data", never "Try again" | M |
| STA-13 | Stale-data retry feedback stays visible at least 800ms and never hides the data | B |
| STA-14 | Read-only: info strip at the top; controls visible and disabled | B/M |
| STA-15 | Missing dependency: info notice linking to the required setup; the dependent action disabled with the same reason | M |

## Motion
| ID | Rule | Check |
|---|---|---|
| MOT-12 | **Not negotiable, never a `deviation`.** Everything a user action shows, hides, adds, removes, swaps or resizes animates in both directions, with what it pushes: filters applied and cleared, selection bar, dependent fields, errors, notices, rows, dialog size, chips, layers | S: motion inventory, one recipe per control (motion.md §0); B: `watchMotion()` smooth for each action and its reverse |
| MOT-01 | Durations only from 150/200/250/700/680ms; theme colors 300ms; landing 650/800/900ms; loops (spinner 1s, skeleton pulse 2s) are exempt | S/B |
| MOT-02 | Easing only from the defined curves; loops (spinner, skeleton pulse) are exempt | S |
| MOT-03 | Expand/collapse 250ms; chevron 180° in place, 90° for navigation groups | B |
| MOT-04 | Tabs: as wide as their labels, indicator 200ms plus height/content transition | B |
| MOT-05 | With reduced motion no animation exceeds 1ms, `::backdrop` and `::details-content` included; counters and charts show final values | B |
| MOT-06 | Animate only transform, opacity, clip-path, grid-template-rows and height via WAAPI; named exceptions: sidebar width, tab indicator size, color transitions, chart stroke-dashoffset | S |
| MOT-07 | Charts 700ms once per context, triggered at 55% visibility; counters 680ms | B |
| MOT-08 | A closing overlay is inert and focus is already on the trigger while its exit animation runs | B |
| MOT-09 | Height transitions skip the first measurement, width-driven changes and reduced motion, and hold the height while content loads | B |
| MOT-10 | Timed feedback: refresh 700ms delay / 400ms minimum, retry 800ms minimum, preparation notice after 250ms | B |
| MOT-11 | Live lists keep the first visible row in place on update and animate moves only within the same filter, sort and page | B |

## Writing
| ID | Rule | Check |
|---|---|---|
| TXT-01 | Labels: verb + object, ≤4 words, no period | S/M |
| TXT-02 | The action vocabulary is respected | M |
| TXT-03 | Sentence case; title case only for module and navigation names | M |
| TXT-04 | Typographic ellipsis "…"; no "successfully" | S |
| TXT-05 | Titles ≤6 words, descriptions ≤24, errors ≤18, toasts ≤7 | S |
| TXT-06 | Errors: the title says what happened, the message what to do | M |
| TXT-07 | UI text in the project's language; with i18n, no hard-coded strings | S |
| TXT-08 | Dates and numbers through Intl with the UI locale; numeric short dates in tables; relative time only for recent activity with the full date in a tooltip | S |
| TXT-09 | No sentence concatenation; plurals use plural categories | S |
| TXT-10 | No technical identifiers in UI text (HTTP status, error codes, exception names, internal IDs) | S |
| TXT-11 | Uppercase only through CSS text-transform; strings stay in sentence case | S |
| TXT-12 | Every key exists in every shipped locale | S |

## Accessibility
| ID | Rule | Check |
|---|---|---|
| A11Y-01 | Visible focus: 2px outline, offset 2 (4 on text links), ≥3:1 | B |
| A11Y-02 | Everything operable by keyboard, in a logical order | M |
| A11Y-03 | Skip link, landmarks, focusable `main`, correct `lang` | S |
| A11Y-04 | Decorative icons `aria-hidden`; icon-only buttons have an `aria-label` | S |
| A11Y-05 | Asynchronous changes announced (`aria-live` / `role="status"`) | S/M |
| A11Y-06 | Reflow at 320 CSS px and 200% zoom without loss | B |
| A11Y-07 | A disabled control with a non-obvious reason exposes it as text linked by aria-describedby; reasons shown on focus need aria-disabled on a focusable control | S |
| A11Y-08 | Live regions are mounted empty with the page, polite by default; role="alert" only for blocking errors | S |
| A11Y-09 | Dialogs and sheets have role, aria-modal, aria-labelledby, aria-describedby and an inert background | S/B |
| A11Y-10 | Fields that show focus with a box-shadow ring also set a transparent 2px outline (forced colors) | B |
| A11Y-11 | WCAG text spacing overrides cause no clipping or overlap | B |
| A11Y-12 | Focused elements are never covered by sticky layers | B |
| A11Y-13 | Every drag interaction has a click or menu alternative | M |
| A11Y-14 | Personal-data fields have autocomplete; password fields allow paste | S |

## Landing and access screens
| ID | Rule | Check |
|---|---|---|
| LND-01 | Landing blocks in the defined order (sections chosen for the product) | M |
| LND-02 | Hero fills the fold (`100dvh` minus header); two CTAs of equal width | B |
| LND-03 | Section rhythm 80/64/56px; section header eyebrow 12/700 → h2 → description | B |
| LND-04 | Reveal once per load, space reserved, after `load`, nothing with reduced motion | B |
| LND-05 | Mockups reuse the real components and copy with fictitious data; adapt by container query | M |
| LND-06 | Targets ≥44px and text ≥12px on the landing as well | B |
| LND-07 | Reveal never shifts layout and never hides content without JavaScript | B |
| LND-08 | In-page anchors land below the sticky header | B |
| ACC-01 | Access shell 46% hero / form from 1024px; card 512px (content 400) framed from 640px | B |
| ACC-02 | Fields and submit button 48px; full-width button with icon and loading state | B |
| ACC-03 | The error alert at the top receives focus; recovery uses a neutral message | M |
| ACC-04 | Correct type and autocomplete on every access field (username, current-password, new-password, one-time-code) | S |
| ACC-05 | Success replaces the card content and moves focus to the new title | B |

## Data visualization
| ID | Rule | Check |
|---|---|---|
| DAT-01 | Lines draw with stroke-dashoffset, bars grow with scale, both 700ms ease-out; each extra series +90ms | B |
| DAT-02 | Charts start at 55% visibility after 180ms, once per context, in a space of final size | B |
| DAT-03 | Every chart has a text summary and a values table with a caption; tooltips mirrored in a polite live region | S |
| DAT-04 | Series are distinguishable without color (line style, markers or labels), also in legend and tooltip | M |
| DAT-05 | Main series accent, comparison neutral, status colors only for status; gridlines border-subtle; axis labels 12px text-muted tabular | S |
| DAT-06 | KPI card: radius 12, border-subtle, padding 16, label 14/500 text-secondary, value 30/36/600 tabular | B |
| DAT-07 | Counters 680ms easeOutCubic on first reveal, 250ms on updates; digits hidden from assistive tech, final value exposed; final value with reduced motion | S/B |

## Project skeleton
| ID | Rule | Check |
|---|---|---|
| SKL-01 | Tokens, fonts, theme script, base layer, shell, page header, one complete listing, overlay primitives and states exist before the first feature screen | S |
| SKL-02 | Fonts are loaded by the project as --font-inter and --font-sora; the skill ships no font files | S |
| SKL-03 | The root layout holds only document-level concerns; app, auth and marketing areas have their own shell layouts | S |
| SKL-04 | Color tokens are generated, never hand-written | S |
