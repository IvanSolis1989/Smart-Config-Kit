'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const fullPath = path.join(root, 'Sing-box内核系/SingBox/SingBox(sing-box)-full.json');
const compatPath = path.join(root, 'Sing-box内核系/SingBox/SingBox(sing-box)-1.13.json');
const full = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
const compat = JSON.parse(fs.readFileSync(compatPath, 'utf8'));
const { splitTopLevel, toSingRule, toSingAndRule } = require('../../Sing-box内核系/SingBox/SingBox(sing-box)-generator.js');
test('sing-box rule parsing preserves top-level fields and nested logical payloads', () => {
  assert.deepEqual(splitTopLevel('AND,((PROCESS-NAME,Code Helper (Plugin)),(DOMAIN,api.example)),🤖 AI 服务'),
    ['AND', '((PROCESS-NAME,Code Helper (Plugin)),(DOMAIN,api.example))', '🤖 AI 服务']);
  const available = new Set(['seg-test']);
  assert.deepEqual(toSingRule('RULE-SET,seg-test,🤖 AI 服务', available),
    { rule_set: ['seg-test'], action: 'route', outbound: '🤖 AI 服务' });
  assert.deepEqual(toSingRule('DOMAIN,api.example,🔧 工具与服务', available),
    { domain: ['api.example'], action: 'route', outbound: '🔧 工具与服务' });
  assert.deepEqual(toSingAndRule('AND,((PROCESS-NAME,Code Helper (Plugin)),(DOMAIN,api.example)),🤖 AI 服务'),
    { process_name: ['Code Helper (Plugin)'], domain: ['api.example'], action: 'route', outbound: '🤖 AI 服务' });
});

test('1.14 and 1.13 profiles preserve identical routing, URLs and outbound topology', () => {
  assert.deepEqual(compat.outbounds, full.outbounds);
  assert.deepEqual(compat.route.rules, full.route.rules);
  assert.equal(compat.route.final, full.route.final);
  assert.equal(full.outbounds.filter(item => ['selector', 'urltest'].includes(item.type)).length, 54);
  const payload = ({ http_client, download_detour, ...ruleSet }) => ruleSet;
  assert.deepEqual(compat.route.rule_set.map(payload), full.route.rule_set.map(payload));
  assert.deepEqual(compat.dns.servers, full.dns.servers);
  assert.deepEqual(full.route.rules[0], { inbound: ['tun-in'], action: 'sniff' });
  assert.equal(full.route.rules.filter(rule => rule.action === 'sniff').length, 1);
});

test('each schema uses its supported download and DNS response mechanisms', () => {
  assert.equal(Object.hasOwn(full, '_meta'), false);
  assert.equal(Object.hasOwn(compat, '_meta'), false);
  assert.equal(Object.hasOwn(compat, 'http_clients'), false);
  const client = full.http_clients.find(item => item.tag === full.route.default_http_client);
  assert.ok(client);
  for (const item of full.route.rule_set) {
    assert.equal(item.http_client, client.tag);
    assert.equal(Object.hasOwn(item, 'download_detour'), false);
  }
  for (const item of compat.route.rule_set) {
    assert.equal(item.download_detour, client.detour);
    assert.equal(Object.hasOwn(item, 'http_client'), false);
  }
  const evaluation = full.dns.rules.findIndex(rule => rule.action === 'evaluate');
  const response = full.dns.rules.findIndex(rule => rule.match_response);
  assert.ok(evaluation >= 0 && response > evaluation);
  assert.equal(full.dns.rules[evaluation].server, 'dns_direct');
  assert.deepEqual(full.dns.rules[response].rule_set, ['geoip-cn']);
  assert.equal(full.dns.rules[response].action, 'respond');
  assert.equal(compat.dns.rules.some(rule => rule.match_response || rule.action === 'evaluate'), false);
  assert.equal(compat.dns.rules.find(rule => rule.rule_set?.includes('geoip-cn')).server, 'dns_direct');
  for (const config of [full, compat]) {
    assert.ok(config.dns.servers.every(server => server.type === 'https' && server.server && !server.address));
    assert.ok(config.inbounds.every(inbound => !inbound.sniff && !inbound.sniff_override_destination));
  }
});

const fusedDirectory = path.join(root, 'rulesets/generated/fused');
const fusedManifest = JSON.parse(fs.readFileSync(path.join(fusedDirectory, 'manifest.json'), 'utf8'));

// Issue #187 separates the WeChat download hostname from the sibling ad hostname.
// Include adjacent domain labels and both IP families to detect conversion widening.
const nativeProbes = [
  { provider: 'scki-download-guard-domain', action: 'route', outbound: '📥 下载更新', probes: [
    ['dldir1.qq.com', true], ['child.dldir1.qq.com', false], ['notdldir1.qq.com', false], ['dldir2.qq.com', false]
  ] },
  { provider: 'anti-ad', action: 'reject', probes: [
    ['dldir2.qq.com', true], ['dldir1.qq.com', false]
  ] },
  { provider: 'cn-ip', action: 'route', outbound: '🏠 国内网站', probes: [
    ['1.0.1.1', true], ['1.0.0.255', false], ['240e::1', true], ['2606:4700:4700::1111', false]
  ] }
];

function cleanCoreEnv() {
  const env = { ...process.env, NO_COLOR: '1' };
  for (const key of Object.keys(env)) if (key.startsWith('ENABLE_DEPRECATED_')) delete env[key];
  return env;
}

function runCore(binary, args, env) {
  const result = spawnSync(binary, args, { encoding: 'utf8', env, timeout: 30000, windowsHide: true });
  if (result.error) throw result.error;
  const output = result.stdout + result.stderr;
  assert.equal(result.status, 0, [args.join(' '), output].join('\n'));
  return output;
}

const executable = process.platform === 'win32' ? 'sing-box.exe' : 'sing-box';
const candidates = [
  ['1.14', 'SING_BOX_114_BIN', path.join(root, '.cache/official-singbox-1.14.3/sing-box-1.14.3-windows-amd64', executable), fullPath],
  ['1.13', 'SING_BOX_113_BIN', path.join(root, '.cache/fused-rule-sets/sing-box', executable), compatPath]
];
for (const [line, envName, fallbackBinary, filename] of candidates) {
  const explicitlyConfigured = Object.hasOwn(process.env, envName);
  const binary = explicitlyConfigured ? process.env[envName] : fallbackBinary;
  test(`official sing-box ${line} accepts its generated profile without legacy overrides`, { skip: !explicitlyConfigured && !fs.existsSync(binary) }, () => {
    assert.ok(binary && fs.existsSync(binary) && fs.statSync(binary).isFile(), `${envName} points to a missing or non-file executable: ${binary}`);
    const env = cleanCoreEnv();
    const version = runCore(binary, ['version'], env);
    assert.match(version, new RegExp(`sing-box version ${line.replace('.', '\\.')}\\.`));
    const checked = runCore(binary, ['check', '-c', filename], env);
    assert.doesNotMatch(checked, /deprecated|unknown field|FATAL/i);
  });

  test(`official sing-box ${line} matches fused source and binary assets at policy boundaries`,
    { skip: !explicitlyConfigured && !fs.existsSync(binary) }, () => {
      assert.ok(binary && fs.existsSync(binary) && fs.statSync(binary).isFile(),
        `${envName} points to a missing or non-file executable: ${binary}`);
      const env = cleanCoreEnv();
      const config = filename === fullPath ? full : compat;
      for (const { provider, action, outbound, probes } of nativeProbes) {
        const sourceSegment = fusedManifest.source_segments.find(segment =>
          segment.source_rules.some(rule => rule.startsWith(`RULE-SET,${provider},`)));
        const segment = fusedManifest.segments.find(item => item.id === sourceSegment?.id);
        const payload = segment?.files.sing_box;
        assert.ok(payload, `missing fused sing-box assets for ${provider}`);
        const route = config.route.rules.find(rule => rule.rule_set?.includes(segment.id));
        assert.equal(route?.action, action, segment.id);
        assert.equal(route.outbound, outbound, segment.id);
        for (const [format, asset] of [['source', payload.source], ['binary', payload.file]]) {
          const file = path.join(fusedDirectory, 'sing-box', asset);
          for (const [lookup, expected] of probes) {
            const output = runCore(binary, ['rule-set', 'match', '-f', format, file, '--', lookup], env);
            const label = `${segment.id} ${format} ${lookup}`;
            if (expected) assert.match(output, /^match rules\.\[\d+\]:/m, label);
            else assert.equal(output.trim(), '', label);
          }
        }
      }
    });

  test(`invalid explicit ${envName} fails instead of skipping the core check`, () => {
    const missing = path.join(root, '.cache', `missing-core-${process.pid}-${line}`, executable);
    assert.equal(fs.existsSync(missing), false);
    // Select only the corresponding core test so this subprocess cannot recurse
    // into these negative-path regressions or depend on another installed core.
    const pattern = `^official sing-box ${line.replace('.', '\\.')} accepts`;
    const childEnv = { ...process.env, [envName]: missing };
    delete childEnv.NODE_TEST_CONTEXT;
    const result = spawnSync(process.execPath, ['--test', '--test-name-pattern', pattern, __filename], {
      encoding: 'utf8', env: childEnv, timeout: 30000, windowsHide: true
    });
    assert.notEqual(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout + result.stderr, new RegExp(`${envName} points to a missing or non-file executable`));
  });
}
