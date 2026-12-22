import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { scanProject } from '../plugins/crinevo-design/skills/crinevo-design/scripts/scan-project.mjs';

const fixture = fileURLToPath(new URL('./fixtures/other-design-project', import.meta.url));

test('scan finds stack, design instructions, tokens and raw colors', () => {
  const report = scanProject(fixture);
  assert.ok(report.dependencies.framework.some((d) => d.startsWith('react@')));
  assert.ok(report.dependencies.styling.some((d) => d.startsWith('tailwindcss@')));
  assert.equal(report.instructions[0].path, 'AGENTS.md');
  assert.ok(report.instructions[0].designMentions >= 3);
  assert.ok(report.tokenFiles.some((t) => t.path === 'src/app.css'));
  assert.ok(report.themeSignals.includes('data-theme attribute'));
  assert.ok(report.rawColors.total >= 2);
  assert.match(report.precedence, /own design/);
});

test('scan of a folder without design signals lets the skill apply in full', () => {
  const report = scanProject(fileURLToPath(new URL('./fixtures/empty-project', import.meta.url)));
  assert.match(report.precedence, /applies in full/);
});

test('raw colors in plain CSS are counted; variables, ids and url() references are not', () => {
  const report = scanProject(fileURLToPath(new URL('./fixtures/own-variables-project', import.meta.url)));
  assert.deepEqual(report.rawColors.top, [{ path: 'app.css', literals: 3, paletteClasses: 0 }]);
});

test('a project with its own color variables and no instructions is not treated as a blank page', () => {
  const report = scanProject(fileURLToPath(new URL('./fixtures/own-variables-project', import.meta.url)));
  assert.equal(report.tokenFiles[0].path, 'app.css');
  assert.doesNotMatch(report.precedence, /applies in full\.$/);
  assert.match(report.precedence, /ask the user/);
});
