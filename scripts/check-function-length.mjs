import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const MAX_LINES = 50;
const GLOBS = [
  join(ROOT, 'src'),
  join(ROOT, 'shared'),
  join(ROOT, 'functions/src'),
];

const SKIP_DIRS = new Set(['node_modules', 'dist', 'lib', 'coverage']);

const collectFiles = (dir, acc = []) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (SKIP_DIRS.has(entry)) continue;
    const stat = statSync(full);
    if (stat.isDirectory()) collectFiles(full, acc);
    else if (/\.(ts|tsx)$/.test(entry) && !entry.endsWith('.d.ts')) acc.push(full);
  }
  return acc;
};

const isFunctionDeclaration = (line) =>
  /^\s*(export\s+)?(async\s+)?function\s+\w+/.test(line);

const measureFunctions = (source, filePath) => {
  const lines = source.split('\n');
  const violations = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!isFunctionDeclaration(line)) {
      index += 1;
      continue;
    }

    const startLine = index + 1;
    let depth = 0;
    let started = false;
    let endLine = startLine;

    for (let i = index; i < lines.length; i += 1) {
      const current = lines[i];
      for (const char of current) {
        if (char === '{') {
          depth += 1;
          started = true;
        } else if (char === '}') {
          depth -= 1;
        }
      }
      endLine = i + 1;
      if (started && depth === 0) break;
    }

    const bodyLines = endLine - startLine + 1;
    if (bodyLines > MAX_LINES) {
      violations.push({ filePath, startLine, bodyLines, snippet: line.trim().slice(0, 80) });
    }
    index = endLine;
  }

  return violations;
};

const allViolations = [];
for (const root of GLOBS) {
  for (const file of collectFiles(root)) {
    const source = readFileSync(file, 'utf8');
    allViolations.push(...measureFunctions(source, relative(ROOT, file)));
  }
}

if (allViolations.length > 0) {
  console.error(`Function length check failed (max ${MAX_LINES} lines per function body):\n`);
  for (const v of allViolations) {
    console.error(`  ${v.filePath}:${v.startLine} — ${v.bodyLines} lines — ${v.snippet}`);
  }
  process.exit(1);
}

console.log(`Function length check passed (max ${MAX_LINES} lines).`);
