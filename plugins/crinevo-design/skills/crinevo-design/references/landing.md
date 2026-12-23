# Landing page

Structure, measurements and motion of a product landing page: header, hero, benefits, feature blocks, steps, pricing,
FAQ, final call to action and footer. Read it before creating or auditing a public marketing page.

## Contents

- Page structure
- Landing tokens and type
- Header
- Hero
- Benefits strip
- Feature blocks
- How it works
- Pricing
- FAQ
- Final call to action
- Footer
- Section header and rhythm
- Reveal on scroll
- Product mockups
- Accessibility on the landing
- Rules

## Page structure

| # | Block | Job | Background |
|---|---|---|---|
| 1 | Header (sticky) | anchors, preferences, sign in, call to action | translucent |
| 2 | Hero | promise, two calls to action, product mockup at the fold | gradient |
| 3 | Benefits strip | 4 short benefits | tint |
| 4 | Main feature | the core job: intro in 2 columns + wide mockup | plain |
| 5 | Feature blocks (2–6) | zig-zag splits, one per product area | alternating plain / tint |
| 6 | How it works | 3 numbered steps | plain |
| 7 | Pricing | one plan (validated) | plain or tint |
| 8 | FAQ | grouped questions, glued to pricing | same as pricing |
| 9 | Final call to action | brand card | plain |
| 10 | Footer | 4 columns + legal bar | plain |

- Keep this order; the feature sections follow the product's areas ("Projects", "Reports", "Permissions"), named
  after what the user does [LND-01].
- `<main id="main-content" data-landing>`: the attribute tells the probe that the title follows this file. One `h1` (hero). Every section is a `section` with an `id` (anchor) and `aria-labelledby` pointing to its `h2`.
- Container: max-width 1360, side padding 16, 24 from 768px and 40 from 1280px, never less than the safe area, so
  nothing sits against the edge of the screen.

## Landing tokens and type

| Token | Value | Use |
|---|---|---|
| `--color-tint` | background 96% + accent | tinted sections, benefits strip |
| `--color-panel` | background 98% + text | preference group, quiet panels |
| `--color-accent-soft` | background 92% + accent | icon wells, eyebrow pill, pricing gradient |
| `--shadow-showcase` | `0 16px 56px -26px` text at 24% | mockup frames, pricing card |
| Lines | 1px `--color-border-subtle` | section borders, dividers, footer rules |

| Role | Font | Size / line height | Weight | Tracking | Notes |
|---|---|---|---|---|---|
| Eyebrow | sans | 12 / 16 | 700 | 1.6px | uppercase, `--color-accent`, 16px below (12 below 768); never 11px |
| Hero `h1` | display | `clamp(44px, 5.2vw, 72px)` / 1.09 | 750 | −0.03em | two lines, only the second in `--color-accent`; below 768: `clamp(28px, 7vw, 48px)` / 1.14, lines may wrap (`text-wrap: balance`) |
| Lead | sans | 19 / 1.65 | 400 | — | `--color-text-secondary`, max-width 675, margin 24 auto 28; below 768: 16 / 1.75, max 480 |
| Section `h2` | display | `clamp(29px, 3vw, 43px)` / 1.19 | 650 | −0.02em | `text-wrap: balance` |
| Section description | sans | 16 / 1.8 | 400 | — | secondary, 20px below the `h2` (16 below 768) |
| Block `h3` | sans | 18 / 28 | 600 | — | steps, cards |
| Block text | sans | 14 / 1.65–1.8 | 400 | — | secondary |
| Price | display | `clamp(36px, 5vw, 54px)` / 1.3 | 650 | −0.02em | `tabular-nums` |
| Captions, notes, legal | sans | 12 / 1.7 | 400 | — | secondary; the floor for every landing text |

- Tighter tracking than this glues the letters of the fallback font together; do not go below −0.03em.
- 650 and 750 only in the display font [TYP-03]; every other size comes from the interface scale [TYP-01].
- Short viewports (≥ 768px wide, ≤ 800px high): hero `h1` 44px, lead 16, hero top padding 24, so both calls to action
  stay above the fold.

## Header

| Part | Measurement |
|---|---|
| Bar | `position: sticky; top: 0`; 72px + 1px border-bottom (64 + 1 below 768); background `color-mix(in oklab, var(--color-background) 90%, transparent)` + `backdrop-filter: blur(14px)`, both on a `::before` (on the bar itself the filter would trap `fixed` menus); z `--z-header` |
| Inner | container, flex, space-between, gap 24 (12 below 768) |
| Anchors (≥ 1280) | 14/500 secondary, target ≥ 44×44, gap 24, hover `--color-accent` |
| Menu (< 1280) | `<details>` with a 44×44 `summary` ("Menu", Menu / X 20); panel full width under the bar, max-height `calc(100dvh - <header>)`, scrolls, links 14px min-height 48 with 1px separators, call to action last; opens and closes with a fade + `translateY(-8px)`, 150ms [MOT-12] |
| Preferences | theme + language buttons (theme alone, without a frame, when the site has one language) 44×44 in a group: border 1px subtle, radius 12, padding 4, gap 4, background `--color-panel`; below 768 no frame or padding, so the bar keeps room above and below |
| Sign in + call to action | 16px between preferences, link and button [SPC-04]; text link 44px; filled button 44px, 14/600; both hidden below 768 (they live in the menu) |

- `html` sets `scroll-padding-top: calc(<header height> + 20px)` so anchors land below the bar [LND-08] (only there: with
  `scroll-margin-top` on the sections too, the offsets add up); smooth
  scrolling only without reduced motion. Choosing a menu link closes the menu; Esc closes it.

```css
.c-container { max-width: 1360px; margin-inline: auto;
  padding-inline: max(var(--gutter, 16px), env(safe-area-inset-left)) max(var(--gutter, 16px), env(safe-area-inset-right)); }
.c-landing-header { position: sticky; top: 0; z-index: var(--z-header); border-bottom: 1px solid var(--color-border-subtle); }
.c-landing-header::before { content: ""; position: absolute; inset: 0; z-index: -1; backdrop-filter: blur(14px);
  background: color-mix(in oklab, var(--color-background) 90%, transparent); }
.c-landing-header__inner { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 64px; }
.c-landing-header__end { display: flex; align-items: center; gap: 16px; }
@media (min-width: 768px) { .c-container { --gutter: 24px; } .c-landing-header__inner { gap: 24px; height: 72px; } }
@media (min-width: 1280px) { .c-container { --gutter: 40px; } }
```

## Hero

| Part | Measurement |
|---|---|
| Frame | `block-size: calc(100dvh - <header height>)`, `min-block-size: min-content` [LND-02]; grid rows `auto minmax(140px, 1fr)` (120 below 768); padding-top 56 (32 below 768) |
| Background | gradient `--color-background` → `--color-accent-soft`; decorative layers `aria-hidden` |
| Copy | centered: eyebrow pill → `h1` → lead → calls to action → guarantees |
| Eyebrow pill | eyebrow type; padding 6px 12px, fully rounded, border 1px accent at 25%, background `--color-accent-soft`, 6px accent dot, gap 8, 24px below |
| Calls to action | `inline-grid`, 2 equal columns, gap 12; height 50, padding 0 20, radius 8, 14/600, icon 16. Primary: filled, label + ArrowRight. Secondary: outline (`--color-border`, background), ArrowDown, scrolls to the first feature. Below 640: 1 column, width min(100%, 360px) |
| Guarantees | 2 items, 12px secondary, Check 16 accent, icon gap 8, items 8/20 apart, 20px below the buttons |
| Stage | width 90%; ≥ 1280 min(1200px, 100% − 32px); ≥ 1536 min(1600px, 100% − 32px); below 768 `calc(100% - 32px)`, max 580; margin-top 12, under the caption, which sits 16px below the guarantees; `container: hero-preview / size`; `overflow: clip`, so the mockup is cut by the fold |
| Caption | "Sample data" (pt-BR "Dados fictícios", es "Datos ficticios"), 12/16 secondary, centered between the guarantees and the stage, 12px above the mockup; never on top of it |

```css
.c-hero h1 { margin: 0; font-family: var(--font-display); font-size: clamp(28px, 7vw, 48px); line-height: 1.14;
  font-weight: 750; letter-spacing: -0.03em; text-wrap: balance; }
.c-hero h1 > span { display: block; }                               /* one span per line */
.c-hero h1 > span:last-child { color: var(--color-accent); }        /* the second line only */
.c-eyebrow.c-hero__eyebrow { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 24px; padding: 6px 12px;
  border: 1px solid color-mix(in oklab, var(--color-accent) 25%, transparent); border-radius: 9999px;
  background: var(--color-accent-soft); }                           /* class="c-eyebrow c-hero__eyebrow" */
.c-hero__actions { display: grid; gap: 12px; width: min(100%, 360px); margin-inline: auto; }
@media (min-width: 640px) { .c-hero__actions { display: inline-grid; grid-template-columns: 1fr 1fr; width: auto; } }
@media (min-width: 768px) { .c-hero h1 { font-size: clamp(44px, 5.2vw, 72px); line-height: 1.09; } }
```

## Benefits strip

- 32px below the hero; padding-block 28; border-block 1px subtle; background `--color-tint`.
- Optional title 16/500 centered (sans), then 4 items in a grid 24px below: each centered, icon 20 accent + 14/500
  secondary, gap 12; 1px subtle dividers between items. Below 768: 2×2 grid, gap 16/8, no dividers.

## Feature blocks

- **Main feature**: section header on the left (max 575) and supporting text or links on the right, then a mockup at
  full container width. One column at ≤ 999px.
- **Zig-zag blocks**:

| Part | Measurement |
|---|---|
| Split | `grid-template-columns: minmax(0, .86fr) minmax(0, 1.3fr)`, gap 64 (36 at 1000–1279), `align-items: center`; reversed blocks swap the visual order with `order`, the DOM keeps text first |
| ≤ 999px | one column, gap 32 (28 below 768); header max 575; visual max 740, centered |
| Backgrounds | alternate plain and `--color-tint`; tinted sections add border-block 1px subtle |
| Feature list | 28px below the header, gap 20; item: 32×32 icon well (radius 8, `--color-accent-soft`, icon 16 accent, so 8px around it), gap 12, title 14/600, text 14/1.65 secondary 4px below; 3 columns with the icon on top at ≤ 999; 1 column below 768 |
| Text link | 44px, 14/600 `--color-accent`, ArrowRight 16 after the label, underline on hover, 16px below the list [BTN-04] |

## How it works

- An `ol` of 3 steps: grid of 3 columns, gap 32, max-width 1080, centered text.
- Step number 48×48, radius 12, border 1px subtle, background `--color-background`, 18/600 `tabular-nums` accent, 20px
  above the title. Title `h3` 18/600, 8px above the text; text 14/1.75 secondary, max-width 288.
- Below 768: one column, max-width 500; each step is a grid `48px 1fr`, gap 16, left-aligned.
- Optional centered call to action 32px below, with a 12px note 12px under it.

## Pricing

**Single plan (validated pattern)**

| Part | Measurement |
|---|---|
| Wrapper | max-width 720, centered |
| Card | radius 24 (`--radius-feature`); padding 36 (24 below 640); border 1px `color-mix(in oklab, var(--color-accent) 35%, var(--color-border-subtle))`; background `linear-gradient(155deg, var(--color-accent-soft), var(--color-background) 38%)`; shadow showcase |
| Heading row | eyebrow + plan name (display 30/36, 650); optional badge 12/600 accent (radius 6, `--color-accent-soft`) at the right; wraps with gap 16 |
| Description | 16/1.7 secondary, 12px below |
| Period toggle | segmented radio group (`fieldset`, visually hidden `legend` "Billing period"); container border 1px subtle, radius 12, padding 4, gap 4, background `--color-tint`; options min-height 44, padding 0 24, 14/500 secondary; selected text `--color-on-action` over an indicator (radius 8, `--color-action`) that slides in 200ms `--ease-out`; 24px below |
| Price | price type; label and period 12px secondary; caption 12px (taxes, billing terms) 8px below |
| Included | border-top 1px subtle, padding-top 24, margin 24 0; title 14/600; list in 2 columns, gap 16/24, items 14/1.65 secondary with Check 16 accent; 1 column below 640 |
| Call to action | full width, 50px, filled, icon + verb + object ("Start free trial"); note 12px centered 16px below |
| Price unavailable | keep the card; replace the price with a panel (tint, border subtle, radius 12, padding 16, Info 16, 14px secondary) that says how to get the price |

| en | pt-BR | es |
|---|---|---|
| Monthly / Yearly | Mensal / Anual | Mensual / Anual |
| Start free trial | Começar teste grátis | Empezar prueba gratis |

**Two to four plans — variation, not validated in production.** Derived from the single-plan card; validate it with
the probe and real copy before shipping.

- One period toggle centered above the grid. Grid `repeat(auto-fit, minmax(280px, 1fr))`, gap 24, max-width 1280
  (960 for 2 plans); one column below 640.
- Same card anatomy with padding 32; cards share one height; each call to action sits at the bottom (`margin-top: auto`
  in a flex column).
- One recommended plan: 2px `--color-accent` border and a "Recommended" badge; its call to action is filled, the
  others outline — one primary per area [BTN-03].
- Same feature order in every card; plans differ by values. DOM order equals visual order at every width.

## FAQ

- Continues pricing on the same background, without a border between them: section class `c-section` + `data-glued`.
  List max-width 896, centered, class `c-faq`.
- Each item is `<details name="faq">`, so one answer is open at a time; border-bottom 1px subtle (the first also
  border-top).
- `summary`: flex, space-between, gap 24, padding 20px 4px, 16/1.6 600, min-height 44, no default marker; Plus 20
  accent rotates 45° in 200ms when open; hover text `--color-accent`.
- Answer: 14/1.8 secondary, padding 0 36px 20px 4px; paragraphs 8px apart.
- Open and close in 250ms `--ease-emphasized` (height) with the answer's opacity in 150ms; browsers without
  `::details-content` (before Chromium 131, Safari 18.4, Firefox 143) open at once; nothing animates with reduced motion.

```css
.c-faq details::details-content { display: grid; grid-template-rows: 0fr;
  transition: grid-template-rows var(--duration-layout) var(--ease-emphasized),
    content-visibility var(--duration-layout) allow-discrete; }
.c-faq details[open]::details-content { grid-template-rows: 1fr; }
.c-faq__answer { min-height: 0; overflow: hidden; opacity: 0; transition: opacity var(--duration-micro) var(--ease-out); }
.c-faq details[open] .c-faq__answer { opacity: 1; }
```

## Final call to action

- Card in the brand color: background `--color-action`, all text `--color-on-action` (≥ 4.5:1 by generation; no
  translucent text), radius 24, padding 36px 44px (28/32 at ≤ 999; 28/24 below 768); 64px below (44 below 768).
- Grid `minmax(0, 1.5fr) minmax(0, 1fr)`, gap 48 (1.3fr/1fr, gap 32 at ≤ 999; one column below 768 with the visual
  hidden). Copy: eyebrow, section `h2` (max 620), description 16/1.7 16px below; actions 24px below.
- Primary button inverted (background `--color-on-action`, text `--color-action`, 50px); secondary as a text link in
  `--color-on-action`. Focus outlines inside the card use `--color-on-action`.

## Footer

| Part | Measurement |
|---|---|
| Grid | `1.6fr .8fr .8fr 1.2fr`, gap 48, padding-bottom 40: brand + description (14/1.8 secondary, max 248) · 2 link columns · legal and contact |
| Column title | 12/600 `--color-text`, 12px above, 16px below |
| Links | 14px secondary, min-height 44, hover `--color-accent` + underline |
| ≤ 999px | 3 columns `1.3fr .8fr .8fr`; the legal column spans the row with a border-top, links in a wrapping row (gap 4/24) |
| < 768px | 2 columns, centered; brand spans the row; column titles `sr-only`; links fill their column |
| Bottom bar | border-top 1px subtle, padding-block 20, space-between, 12px secondary (copyright, company); stacked and centered below 768 |

## Section header and rhythm

- Anatomy: eyebrow → `h2` → description (20px below the `h2`).
- Centered: max-width 760, centered text, margin 0 auto 40 (32 below 768). Left-aligned: max-width 575.
- Section padding-block: 80 (≥ 1000), 64 (768–999), 56 (≤ 767) [LND-03]. A glued section continues the previous
  one (FAQ after pricing): `data-glued`, padding-top 0: the bottom padding of the
  previous section already gives the full distance.

```css
.c-eyebrow { margin: 0 0 12px; font-size: 0.75rem; line-height: 1rem; font-weight: 700; letter-spacing: 1.6px;
  text-transform: uppercase; color: var(--color-accent); }
.c-section { padding-block: 56px; }
.c-section-header h2 { margin: 0; font-family: var(--font-display); font-size: clamp(29px, 3vw, 43px);
  line-height: 1.19; font-weight: 650; letter-spacing: -0.02em; text-wrap: balance; }
.c-section-header > p:not(.c-eyebrow) { margin: 16px 0 0; font-size: 1rem; line-height: 1.8; color: var(--color-text-secondary); }
.c-section-header[data-align="center"] { max-width: 760px; margin: 0 auto 32px; text-align: center; }
@media (min-width: 768px) {
  .c-section { padding-block: 64px; } .c-eyebrow { margin-bottom: 16px; } .c-section-header > p:not(.c-eyebrow) { margin-top: 20px; }
  .c-section-header[data-align="center"] { margin-bottom: 40px; }
}
@media (min-width: 1000px) { .c-section { padding-block: 80px; } }   /* landing-only breakpoint */
.c-section[data-glued] { padding-top: 0; }
```

```html
<div class="mx-auto mb-8 max-w-[760px] text-center md:mb-10">
  <p class="mb-3 text-xs font-bold tracking-[1.6px] text-accent uppercase md:mb-4">How it works</p>
  <h2 class="font-display text-[clamp(29px,3vw,43px)]/[1.19] font-[650] tracking-[-0.02em] text-balance">…</h2>
  <p class="mt-4 text-base/[1.8] text-text-secondary md:mt-5">…</p>
</div>
```

## Reveal on scroll

| Item | Value |
|---|---|
| Trigger | `IntersectionObserver` (thresholds 0 → 1 in 0.05 steps); enter when the visible height ≥ min(160px, 30% of the element, 30% of the viewport) |
| When | only after the window `load` event; once per page load (unobserve after entering) [LND-04] |
| Motion | the element fades 0 → 1; its children translate `0 10px` (section headers) or `0 12px` (visuals) → 0; −10/−12px when entering from above |
| Timing | 650ms section headers, 800ms visuals; `--ease-reveal`; delay 150 + min(i, 3) × 70ms, i = index among `[data-reveal]` siblings |
| Never | in a hidden tab (`document.hidden`: show at once), with reduced motion (nothing hidden, nothing moves) |

- The observed element never moves: only its children translate and opacity keeps the box in place, so space is
  reserved and CLS stays 0 [LND-07].
- Arm before the first paint, never after: the head script sets `data-reveal-ready` on `<html>` when motion is
  allowed; CSS hides only under that attribute, so content is never shown, hidden and shown again, and nothing is
  hidden without JavaScript. If the reveal code can fail to load on its own, remove the attribute in its error path.
- Focus entering a hidden element, or an anchor jump to it, shows it at once without animation.
- Counters start 350ms after their block enters and count for 680ms with ease-out-cubic `1 − (1 − t)³`,
  `tabular-nums`, final width reserved; the accessible text holds the final value from the start. Charts draw for
  900ms after the same delay. With reduced motion both show the final state [MOT-05].

```css
/* Head script (landing): if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
   document.documentElement.dataset.revealReady = ''; */
html[data-reveal-ready] [data-reveal]:not([data-revealed]) { opacity: 0; }
@media (prefers-reduced-motion: reduce) { html[data-reveal-ready] [data-reveal] { opacity: 1; } }
```

```js
addEventListener('load', () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const show = (el) => { io.unobserve(el); el.dataset.revealed = ''; };
  const enter = (el, fromAbove) => {
    show(el);
    if (reduce.matches || document.hidden) return;
    const visual = !el.matches('.c-section-header');
    const i = [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal')).indexOf(el);
    const t = { duration: visual ? 800 : 650, delay: 150 + Math.min(i, 3) * 70,
      easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both' };
    el.animate([{ opacity: 0 }, { opacity: 1 }], t);
    const d = (visual ? 12 : 10) * (fromAbove ? -1 : 1);
    for (const child of el.children) child.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], t);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    const min = Math.min(160, e.boundingClientRect.height * 0.3, innerHeight * 0.3);
    if (e.isIntersecting && e.intersectionRect.height >= min) enter(e.target, e.boundingClientRect.top < 0);
  }), { threshold: Array.from({ length: 21 }, (_, k) => k / 20) });
  document.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((el) => io.observe(el));
  addEventListener('focusin', (e) => { const el = e.target.closest?.('[data-reveal]:not([data-revealed])'); if (el) show(el); });
  const showTarget = () => document.querySelectorAll(':target, :target [data-reveal]').forEach(show);
  addEventListener('hashchange', showTarget); showTarget(); // also when the page opens at an anchor
});
```

## Product mockups

- Mirror real product screens: the same components (shell, page header, listing frame, badges, buttons), the same
  navigation labels and UI copy, fictitious neutral data (projects, tasks, invoices) [LND-05].
- Scaled-down components keep the tokens and the pairs (`on-action` text on the active item, contrast ≥ 4.5:1 [TOK-03]);
  only sizes shrink, since nothing in them is a target.
- Frame as a browser window: radius 12, border 1px subtle, shadow showcase, background `--color-background`; the
  window chrome (dots, address bar) is `aria-hidden`. Mockups follow the page theme.
- Decorative mockups: the figure is `aria-hidden="true"` and `inert`, with a visible "Sample data" caption or a nearby
  text summary. Interactive demos (tabs that switch scenes) use real controls: 44px targets, roles, keyboard.
- Adapt with container queries that remove parts as space shrinks (filters, secondary columns, side panels, chart
  legends, then the browser chrome); the hero stage queries its height (for example: below 700px hide filters, below
  440px the toolbar, below 360px the chrome). Never `transform: scale()` or `zoom`: text inside stays ≥ 12px.

## Accessibility on the landing

- Targets ≥ 44px: anchors, menu button, preference buttons, calls to action (50px), FAQ summaries, period options,
  footer links [LND-06].
- Text ≥ 12px everywhere, mockups, captions and legal lines included [TYP-02].
- One focus style, from `assets/base.css` (2px `--color-focus`, offset 2; 4 on text links); no landing-specific
  offsets; inside the brand card use `--color-on-action` [A11Y-01].
- Skip link to `main#main-content`; header, main and footer landmarks; glows, gradients and decorative icons
  `aria-hidden`. Check text on `--color-tint` and `--color-accent-soft` with the probe (≥ 4.5:1) [TOK-03].

## Rules

| ID | Rule | Check |
|---|---|---|
| LND-01 | Block structure and order of this file; sections follow the product | M |
| LND-02 | Hero fills the fold (`100dvh` − header); 2 calls to action of equal width | B |
| LND-03 | Section rhythm 80/64/56; section header eyebrow 12/700 → `h2` → description | B |
| LND-04 | Reveal once, with reserved space, after `load`, nothing with reduced motion | B |
| LND-05 | Mockups use the real screens' components and copy, fictitious data, container-query adaptation | M |
| LND-06 | Targets ≥ 44px and text ≥ 12px on the landing too | B |
| LND-07 | Reveal never shifts layout and never hides content without JavaScript | B: CLS = 0 scrolling through every section; with JavaScript disabled every section is visible |
| LND-08 | In-page anchors land below the sticky header | B: after each header anchor, the target `h2` top ≥ the header's bottom edge |
