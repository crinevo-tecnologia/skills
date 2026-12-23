# Access screens

Shell, card and forms for sign-in, sign-up, invitation, password recovery and verification code. Read it before
creating or auditing any screen a person sees before being signed in.

## Contents

- Auth shell
- Card
- Fields and submit
- Feedback
- Screens
- Rules

## Auth shell

```
≥ 1024px                                          < 1024px
┌──────────── 46% ────────────┬──── rest ─────┐   ┌─────────────────────┐
│ hero (aside)                │ [lang][theme] │   │ logo  [lang][theme] │
│ logo                        │               │   │                     │
│ eyebrow · title · text      │     card      │   │ card (no frame      │
│ illustration (h ≥ 640px)    │   legal · ©   │   │ below 640px)        │
└─────────────────────────────┴───────────────┘   │ legal · ©           │
                                                   └─────────────────────┘
```

| Part | Measurement |
|---|---|
| Frame | grid, `min-height: 100dvh`, background `--color-surface`; from 1024px `grid-template-columns: 46% minmax(0, 1fr)` [ACC-01] |
| Hero | hidden below 1024px; `aside` with `aria-label`; background gradient `--color-background` → `--color-tint`; border-inline-end 1px subtle; inner height `100dvh`, padding 40 (56 from 1536px) |
| Hero copy | logo link (44px target); eyebrow 12/600 uppercase, tracking 0.1em, secondary, 16px below; title in the display font `clamp(28px, 2.3vw, 44px)` / 1.2, 650, −0.02em, two lines, only the second in `--color-accent`; text 16/1.65 secondary (18 from 1280px), 20px below, max-width 480 |
| Illustration | bottom right, width min(100%, 752px, 54dvh); `aria-hidden`; hidden when the viewport is under 640px (40rem) high |
| Top bar | padding 16 (40 inline from 640px); logo at the left only below 1024px; preferences at the top right |
| Preferences | language and theme menus, buttons 44×44 with icon 20, in a group: border 1px subtle, radius 12, padding 4, gap 4, background `--color-background`; languages listed in their own language (English, Português (Brasil), Español) |
| Content | column, centered; padding 24 16 32; from 640px padding 40 and vertically centered; `main#main-content` max-width 512 (576 for wide forms) |
| Legal footer | under the card, max-width 576, centered: links 14px secondary with 44px targets (terms, privacy), in a row from a 512px container, stacked below; copyright 12px secondary 8px below |

## Card

| Part | Measurement |
|---|---|
| Below 640px | no frame: no border, no background, padding-block 12; full width |
| From 640px | width 512, border 1px `--color-border-subtle`, radius 16 (`--radius-auth-card`), padding 32, background `--color-background`, no shadow; content max-width 400, centered |
| Header | optional icon 24 `--color-accent` 16px above; title display font 24/32, 650 (`h1`); description 14/20 secondary, 8px below |
| Body | 24px below the header |
| Footer | 20px below; border-top 1px subtle, padding-top 16; 14px secondary, centered, link 44px ("No account? Create account") |

```css
.c-auth-card { width: 100%; max-width: 512px; margin-inline: auto; padding-block: 12px; }
.c-auth-card__content { max-width: 400px; margin-inline: auto; }
.c-auth-card__icon { display: block; width: 24px; height: 24px; margin-bottom: 16px; color: var(--color-accent); }
.c-auth-card__body { display: flex; flex-direction: column; gap: 20px; --collapse-gap: 20px; margin-top: 24px; }
.c-auth-card__footer { margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--color-border-subtle);
  font-size: 0.875rem; text-align: center; color: var(--color-text-secondary); }
.c-auth-card h1 { margin: 0; font-family: var(--font-display); font-size: 1.5rem; line-height: 2rem; font-weight: 650; }
@media (min-width: 640px) {
  .c-auth-card { padding: 32px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-auth-card);
    background: var(--color-background); }
}
```

```html
<section class="mx-auto w-full max-w-lg py-3 sm:rounded-auth-card sm:border sm:border-border-subtle sm:bg-background
  sm:p-8">
  <div class="sm:mx-auto sm:max-w-100">
    <h1 class="font-display text-2xl font-[650] text-text">Sign in</h1>
    <p class="mt-2 text-sm text-text-secondary">Use your work email to continue.</p>
    <div class="mt-6 space-y-5">…</div>
  </div>
</section>
```

## Fields and submit

- Fields 48px high with 16px text; label 14/500 with a `--color-danger` asterisk (`aria-hidden`) plus `required`;
  8px between label, control and help or error [FRM-01, FRM-02, FRM-05].
- Label action on the right of the label row ("Forgot password?"): 14/500 `--color-accent`, 44px target; keep the
  row at 24px with negative block margins (`min-height: 44px; margin-block: -10px`).
- Show/hide password: a button inside the field's end with visible text "Show" / "Hide" (pt-BR "Mostrar" /
  "Ocultar", es "Mostrar" / "Ocultar") and Eye / EyeOff 16; 44px target; `aria-controls` the input; the visible
  text starts the name (no `aria-pressed`, since the label changes); the input keeps 112px of end padding so text never
  runs under it. Focus stays on the button.
- Submit: 48px, full width, filled, icon + verb + object. While submitting: LoaderCircle spinning in place of the icon,
  gerund label with "…" ("Signing in…"), `aria-disabled="true"` and `aria-busy="true"`, so focus stays on it [ACC-02, BTN-07].
- Rhythm: blocks (alert, fields, button) 20px apart; 28px from the last field to the button.
- `autocomplete` and `type` on every field so password managers and one-time codes work [ACC-04]:

| Field | Attributes |
|---|---|
| Email on sign-in | `type="email" autocomplete="username" autocapitalize="none" spellcheck="false"` |
| Email on sign-up | `type="email" autocomplete="email"` |
| Current password | `type="password" autocomplete="current-password"` |
| New password, confirmation | `type="password" autocomplete="new-password"` |
| Name | `autocomplete="name"` |
| Verification code | `inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*"`; one field, paste accepted |

## Feedback

- Submit-level errors (wrong credentials, service unavailable) appear in an alert at the top of the card body:
  `role="alert"`, `tabindex="-1"`, opened with `reveal()` [MOT-12] and focused after the failed submit [ACC-03]. Technical failures use the danger tone;
  business rules (suspended account, expired invitation) use the warning tone with cause and solution and no "Try
  again" [STA-06, STA-07]. Field errors stay under their fields [FRM-04].
- Wrong credentials never say which field is wrong: "Email or password incorrect" (pt-BR "E-mail ou senha
  incorretos", es "Correo o contraseña incorrectos") + "Check both and try again."
- Success, and each step of a flow, replaces the card's content inside a `heightTransition()` [MOT-12] with a new title and message; focus moves to the new `h1` (`tabindex="-1"`)
  [ACC-05].
- Sign-in goes straight to the app; sign-up continues to the verification code, and a correct code to the app. Success
  cards are for steps that end there, such as recovery.
- Every link needs a page. In a demo or an unfinished product, create the missing ones (terms, privacy, recovery) as short
  pages in the same shell and list them in the report; never leave `href="#"`.
- Recovery is neutral: the same message and the same response for known and unknown emails.

| en | pt-BR | es |
|---|---|---|
| If an account exists for this email, you will receive instructions to create a new password. | Se existir uma conta com este e-mail, você receberá instruções para criar uma nova senha. | Si existe una cuenta con este correo, recibirás instrucciones para crear una nueva contraseña. |

## Screens

| Screen | Fields | Submit (icon) | Notes |
|---|---|---|---|
| Sign in | Email, Password (label action "Forgot password?") | Sign in (LogIn) · "Signing in…" | footer: "No account? Create account" |
| Sign up | Name, Email, Password with a help line stating the rule | Create account (UserPlus) | consent sentence with links above the button; footer: "Already have an account? Sign in" |
| Invitation | Email shown as read-only text, Name, Password | Accept invitation (Check) | invalid or expired invitation: warning card with who to ask for a new one |
| Forgot password | Email | Send link (Send) | success: "Check your email" + neutral message + "Back to sign in" (ArrowLeft) |
| Reset password | New password, Confirm password | Change password (KeyRound) | expired or used link: warning card + "Request new link" |
| Verification code | Code, `maxlength` equal to its length | Verify code (ShieldCheck) | wrong code: field error "Check the code and try again.", value selected; "Resend code" text button, disabled with a visible countdown while resending is not allowed |

| en | pt-BR | es |
|---|---|---|
| Sign in · Signing in… | Entrar · Entrando… | Iniciar sesión · Iniciando sesión… |
| Forgot password? | Esqueceu a senha? | ¿Olvidaste tu contraseña? |
| Send link | Enviar link | Enviar enlace |

## Rules

| ID | Rule | Check |
|---|---|---|
| ACC-01 | Auth shell 46% / rest from 1024px; card 512px (content 400) framed from 640px | B |
| ACC-02 | Fields and button 48px; button full width with icon and loading state | B |
| ACC-03 | The error alert at the top receives focus; recovery shows a neutral message | M |
| ACC-04 | Every access field has the right `type` and `autocomplete` (username, current-password, new-password, one-time-code) | S: attributes present on every input |
| ACC-05 | Success replaces the card content and moves focus to its new title | B: after success, `document.activeElement` is the card's `h1` |
