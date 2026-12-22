# Agent instructions

## Technical rules
- Plain HTML, CSS and JavaScript modules: no build step and no new dependencies.
- Every visible string comes from `locales/en.json` and `locales/pt-BR.json` through `data-i18n`.
- Never rename the `data-testid` attributes: the end-to-end tests use them.

## Design system
- Brand color is green `#15803d`, font Roboto, buttons with a 4px radius.
- Navigation is a top bar, no sidebar.
- Dark mode follows the `data-theme` attribute on `<html>`.
