'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { renderConcordScript } = require('../generate-flclash-concord');
const { SOURCE_GRAPH_VERSION } = require('../../rulesets/source/routing-graph');
const manifest = require('../../rulesets/generated/fused/manifest.json');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const source = read('Mihomo内核系/FlClash/FlClash(mihomo).js');
const script = read('Concord内核系/FlClash/FlClash(concord).js');

function load(text = script) {
  const context = vm.createContext({ console: undefined });
  new vm.Script(text).runInContext(context);
  return context;
}

function run(context, config) {
  return JSON.parse(JSON.stringify(context.main(config)));
}

function node(name, server = '203.0.113.11', fields = {}) {
  return { name, server, type: 'trojan', port: 443, password: 'fixture-only', tls: true, ...fields };
}

test('the standalone Concord script is generated deterministically from the same graph revision', () => {
  assert.equal(script, renderConcordScript(source));
  assert.equal(script, renderConcordScript(source.replace(/\n/g, '\r\n')));
  assert.ok(script.includes(`const VERSION = '${SOURCE_GRAPH_VERSION}-concord-js.`));
  assert.equal(manifest.baseline_version, SOURCE_GRAPH_VERSION);
  assert.throws(() => renderConcordScript(source.replace('function main(config)', 'function run(config)')), /source anchor missing/);
});

test('subscription extension preserves shared routing and confined DNS with Concord-compatible settings', () => {
  const fixture = {
    proxies: [
      node('KOR 01 Seoul Home x1', 'kr.edge.private.test', { 'client-fingerprint': 'safari' }),
      node('HKG 01 Residential x1'),
      node('USA VLESS Vision x1', '203.0.113.12', {
        type: 'vless', uuid: '9c981b5a-f8c2-48f9-a054-a3b321cfe9f7', flow: 'xtls-rprx-vision',
        'reality-opts': { 'public-key': 'A'.repeat(43), 'short-id': 'ab' },
      }),
      node('剩余流量 10G'),
    ],
    'proxy-providers': {},
    'proxy-groups': [{ name: '订阅选择', type: 'select', proxies: ['DIRECT'] }],
    'rule-providers': { legacy: { type: 'inline' } },
    rules: ['MATCH,订阅选择'],
    'sub-rules': { legacy: ['RULE-SET,legacy,订阅选择'] },
    dns: {
      'use-hosts': false,
      'proxy-server-nameserver-policy': {
        'kr.edge.private.test': ['tls://198.51.100.53'],
        'unused.private.test': ['tls://198.51.100.54'],
      },
    },
    hosts: { 'kr.edge.private.test': '198.51.100.12', 'unused.private.test': '198.51.100.13' },
    'geodata-mode': true,
    'global-client-fingerprint': 'firefox',
    'geox-url': { geoip: 'https://example.test/GeoIP.dat', geosite: 'https://example.test/GeoSite.dat' },
    profile: { tracing: true },
  };
  const output = run(load(), structuredClone(fixture));
  const mihomo = run(load(source), structuredClone(fixture));
  assert.deepEqual(output.rules, mihomo.rules);
  assert.deepEqual(output['rule-providers'], mihomo['rule-providers']);
  assert.deepEqual(output['proxy-groups'], mihomo['proxy-groups']);
  assert.equal(output.rules.length, manifest.fused_rule_count);
  const providers = Object.values(output['rule-providers']);
  assert.equal(providers.length, manifest.fused_provider_count);
  assert.ok(providers.every(provider => provider.format === (provider.behavior === 'classical' ? 'yaml' : 'mrs')));
  assert.ok(providers.every(provider => !Object.hasOwn(provider, 'path-in-bundle')));
  const groupNames = new Set(output['proxy-groups'].map(group => group.name));
  const validTargets = new Set([...groupNames, ...output.proxies.map(proxy => proxy.name), 'DIRECT', 'REJECT']);
  assert.ok(output['proxy-groups'].every(group => group.proxies.every(target => validTargets.has(target))));
  assert.deepEqual(output.proxies.map(proxy => proxy.name), fixture.proxies.slice(0, 3).map(proxy => proxy.name));
  const korea = output['proxy-groups'].find(group => group.name === '🇯🇵 日韩节点');
  assert.deepEqual(korea.proxies, ['KOR 01 Seoul Home x1']);
  assert.ok(!groupNames.has('订阅选择'));
  assert.equal(output.proxies[0]['client-fingerprint'], 'safari');
  assert.ok(!Object.hasOwn(output.proxies[1], 'client-fingerprint'));
  assert.equal(output.proxies[2]['client-fingerprint'], 'chrome');
  assert.deepEqual(output.proxies[2]['reality-opts'], fixture.proxies[2]['reality-opts']);
  assert.deepEqual(output.dns['proxy-server-nameserver-policy'], { 'kr.edge.private.test': ['tls://198.51.100.53'] });
  assert.deepEqual([output.hosts['kr.edge.private.test']].flat(), ['198.51.100.12']);
  assert.ok(!Object.hasOwn(output.hosts, 'unused.private.test'));
  assert.equal(output.dns['use-hosts'], true);
  assert.equal(output.dns['direct-nameserver-follow-policy'], true);
  assert.equal(output.dns['cache-algorithm'], 'arc');
  assert.equal(output.dns['prefer-h3'], false);
  assert.ok(!Object.hasOwn(output.dns, 'listen'));
  assert.equal(output['tcp-concurrent'], true);
  assert.equal(output.sniffer.enable, true);
  assert.deepEqual(output['geox-url'], { geosite: 'https://example.test/GeoSite.dat' });
  for (const key of ['sub-rules', 'geodata-mode', 'global-client-fingerprint', 'mixed-port', 'tun', 'external-controller']) {
    assert.ok(!Object.hasOwn(output, key), key);
  }
  assert.ok(!Object.hasOwn(output.profile, 'tracing'));
});

test('literal inline providers work and dynamic providers receive an actionable rejection', () => {
  const main = load().main;
  const payload = [node('HKG 01 x1')];
  const output = main({ 'proxy-providers': { source: { type: 'inline', payload } }, dns: { listen: '127.0.0.1:1153' } });
  assert.deepEqual(Array.from(output.proxies, proxy => proxy.name), ['HKG 01 x1']);
  assert.ok(!Object.hasOwn(output, 'proxy-providers'));
  assert.equal(output.dns.listen, '127.0.0.1:1153');
  const remote = { type: 'http', url: 'https://example.test/nodes.yaml' };
  for (const config of [
    { 'proxy-providers': { source: remote } },
    { proxies: payload, 'proxy-providers': { source: remote } },
    { 'proxy-providers': { source: { type: 'inline', payload, filter: 'HK' } } },
  ]) {
    const before = structuredClone(config);
    assert.throws(() => main(config), /provider-input.*Sub-Store.*Concord YAML/);
    assert.deepEqual(config, before);
  }
  assert.throws(() => main({ proxies: [] }), /Subscription contains no nodes/);
  assert.throws(() => main({ proxies: [node('Dialer', '203.0.113.12', { 'dialer-proxy': 'removed group' })] }), /dialer-dependency/);
  const rematch = { proxies: [{ name: 'Rematch', type: 'rematch', 'target-sub-rule': 'legacy' }], 'sub-rules': { legacy: ['MATCH,DIRECT'] } };
  const before = structuredClone(rematch);
  assert.throws(() => main(rematch), /rematch node depends on subscription sub-rules/);
  assert.deepEqual(rematch, before);
});

test('an error during overwrite reaches the host instead of returning a partial profile', () => {
  const context = load();
  context.applyMihomoFusedRuleSets = () => { throw new Error('fixture routing error'); };
  assert.throws(() => context.main({ proxies: [node('HKG 01')] }), /fixture routing error/);
});
