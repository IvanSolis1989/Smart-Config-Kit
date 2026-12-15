#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { ICON_BASE_PATH, buildIconAssets } = require('./lib/group-icons');
const ROOT = path.resolve(__dirname, '..');
const check = process.argv.includes('--check');
if (process.argv.slice(2).some(arg => arg !== '--check')) throw new Error('Usage: node tools/generate-group-icons.js [--check]');
const outputs = buildIconAssets();
const differences = [];
for (const [relative, content] of Object.entries(outputs)) {
  const target = path.join(ROOT, relative);
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== content) differences.push(relative);
}
const owned = new Set(Object.keys(outputs).map(relative => path.basename(relative)));
const directory = path.join(ROOT, ICON_BASE_PATH);
if (fs.existsSync(directory)) {
  for (const name of fs.readdirSync(directory)) if (!owned.has(name)) differences.push(`${ICON_BASE_PATH}/${name} (unowned)`);
}
if (check) {
  if (differences.length) { console.error(`Group icon drift:\n${differences.join('\n')}`); process.exitCode = 1; }
  else console.log(`Group icon assets current: ${Object.keys(outputs).length} SVG files`);
} else {
  fs.mkdirSync(directory, { recursive: true });
  for (const [relative, content] of Object.entries(outputs)) fs.writeFileSync(path.join(ROOT, relative), content, 'utf8');
  console.log(`Generated ${Object.keys(outputs).length} group icon SVG files under ${ICON_BASE_PATH}`);
}
