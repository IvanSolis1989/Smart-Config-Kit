'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { BIZ, GLOBAL_SELECTOR } = require('../../rulesets/source/routing-graph');
const root = path.resolve(__dirname, '../..');
const jsTargets = [
  'Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js',
  'Mihomo内核系/Clash Party/ClashParty(mihomo).js',
  'Mihomo内核系/FlClash/FlClash(mihomo).js',
];
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
function fixture() {
  return {
    proxies: [
      { name: '香港 HK 01', type: 'ss', server: 'hk.node.test', port: 443, cipher: 'aes-128-gcm', password: 'synthetic' },
      { name: '美国 US 01', type: 'ss', server: 'us.node.test', port: 443, cipher: 'aes-128-gcm', password: 'synthetic' },
    ],
    'proxy-groups': [],
    rules: [],
    dns: { 'proxy-server-nameserver': ['1.1.1.1'], nameserver: ['10.0.0.53', '8.8.8.8'] },
    hosts: { 'hk.node.test': ['192.0.2.10'], 'unrelated.test': ['192.0.2.99'] },
  };
}
function run(target, mutate = '', input = fixture()) {
  const source = read(target);
  const context = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
  new vm.Script(source, { filename: target }).runInContext(context);
  if (mutate) vm.runInContext(mutate, context);
  context.input = plain(input);
  const output = plain(vm.runInContext('main(input)', context));
  return { context, output };
}
test('adapters use the original emoji names without overriding them with SVG group icons', () => {
  const groupNames = [
    GLOBAL_SELECTOR.name, GLOBAL_SELECTOR.automatic, ...GLOBAL_SELECTOR.regions,
    ...GLOBAL_SELECTOR.residential, ...Object.values(BIZ),
  ].sort();
  const allNames = [...groupNames, '🛰️ ZeroTier 根节点', '🧩 自建节点', '🔗 链式中转'].sort();
  for (const target of jsTargets) {
    const source = read(target);
    assert.match(source.slice(0, 2000), /Compatible_With_Bettbox/, target);
    const { context } = run(target);
    const metadata = plain(vm.runInContext('({options:ruleOptionsEnable, services:serviceConfigs, policyGroupOptions:Compatible_With_Bettbox.policyGroupOptions})', context));
    assert.ok(metadata.policyGroupOptions.includes('🤖 AI 服务'));
    assert.ok(metadata.policyGroupOptions.includes('📺 国内流媒体'));
    assert.ok(!metadata.policyGroupOptions.includes('🐟 漏网之鱼'));
    assert.ok(!metadata.policyGroupOptions.includes('🛑 广告拦截'));
    assert.deepEqual(metadata.services.map(item => item.name).sort(), allNames, target);
    assert.ok(metadata.services.every(item => item.icon === ''), target);
    assert.equal(metadata.options['节点IPv4优先'], false);
    assert.equal(metadata.options['节点IPv6优先'], false);
    assert.equal(metadata.options['订阅Node-DNS增强'], false);
    assert.equal(metadata.options['链式代理'], false);
  }
  for (const target of [...jsTargets, 'Concord内核系/FlClash/FlClash(concord).js',
    'Concord内核系/FlClash/FlClash(concord-normal).js', 'Meow内核系/Aerove Lite/AeroveLite(meow).js']) {
    const { output } = run(target);
    const groups = output['proxy-groups'];
    for (const name of ['🌍 全球节点', '🇭🇰 香港节点', '🤖 AI 服务', '🧑‍💼 会议协作', 'Ⓜ️ 微软服务']) {
      assert.ok(groups.some(group => group.name === name), `${target}: ${name}`);
    }
    for (const group of groups) {
      assert.ok(allNames.includes(group.name), `${target}: ${group.name}`);
      assert.equal(Object.hasOwn(group, 'icon'), false, `${target}: ${group.name}`);
    }
  }
  for (const relative of ['Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml', 'Concord内核系/FlClash/FlClash(concord).yaml']) {
    const text = read(relative);
    const names = Array.from(text.matchAll(/^(?:- |  )name: '([^']+)'/gm), match => match[1]);
    assert.deepEqual(names.sort(), groupNames, relative);
    assert.doesNotMatch(text, /^  icon:/m, relative);
  }
  for (const relative of ['Mihomo内核系/OpenClash/OpenClash(mihomo).sh', 'Mihomo内核系/OpenClash/OpenClash(mihomo-smart).sh']) {
    const text = read(relative);
    assert.doesNotMatch(text, /SCKI_GROUP_ICONS|group\["icon"\] =|\/group-icons\//, relative);
    assert.match(text, /🌍 全球节点.*♻️ 全球自动/, relative);
  }
});
test('Bettbox service toggles remove groups and retarget rules to direct or international fallbacks', () => {
  for (const target of jsTargets) {
    const { output } = run(target, "ruleOptionsEnable['🤖 AI 服务'] = false; ruleOptionsEnable['📺 国内流媒体'] = false;");
    assert.equal(output['proxy-groups'].some(group => group.name === '🤖 AI 服务'), false, target);
    assert.equal(output['proxy-groups'].some(group => group.name === '📺 国内流媒体'), false, target);
    assert.equal(output.rules.some(rule => /(?:^|,)🤖 AI 服务(?:,|$)/.test(rule)), false, target);
    assert.equal(output.rules.some(rule => /(?:^|,)📺 国内流媒体(?:,|$)/.test(rule)), false, target);
    assert.ok(output.rules.some(rule => /(?:\bAI|🤖|人工智能)/.test(rule) || rule.includes('🤖') === false));
    assert.ok(output.rules.some(rule => rule.endsWith(',🌐 国外网站')), target);
    assert.ok(output.rules.some(rule => rule.endsWith(',🏠 国内网站')), target);
    assert.ok(output.rules.includes('MATCH,🐟 漏网之鱼'), target);
  }
});
test('IPv4/IPv6 preference mutates only subscription nodes and both-on has no effect', () => {
  for (const target of jsTargets) {
    const v4 = run(target, "ruleOptionsEnable['节点IPv4优先'] = true;").output;
    assert.ok(v4.proxies.every(proxy => proxy['ip-version'] === 'ipv4-prefer'), target);
    for (const proxy of v4.proxies) delete proxy['ip-version'];
    const v6 = run(target, "ruleOptionsEnable['节点IPv6优先'] = true;").output;
    assert.ok(v6.proxies.every(proxy => proxy['ip-version'] === 'ipv6-prefer'), target);
    for (const proxy of v6.proxies) delete proxy['ip-version'];
    const both = run(target, "ruleOptionsEnable['节点IPv4优先'] = true; ruleOptionsEnable['节点IPv6优先'] = true;").output;
    assert.ok(both.proxies.every(proxy => proxy['ip-version'] === undefined), target);
  }
});
test('custom nodes, collision renaming and chain relay work in all desktop JS adapters', () => {
  const custom = JSON.stringify([
    { name: '香港 HK 01', type: 'trojan', server: '198.51.100.10', port: 443, password: 'synthetic' },
    { name: '自建-落地', type: 'trojan', server: '198.51.100.11', port: 443, password: 'synthetic' },
  ]);
  for (const target of jsTargets) {
    const source = read(target).replace('const SCKI_CUSTOM_PROXIES = []', `const SCKI_CUSTOM_PROXIES = ${custom}`);
    const context = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
    new vm.Script(source, { filename: target }).runInContext(context);
    vm.runInContext("ruleOptionsEnable['链式代理'] = true; ruleOptionsEnable['节点IPv4优先'] = true;", context);
    context.input = plain(fixture());
    const output = plain(vm.runInContext('main(input)', context));
    const customNames = output.proxies.slice(2).map(proxy => proxy.name);
    assert.deepEqual(customNames, ['自建-香港 HK 01', '自建-落地'], target);
    assert.ok(output.proxies.slice(2).every(proxy => proxy['dialer-proxy'] === '🔗 链式中转'), target);
    assert.ok(output.proxies.slice(2).every(proxy => proxy['ip-version'] === undefined), target);
    assert.ok(output.proxies.slice(0, 2).every(proxy => proxy['ip-version'] === 'ipv4-prefer'), target);
    const chain = output['proxy-groups'].find(group => group.name === '🔗 链式中转');
    assert.deepEqual(chain.proxies, ['香港 HK 01', '美国 US 01'], target);
    assert.equal(Object.hasOwn(chain, 'icon'), false, target);
    const customGroup = output['proxy-groups'].find(group => group.name === '🧩 自建节点');
    assert.deepEqual(customGroup.proxies, customNames, target);
    assert.equal(Object.hasOwn(customGroup, 'icon'), false, target);
    const global = output['proxy-groups'].find(group => group.name === '🌍 全球节点');
    assert.ok(global.proxies.includes('🧩 自建节点') && global.proxies.includes('🔗 链式中转'), target);
  }
});
test('invalid custom node input fails before mutating the configuration', () => {
  for (const target of jsTargets) {
    const source = read(target).replace('const SCKI_CUSTOM_PROXIES = []', "const SCKI_CUSTOM_PROXIES = [{ name: 'bad', type: 'trojan', server: '198.51.100.10', port: 99999 }]");
    const context = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
    new vm.Script(source, { filename: target }).runInContext(context);
    const input = fixture(); const before = plain(input);
    context.input = plain(input);
    const output = plain(vm.runInContext('main(input)', context));
    assert.deepEqual(output, before, target);
  }
});
test('enhanced Node-DNS is explicit while adaptive remains bounded', () => {
  for (const target of jsTargets) {
    const input = fixture(); input.dns['proxy-server-nameserver'] = [];
    const adaptive = run(target, '', input).output;
    assert.equal(adaptive.hosts['hk.node.test'], undefined, target);
    assert.equal(adaptive.dns['proxy-server-nameserver-policy']?.['hk.node.test'], undefined, target);
    const enhanced = run(target, "ruleOptionsEnable['订阅Node-DNS增强'] = true;", plain(input)).output;
    assert.deepEqual(enhanced.hosts['hk.node.test'], ['192.0.2.10'], target);
    assert.deepEqual(plain(enhanced.dns['proxy-server-nameserver-policy']['hk.node.test']), ['10.0.0.53'], target);
    assert.equal(enhanced.hosts['unrelated.test'], undefined, target);
  }
});
