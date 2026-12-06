#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  MATRIX_OUTPUT,
  formatIssues,
  readClientCapabilityMatrix,
  renderClientCapabilityMatrix,
  validateClientCapabilityMatrix,
} = require('./lib/client-capability-matrix');

const REPOSITORY_ROOT = path.resolve(__dirname, '..');

function usage() {
  return [
    'Usage: node tools/generate-client-capability-matrix.js [--check]',
    '',
    'Generates the English and Chinese capability matrices from their evidence-backed JSON source.',
  ].join('\n');
}

function main(argv) {
  const args = new Set(argv);
  if (args.has('--help') || args.has('-h')) {
    console.log(usage());
    return;
  }
  if ([...args].some((arg) => arg !== '--check')) {
    throw new Error(`unknown argument: ${[...args].find((arg) => arg !== '--check')}\n${usage()}`);
  }

  const matrix = readClientCapabilityMatrix(REPOSITORY_ROOT);
  const validation = validateClientCapabilityMatrix(matrix, REPOSITORY_ROOT);
  if (!validation.ok) throw new Error(`invalid client capability matrix: ${formatIssues(validation.issues)}`);

  const outputs = [
    ['en', MATRIX_OUTPUT],
    ['zh-CN', 'docs/client-capability-matrix.zh-CN.md'],
  ];
  const check = args.has('--check');
  for (const [locale, relativePath] of outputs) {
    const target = path.join(REPOSITORY_ROOT, relativePath);
    const rendered = renderClientCapabilityMatrix(matrix, locale);
    if (check) {
      const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : null;
      if (current !== rendered) {
        throw new Error(`${relativePath} is stale; run node tools/generate-client-capability-matrix.js`);
      }
    } else {
      fs.writeFileSync(target, rendered, 'utf8');
    }
  }
  console.log(`${check ? 'PASS' : 'WROTE'} English and Chinese client capability matrices (${matrix.products.length} products)`);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error && error.stack ? error.stack : String(error));
  process.exitCode = 1;
}
