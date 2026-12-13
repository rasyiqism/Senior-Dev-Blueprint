import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = path.resolve(__dirname, '..');
const SKILL_MD_PATH = path.join(ROOT_DIR, 'SKILL.md');
const REFERENCES_DIR = path.join(ROOT_DIR, 'references');
const EVALS_PATH = path.join(ROOT_DIR, 'evals', 'evals.json');

interface ValidationReport {
  errors: string[];
  warnings: string[];
  passed: string[];
}

const report: ValidationReport = {
  errors: [],
  warnings: [],
  passed: []
};

console.log('🔍 Running Rasyiqi Skill Integrity & Specification Validator...\n');

/** GitHub-style heading slug, used to validate in-document anchors. */
function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s/g, '-');
}

function markdownHeadings(filePath: string): Set<string> {
  const content = fs.readFileSync(filePath, 'utf-8');
  const slugs = new Set<string>();
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (match) slugs.add(slugify(match[1]));
  }
  return slugs;
}

// 1. Verify SKILL.md and YAML Frontmatter
let skillVersion: string | null = null;
let skillName: string | null = null;

if (!fs.existsSync(SKILL_MD_PATH)) {
  report.errors.push('SKILL.md file is missing in root directory.');
} else {
  const content = fs.readFileSync(SKILL_MD_PATH, 'utf-8');
  const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);

  if (!frontmatterMatch) {
    report.errors.push('SKILL.md is missing YAML frontmatter enclosed in --- delimiters.');
  } else {
    report.passed.push('YAML frontmatter detected in SKILL.md.');
    const yamlBlock = frontmatterMatch[1];

    // Check name
    const nameMatch = yamlBlock.match(/^name:\s*([^\r\n]+)/m);
    if (!nameMatch) {
      report.errors.push('Missing "name" field in frontmatter.');
    } else {
      const name = nameMatch[1].trim();
      skillName = name;
      if (name.length > 64) {
        report.errors.push(`Name "${name}" exceeds 64 characters limit (actual: ${name.length}).`);
      } else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
        report.errors.push(`Name "${name}" must only contain lowercase alphanumeric characters and single hyphens.`);
      } else {
        report.passed.push(`Skill name "${name}" is valid.`);
      }
    }

    // Check description
    const descMatch = yamlBlock.match(/^description:\s*(?:>-\s*)?\r?\n?((?:^[ \t]+[^\r\n]+\r?\n?)+)/m)
      || yamlBlock.match(/^description:\s*([^\r\n]+)/m);
    if (!descMatch) {
      report.errors.push('Missing "description" field in frontmatter.');
    } else {
      const description = descMatch[1].replace(/\r?\n[ \t]*/g, ' ').trim();
      if (description.length === 0) {
        report.errors.push('Description is empty.');
      } else if (description.length > 1024) {
        report.errors.push(`Description exceeds 1024 characters (actual: ${description.length}).`);
      } else if (description.length < 80) {
        report.warnings.push(`Description is short (${description.length} chars); add concrete trigger context so agents can decide when to load the skill.`);
      } else {
        report.passed.push(`Description length valid (${description.length}/1024 chars).`);
      }

      if (!/use when|activate whenever/i.test(description)) {
        report.warnings.push('Description should ideally contain trigger phrasing like "Use when..." or "Activate whenever...".');
      } else {
        report.passed.push('Description contains explicit trigger phrasing ("Use when...").');
      }
    }

    // Check version (used for evals parity)
    const versionMatch = yamlBlock.match(/^[ \t]+version:\s*["']?([^"'\r\n]+)["']?\s*$/m);
    if (!versionMatch) {
      report.warnings.push('Missing metadata.version in frontmatter; evals version parity cannot be verified.');
    } else {
      skillVersion = versionMatch[1].trim();
      if (!/^\d+\.\d+\.\d+$/.test(skillVersion)) {
        report.warnings.push(`metadata.version "${skillVersion}" is not a semver string.`);
      } else {
        report.passed.push(`Skill version "${skillVersion}" is valid semver.`);
      }
    }
  }
}

// 2. Validate Link Integrity across Markdown files
const markdownFiles = [
  SKILL_MD_PATH,
  path.join(ROOT_DIR, 'README.md'),
  ...fs.readdirSync(REFERENCES_DIR)
    .filter(f => f.endsWith('.md'))
    .map(f => path.join(REFERENCES_DIR, f))
];

const headingCache = new Map<string, Set<string>>();
function headingsFor(filePath: string): Set<string> {
  let cached = headingCache.get(filePath);
  if (!cached) {
    cached = markdownHeadings(filePath);
    headingCache.set(filePath, cached);
  }
  return cached;
}

let checkedLinksCount = 0;
let brokenLinksCount = 0;

for (const mdFile of markdownFiles) {
  if (!fs.existsSync(mdFile)) continue;
  const fileContent = fs.readFileSync(mdFile, 'utf-8');
  const relativeFile = path.relative(ROOT_DIR, mdFile);
  const dir = path.dirname(mdFile);

  // Match markdown links [text](path)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(fileContent)) !== null) {
    const rawTarget = match[2].trim();
    // Ignore external URLs, mail links and bare anchors handled below
    if (rawTarget.startsWith('http://') || rawTarget.startsWith('https://') || rawTarget.startsWith('mailto:')) {
      continue;
    }

    const [cleanPath, anchor] = rawTarget.split('#');
    const targetFile = cleanPath
      ? path.resolve(dir, cleanPath)
      : mdFile;

    checkedLinksCount++;

    if (cleanPath && !fs.existsSync(targetFile)) {
      brokenLinksCount++;
      report.errors.push(`Broken link in ${relativeFile}: "${rawTarget}" -> target not found at ${path.relative(ROOT_DIR, targetFile)}`);
      continue;
    }

    // Validate anchors on local markdown targets only
    if (anchor && fs.existsSync(targetFile) && targetFile.endsWith('.md')) {
      const slugs = headingsFor(targetFile);
      if (!slugs.has(anchor)) {
        brokenLinksCount++;
        report.errors.push(`Broken anchor in ${relativeFile}: "${rawTarget}" -> no heading "${anchor}" in ${path.relative(ROOT_DIR, targetFile)}`);
      }
    }
  }
}

if (brokenLinksCount === 0) {
  report.passed.push(`Verified ${checkedLinksCount} internal documentation links and anchors with 0 broken targets.`);
}

// 3b. Machine-readable reference index must cover every guide and stay in sync
const INDEX_PATH = path.join(REFERENCES_DIR, 'index.json');
if (!fs.existsSync(INDEX_PATH)) {
  report.errors.push('references/index.json is missing; the machine-readable guide index is required.');
} else {
  try {
    const index = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'));
    const guides: any[] = Array.isArray(index.guides) ? index.guides : [];
    if (guides.length === 0) {
      report.errors.push('references/index.json has no "guides" entries.');
    }
    if (skillVersion && index.version !== skillVersion) {
      report.errors.push(`Version drift: SKILL.md is ${skillVersion} but references/index.json is ${index.version ?? '<missing>'}.`);
    }

    const indexedFiles = guides.map((g) => g.file).filter(Boolean);
    const duplicateIndexed = indexedFiles.filter((f: string, i: number) => indexedFiles.indexOf(f) !== i);
    if (duplicateIndexed.length > 0) {
      report.errors.push(`references/index.json lists duplicate file(s): ${[...new Set(duplicateIndexed)].join(', ')}`);
    }

    const referenceMarkdown = fs.readdirSync(REFERENCES_DIR).filter((f) => f.endsWith('.md'));
    const missingFromIndex = referenceMarkdown
      .map((f) => `references/${f}`)
      .filter((f) => !indexedFiles.includes(f));
    if (missingFromIndex.length > 0) {
      report.errors.push(`Reference guide(s) missing from references/index.json: ${missingFromIndex.join(', ')}`);
    }

    const missingOnDisk = indexedFiles.filter((f: string) => !fs.existsSync(path.join(ROOT_DIR, f)));
    if (missingOnDisk.length > 0) {
      report.errors.push(`references/index.json points to missing file(s): ${missingOnDisk.join(', ')}`);
    }

    const skillContent = fs.existsSync(SKILL_MD_PATH) ? fs.readFileSync(SKILL_MD_PATH, 'utf-8') : '';
    const notLinked = indexedFiles.filter((f: string) => !skillContent.includes(f));
    if (notLinked.length > 0) {
      report.errors.push(`references/index.json file(s) not linked from SKILL.md: ${notLinked.join(', ')}`);
    }

    if (missingFromIndex.length === 0 && missingOnDisk.length === 0 && duplicateIndexed.length === 0) {
      report.passed.push(`Machine-readable reference index covers all ${referenceMarkdown.length} guides with 0 duplicates.`);
    }
  } catch (err: any) {
    report.errors.push(`Failed to parse references/index.json: ${err.message}`);
  }
}

// 3. Every reference must be reachable from SKILL.md (progressive disclosure)
if (fs.existsSync(REFERENCES_DIR) && fs.existsSync(SKILL_MD_PATH)) {
  const skillContent = fs.readFileSync(SKILL_MD_PATH, 'utf-8');
  const referenceFiles = fs.readdirSync(REFERENCES_DIR).filter(f => f.endsWith('.md'));
  const unlinked = referenceFiles.filter(f => !skillContent.includes(`references/${f}`));
  if (unlinked.length > 0) {
    report.errors.push(`Reference file(s) not linked from SKILL.md: ${unlinked.join(', ')}`);
  } else {
    report.passed.push(`All ${referenceFiles.length} reference guides are linked from SKILL.md.`);
  }
}

// 4. Validate Script Permissions
const scriptsDir = path.join(ROOT_DIR, 'scripts');
if (fs.existsSync(scriptsDir)) {
  const scriptFiles = fs.readdirSync(scriptsDir).filter(f => f.endsWith('.sh'));
  for (const sFile of scriptFiles) {
    const fullPath = path.join(scriptsDir, sFile);
    try {
      fs.accessSync(fullPath, fs.constants.X_OK);
      report.passed.push(`Script "scripts/${sFile}" is executable.`);
    } catch {
      report.errors.push(`Script "scripts/${sFile}" is not executable. Run chmod +x.`);
    }
  }
}

// 5. Validate Assets Integrity (including the runnable scaffold shell)
const assetsDir = path.join(ROOT_DIR, 'assets');
if (!fs.existsSync(assetsDir)) {
  report.errors.push('Assets directory is missing.');
} else {
  const assets = fs.readdirSync(assetsDir);
  report.passed.push(`Assets directory verified (${assets.length} items present).`);

  const requiredScaffoldFiles = [
    'scaffold/index.html',
    'scaffold/vite.config.ts',
    'scaffold/tsconfig.json',
    'scaffold/drizzle.config.ts',
    'scaffold/main.ts',
    'scaffold/App.vue',
    'scaffold/env.d.ts',
    'scaffold/inMemoryCache.test.ts',
    'scaffold/Dockerfile',
    'scaffold/.dockerignore',
    'scaffold/docker-compose.yml',
    'scaffold/.github/workflows/ci.yml',
    'scaffold/.github/workflows/release-image.yml',
    'scaffold/.github/workflows/commitlint.yml',
    'scaffold/docs/progress.md',
    'scaffold/docs/release-runbook.md'
  ];
  const missingScaffold = requiredScaffoldFiles.filter(f => !fs.existsSync(path.join(assetsDir, f)));
  if (missingScaffold.length > 0) {
    report.errors.push(`Scaffold shell is incomplete; missing: ${missingScaffold.join(', ')}`);
  } else {
    report.passed.push(`Runnable scaffold shell verified (${requiredScaffoldFiles.length} files).`);
  }
}

// 6. Validate Evals Suite
if (!fs.existsSync(EVALS_PATH)) {
  report.warnings.push('evals/evals.json is missing.');
} else {
  try {
    const evalsData = JSON.parse(fs.readFileSync(EVALS_PATH, 'utf-8'));
    if (!Array.isArray(evalsData.evals)) {
      report.errors.push('evals/evals.json missing "evals" array.');
    } else {
      const evals: any[] = evalsData.evals;
      report.passed.push(`Evals benchmark suite verified (${evals.length} test cases).`);

      const ids = evals.map(e => e.id).filter(Boolean);
      const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
      if (duplicateIds.length > 0) {
        report.errors.push(`Duplicate eval id(s): ${[...new Set(duplicateIds)].join(', ')}`);
      }

      const numericPrefixes = ids.map((id: string) => id.match(/^eval-(\d+)/)?.[1]).filter(Boolean);
      const duplicatePrefixes = numericPrefixes.filter((n, index) => numericPrefixes.indexOf(n) !== index);
      if (duplicatePrefixes.length > 0) {
        report.errors.push(`Duplicate eval number(s): ${[...new Set(duplicatePrefixes)].map(n => `eval-${n}`).join(', ')}`);
      }

      const positives = evals.filter(e => e.type === 'positive').length;
      const negatives = evals.filter(e => e.type === 'negative').length;
      if (positives === 0 || negatives === 0) {
        report.errors.push('Evals must contain at least one positive and one negative case.');
      } else if (negatives < 2) {
        report.warnings.push('Add more negative cases so trigger precision is actually tested.');
      } else {
        report.passed.push(`Evals cover ${positives} positive and ${negatives} negative cases.`);
      }

      for (const item of evals) {
        if (!item.id || !item.prompt || !item.expected_behavior) {
          report.errors.push(`Eval "${item.id ?? '<missing id>'}" must define id, prompt and expected_behavior.`);
          continue;
        }
        const shouldTrigger = item.expected_behavior.should_trigger;
        if (typeof shouldTrigger !== 'boolean') {
          report.errors.push(`Eval "${item.id}" must set expected_behavior.should_trigger to a boolean.`);
        } else if ((item.type === 'positive') !== shouldTrigger) {
          report.errors.push(`Eval "${item.id}" type "${item.type}" contradicts should_trigger=${shouldTrigger}.`);
        }
      }

      if (skillVersion && evalsData.version !== skillVersion) {
        report.errors.push(`Version drift: SKILL.md is ${skillVersion} but evals/evals.json is ${evalsData.version ?? '<missing>'}.`);
      } else if (skillVersion) {
        report.passed.push(`SKILL.md and evals version are in sync (${skillVersion}).`);
      }
    }
  } catch (err: any) {
    report.errors.push(`Failed to parse evals/evals.json: ${err.message}`);
  }
}

// 7. Validate npm package manifest & installer CLI
const PACKAGE_JSON_PATH = path.join(ROOT_DIR, 'package.json');
const CLI_PATH = path.join(ROOT_DIR, 'bin', 'cli.mjs');
if (!fs.existsSync(PACKAGE_JSON_PATH)) {
  report.errors.push('package.json is missing; the skill cannot be published to npm.');
} else {
  try {
    const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf-8'));
    if (!pkg.name) {
      report.errors.push('package.json is missing "name".');
    } else if (skillName && pkg.name.replace(/^@[^/]+\//, '') !== skillName) {
      report.errors.push(`Package name "${pkg.name}" does not match skill name "${skillName}".`);
    } else {
      report.passed.push(`npm package name matches skill name ("${pkg.name}").`);
    }

    if (skillVersion && pkg.version !== skillVersion) {
      report.errors.push(`Version drift: SKILL.md is ${skillVersion} but package.json is ${pkg.version ?? '<missing>'}.`);
    } else if (skillVersion) {
      report.passed.push(`SKILL.md, evals and package.json versions are in sync (${skillVersion}).`);
    }

    if (!pkg.bin || typeof pkg.bin !== 'object' || !pkg.bin[skillName ?? '']) {
      report.errors.push(`package.json must expose a "${skillName ?? '<skill>'}" bin entry.`);
    } else if (!fs.existsSync(CLI_PATH)) {
      report.errors.push('package.json declares a bin entry but bin/cli.mjs is missing.');
    } else {
      report.passed.push('npm installer CLI is present.');
    }

    if (!Array.isArray(pkg.files) || !pkg.files.includes('SKILL.md') || !pkg.files.includes('references/')) {
      report.errors.push('package.json "files" must include SKILL.md and references/ so the published skill ships complete.');
    } else {
      report.passed.push('npm publish payload includes SKILL.md and references/.');
    }


  } catch (err: any) {
    report.errors.push(`Failed to parse package.json: ${err.message}`);
  }
}

// 8. Validate multi-agent plugin manifests & skills mirror
const PLUGIN_MANIFESTS = [
  'plugin.json',
  '.claude-plugin/plugin.json',
  '.codex-plugin/plugin.json',
  '.cursor-plugin/plugin.json',
  '.kimi-plugin/plugin.json',
  '.qoder-plugin/plugin.json',
];
let pluginErrors = 0;
for (const relPath of PLUGIN_MANIFESTS) {
  const fullPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    report.errors.push(`Missing plugin manifest: ${relPath}`);
    pluginErrors += 1;
    continue;
  }
  try {
    const manifest = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
    if (skillVersion && manifest.version !== skillVersion) {
      report.errors.push(`Version drift: SKILL.md is ${skillVersion} but ${relPath} is ${manifest.version ?? '<missing>'}.`);
      pluginErrors += 1;
    }
  } catch (err: any) {
    report.errors.push(`Failed to parse ${relPath}: ${err.message}`);
    pluginErrors += 1;
  }
}
if (pluginErrors === 0) {
  report.passed.push(`All ${PLUGIN_MANIFESTS.length} multi-agent plugin manifests are valid and in version sync (${skillVersion}).`);
}

const PLUGIN_SKILL_MIRROR = path.join(ROOT_DIR, 'skills', 'senior-dev-blueprint', 'SKILL.md');
if (!fs.existsSync(PLUGIN_SKILL_MIRROR)) {
  report.errors.push('skills/senior-dev-blueprint/SKILL.md is missing (run: bun scripts/sync-plugin-skills.ts).');
} else {
  report.passed.push('Plugin skill mirror (skills/senior-dev-blueprint/SKILL.md) is present.');
}

// Print Results
console.log('✅ PASSED CHECKS:');
for (const p of report.passed) {
  console.log(`  ✓ ${p}`);
}

if (report.warnings.length > 0) {
  console.log('\n⚠️  WARNINGS:');
  for (const w of report.warnings) {
    console.log(`  ! ${w}`);
  }
}

if (report.errors.length > 0) {
  console.log('\n❌ FAILED CHECKS:');
  for (const e of report.errors) {
    console.log(`  ✗ ${e}`);
  }
  console.log(`\n❌ Skill validation failed with ${report.errors.length} error(s).\n`);
  process.exit(1);
} else {
  console.log('\n🎉 ALL CHECKS PASSED! Skill is 100% compliant and ready for production agents.\n');
  process.exit(0);
}
