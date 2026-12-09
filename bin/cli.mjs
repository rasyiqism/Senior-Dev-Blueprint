#!/usr/bin/env node

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_NAME = 'senior-dev-blueprint';
const PAYLOAD = ['SKILL.md', 'README.md', 'LICENSE', 'references', 'assets', 'scripts', 'evals'];

const pkg = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf-8'));

const HELP = `Senior Dev Blueprint v${pkg.version}

Full-stack engineering blueprint skill for AI coding agents.

Usage:
  npx ${pkg.name} [install] [target]   Install into a workspace (default: current directory)
  npx ${pkg.name} install --global     Install for every agent on this machine
  npx ${pkg.name} path                 Print the package location
  npx ${pkg.name} --version            Print the version
  npx ${pkg.name} --help               Show this help

Workspace targets:
  <target>/.agents/skills/${SKILL_NAME}     universal agentskills.io standard
  <target>/.claude/skills/${SKILL_NAME}
  <target>/.cursor/skills/${SKILL_NAME}
  <target>/.gemini/skills/${SKILL_NAME}
  <target>/.codex/skills/${SKILL_NAME}

Global targets:
  ~/.agents/skills/${SKILL_NAME}
  ~/.gemini/config/skills/${SKILL_NAME}
  ~/.claude/skills/${SKILL_NAME}
  ~/.cursor/skills/${SKILL_NAME}
  ~/.codex/skills/${SKILL_NAME}

The installer copies the skill files so agents keep working even if node_modules is removed.
Re-run it after upgrading the package.`;

const WORKSPACE_DIRS = [
  ['.agents', 'skills'],
  ['.claude', 'skills'],
  ['.cursor', 'skills'],
  ['.gemini', 'skills'],
  ['.codex', 'skills']
];

const GLOBAL_DIRS = [
  ['.agents', 'skills'],
  ['.gemini', 'config', 'skills'],
  ['.claude', 'skills'],
  ['.cursor', 'skills'],
  ['.codex', 'skills']
];

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function copySkill(destination) {
  if (!fs.existsSync(path.join(PKG_ROOT, 'SKILL.md'))) {
    fail(`SKILL.md not found in package root: ${PKG_ROOT}`);
  }

  const parent = path.dirname(destination);
  fs.mkdirSync(parent, { recursive: true });

  // Replace stale copies or symlinks from earlier installers so updates are clean.
  fs.rmSync(destination, { recursive: true, force: true });
  fs.mkdirSync(destination, { recursive: true });

  for (const item of PAYLOAD) {
    const source = path.join(PKG_ROOT, item);
    if (!fs.existsSync(source)) continue;
    fs.cpSync(source, path.join(destination, item), { recursive: true, force: true });
  }
}

function install(targets, label) {
  console.log(`⚡ Installing ${SKILL_NAME} v${pkg.version} (${label})`);
  for (const [base, ...segments] of targets) {
    const destination = path.join(base, ...segments, SKILL_NAME);
    copySkill(destination);
    console.log(`  ✓ ${destination}`);
  }
  console.log(`\n🎉 Installed into ${targets.length} agent location(s).`);
  console.log('Restart your agent session if the skill is not detected immediately.');
}

function installWorkspace(target) {
  const resolved = path.resolve(target);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    fail(`Target directory does not exist: ${resolved}`);
  }
  install(WORKSPACE_DIRS.map(([dir, sub]) => [path.join(resolved, dir), sub]), resolved);
}

function installGlobal() {
  install(GLOBAL_DIRS.map(([dir, ...rest]) => [path.join(os.homedir(), dir), ...rest]), 'global');
}

const rawArgs = process.argv.slice(2);
const flags = rawArgs.filter(arg => arg.startsWith('-'));
const positional = rawArgs.filter(arg => !arg.startsWith('-'));

if (flags.includes('--help') || flags.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}

if (flags.includes('--version') || flags.includes('-v')) {
  console.log(pkg.version);
  process.exit(0);
}

const command = positional[0] === 'install' ? 'install' : positional[0] === 'path' ? 'path' : 'install';
const args = positional[0] === 'install' || positional[0] === 'path' ? positional.slice(1) : positional;

if (command === 'path') {
  console.log(PKG_ROOT);
  process.exit(0);
}

if (flags.includes('--global') || flags.includes('-g')) {
  installGlobal();
  process.exit(0);
}

installWorkspace(args[0] ?? '.');
