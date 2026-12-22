# Project skeleton

Starting structure and setup order for a new project that adopts this design system, in two variants: Next.js App
Router with Tailwind CSS v4, and plain HTML with CSS. Read it in Create mode when the project has no tokens or shell yet.

## Contents

- Before the first feature screen
- Setup order
- Variant A: Next.js App Router + Tailwind v4
- Variant B: plain HTML + CSS
- Rules

## Before the first feature screen

These must exist and pass their rules before any feature screen is built [SKL-01]:

| Piece | Reference | Rules |
|---|---|---|
| Generated tokens (light, dark, system) with a passing contrast report | `color-system.md`, `tokens.md` | TOK-01..07, SKL-04 |
| Fonts (Inter for the interface, Sora for display) loaded by the project | `tokens.md` | SKL-02 |
| Theme and sidebar script in `<head>`, and a theme selector | `implementation-css.md` §2, `layout-shell.md` › Theme | TOK-07, LAY-07 |
| Base layer (`assets/base.css`): focus, links, selection, skip link, reduced motion | `accessibility.md`, `motion.md` | A11Y-01, A11Y-03, MOT-05 |
| App shell: sidebar or drawer, header, `main`, footer | `layout-shell.md` | LAY-01..10 |
| Page header | `layout-shell.md` | LAY-05, RSP-03 |
| One complete listing page: frame, toolbar, table/list, pagination, skeleton, empty, filtered-empty, error, no-permission | `listings.md`, `states-feedback.md` | LST-*, PAG-*, STA-* |
| Sheet, dialog and destructive-confirmation primitives | `overlays.md` | OVL-01..12 |
| Toast, state panel, skeleton | `states-feedback.md` | TST-01, STA-01 |
| Message files when the project has more than one language | `content-writing.md` | TXT-07 |

## Setup order

1. **Generate the palette.** Ask for the brand color once (hex); without an answer use the default.
   `node <skill>/scripts/generate-palette.mjs --brand "#0f766e" --out src/styles --format tailwind` (variant A) or
   `--format css` (variant B). `contrast-report.md` must end with "all pairs pass". Never edit colors by hand;
   regenerate [TOK-01, TOK-03].
2. **Copy the base layer** `assets/base.css` into the styles folder.
3. **Wire the fonts.** Load Inter (variable) and Sora (variable, weights up to 800) yourself, both SIL OFL 1.1; expose
   them as `--font-inter` and `--font-sora`. The tokens resolve `--font-sans` and `--font-display` from those
   variables [SKL-02].
4. **Add the head script** after the color-scheme and theme-color metas and before the stylesheets.
5. **Build the shell** (`layout-shell.md`): skip link, sidebar with persisted mode, header, `main#main-content`,
   footer. Check LAY-01 and RSP-01 at 375, 768 and 1280px before moving on.
6. **Add the page header** with one primary action.
7. **Build one listing page end to end**, including its `loading` skeleton and every state.
8. **Add the sheet, dialog and confirmation primitives**, then wire one create flow from the listing.
9. **Add toasts and the state panel**; connect the listing's error and permission states.
10. **Validate**: run the `checklist.md` items for the shell, listing and overlays; probe at 375, 768, 1024, 1280,
    1536 and 1920px in light, dark and system themes and with reduced motion (`browser-validation.md`).

Then add access screens (`access-screens.md`) and the landing (`landing.md`) if they are in scope.

## Variant A: Next.js App Router + Tailwind v4

```
src/
├── app/
│   ├── layout.tsx                 <html>, fonts, theme script, skip link; no shell
│   ├── globals.css                Tailwind + generated theme + base layer
│   ├── (marketing)/
│   │   ├── layout.tsx             landing header and footer
│   │   └── page.tsx               "/" (landing.md)
│   ├── (auth)/
│   │   ├── layout.tsx             auth shell (access-screens.md)
│   │   ├── sign-in/page.tsx
│   │   └── forgot-password/page.tsx
│   └── (app)/
│       ├── layout.tsx             app shell: sidebar, header, main, footer
│       └── projects/
│           ├── page.tsx           first listing page
│           ├── loading.tsx        skeleton with the final measurements
│           └── error.tsx          error state panel
├── components/
│   ├── shell/                     app-shell, sidebar, nav-item, header, footer, page-header, breadcrumb,
│   │                              notice-strip, theme-selector
│   └── ui/                        button, icon-button, text-button, input, form-field, select, switch, badge,
│                                  tabs, menu, tooltip, sheet, dialog, confirm, toast, state-panel, skeleton,
│                                  listing (frame, toolbar, table, pagination)
├── styles/
│   ├── theme.tailwind.css         generated; do not edit colors
│   ├── contrast-report.md         generated
│   └── base.css                   copy of assets/base.css
├── lib/
│   ├── fonts.ts                   Inter and Sora
│   └── theme-script.ts            the head script from implementation-css.md §2, as a string
└── messages/                      en.json, pt-BR.json, es.json
```

- Route groups keep three shells apart; the root layout holds only document-level concerns [SKL-03]. Group folders do
  not change URLs: `(app)/projects` is `/projects`.

```css
/* app/globals.css */
@import "tailwindcss";
@import "../styles/theme.tailwind.css";
@import "../styles/base.css" layer(base);
@custom-variant sidebar-compact (&:where([data-sidebar=compact] *));
```

```ts
// lib/fonts.ts
import { Inter, Sora } from 'next/font/google'
export const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
export const sora = Sora({ subsets: ['latin'], variable: '--font-sora', display: 'swap' })
```

```tsx
// app/layout.tsx
import type { Viewport } from 'next'
import { inter, sora } from '@/lib/fonts'
import { themeScript } from '@/lib/theme-script'
import './globals.css'

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fefeff' }, // light --color-background
    { media: '(prefers-color-scheme: dark)', color: '#151618' }, // dark --color-background
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        {children}
      </body>
    </html>
  )
}
```

- `suppressHydrationWarning` sits on `<html>` only, because the script changes its class and data attributes before
  hydration. Add `viewport-fit=cover` to the viewport meta when the app runs edge to edge [RSP-08].
- Next.js may place the metas after the script; it applies them again on `DOMContentLoaded`. The script reads the
  `theme` and `sidebar` preferences in the browser, so pages can stay static. Reading the cookies on
  the server as well is optional.
- Take the two `themeColor` values from the generated tokens; they change with the brand color.
- Text comes from `messages/*.json` when there is more than one language; keys per area (`shell.skipToContent`,
  `projects.create`) [TXT-07]. Translate the skip link too.
- `(app)/layout.tsx` renders the shell from `layout-shell.md` (grid, sidebar, header, `main#main-content` with the
  content wrapper, footer); pages render only their page header and content.

## Variant B: plain HTML + CSS

```
index.html            shell markup, theme script
css/tokens.css        generated (--format css); do not edit colors
css/base.css          copy of assets/base.css
css/shell.css         .c-shell, .c-sidebar, .c-nav, .c-header, .c-footer, .c-content, .c-page-header
css/components.css    .c-button, .c-input, .c-listing, .c-sheet, .c-dialog, … (recipes from the references)
js/shell.js           sidebar toggle, drawer, theme selector, header panels
fonts/                Inter and Sora woff2 files with their licenses
```

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fefeff">
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#151618">
  <script>/* head script from implementation-css.md §2 */</script>
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/shell.css">
  <link rel="stylesheet" href="css/components.css">
  <title>Projects</title>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <div class="c-shell">
    <aside class="c-sidebar"><nav class="c-nav" aria-label="Main">…</nav></aside>
    <div class="c-shell__column">
      <header class="c-header">
        <button class="c-icon-button c-menu-button" type="button" aria-label="Open navigation"
          aria-expanded="false" aria-controls="navigation-drawer">…</button>
        <div class="c-header__end">…</div>
      </header>
      <main id="main-content" class="c-main" tabindex="-1">
        <div class="c-content">
          <header class="c-page-header">…</header>
        </div>
      </main>
    </div>
    <footer class="c-footer">…</footer>
  </div>
</body>
</html>
```

- Fonts: declare `@font-face` with `font-display: swap` and a weight range (`font-weight: 100 900` for Inter,
  `100 800` for Sora), then set `--font-inter: "Inter"` and `--font-sora: "Sora"` on `:root` (or name the families
  exactly "Inter" and "Sora", which the token fallbacks already use).
- The head script keeps the preferences in a cookie and in `localStorage`, so it works without a server too.
- Without a build step every page repeats the shell markup: keep it equal, except the breadcrumb, and set the active
  item from the URL [SKL-03].
- `js/shell.js` only adds behavior (toggle, drawer, panels); with it disabled the page still lays out correctly from
  CSS [RSP-01].

## Rules

| ID | Rule | Check |
|---|---|---|
| SKL-01 | Tokens, fonts, theme script, base layer, shell, page header, one complete listing page, overlay primitives and state components exist before the first feature screen | S: files present and their rules pass |
| SKL-02 | Fonts are loaded by the project and exposed as `--font-inter` and `--font-sora`; the skill ships no font files | S: variables defined; `font-family` resolves to Inter and Sora in the browser |
| SKL-03 | The root layout holds only document-level concerns (fonts, theme script, skip link, providers); each area (app, auth, marketing) has its own shell layout; pages never repeat shell markup | S |
| SKL-04 | Color tokens are generated, never hand-written, and pass the contrast check | S: `node scripts/check-contrast.mjs <tokens file>` exits 0 |
