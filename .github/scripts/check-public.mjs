#!/usr/bin/env node
// check-public.mjs — repository checks that run in CI and before every release.
// 1. Hygiene: no private names, business-domain terms, personal paths or secrets in public files.
//    Private terms are stored only as SHA-256 hashes so this file does not disclose them. Maintainers
//    can add plain-text terms locally in .local/forbidden-terms.txt (git-ignored), one per line.
// 2. Structure: marketplace and plugin manifests, SKILL.md frontmatter, line budgets, tables of
//    contents, links between SKILL.md and its references/scripts/assets, consistent versions.
// Pure Node.js 18+, no dependencies. Usage: node .github/scripts/check-public.mjs [--verbose]

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.includes('--verbose');
const errors = [];
const warnings = [];
const fail = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

const FORBIDDEN_SHA256 = new Set([
  'decac5cf27611b5fd14b86b6eae3eadc6d45ceee6e28444cfb0c977c170deff8',
  'd1aaa1836751b2e4942ed8c537ab97829a1266cfad19ce973c0289d185b69dcb',
  'ec8202b6f9fb16f9e26b66367afa4e037752f3c09a18cefab426165e06a424b1',
  'ee9177a437878506c212268ea0be1c5529c1873f1bbfb97ed4ebbf1c0d519263',
  'eefd1a418fd47f65c9bc1a2dc3f8eafd8d04bb78a3e622a77f2ec5b614b7843e',
  '1f38545d4e383b8d92be31bd39253f60e050dbbc32f05b2f68da9fbc8e8dede4',
  '47f01fd3397200a3279f620653d7bb91636a9b2d306bd65e5a1bb4c99c1e5634',
  '349543c18201758b4142bc2140a10587cc99ed9eb43d3407c53733d948085abf',
]);
const PATTERNS = [
  [/\/Users\/[A-Za-z0-9._-]+\//, 'absolute macOS user path'],
  [/\/home\/[A-Za-z0-9._-]+\//, 'absolute Linux home path'],
  [/[A-Za-z]:\\Users\\/, 'absolute Windows user path'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/\b(sk-ant-|sk-proj-|ghp_|github_pat_|xox[bpa]-)[A-Za-z0-9_-]{10,}/, 'token-like secret'],
];
const SKIP_DIRS = new Set(['.git', 'node_modules', 'results', '.local', 'dist']);
const TEXT_EXT = new Set(['.md', '.mjs', '.js', '.cjs', '.ts', '.json', '.yml', '.yaml', '.css', '.html', '.txt', '']);

function listFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out;
}

const normalize = (text) => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const sha = (text) => createHash('sha256').update(text).digest('hex');

function localTerms() {
  const file = join(ROOT, '.local', 'forbidden-terms.txt');
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').map((t) => normalize(t.trim())).filter(Boolean);
}

function checkHygiene(files) {
  const plain = localTerms();
  const self = fileURLToPath(import.meta.url);
  for (const file of files) {
    const rel = relative(ROOT, file);
    if (!TEXT_EXT.has(extname(file)) || statSync(file).size > 2 * 1024 * 1024) continue;
    const text = readFileSync(file, 'utf8');
    if (file !== self) {
      for (const [pattern, label] of PATTERNS) {
        const m = text.match(pattern);
        if (m) fail(`${rel}: ${label} found ("${m[0].slice(0, 30)}…")`);
      }
    }
    const tokens = normalize(text).split(/[^a-z0-9]+/).filter(Boolean);
    const seen = new Set();
    for (let i = 0; i < tokens.length; i += 1) {
      for (const candidate of [tokens[i], i + 1 < tokens.length ? `${tokens[i]} ${tokens[i + 1]}` : null]) {
        if (!candidate || seen.has(candidate)) continue;
        seen.add(candidate);
        if (FORBIDDEN_SHA256.has(sha(candidate))) fail(`${rel}: forbidden private or business-domain term (token #${i + 1})`);
      }
    }
    const lower = normalize(text);
    for (const term of plain) if (lower.includes(term)) fail(`${rel}: local forbidden term "${term}"`);
  }
}

// ---------- Structure ----------

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    fail(`${relative(ROOT, file)}: invalid JSON (${error.message})`);
    return null;
  }
}

/** Minimal YAML frontmatter parser for the subset used in SKILL.md (scalars, >- / | blocks, one-level maps). */
function parseFrontmatter(text, rel) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) {
    fail(`${rel}: missing YAML frontmatter`);
    return {};
  }
  const lines = m[1].split('\n');
  const data = {};
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) {
      fail(`${rel}: cannot parse frontmatter line "${line}"`);
      continue;
    }
    const [, key, rest] = kv;
    if (/^[>|][-+]?$/.test(rest)) {
      const block = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || !lines[i + 1].trim())) block.push(lines[(i += 1)].trim());
      data[key] = rest.startsWith('>') ? block.join(' ').replace(/\s+/g, ' ').trim() : block.join('\n');
    } else if (rest === '') {
      const map = {};
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) {
        const sub = lines[(i += 1)].trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (sub) map[sub[1]] = sub[2].replace(/^["']|["']$/g, '');
      }
      data[key] = map;
    } else data[key] = rest.replace(/^["']|["']$/g, '');
  }
  return data;
}

function checkSkill(skillDir, pluginVersion) {
  const rel = relative(ROOT, skillDir);
  const skillFile = join(skillDir, 'SKILL.md');
  if (!existsSync(skillFile)) {
    fail(`${rel}: SKILL.md missing`);
    return;
  }
  const text = readFileSync(skillFile, 'utf8');
  const fm = parseFrontmatter(text, `${rel}/SKILL.md`);
  const allowed = new Set(['name', 'description', 'license', 'compatibility', 'metadata']);
  for (const key of Object.keys(fm)) if (!allowed.has(key)) fail(`${rel}/SKILL.md: frontmatter key "${key}" is not allowed`);
  const name = fm.name ?? '';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) fail(`${rel}/SKILL.md: invalid name "${name}"`);
  if (name !== basename(skillDir)) fail(`${rel}/SKILL.md: name "${name}" differs from folder "${basename(skillDir)}"`);
  const description = fm.description ?? '';
  if (!description || description.length > 1024) fail(`${rel}/SKILL.md: description must have 1–1024 characters (has ${description.length})`);
  if (fm.compatibility && fm.compatibility.length > 500) fail(`${rel}/SKILL.md: compatibility over 500 characters`);
  if (fm.metadata && typeof fm.metadata !== 'object') fail(`${rel}/SKILL.md: metadata must be a map`);
  if (pluginVersion && fm.metadata?.version && fm.metadata.version !== pluginVersion) {
    fail(`${rel}/SKILL.md: metadata.version ${fm.metadata.version} differs from plugin.json ${pluginVersion}`);
  }
  const lineCount = text.split('\n').length;
  if (lineCount >= 500) fail(`${rel}/SKILL.md: ${lineCount} lines (must stay under 500)`);
  if (VERBOSE) console.log(`${rel}/SKILL.md: ${lineCount} lines, description ${description.length} chars`);

  const linked = new Set([...text.matchAll(/\((?:\.\/)?((?:references|scripts|assets|agents)\/[^)#\s]+)\)/g)].map((m) => m[1]));
  for (const link of linked) if (!existsSync(join(skillDir, link))) fail(`${rel}/SKILL.md: broken link ${link}`);
  const refDir = join(skillDir, 'references');
  if (existsSync(refDir)) {
    for (const file of readdirSync(refDir)) {
      const full = join(refDir, file);
      if (statSync(full).isDirectory()) {
        fail(`${rel}/references/${file}: references must be one level deep`);
        continue;
      }
      if (!file.endsWith('.md')) continue;
      if (!linked.has(`references/${file}`)) fail(`${rel}/references/${file}: not linked from SKILL.md`);
      for (const [, target] of readFileSync(full, 'utf8').matchAll(/\]\(([^)#\s:]+)(?:#[^)]*)?\)/g)) {
        if (!existsSync(join(refDir, target))) fail(`${rel}/references/${file}: broken link ${target}`);
      }
      const lines = readFileSync(full, 'utf8').split('\n').length;
      if (lines > 400) fail(`${rel}/references/${file}: ${lines} lines (ceiling 400)`);
      if (lines > 100 && !/^## Contents\b/m.test(readFileSync(full, 'utf8'))) fail(`${rel}/references/${file}: over 100 lines without "## Contents"`);
      if (VERBOSE) console.log(`${rel}/references/${file}: ${lines} lines`);
    }
  }
  for (const required of ['LICENSE.txt', 'NOTICE.txt']) if (!existsSync(join(skillDir, required))) fail(`${rel}: ${required} missing (the release zip must be self-contained)`);
  checkRuleIds(skillDir, rel);
}

// Every rule ID cited anywhere in the skill must be defined in references/checklist.md, and every defined ID cited.
function checkRuleIds(skillDir, rel) {
  const checklist = join(skillDir, 'references', 'checklist.md');
  if (!existsSync(checklist)) return;
  const defined = new Map();
  for (const [, id] of readFileSync(checklist, 'utf8').matchAll(/^\| ([A-Z][A-Z0-9]*-\d+) \|/gm)) {
    if (defined.has(id)) fail(`${rel}/references/checklist.md: rule ${id} defined twice`);
    defined.set(id, 0);
  }
  if (defined.size === 0) return;
  const prefixes = [...new Set([...defined.keys()].map((id) => id.split('-')[0]))].join('|');
  const cite = new RegExp(`\\b(?:${prefixes})-\\d+\\b`, 'g');
  const sources = [join(skillDir, 'SKILL.md'), ...readdirSync(join(skillDir, 'references'))
    .filter((f) => f.endsWith('.md') && f !== 'checklist.md').map((f) => join(skillDir, 'references', f))];
  for (const file of sources) {
    for (const [id] of readFileSync(file, 'utf8').matchAll(cite)) {
      if (defined.has(id)) defined.set(id, defined.get(id) + 1);
      else fail(`${relative(ROOT, file)}: cites rule ${id}, which references/checklist.md does not define`);
    }
  }
  for (const [id, count] of defined) if (count === 0) warn(`${rel}/references/checklist.md: rule ${id} is not cited by any reference`);
  if (VERBOSE) console.log(`${rel}: ${defined.size} rule IDs, all cross-checked`);
}

function checkStructure() {
  const marketplaceFile = join(ROOT, '.claude-plugin', 'marketplace.json');
  if (!existsSync(marketplaceFile)) {
    fail('.claude-plugin/marketplace.json missing');
    return;
  }
  const marketplace = readJson(marketplaceFile);
  if (!marketplace) return;
  if (!marketplace.name || !/^[a-z0-9][a-z0-9._-]*$/.test(marketplace.name)) fail('marketplace.json: invalid or missing name');
  if (!marketplace.owner?.name) fail('marketplace.json: owner.name missing');
  if (!Array.isArray(marketplace.plugins) || !marketplace.plugins.length) fail('marketplace.json: plugins must be a non-empty array');
  const listed = new Set();
  for (const entry of marketplace.plugins ?? []) {
    if (!entry.name || !entry.source) {
      fail('marketplace.json: every plugin needs name and source');
      continue;
    }
    if (/^(claude|anthropic|anthropics|cc-plugin)-/.test(entry.name)) fail(`marketplace.json: reserved plugin name prefix in ${entry.name}`);
    listed.add(entry.name);
    const pluginDir = resolve(ROOT, entry.source);
    const manifest = join(pluginDir, '.claude-plugin', 'plugin.json');
    if (!existsSync(manifest)) {
      fail(`${entry.source}: .claude-plugin/plugin.json missing`);
      continue;
    }
    const plugin = readJson(manifest);
    if (!plugin) continue;
    if (plugin.name !== entry.name) fail(`${entry.source}: plugin.json name "${plugin.name}" differs from marketplace entry "${entry.name}"`);
    if (plugin.version && !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(plugin.version)) fail(`${entry.source}: version "${plugin.version}" is not semver`);
    if (entry.version && plugin.version && entry.version !== plugin.version) fail(`${entry.source}: marketplace version ${entry.version} differs from plugin.json ${plugin.version}`);
    const skillsDir = join(pluginDir, 'skills');
    if (!existsSync(skillsDir)) fail(`${entry.source}: skills/ missing`);
    else for (const skill of readdirSync(skillsDir)) if (statSync(join(skillsDir, skill)).isDirectory()) checkSkill(join(skillsDir, skill), plugin.version);
  }
  const pluginsRoot = join(ROOT, 'plugins');
  if (existsSync(pluginsRoot)) {
    for (const dir of readdirSync(pluginsRoot)) if (!listed.has(dir)) warn(`plugins/${dir} is not listed in marketplace.json`);
  }
}

const files = listFiles(ROOT);
checkHygiene(files);
checkStructure();
for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log(`check-public: ${files.length} files checked, no problems.`);
