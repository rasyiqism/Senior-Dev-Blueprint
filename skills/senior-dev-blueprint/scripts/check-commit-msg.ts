import fs from 'node:fs';

const input = process.argv[2];
if (!input) {
  console.error('Usage: bun scripts/check-commit-msg.ts <commit-msg-file|message>');
  process.exit(2);
}

const message = fs.existsSync(input) ? fs.readFileSync(input, 'utf-8').trim() : input.trim();
const firstLine = message.split(/\r?\n/, 1)[0].trim();

const allowed = ['feat', 'fix', 'docs', 'chore', 'refactor', 'test', 'ci', 'build', 'perf', 'revert'];
const re = new RegExp(`^(${allowed.join('|')})(\\([a-z0-9./_-]+\\))?(!)?:\\s.+$`);

const ignore = /^(Merge |Revert "|fixup! |squash! )/.test(firstLine);
if (ignore) {
  console.log(`ok (ignored): ${firstLine}`);
  process.exit(0);
}

if (!re.test(firstLine)) {
  console.error(`Invalid commit message: "${firstLine}"`);
  console.error('Expected Conventional Commits, e.g. "feat(scope): add thing"');
  console.error(`Allowed types: ${allowed.join(', ')}`);
  process.exit(1);
}

if (firstLine.length > 100) {
  console.error(`Commit subject too long (${firstLine.length} > 100 chars).`);
  process.exit(1);
}

console.log(`ok: ${firstLine}`);
