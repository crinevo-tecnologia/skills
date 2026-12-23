// Runs the scripts as a user would: from the skill folder and through a symlinked copy of it, which is how
// several skill installers (and hand-made setups) expose a skill to more than one agent.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SKILL = fileURLToPath(new URL('../plugins/crinevo-design/skills/crinevo-design', import.meta.url));
const FIXTURE = fileURLToPath(new URL('./fixtures/other-design-project', import.meta.url));
const TOKENS = join(SKILL, 'assets', 'tokens.css');
const dir = mkdtempSync(join(tmpdir(), 'skill-cli-'));
const LINK = join(dir, 'linked-skill');
symlinkSync(SKILL, LINK, 'dir');
after(() => rmSync(dir, { recursive: true, force: true }));

const run = (root, script, ...args) => spawnSync(process.execPath, [join(root, 'scripts', script), ...args], { encoding: 'utf8' });
const css = (name, text) => {
  const file = join(dir, name);
  writeFileSync(file, text);
  return file;
};

for (const [label, root] of [['direct path', SKILL], ['symlink', LINK]]) {
  test(`scripts print their report through a ${label}`, () => {
    for (const [script, args, expected] of [
      ['generate-palette.mjs', ['--brand', '#0f766e'], /all pairs pass/],
      ['check-contrast.mjs', [TOKENS, '--strict'], /pairs pass/],
      ['scan-project.mjs', [FIXTURE], /## Precedence/],
    ]) {
      const result = run(root, script, ...args);
      assert.equal(result.status, 0, `${script}: ${result.stderr}`);
      assert.match(result.stdout, expected, script);
    }
  });

  test(`scripts exit with 2 on invalid input through a ${label}`, () => {
    assert.equal(run(root, 'generate-palette.mjs', '--brand', 'nope').status, 2);
    assert.equal(run(root, 'check-contrast.mjs').status, 2);
    assert.equal(run(root, 'scan-project.mjs', join(dir, 'missing')).status, 2);
  });
}

test('check-contrast never reports success when it checked nothing', () => {
  const none = run(SKILL, 'check-contrast.mjs', css('none.css', ':root { --gap: 4px; }'));
  assert.equal(none.status, 2);
  assert.doesNotMatch(none.stdout, /pairs pass/);
  const triplets = run(SKILL, 'check-contrast.mjs', css('hsl.css', ':root { --color-text: 222 47% 11%; --color-background: 0 0% 100%; }'));
  assert.equal(triplets.status, 2);
});

test('check-contrast --strict needs a dark theme that declares every role', () => {
  const light = ':root { --color-text: #111; --color-background: #fff; }';
  const noDark = run(SKILL, 'check-contrast.mjs', css('light.css', light), '--strict');
  assert.equal(noDark.status, 1);
  assert.match(noDark.stdout, /No dark theme/);
  const partial = run(SKILL, 'check-contrast.mjs', css('partial.css', `${light} .dark { --color-background: #000; }`));
  assert.match(partial.stdout, /Inherited from the light theme: text\b/);
});

test('check-contrast reads dark themes set by a data attribute', () => {
  const file = css('data.css', ':root { --color-text: #111; --color-background: #fff; } [data-theme="dark"] { --color-text: #222; --color-background: #000; }');
  const result = run(SKILL, 'check-contrast.mjs', file);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /## dark/);
});

test('check-screen finds a recipe that was left out and lists what must animate [MOT-12]', () => {
  const page = (styles) => css('page.html', `<style>${styles}</style>\n<input class="c-input">\n<script>panel.hidden = true;</script>`);
  const partial = run(SKILL, 'check-screen.mjs', page('.c-input[type="search"] { padding: 0; }'));
  assert.equal(partial.status, 1);
  assert.match(partial.stdout, /- \.c-input /);
  const whole = run(LINK, 'check-screen.mjs', page('.c-input { height: 48px; }'));
  assert.equal(whole.status, 0, whole.stdout);
  assert.match(whole.stdout, /hidden: <script>panel\.hidden = true/);
  assert.equal(run(SKILL, 'check-screen.mjs', join(dir, 'missing.html')).status, 2);
});

test('the ready-made components are the recipes of the references', () => {
  const script = fileURLToPath(new URL('../.github/scripts/build-components.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [script, '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});
