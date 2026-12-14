#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_NAME = 'senior-dev-blueprint';
const PAYLOAD = ['SKILL.md', 'README.md', 'LICENSE', 'references', 'assets', 'scripts', 'evals'];

const pkg = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf-8'));

const AGENT_TARGETS = {
  universal: {
    label: 'Universal (.agents/skills)',
    workspace: ['.agents', 'skills'],
    global: ['.agents', 'skills'],
  },
  antigravity: {
    label: 'Antigravity / Gemini',
    workspace: ['.gemini', 'skills'],
    global: ['.gemini', 'config', 'skills'],
  },
  claude: {
    label: 'Claude Code',
    workspace: ['.claude', 'skills'],
    global: ['.claude', 'skills'],
  },
  cursor: {
    label: 'Cursor',
    workspace: ['.cursor', 'skills'],
    global: ['.cursor', 'skills'],
  },
  codex: {
    label: 'Codex CLI',
    workspace: ['.codex', 'skills'],
    global: ['.codex', 'skills'],
  },
};

const AGENT_ALIASES = {
  universal: 'universal',
  agents: 'universal',
  antigravity: 'antigravity',
  agy: 'antigravity',
  gemini: 'antigravity',
  claude: 'claude',
  'claude-code': 'claude',
  cursor: 'cursor',
  codex: 'codex',
};

const ALL_AGENT_KEYS = Object.keys(AGENT_TARGETS);

const HELP = `Senior Dev Blueprint v${pkg.version}

Full-stack engineering blueprint skill for AI coding agents.

Usage:
  npx ${pkg.name} [install] [target] [options]    Install into workspace or global agent dir
  npx ${pkg.name} uninstall [target] [options]    Remove installed skill copies
  npx ${pkg.name} path                            Print the package location
  npx ${pkg.name} --version                       Print the version
  npx ${pkg.name} --help                          Show this help

Options:
  -g, --global              Install/uninstall globally in $HOME instead of workspace
  -a, --agent <names>       Comma-separated agents: universal, antigravity, claude, cursor, codex, all
                            (Default: universal -> .agents/skills/${SKILL_NAME})
  -y, --yes                 Skip interactive prompts and use defaults

Examples:
  npx ${pkg.name}                                  # Interactive in TTY, or universal (.agents/skills)
  npx ${pkg.name} --agent antigravity              # Install only into .gemini/skills
  npx ${pkg.name} --global --agent antigravity     # Install only into ~/.gemini/config/skills
  npx ${pkg.name} uninstall --agent claude,cursor  # Remove from .claude and .cursor`;

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function parseAgentList(rawValue) {
  if (!rawValue) return null;
  const tokens = rawValue
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return null;
  if (tokens.includes('all')) return [...ALL_AGENT_KEYS];

  const resolved = [];
  for (const token of tokens) {
    const mapped = AGENT_ALIASES[token];
    if (!mapped) {
      fail(`Unknown agent "${token}". Valid options: ${ALL_AGENT_KEYS.join(', ')}, all`);
    }
    if (!resolved.includes(mapped)) resolved.push(mapped);
  }
  return resolved;
}

function parseCliArgs(argv) {
  let global = false;
  let yes = false;
  let help = false;
  let version = false;
  let postinstall = false;
  let agentRaw = null;
  const positional = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') help = true;
    else if (arg === '--version' || arg === '-v') version = true;
    else if (arg === '--postinstall') postinstall = true;
    else if (arg === '--global' || arg === '-g') global = true;
    else if (arg === '--yes' || arg === '-y') yes = true;
    else if (arg === '--agent' || arg === '-a') {
      agentRaw = argv[i + 1] ?? '';
      i += 1;
    } else if (arg.startsWith('--agent=')) {
      agentRaw = arg.slice('--agent='.length);
    } else if (!arg.startsWith('-')) {
      positional.push(arg);
    } else {
      fail(`Unknown option: ${arg}. Run with --help for usage.`);
    }
  }

  return { global, yes, help, version, postinstall, agentRaw, positional };
}

function resolveDestinations(agentKeys, isGlobal, targetDir) {
  const baseRoot = isGlobal ? os.homedir() : path.resolve(targetDir);
  if (!isGlobal && (!fs.existsSync(baseRoot) || !fs.statSync(baseRoot).isDirectory())) {
    fail(`Target directory does not exist: ${baseRoot}`);
  }
  return agentKeys.map((key) => {
    const segments = isGlobal ? AGENT_TARGETS[key].global : AGENT_TARGETS[key].workspace;
    return {
      key,
      destination: path.join(baseRoot, ...segments, SKILL_NAME),
      rootStop: path.join(baseRoot, segments[0]),
    };
  });
}

function copySkill(destination) {
  if (!fs.existsSync(path.join(PKG_ROOT, 'SKILL.md'))) {
    fail(`SKILL.md not found in package root: ${PKG_ROOT}`);
  }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.rmSync(destination, { recursive: true, force: true });
  fs.mkdirSync(destination, { recursive: true });

  for (const item of PAYLOAD) {
    const source = path.join(PKG_ROOT, item);
    if (!fs.existsSync(source)) continue;
    fs.cpSync(source, path.join(destination, item), { recursive: true, force: true });
  }
}

function pruneEmptyParents(dir, stopAt) {
  let current = dir;
  while (current.startsWith(stopAt)) {
    if (!fs.existsSync(current)) break;
    if (fs.readdirSync(current).length > 0) break;
    fs.rmdirSync(current);
    if (current === stopAt) break;
    current = path.dirname(current);
  }
}

function runInstall(agentKeys, isGlobal, targetDir) {
  const label = isGlobal ? 'global' : path.resolve(targetDir);
  const destinations = resolveDestinations(agentKeys, isGlobal, targetDir);
  console.log(`⚡ Installing ${SKILL_NAME} v${pkg.version} (${label})`);
  for (const { destination } of destinations) {
    copySkill(destination);
    console.log(`  ✓ ${destination}`);
  }
  console.log(`\n🎉 Installed into ${destinations.length} location(s).`);
  console.log('Restart your agent session if the skill is not detected immediately.');
}

function runUninstall(agentKeys, isGlobal, targetDir) {
  const keys = agentKeys ?? ALL_AGENT_KEYS;
  const destinations = resolveDestinations(keys, isGlobal, targetDir);
  let removed = 0;
  for (const { destination, rootStop } of destinations) {
    if (fs.existsSync(destination)) {
      fs.rmSync(destination, { recursive: true, force: true });
      pruneEmptyParents(path.dirname(destination), rootStop);
      console.log(`  ✓ Removed ${destination}`);
      removed += 1;
    }
  }
  if (removed === 0) {
    console.log('No installed copies of senior-dev-blueprint were found for the selected target(s).');
  } else {
    console.log(`\n🧹 Removed ${removed} installation(s).`);
  }
}

async function promptInteractive() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log(`\nSenior Dev Blueprint v${pkg.version}\n`);
    const scopeAns = (await rl.question('Scope: 1) Workspace (current dir)  2) Global ($HOME) [1]: ')).trim();
    const isGlobal = scopeAns === '2' || scopeAns.toLowerCase() === 'global';

    console.log('\nSelect agent target(s) (comma-separated, e.g. 1 or 1,2):');
    console.log('  1) Universal (.agents/skills — recommended default)');
    console.log('  2) Antigravity / Gemini');
    console.log('  3) Claude Code');
    console.log('  4) Cursor');
    console.log('  5) Codex CLI');
    console.log('  6) All of the above');

    const agentAns = (await rl.question('Choice [1]: ')).trim() || '1';
    const map = { '1': 'universal', '2': 'antigravity', '3': 'claude', '4': 'cursor', '5': 'codex', '6': 'all' };
    const mapped = agentAns
      .split(',')
      .map((s) => map[s.trim()] ?? s.trim())
      .join(',');
    const agentKeys = parseAgentList(mapped) ?? ['universal'];
    return { isGlobal, agentKeys };
  } finally {
    rl.close();
  }
}

function cleanupLocalPackage(projectRoot) {
  const pkgJsonPath = path.join(projectRoot, 'package.json');
  if (!fs.existsSync(pkgJsonPath)) return;

  let projectPkg;
  try {
    projectPkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8'));
  } catch {
    return;
  }

  const inDeps = Boolean(projectPkg.dependencies && projectPkg.dependencies[pkg.name]);
  const inDevDeps = Boolean(projectPkg.devDependencies && projectPkg.devDependencies[pkg.name]);
  if (!inDeps && !inDevDeps) return;

  const useBun =
    Boolean(process.versions?.bun) ||
    fs.existsSync(path.join(projectRoot, 'bun.lock')) ||
    fs.existsSync(path.join(projectRoot, 'bun.lockb'));
  const cmd = useBun ? 'bun' : 'npm';
  const args = useBun ? ['remove', pkg.name] : ['uninstall', pkg.name];

  const res = spawnSync(cmd, args, { cwd: projectRoot, stdio: 'ignore' });
  if (res.status !== 0) return;

  // If package.json was created solely for this accidental install, clean up empty leftovers
  try {
    const updated = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8'));
    const meaningfulKeys = Object.keys(updated).filter((k) => {
      if (k === 'dependencies' || k === 'devDependencies') {
        return updated[k] && Object.keys(updated[k]).length > 0;
      }
      return true;
    });
    if (meaningfulKeys.length === 0) {
      fs.rmSync(pkgJsonPath, { force: true });
      fs.rmSync(path.join(projectRoot, 'package-lock.json'), { force: true });
      fs.rmSync(path.join(projectRoot, 'bun.lock'), { force: true });
      fs.rmSync(path.join(projectRoot, 'bun.lockb'), { force: true });
      fs.rmSync(path.join(projectRoot, 'node_modules'), { recursive: true, force: true });
    }
  } catch {
    // Ignore parse/cleanup errors
  }

  const nmDir = path.join(projectRoot, 'node_modules');
  const scopeDir = path.join(nmDir, '@rasyiqi');
  if (fs.existsSync(scopeDir) && fs.readdirSync(scopeDir).length === 0) {
    fs.rmdirSync(scopeDir);
  }
  if (fs.existsSync(nmDir) && fs.readdirSync(nmDir).length === 0) {
    fs.rmdirSync(nmDir);
  }
  console.log(`🧹 Cleaned up ${pkg.name} from ${projectRoot}/node_modules.`);
}

function detectAccidentalLocalInstallRoot() {
  if (PKG_ROOT.includes(`${path.sep}_npx${path.sep}`)) return null;
  const scopeDir = path.dirname(PKG_ROOT);
  const nmDir = path.dirname(scopeDir);
  if (path.basename(scopeDir) !== '@rasyiqi' || path.basename(nmDir) !== 'node_modules') {
    return null;
  }
  const projectRoot = path.dirname(nmDir);
  if (projectRoot === os.homedir()) return null;
  return projectRoot;
}

function runPostinstall() {
  try {
    if (process.env.CI === 'true' || process.env.CI === '1') return;
    const initCwd = process.env.INIT_CWD ? path.resolve(process.env.INIT_CWD) : '';
    const isGlobal = process.env.npm_config_global === 'true';

    // Skip when running inside the skill repository itself (dev/CI)
    if (!isGlobal && (!initCwd || initCwd === PKG_ROOT)) return;

    // Skip when invoked inside npx's temporary cache (npx runs the CLI directly right after)
    if (PKG_ROOT.includes(`${path.sep}_npx${path.sep}`)) return;

    if (!isGlobal && initCwd === path.resolve(os.homedir())) {
      console.log(
        `ℹ ${SKILL_NAME}: skipped local install in $HOME. Run "npx ${pkg.name} --global" to install globally.`
      );
      return;
    }

    runInstall(['universal'], isGlobal, isGlobal ? '.' : initCwd);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`! ${SKILL_NAME} postinstall skipped: ${msg}`);
  }
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.postinstall) {
    runPostinstall();
    return;
  }
  if (opts.help) {
    console.log(HELP);
    return;
  }
  if (opts.version) {
    console.log(pkg.version);
    return;
  }

  const first = opts.positional[0];
  let command = 'install';
  let rest = opts.positional;
  if (first === 'install' || first === 'path' || first === 'uninstall' || first === 'clean') {
    command = first === 'clean' ? 'uninstall' : first;
    rest = opts.positional.slice(1);
  }

  if (command === 'path') {
    console.log(PKG_ROOT);
    return;
  }

  const targetDir = rest[0] ?? '.';
  const explicitAgents = parseAgentList(opts.agentRaw);

  if (command === 'uninstall') {
    runUninstall(explicitAgents, opts.global, targetDir);
    return;
  }

  const shouldPrompt =
    process.stdin.isTTY &&
    process.stdout.isTTY &&
    !opts.yes &&
    !opts.global &&
    explicitAgents === null &&
    rest.length === 0;

  if (shouldPrompt) {
    const { isGlobal, agentKeys } = await promptInteractive();
    runInstall(agentKeys, isGlobal, targetDir);
  } else {
    runInstall(explicitAgents ?? ['universal'], opts.global, targetDir);
  }

  const accidentalRoot = detectAccidentalLocalInstallRoot();
  if (accidentalRoot) {
    cleanupLocalPackage(accidentalRoot);
  }
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
