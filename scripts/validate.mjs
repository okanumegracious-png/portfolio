import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const problems = [];
const summary = [];

function walkJson(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJson(full));
    else if (entry.name.endsWith('.json')) out.push(full);
  }
  return out;
}

function countNodes(node) {
  if (!node || typeof node !== 'object') return 0;
  let n = 1;
  for (const child of node.children ?? []) n += countNodes(child);
  return n;
}

// 1. Every snapshot file must parse and be a serialized Framer node.
const snapshotDir = path.join(root, 'snapshot');
const files = walkJson(snapshotDir);
if (files.length === 0) problems.push('snapshot/ is empty');

for (const file of files) {
  const rel = path.relative(root, file);
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      problems.push(`${rel}: not a Framer node object`);
      continue;
    }
    if (typeof data.id !== 'string' || typeof data.type !== 'string') {
      problems.push(`${rel}: missing node id/type`);
      continue;
    }
    summary.push({ file: rel, type: data.type, nodes: countNodes(data) });
  } catch (e) {
    problems.push(`${rel}: invalid JSON (${e.message})`);
  }
}

// 2. Required documents and code files.
for (const required of ['README.md', 'PRODUCT.md', 'DESIGN.md', 'code/Examples.tsx']) {
  if (!fs.existsSync(path.join(root, required))) problems.push(`missing ${required}`);
}

summary.sort((a, b) => a.file.localeCompare(b.file));
for (const row of summary) {
  console.log(`${row.file.padEnd(44)} ${String(row.nodes).padStart(6)} nodes  ${row.type}`);
}
console.log(`\n${summary.length} snapshot files, ${summary.reduce((acc, r) => acc + r.nodes, 0)} nodes total`);

if (problems.length) {
  console.error('\nProblems:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('OK');
