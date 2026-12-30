#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { CATALOG, serviceToggleMetadata } = require('./lib/group-icons');
const ROOT = path.resolve(__dirname, '..');

const JS_TARGETS = [
  'Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js',
  'Mihomo内核系/Clash Party/ClashParty(mihomo).js',
  'Mihomo内核系/FlClash/FlClash(mihomo).js',
];
const JS_BEGIN = '// >>> SCKI GROUP ICONS: BEGIN';
const JS_END = '// <<< SCKI GROUP ICONS: END';

function renderJsBlock() {
  const toggles = new Map(serviceToggleMetadata().map(row => [row.name, row.fallback]));
  const serviceRows = CATALOG.map(({ name }) => {
    // Bettbox reads a string icon field. Use the emoji in the name, without a remote image.
    const fields = { name, icon: '' };
    if (toggles.has(name)) {
      fields.policyGroup = true;
      fields.fallback = toggles.get(name);
    }
    return `  ${JSON.stringify(fields)}`;
  });
  return [
    `${JS_BEGIN} — generated from tools/lib/group-icons.js; do not edit in adapters.`,
    'var serviceConfigs = [',
    `${serviceRows.join(',\n')}`,
    '];',
    'var SCKI_SERVICE_TOGGLES = [];',
    'serviceConfigs.forEach(function(item) {',
    '  if (item.policyGroup) SCKI_SERVICE_TOGGLES.push({ name: item.name, fallback: item.fallback });',
    '});',
    "if (typeof ruleOptionsEnable !== 'undefined' && ruleOptionsEnable && typeof ruleOptionsEnable === 'object') {",
    '  SCKI_SERVICE_TOGGLES.forEach(function(item) {',
    '    if (!Object.prototype.hasOwnProperty.call(ruleOptionsEnable, item.name)) ruleOptionsEnable[item.name] = true;',
    '  });',
    '}',
    "if (typeof Compatible_With_Bettbox !== 'undefined' && Compatible_With_Bettbox && typeof Compatible_With_Bettbox === 'object') {",
    '  Compatible_With_Bettbox.policyGroupOptions = SCKI_SERVICE_TOGGLES.map(function(item) { return item.name; });',
    '}',
    JS_END,
  ].join('\n');
}

function replaceMarked(source, begin, end, block, label) {
  const start = source.indexOf(begin);
  if (start !== -1) {
    const close = source.indexOf(end, start);
    if (close === -1 || source.indexOf(begin, start + begin.length) !== -1) throw new Error(`${label}: invalid icon markers`);
    return source.slice(0, start) + block + source.slice(close + end.length);
  }
  const anchor = '// >>> SCKI TRAFFIC OPTIONS: BEGIN';
  const at = source.indexOf(anchor);
  if (at === -1) throw new Error(`${label}: icon insertion anchor missing`);
  return source.slice(0, at) + block + '\n' + source.slice(at);
}

function main() {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== '--check')) throw new Error('Usage: node tools/sync-group-icons.js [--check]');
  const check = args.includes('--check');
  const updates = [];
  const jsBlock = renderJsBlock();
  for (const relative of JS_TARGETS) {
    const file = path.join(ROOT, relative);
    const original = fs.readFileSync(file, 'utf8');
    const eol = original.includes('\r\n') ? '\r\n' : '\n';
    const updated = replaceMarked(original, JS_BEGIN, JS_END, jsBlock.replace(/\n/g, eol), relative);
    if (updated !== original) updates.push({ relative, updated, original });
  }
  if (check) {
    if (updates.length) throw new Error(`Group icon metadata out of sync: ${updates.map(item => item.relative).join(', ')}`);
    console.log('PASS group icon metadata synchronized');
    return;
  }
  for (const item of updates) fs.writeFileSync(path.join(ROOT, item.relative), item.updated, 'utf8');
  console.log(`SYNC group icon metadata: ${updates.length ? updates.map(item => item.relative).join(', ') : 'already current'}`);
}

try { main(); } catch (error) { console.error(error && error.stack ? error.stack : String(error)); process.exitCode = 1; }
