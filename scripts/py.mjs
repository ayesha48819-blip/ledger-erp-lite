#!/usr/bin/env node
// Cross-platform python launcher:  node scripts/py.mjs build.py
// Windows par "python3" nahi hota, macOS/Linux par "python" nahi — ye dono try karta hai.
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const candidates = process.platform === 'win32'
  ? [['py', ['-3']], ['python', []], ['python3', []]]
  : [['python3', []], ['python', []]];

for (const [cmd, prefix] of candidates) {
  const r = spawnSync(cmd, [...prefix, ...args], { stdio: 'inherit' });
  if (r.error && r.error.code === 'ENOENT') continue;
  if (r.error) { console.error(r.error.message); process.exit(1); }
  process.exit(r.status ?? 0);
}
console.error('\nPython nahi mila. Install karein: https://www.python.org/downloads/');
console.error('Windows par install karte waqt "Add python.exe to PATH" tick karein.\n');
process.exit(1);
