# Crinevo Skills

Agent Skills by Crinevo Tecnologia: reusable, opinionated skills for Claude and other agents that support the
open [Agent Skills](https://agentskills.io) standard.

[Português (Brasil)](README.pt-BR.md)

| Skill | Version | What it does |
|---|---|---|
| [crinevo-design](plugins/crinevo-design/skills/crinevo-design/SKILL.md) | 1.2.0 | Opinionated, measurable design system for web interfaces: create, audit and restyle UIs |

## crinevo-design

<img src="plugins/crinevo-design/.claude-plugin/icon.png" alt="" width="72" height="72">

A design system for web applications and their marketing pages, written as verifiable rules. Every rule has an
ID, a measurable value (px, ms, contrast ratio) and a way to check it, and the agent runs a final self-audit
against the checklist before it calls a task done.

**Modes**
- **Create** — screens, flows and new project skeletons (app shell with collapsible sidebar, header and footer;
  listings; forms; sheets and dialogs; states; landing and sign-in pages).
- **Audit** — a read-only report with findings by rule ID, evidence, severity and a plan by layer. No file is
  changed.
- **Apply** — restructures an existing UI one layer at a time (tokens → base components → screens), only after
  you approve, preserving behavior, accessibility and translations.

**Highlights**
- Light, dark and system themes; a default slate indigo palette, or one generated from your brand color with
  every contrast pair at WCAG 2.x AA or better.
- Reference implementations for plain CSS custom properties and Tailwind CSS v4.
- Precedence rules: without an explicit request, your project's own design instructions win; with an explicit
  request, the skill wins on visual and layout only and lists every conflict.
- Optional visual validation in a browser of your choice with a read-only layout probe (layout shift, targets,
  contrast, motion, overlay exits, DOM mutations on revalidation).
- The agent talks in your language and writes UI text in your project's language.

### Install

**Claude Code** — add the marketplace once, then install the plugin:

```text
/plugin marketplace add crinevo-tecnologia/skills
/plugin install crinevo-design@crinevo
```

From a shell, run the same two steps:

```bash
claude plugin marketplace add crinevo-tecnologia/skills
```

```bash
claude plugin install crinevo-design@crinevo --scope user
```

Scopes: `user`, `project`, `local`. To update, run `/plugin marketplace update crinevo` in a session, or from a shell:

```bash
claude plugin update crinevo-design@crinevo
```

The new version loads in the next session, or after `/reload-plugins` in a running one. Third-party marketplaces do
not auto-update by default; turn it on in the Marketplaces tab of `/plugin` if you want it.

*For a team on one project* — commit this to the project's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "crinevo": {
      "source": { "source": "github", "repo": "crinevo-tecnologia/skills" },
      "autoUpdate": true
    }
  },
  "enabledPlugins": {
    "crinevo-design@crinevo": true
  }
}
```

The marketplace is registered when each person trusts the project folder. `enabledPlugins` does not install the
plugin by itself: each person runs `claude plugin install crinevo-design@crinevo --scope project` once.

**Claude (claude.ai)** — download `crinevo-design-v<version>.zip` from the
[releases](https://github.com/crinevo-tecnologia/skills/releases), then open *Explore → Plugins → Add* and upload
the zip as a skill. On Team and Enterprise plans an admin must enable skills first.
To update, remove the current version and upload the new zip; replacing a skill in place is not documented.
A skill uploaded on claude.ai was also available in Claude Code signed in to the same account
(as `/crinevo-design:crinevo-design`).

**Codex** — copy the skill folder into a skills directory Codex reads:

```bash
git clone https://github.com/crinevo-tecnologia/skills.git
cp -R skills/plugins/crinevo-design/skills/crinevo-design ~/.agents/skills/
```

Use `.agents/skills/` inside a repository to share it with a project. Invoke it with `$crinevo-design` or let
Codex pick it from the description.

**Other agents** that support Agent Skills — copy `plugins/crinevo-design/skills/crinevo-design` into the
agent's skills folder. The folder is self-contained (license, notice, references, scripts and assets).

### Use

- "Use crinevo-design to create a projects listing page with search, filters and pagination."
- "Audit this screen against crinevo-design and tell me what to fix." (no files are changed)
- "Apply crinevo-design to this app." (the agent scans, lists conflicts and asks before each layer)
- "Generate the crinevo-design palette for brand color #0f766e."

Scripts require Node.js 18 or newer and have no dependencies.

Name "crinevo-design" in the request and the agent loads the skill. It is conservative on purpose: a generic UI request
may not load it, and a project's own design instructions win. To force it:

| Tool | Explicit invocation |
|---|---|
| Claude Code (plugin) | `/crinevo-design:crinevo-design` (type `/crinevo` and pick it from the list) |
| Claude Code (folder copied to `~/.claude/skills/` or `.claude/skills/`) | `/crinevo-design` |
| Codex | `$crinevo-design` |
| Claude (claude.ai) | Ask for it by name: "use the crinevo-design skill to…" |

### Tested vs. should work

| Environment | Status |
|---|---|
| Claude Code (plugin) | Tested: version 1.2.0 passed 11 of 11 cases of `claude plugin eval`, 2 runs each (2026-12-23, Claude Opus). Smaller models were not evaluated |
| Claude (claude.ai upload) | Tested with the 1.0.0 zip: upload accepted, loads on a UI request, stays off on a backend question. The 1.2.0 zip has the same structure |
| Codex | Not yet tested — release pending |
| Other Agent Skills clients | Should work (not tested) |

## Repository layout

```text
.claude-plugin/marketplace.json     Claude Code marketplace
plugins/<plugin>/
  .claude-plugin/plugin.json        plugin manifest (version lives here)
  CHANGELOG.md
  evals/                            evaluation cases for `claude plugin eval` (results stay local)
  skills/<skill>/                   the skill folder (this is what the release zip contains)
tests/                              tests for the scripts
.github/                            CI, release workflow and repository checks
```

## Contributing

Run the checks before opening a pull request:

```bash
node .github/scripts/check-public.mjs --verbose
node --test tests/*.test.mjs
claude plugin validate --strict ./plugins/crinevo-design
```

After changing a recipe, run `node .github/scripts/build-components.mjs`, which regenerates the ready-made components, then
serve the repository root and measure `tests/fixtures/recipes-page.html` as its header says.
The evaluations spend your own usage:

```bash
claude plugin eval ./plugins/crinevo-design --scaffold --allow-tools Bash Write Edit --no-publish
```

Releases are tagged per skill (`crinevo-design-v1.2.0`); the release workflow attaches one zip per skill.

## License

[Apache License 2.0](LICENSE). See [NOTICE](NOTICE). The recommended typefaces (Inter and Sora) are licensed under
the SIL Open Font License 1.1 and are not included.
