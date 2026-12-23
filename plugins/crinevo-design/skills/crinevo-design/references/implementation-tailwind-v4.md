# Implementation: Tailwind CSS v4

How to run the design system on Tailwind CSS v4: setup with the generated theme, what the color reset changes,
dark mode, the utilities and variants to use, enter/exit animations, fonts with `next/font`, a variant helper
and compact class strings for the main recipes. Framework-free patterns (theme script, overlay controller, focus,
scroll lock, height animation) live in implementation-css.md.

## Contents

1. Setup
2. What `--color-*: initial` changes
3. Dark mode
4. Theme utilities and token variables
5. Custom classes: `@utility`, `@layer components`, `@apply`
6. Variants for state, motion and containers
7. Enter and exit animations
8. Fonts with next/font
9. Variant helper (class-variance-authority)
10. Class strings
11. Pitfalls

## 1. Setup

```css
/* app.css */
@import "tailwindcss";
@import "./design/theme.tailwind.css"; /* generated: dark variant, @theme, dark values, scales */
@import "./design/base.css" layer(base); /* or paste assets/base.css inside @layer base { … } */
```

- Generate the theme with `node <skill>/scripts/generate-palette.mjs --brand "#0f766e" --out src/styles/design
  --format tailwind` (no `--brand`: default palette). Use it instead of `tokens.css`, not with it: it carries
  the light colors (`@theme`), the dark values (`.dark`), the OS fallback and every scale.
- Import it after `tailwindcss`, so its `--color-*: initial` removes the default palette.
- `base.css` must sit in the `base` layer. Pasting it inside `@layer base { }` is the documented route; the
  `@import … layer(base)` form is standard CSS and is how Tailwind's docs load `preflight.css`. Left unlayered,
  its rules (focus outline, link color, body) beat every utility, because unlayered CSS wins over layers.
- Colors stay in `@theme`, not `@theme inline`: utilities must output `var(--color-…)` so the `.dark` block can
  switch them. Fonts are in `@theme inline` so `font-sans` resolves `--font-inter` where it is used.
- The colors are in `@theme static`, so every variable is emitted even when no utility uses it (JavaScript, inline
  styles and the dark theme rely on them).

## 2. What `--color-*: initial` changes

- The default palette is gone: `bg-white`, `text-black`, `bg-gray-100`, `text-red-600`, `ring-blue-500` produce
  no CSS and no error. Search for them in audits [TOK-01]. `bg-transparent`, `border-current` and `inherit`
  still work (static values, not theme colors).

| Instead of | Use |
|---|---|
| `bg-white` | `bg-background` |
| `text-white` on a filled action | `text-on-action` |
| `text-gray-900` / `-600` / `-500` | `text-text` / `text-text-secondary` / `text-text-muted` |
| `bg-gray-100` | `bg-surface` (`bg-status-surface` behind state messages) |
| `border-gray-200` / `-400` | `border-border-subtle` (frames, dividers) / `border-border` (controls) |
| `bg-black/50` | `bg-overlay` (`bg-overlay-stacked` above another overlay) [OVL-11] |
| `text-red-700`, `text-amber-700`, `text-green-700` | `text-danger`, `text-warning`, `text-success` |
| `bg-blue-600 hover:bg-blue-700` | `bg-action hover:bg-action-hover` |

- Opacity modifiers work on tokens (`bg-accent/10`); use them for the 10 % badge tints [TOK-05] and the 25 %
  focus ring of fields [FRM-03], not to invent new colors.
- Other namespaces keep their defaults (spacing, text sizes, `rounded-lg`, `shadow-*`). Prefer token names
  (`rounded-control`, not `rounded-lg`) so a radius change propagates [RAD-01]. Default `shadow-sm|lg|xl` equal
  the tokens.
- In v4, `border` and `ring` default to the current text color: always pair them with a token color.

## 3. Dark mode

- The generated file declares `@custom-variant dark (&:where(.dark, .dark *));`: `dark:` applies when `<html>`
  has the `dark` class, set before the first paint by the head script in implementation-css.md [TOK-07].
- Tokens switch by themselves: never write `dark:bg-…` for colors. Keep `dark:` for non-color differences (an
  illustration swap). In `system` mode without JavaScript no class is set: tokens follow the OS through the media
  fallback, `dark:` utilities do not.
- Put `dark` only on `<html>`: the derived tokens (`--color-tint`, `--color-panel`, `--color-accent-soft`,
  `--color-selection`) are computed on the root and do not follow a nested `.dark`.
- The generated file declares `color-scheme` for both themes; the head script also sets it on `<html>`.
- Next.js: `suppressHydrationWarning` on `<html>`, the script in `<head>`, and one `theme-color` per scheme with
  `export const viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#fefeff' },
  { media: '(prefers-color-scheme: dark)', color: '#151618' }] }` (values from `palette.json`).

## 4. Theme utilities and token variables

| Utilities | Use |
|---|---|
| `bg-background`, `bg-surface`, `bg-status-surface`, `bg-skeleton`, `bg-tint`, `bg-panel`, `bg-accent-soft` | page; raised areas and table headers; state messages; skeletons; landing bands and panels |
| `text-text`, `text-text-secondary`, `text-text-muted` | text roles (all ≥ 4.5:1) |
| `border-border`, `border-border-subtle` | controls (≥ 3:1); frames and dividers only |
| `bg-action`, `hover:bg-action-hover`, `text-on-action`, `text-on-accent` | filled main action; text on accent |
| `text-accent`, `outline-focus` | links, text buttons, indicators; focus outline |
| `text-danger`, `text-warning`, `text-success`, `text-info`, `border-*-border` | state text and icons; borders of alert boxes |
| `rounded-badge`, `rounded-control`, `rounded-surface`, `rounded-auth-card`, `rounded-feature` | 6 / 8 / 12 / 16 / 24 px [RAD-01] |
| `ease-standard`, `ease-emphasized`, `ease-reveal`, default `ease-out` | the curves [MOT-02] |
| `duration-150`, `duration-200`, `duration-250`, `duration-700` | micro, state, layout, data [MOT-01] |
| `shadow-sm`, `shadow-lg`, `shadow-xl`, `shadow-showcase` | selection bar; popover, tooltip, dialog; sheet, menu; landing mockups |
| `font-sans`, `font-display` | interface; display headings |

- Layers, durations and layout sizes live in `:root`, outside theme namespaces: use the variable shorthand
  `z-(--z-modal)`, `z-(--z-popover)`, `max-w-(--sheet-md)`, `max-w-(--dialog-sm)`, `max-w-(--content-wide)`,
  `h-(--shell-header)`, `w-(--shell-sidebar)`, `px-(--content-padding)`, `duration-(--duration-layout)`
  [ZIX-01]. The v3 form `z-[--z-modal]` is not the variable shorthand in v4.
- Breakpoints keep the defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536; no `3xl`. Use viewport
  variants for shell decisions only (sidebar `hidden xl:flex`, menu button `xl:hidden`) [LAY-02] [RSP-01];
  components use container variants.

## 5. Custom classes: `@utility`, `@layer components`, `@apply`

- `@utility name { … }` registers a real utility: it works with variants (`hover:`, `md:`, `data-[state=open]:`),
  is emitted only when used, lives in the `utilities` layer and is sorted by property count, so single-purpose
  utilities still override it. Nesting (`& > th`) and `@apply` work inside.
- `@layer components { .c-button { … } }` is a plain cascade layer in v4: always emitted, overridden by
  utilities, no variants. Use it to port the `.c-*` recipes from implementation-css.md unchanged.
- `@apply` works in the main stylesheet. CSS modules and Vue, Svelte or Astro `<style>` blocks are compiled
  separately: add `@reference "../app.css";` first, or use `var(--color-*)` directly instead of `@apply`.

```css
@utility listing-frame { @apply overflow-hidden rounded-surface border border-border-subtle bg-background; }
```

## 6. Variants for state, motion and containers

| Need | Variants |
|---|---|
| Overlay and disclosure state | `data-[state=open]:`, `data-[state=closed]:`; descendants of `group`: `group-data-[state=open]:` |
| Attribute present (set by headless libraries) | `data-highlighted:`, `data-disabled:` |
| ARIA | built in: `aria-expanded:`, `aria-disabled:`, `aria-busy:`, `aria-selected:`; others: `aria-[invalid=true]:`, `aria-[sort=ascending]:` |
| Inert, open | `inert:`, `open:` (`<details>`, `<dialog>`, popover) |
| Motion | `motion-safe:` (only without reduced motion), `motion-reduce:` |
| Container | `@container`, `@container/list`, `@min-[640px]:`, `@min-[480px]/list:`, `@max-[767px]:` |

Any region that opens and closes (disclosure, active filters, dependent fields, notices), 250 ms, chevron 180° in 200 ms
[MOT-03] [MOT-12]. Toggle `data-state`, `aria-expanded` and `inert` together, never `hidden` or `{open && …}`:

```html
<div class="group" data-state="closed">
  <button aria-expanded="false" aria-controls="details" class="inline-flex min-h-11 items-center gap-2">Details
    <svg aria-hidden="true" class="size-4 transition-[rotate] duration-200 ease-standard group-data-[state=open]:rotate-180">…</svg></button>
  <div id="details" inert class="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-250
       ease-standard group-data-[state=open]:grid-rows-[1fr] group-data-[state=open]:opacity-100">
    <div class="min-h-0 min-w-0 overflow-clip [overflow-clip-margin:5px]"><div class="pt-3">…</div></div>
  </div>
</div>
```

Container queries for listings and forms [LST-10] [FRM-08]:

```html
<form class="@container">
  <div class="grid gap-4 @min-[640px]:grid-cols-2"> … <div class="@min-[640px]:col-span-2">…</div></div>
</form>
<div class="@container/list overflow-hidden rounded-surface border border-border-subtle bg-background">
  <ul class="divide-y divide-border-subtle @min-[768px]/list:hidden">
    <li class="flex flex-col gap-1 p-4 @min-[480px]/list:flex-row @min-[480px]/list:items-center">…</li>
  </ul>
  <table class="hidden w-full table-fixed @min-[768px]/list:table">… <th class="hidden @min-[1100px]/list:table-cell">…</table>
</div>
```

- `@container` sets `container-type: inline-size`; `/list` names it. Variants query the nearest (or the named)
  ancestor, never the element that carries `@container`.
- The docs show named containers with theme sizes (`@sm/main`) and arbitrary sizes (`@min-[475px]`) separately;
  the combined `@min-[480px]/list:` compiles in current v4 releases (check your version if it emits nothing).
- Prefer px thresholds that match the rules over the rem-based container sizes (`@sm` = 24rem = 384 px). The
  thresholds above are examples; listing values come from listings.md.

## 7. Enter and exit animations

No dependency: declare the animations next to the theme import; keyframes stay outside `@theme` so they are
always emitted (same keyframes as overlays.md).

```css
@theme {
  --animate-fade-in: c-fade-in 150ms var(--ease-out);
  --animate-fade-out: c-fade-out 150ms var(--ease-out) forwards;
  --animate-zoom-in: c-pop-in 150ms var(--ease-out);
  --animate-zoom-out: c-pop-out 150ms var(--ease-out) forwards;
  --animate-sheet-in: c-sheet-in 250ms var(--ease-standard);
  --animate-sheet-out: c-sheet-out 250ms var(--ease-standard) forwards;
  --animate-sheet-overlay-in: c-fade-in 250ms var(--ease-standard);
  --animate-sheet-overlay-out: c-fade-out 250ms var(--ease-standard) forwards;
}
@keyframes c-fade-in { from { opacity: 0; } }        @keyframes c-fade-out { to { opacity: 0; } }
@keyframes c-pop-in { from { opacity: 0; scale: 0.95; } }  @keyframes c-pop-out { to { opacity: 0; scale: 0.95; } }
@keyframes c-sheet-in { from { transform: translateX(100%); opacity: 0; } }
@keyframes c-sheet-out { to { transform: translateX(100%); opacity: 0; } }
```

- Use them as `data-[state=open]:animate-zoom-in data-[state=closed]:animate-zoom-out` [OVL-04]. Headless
  libraries such as Radix set `data-state="open|closed"` and keep the node mounted until the exit animation
  ends [OVL-05]; with your own state, use the controller from implementation-css.md.
- Keep reduced motion to `base.css` (1ms). `motion-reduce:animate-none` on an overlay that unmounts on
  `animationend` can leave it mounted forever unless the code checks `getAnimations()` first.
- Optional package `tw-animate-css` (`npm i -D tw-animate-css`, then `@import "tw-animate-css";` after
  `tailwindcss`): `animate-in`/`animate-out` plus composable `fade-in-*`/`fade-out-*`, `zoom-in-*`/`zoom-out-*`,
  `slide-in-from-*`/`slide-out-to-*`. Its keyframes read `--tw-duration` (default 150 ms) and `--tw-ease`
  (default `ease`), which `duration-*` and `ease-*` set; recent versions prefer `animation-duration-*` for the
  animation length (using `duration-*` for it is deprecated there). Example:
  `data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0
  data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 duration-150 ease-out`.
- Native `<dialog>`: port the `dialog.c-dialog` rules from implementation-css.md into `@layer components` (the
  backdrop fade needs `::backdrop` rules). The `open:`, `starting:`, `backdrop:` and `transition-discrete`
  utilities express the same with long class lists; the browser-support caveats are in implementation-css.md.

## 8. Fonts with next/font

```tsx
// app/layout.tsx
import { Inter, Sora } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })
const sora = Sora({ subsets: ['latin'], display: 'swap', variable: '--font-sora' })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>{children}</body>
    </html>
  )
}
```

- The generated theme already maps them (`@theme inline { --font-sans: var(--font-inter, "Inter"), …;
  --font-display: var(--font-sora, "Sora"), … }`): use `font-sans` and `font-display`; do not redeclare.
- Put the variable classes on `<html>`, not `<body>`: `base.css` reads `var(--font-sans)`, which is computed on
  the root, where `--font-inter` must already exist. `THEME_SCRIPT` is the script from implementation-css.md.
- Inter and Sora use the SIL OFL 1.1; `next/font` self-hosts them at build time. Weights: 400/500/600 in the
  interface, 650/750 only in display headings [TYP-03].

## 9. Variant helper (class-variance-authority)

Optional. Sizes and tones match actions.md; the icon is mandatory in the type [BTN-01].

```tsx
// button.tsx
import type { ButtonHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle, type LucideIcon } from 'lucide-react'

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-control border font-medium transition-colors ' +
    'duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
  {
    variants: {
      size: {
        xs: 'min-h-11 min-w-11 px-2.5 text-xs',
        sm: 'min-h-11 min-w-11 px-3 text-sm',
        md: 'min-h-11 px-4 text-sm',
        lg: 'min-h-12 px-5 text-base',
        xl: 'min-h-14 px-6 text-base',
      },
      tone: {
        action: 'border-transparent bg-action text-on-action not-aria-disabled:enabled:hover:bg-action-hover',
        secondary: 'border-border bg-surface text-text not-aria-disabled:enabled:hover:bg-border-subtle',
        danger: 'border-danger bg-status-surface text-danger not-aria-disabled:enabled:hover:bg-surface',
        success: 'border-success bg-status-surface text-success not-aria-disabled:enabled:hover:bg-surface',
      },
    },
    defaultVariants: { size: 'md', tone: 'action' },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { icon: LucideIcon; iconEnd?: boolean; busy?: boolean }

export function Button({ icon: Icon, iconEnd, busy, size, tone, className, disabled, type = 'button',
  onClick, children, ...props }: ButtonProps) {
  const glyph = busy
    ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
    : <Icon className="size-4" aria-hidden="true" />
  return (
    <button type={type} className={buttonVariants({ size, tone, className })} disabled={disabled}
      aria-disabled={busy || undefined} {...props} onClick={busy ? (event) => event.preventDefault() : onClick}>
      {!iconEnd && glyph}{children}{iconEnd && glyph}
    </button>
  )
}
```

- Heights: xs, sm, md 44 px; lg 48; xl 56 [BTN-02]. One `tone="action"` per area [BTN-03]. The icon repeats
  the verb (Trash2 for delete, ArrowLeft for back) [BTN-06].
- Busy: the spinner replaces the icon, the label becomes "Saving…" (passed as children), the button ignores
  clicks but keeps focus [BTN-07]. Disabled: 50 % opacity plus a reason when not obvious [BTN-05]; `not-aria-disabled:enabled:hover:` keeps
  it still.
- `className` is appended, not merged. If consumers may override classes, merge with a class-merging helper
  configured with the custom theme names, or do not accept overrides.

## 10. Class strings

```html
<!-- Text button: 44 px, no side padding, accent, underline on hover [BTN-04]; destructive: text-danger -->
<button class="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent underline-offset-4
  hover:underline focus-visible:outline-offset-4">
<!-- Icon button: 44×44, icon size-5 (20 px), aria-label + tooltip [BTN-02] [A11Y-04] -->
<button class="inline-flex size-11 shrink-0 items-center justify-center rounded-control text-text-secondary
  transition-colors duration-200 hover:bg-surface hover:text-text" aria-label="Actions for Project Alpha">
<!-- Input: 48 px, 16 px text, accent border + 4 px ring at 25 %, danger border when invalid [FRM-02] [FRM-03] [FRM-04] -->
<input class="h-12 w-full rounded-control border border-border bg-background px-3 text-base text-text
  placeholder:text-text-muted focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-accent/25
  focus-visible:outline-hidden aria-[invalid=true]:border-danger disabled:cursor-not-allowed
  disabled:border-border-subtle disabled:bg-surface">
<!-- Card -->
<div class="rounded-surface border border-border-subtle bg-background p-4">
<!-- Listing: frame, table, header, header cell, row, cell, actions cell [LST-01] [LST-02] [LST-03] [LST-04] -->
<div class="overflow-hidden rounded-surface border border-border-subtle bg-background">
<table class="w-full table-fixed text-sm text-text">
<thead class="border-b border-border-subtle bg-surface text-text-secondary">
<th scope="col" class="h-11 px-3 text-left align-middle font-medium">
<tr class="h-15 border-b border-border-subtle last:border-b-0 hover:bg-surface/50">
<td class="px-3 py-2 align-middle">
<td class="w-24 border-l border-border-subtle px-4 text-center"> <!-- last column -->
<!-- Sheet: overlay and panel, 250 ms [OVL-01] [OVL-04] -->
<div class="fixed inset-0 z-(--z-overlay) bg-overlay data-[state=open]:animate-sheet-overlay-in
  data-[state=closed]:animate-sheet-overlay-out">
<section class="fixed inset-y-0 right-0 z-(--z-modal) flex h-dvh w-full max-w-(--sheet-md) flex-col bg-background
  shadow-xl outline-hidden data-[state=open]:animate-sheet-in data-[state=closed]:animate-sheet-out">
<!-- Dialog: overlay and panel, 150 ms [OVL-07] -->
<div class="fixed inset-0 z-(--z-overlay) bg-overlay data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out">
<section class="fixed inset-0 z-(--z-modal) m-auto h-fit max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)]
  max-w-(--dialog-md) overflow-y-auto overscroll-contain rounded-surface border border-border bg-background p-5
  shadow-lg outline-hidden data-[state=open]:animate-zoom-in data-[state=closed]:animate-zoom-out">
<!-- Menu: content, item, separator before destructive items [MNU-01] -->
<div role="menu" class="z-(--z-popover) min-w-48 rounded-surface border border-border-subtle bg-background p-1.5
  shadow-xl data-[state=open]:animate-zoom-in data-[state=closed]:animate-zoom-out">
<div role="menuitem" class="flex min-h-11 items-center gap-3 rounded-control px-3 text-sm text-text hover:bg-surface
  data-highlighted:bg-surface data-disabled:opacity-50 data-[tone=danger]:text-danger">
<div role="separator" class="-mx-1.5 my-1.5 border-t border-border-subtle">
<!-- Badge: neutral; state tints bg-success/10 text-success, bg-warning/10 text-warning, bg-danger/10 text-danger [TOK-05] -->
<span class="inline-flex items-center gap-1 rounded-badge bg-surface px-2 py-0.5 text-xs font-medium text-text-secondary">
```

- Dialog over a sheet: `z-(--z-confirm)` and `bg-overlay-stacked` [OVL-11]. Wider variants: `max-w-(--sheet-lg)`,
  `max-w-(--dialog-lg)` [OVL-01] [OVL-07].
- Name cells use `font-semibold` with meta in `text-xs text-text-secondary`; numbers use `tabular-nums` [TYP-04].

## 11. Pitfalls

- Silent no-ops: default palette names after the reset, the v3 variable syntax `bg-[--x]`, a container variant
  on the element that carries `@container`.
- The important modifier goes at the end in v4: `animate-none!`.
- `base.css` outside the `base` layer overrides utilities.
- v4 `translate-*`, `scale-*` and `rotate-*` set the individual `translate`, `scale` and `rotate` properties.
  Keyframes that animate `translate` replace a `-translate-x-1/2` centering: center dialogs with
  `inset-0 m-auto h-fit` instead.
- `dark:` color utilities duplicate what the tokens already do and stay off in `system` mode without
  JavaScript: use tokens.
- Panels focused programmatically (`tabindex="-1"`) carry `outline-hidden`; their controls keep the focus
  outline from `base.css` [A11Y-01].
