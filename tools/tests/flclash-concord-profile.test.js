'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { execFileSync } = require('node:child_process');
const { SOURCE_GRAPH_VERSION } = require('../../rulesets/source/routing-graph');
const root = path.resolve(__dirname, '../..');
const concordFile = 'Concord内核系/FlClash/FlClash(concord).yaml';
const cmfaFile = 'Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml';
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
function yamlBlock(source, key) {
  const start = source.indexOf(`\n${key}:\n`);
  assert.notEqual(start, -1, `missing ${key}`);
  const rest = source.slice(start + key.length + 3);
  const match = rest.search(/\n[a-z][a-z0-9-]*:/);
  return (match === -1 ? rest : rest.slice(0, match)).trimEnd();
}
function count(source, regex) {
  return (source.match(regex) || []).length;
}

test('FlClash Concord profile is a complete 55-group profile aligned with the v6.0.31 source graph', () => {
  const source = read(concordFile);
  const header = source.split('\n').slice(0, 12).join('\n');
  assert.match(header, new RegExp(`FlClash Concord ${SOURCE_GRAPH_VERSION.replace(/\./g, '\\.')}-concord\\.\\d+`));
  assert.ok(header.includes('FlClash v0.9.6-pre.4'));
  assert.ok(header.includes('Concord Rust Core'));
  assert.ok(source.includes(`Clash Party ${SOURCE_GRAPH_VERSION}`));
  assert.equal(count(source, /^- name: |^  name: /gm), 56);
  const groupBlocks = yamlBlock(source, 'proxy-groups').split(/(?=^- )/m);
  assert.equal(groupBlocks.filter(block => /^- type: url-test$/m.test(block)).length, 22);
  assert.equal(groupBlocks.filter(block => /^  type: select$/m.test(block)).length, 34);
  const providers = yamlBlock(source, 'rule-providers');
  assert.equal(count(providers, /^  [^ #][^:]+:\s*$/gm), 148);
  assert.equal(count(yamlBlock(source, 'rules'), /^- /gm), 167);
  assert.equal(count(yamlBlock(source, 'rules'), /^- "RULE-SET,/gm), 148);
});

test('Concord profile reuses CMFA groups, providers, rules, DNS and only applies Concord-safe top-level deltas', () => {
  const concord = read(concordFile);
  const cmfa = read(cmfaFile);
  for (const key of ['hosts', 'proxy-providers', 'proxy-groups', 'rule-providers', 'rules', 'sniffer']) {
    assert.equal(yamlBlock(concord, key), yamlBlock(cmfa, key), key);
  }
  // The DNS section keeps every synchronized policy and fake-ip entry.
  assert.equal(yamlBlock(concord, 'dns'), yamlBlock(cmfa, 'dns'));
  assert.match(concord, /^profile:\n  store-selected: true\n  store-fake-ip: true$/m);
  assert.match(concord, /^geox-url:\n  mmdb: .*\n  asn: .*\n  geosite: .*$/m);
  for (const unsupported of [/^geodata-mode:/m, /^\s+tracing:/m, /^geox-url:\n(?:  .*\n)*?  geoip:/m, /uselightgbm|lgbm-|path-in-bundle|override-expr/]) {
    assert.doesNotMatch(concord, unsupported);
  }
  assert.ok(!yamlBlock(concord, 'geox-url').includes('geoip:'));
});

test('Concord rule providers use explicit MRS/YAML formats and supported rule types', () => {
  const source = read(concordFile);
  const providerBlock = yamlBlock(source, 'rule-providers');
  const providers = providerBlock.split(/\n(?=  [^ #][^:\n]+:$)/m).filter(block => /^  [^ #][^:\n]+:$/m.test(block));
  assert.equal(providers.length, 148);
  for (const block of providers) {
    if (/^    behavior: (?:domain|ipcidr)$/m.test(block)) assert.match(block, /^    format: mrs$/m);
    else if (/^    behavior: classical$/m.test(block)) assert.match(block, /^    format: yaml$/m);
    assert.match(block, /^    proxy: "🚫 受限网站"$/m);
    assert.match(block, /^    size-limit: 12582912$/m);
  }
  const ruleTypes = new Set(yamlBlock(source, 'rules').split('\n')
    .filter(line => line.startsWith('- '))
    .map(line => line.replace(/^- "?/, '').split(',')[0]));
  for (const type of ruleTypes) assert.ok(['RULE-SET', 'AND', 'DST-PORT', 'MATCH'].includes(type), type);
  const providerIds = new Set(providers.map(block => block.match(/^  ([^:]+):$/m)[1]));
  for (const line of yamlBlock(source, 'rules').split('\n')) {
    const match = line.match(/^- "RULE-SET,([^,]+),/);
    if (match) assert.ok(providerIds.has(match[1]), match[1]);
  }
});

test('Concord profile carries the same QUIC policy, region health settings and placeholder subscription', () => {
  const source = read(concordFile);
  assert.match(source, /^  Subscribe:\n/m);
  assert.match(source, /url: 'https:\/\/my\.example\.com\/your-subscription-url'/);
  assert.match(source, /exclude-filter: '.*免费.*\\bSign\\b.*'/);
  assert.match(source, /- "AND,\(\(DST-PORT,443\),\(NETWORK,UDP\),\(NOT,\(\(GEOSITE,cn\)\)\)\),REJECT"/);
  assert.match(source, /^  interval: 300$/m);
  assert.match(source, /^  lazy: true$/m);
  assert.match(source, /^  exclude-type: 'direct\|reject'$/m);
  assert.match(source, /^  empty-fallback: REJECT$/m);
  assert.match(source, /^  fallback-filter:\n    geoip: true\n    geoip-code: CN$/m);
});

test('Concord profile parses with Ruby and matches the expected schema counts', context => {
  const ruby = process.env.RUBY || 'ruby';
  try { execFileSync(ruby, ['--version'], { stdio: 'ignore' }); } catch { context.skip('Ruby unavailable'); }
  const output = execFileSync(ruby, ['-ryaml', '-rjson', '-e',
    'd=YAML.load_file(ARGV[0], aliases: true); puts JSON.generate({groups:d["proxy-groups"].size,providers:d["rule-providers"].size,rules:d["rules"].size,keys:d.keys})',
    path.join(root, concordFile),
  ], { encoding: 'utf8' });
  const parsed = JSON.parse(output);
  assert.equal(parsed.groups, 56);
  assert.equal(parsed.providers, 148);
  assert.equal(parsed.rules, 167);
  for (const key of parsed.keys) assert.ok([
    'mixed-port', 'allow-lan', 'bind-address', 'mode', 'log-level', 'ipv6', 'unified-delay',
    'tcp-concurrent', 'find-process-mode', 'keep-alive-idle', 'keep-alive-interval',
    'geo-auto-update', 'geo-update-interval', 'geox-url', 'hosts', 'profile', 'dns', 'sniffer',
    'proxy-providers', 'proxy-groups', 'rule-providers', 'rules',
  ].includes(key), key);
});
