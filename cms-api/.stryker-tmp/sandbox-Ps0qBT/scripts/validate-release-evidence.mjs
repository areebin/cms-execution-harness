/* global console, process */
// @ts-nocheck

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const evidencePath = resolve(
  process.cwd(),
  process.argv[2] ?? '../release/RELEASE-READINESS.md'
);
const requiredSections = [
  'Release Scope',
  'Gate Evidence',
  'Skipped Sensors',
  'Waivers',
  'Known Risks',
  'Rollback Plan',
  'Backup and Restore'
];
const requiredGates = [
  'Tests',
  'Coverage',
  'Mutation',
  'Architecture',
  'Secrets',
  'Docker configuration'
];

let evidence;
try {
  evidence = readFileSync(evidencePath, 'utf8');
} catch {
  console.error(`Release evidence file is not readable: ${evidencePath}`);
  process.exit(1);
}

const lines = evidence.split(/\r?\n/u).map((line) => line.trim());
const normalizedEvidence = evidence.toLowerCase();
const errors = [];

for (const section of requiredSections) {
  if (!lines.includes(`## ${section}`)) {
    errors.push(`Missing required section: ${section}`);
  }
}

for (const gate of requiredGates) {
  if (!normalizedEvidence.includes(`| ${gate.toLowerCase()} |`)) {
    errors.push(`Missing required gate evidence row: ${gate}`);
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`Release evidence structure is valid: ${evidencePath}`);
