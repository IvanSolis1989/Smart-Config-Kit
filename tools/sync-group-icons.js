#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const graph = require('../rulesets/source/routing-graph');
const { CATALOG, iconUrl, serviceToggleMetadata } = require('./lib/group-icons');
const ROOT = path.resolve(__dirname, '..');

const JS_TARGETS = [
  'Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js',
  'Mihomo内核系/Clash Party/ClashParty(mihomo).js',
  'Mihomo内核系/FlClash/FlClash(mihomo).js',
];
const YAML_TARGETS = [
  'Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml',
  'Concord内核系/FlClash/FlClash(concord).yaml',
];
const OPENCLASH_TARGETS = [
  'Mihomo内核系/OpenClash/OpenClash(mihomo).sh',
  'Mihomo内核系/OpenClash/OpenClash(mihomo-smart).sh',
];
const JS_BEGIN = '// >>> SCKI GROUP ICONS: BEGIN';
const JS_END = '// <<< SCKI GROUP ICONS: END';
const RUBY_BEGIN = '# >>> SCKI GROUP ICONS: BEGIN';
const RUBY_END = '# <<< SCKI GROUP ICONS: END';

function version() { return graph.SOURCE_GRAPH_VERSION; }
function iconMap(v = version()) { return Object.fromEntries(CATALOG.map(entry => [entry.name, iconUrl(entry, v)])); }

function renderJsBlock(v = version()) {
  const icons = iconMap(v);
  const toggleNames = new Set(serviceToggleMetadata().map(row => row.name));
  const serviceRows = CATALOG.map(entry => {
    const fields = { name: entry.name, icon: icons[entry.name] };
    if (toggleNames.has(entry.name)) {
      const row = serviceToggleMetadata().find(item => item.name === entry.name);
      fields.policyGroup = true;
      fields.fallback = row.fallback;
    }
    return `  ${JSON.stringify(fields)}`;
  });
  return [
    `${JS_BEGIN} — generated from tools/lib/group-icons.js; do not edit in adapters.`,
    `var SCKI_GROUP_ICON_REVISION = ${JSON.stringify(v)};`,
    'var serviceConfigs = [',
    `${serviceRows.join(',\n')}`,
    '];',
    'var SCKI_GROUP_ICONS = {};',
    'var SCKI_SERVICE_TOGGLES = [];',
    'serviceConfigs.forEach(function(item) {',
    '  SCKI_GROUP_ICONS[item.name] = item.icon;',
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
    'function sckiGroupIcon(name) { return SCKI_GROUP_ICONS[name] || \'\'; }',
    'function applySckiGroupIcons(config) {',
    "  if (!config || !Array.isArray(config['proxy-groups'])) return config;",
    '  for (var i = 0; i < config[\'proxy-groups\'].length; i++) {',
    '    var group = config[\'proxy-groups\'][i];',
    '    if (!group || typeof group.name !== \'string\') continue;',
    '    var icon = SCKI_GROUP_ICONS[group.name];',
    '    if (icon) group.icon = icon;',
    '  }',
    '  return config;',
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

function unquoteYaml(value) {
  const text = value.trim();
  if ((text.startsWith("'") && text.endsWith("'")) || (text.startsWith('"') && text.endsWith('"'))) return text.slice(1, -1);
  return text;
}

function syncYamlProxyGroups(source, icons, label) {
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex(line => line === 'proxy-groups:');
  if (start === -1) throw new Error(`${label}: proxy-groups block missing`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^[A-Za-z0-9_.-]+:/.test(lines[i])) { end = i; break; }
  }
  const section = lines.slice(start + 1, end);
  const groups = [];
  let current = null;
  for (const line of section) {
    if (line.startsWith('- ')) {
      current = [line];
      groups.push(current);
    } else if (current) {
      current.push(line);
    }
  }
  const seen = new Set();
  for (const group of groups) {
    let name = null;
    let nameIndex = -1;
    for (let i = 0; i < group.length; i++) {
      const match = /^(?:- |  )name:\s*(.+?)\s*$/.exec(group[i]);
      if (match) { name = unquoteYaml(match[1]); nameIndex = i; break; }
    }
    if (!name || !icons[name]) continue;
    if (seen.has(name)) throw new Error(`${label}: duplicate proxy group ${name}`);
    seen.add(name);
    for (let i = group.length - 1; i >= 0; i--) {
      if (/^  icon:\s*/.test(group[i])) group.splice(i, 1);
      if (nameIndex > i) nameIndex -= 1;
    }
    if (nameIndex < 0) throw new Error(`${label}: group name line missing for ${name}`);
    group.splice(nameIndex + 1, 0, `  icon: "${icons[name]}"`);
  }
  const output = [...lines.slice(0, start + 1), ...groups.flat(), ...lines.slice(end)].join('\n');
  return eol === '\r\n' ? output.replace(/\n/g, '\r\n') : output;
}

function renderRubyBlock(v = version()) {
  const icons = iconMap(v);
  const entries = CATALOG.map(entry => `  ${JSON.stringify(entry.name)} => ${JSON.stringify(icons[entry.name])}`);
  return [
    `${RUBY_BEGIN} — generated from tools/lib/group-icons.js; do not edit in adapters.`,
    'SCKI_GROUP_ICONS = {',
    `${entries.join(',\n')}`,
    '}.freeze',
    RUBY_END,
  ].join('\n');
}

function syncOpenClashRuby(source, v, label) {
  const block = renderRubyBlock(v);
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const blockText = block.replace(/\n/g, eol);
  let updated = source;
  const begin = source.indexOf(RUBY_BEGIN);
  if (begin !== -1) {
    const end = source.indexOf(RUBY_END, begin);
    if (end === -1) throw new Error(`${label}: invalid Ruby icon markers`);
    updated = source.slice(0, begin) + blockText + source.slice(end + RUBY_END.length);
  } else {
    const anchor = 'def make_smart_group(';
    const at = source.indexOf(anchor);
    if (at === -1 || source.indexOf(anchor, at + anchor.length) !== -1) throw new Error(`${label}: Ruby icon insertion anchor missing`);
    updated = source.slice(0, at) + blockText + eol + 'def make_smart_group(' + source.slice(at + anchor.length);
  }
  return updated;
}

function main() {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== '--check')) throw new Error('Usage: node tools/sync-group-icons.js [--check]');
  const check = args.includes('--check');
  const v = version();
  const icons = iconMap(v);
  const updates = [];
  const jsBlock = renderJsBlock(v);
  for (const relative of JS_TARGETS) {
    const file = path.join(ROOT, relative);
    const original = fs.readFileSync(file, 'utf8');
    const eol = original.includes('\r\n') ? '\r\n' : '\n';
    const updated = replaceMarked(original, JS_BEGIN, JS_END, jsBlock.replace(/\n/g, eol), relative);
    if (updated !== original) updates.push({ relative, updated, original });
  }
  for (const relative of YAML_TARGETS) {
    const file = path.join(ROOT, relative);
    const original = fs.readFileSync(file, 'utf8');
    const updated = syncYamlProxyGroups(original, icons, relative);
    if (updated !== original) updates.push({ relative, updated, original });
  }
  for (const relative of OPENCLASH_TARGETS) {
    const file = path.join(ROOT, relative);
    const original = fs.readFileSync(file, 'utf8');
    const updated = syncOpenClashRuby(original, v, relative);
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
