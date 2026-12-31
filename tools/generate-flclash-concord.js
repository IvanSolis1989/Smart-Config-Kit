'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { SOURCE_GRAPH_VERSION, getClashPartyZeroTierPlanetProxyPolicy } = require('../rulesets/source/routing-graph');
const { writeRepositoryArtifact } = require('./lib/write-repository-artifact');

const ROOT = path.resolve(__dirname, '..');
const INPUT = 'Mihomo内核系/FlClash/FlClash(mihomo).js';
const VARIANTS = {
  smart: { label: 'Smart', output: 'Concord内核系/FlClash/FlClash(concord).js' },
  'url-test': { label: 'Normal', output: 'Concord内核系/FlClash/FlClash(concord-normal).js' },
};
const CHANGELOG = 'Concord内核系/FlClash/CHANGELOG.md';
const VERSION = `${SOURCE_GRAPH_VERSION}-concord-js.4`;
const BUILD = '2026-12-31';

const lf = source => source.replace(/\r\n/g, '\n');

function anchorIndex(source, anchor) {
  const index = source.indexOf(anchor);
  if (index < 0 || source.indexOf(anchor, index + anchor.length) >= 0) {
    throw new Error(`FlClash source anchor missing or duplicated: ${anchor.split('\n').find(Boolean)}`);
  }
  return index;
}

function replaceOnce(source, anchor, replacement) {
  const index = anchorIndex(source, anchor);
  return source.slice(0, index) + replacement + source.slice(index + anchor.length);
}

function renderConcordScript(input, groupMode = 'smart') {
  if (!Object.hasOwn(VARIANTS, groupMode)) throw new Error(`Unsupported Concord group mode: ${groupMode}`);
  const { label } = VARIANTS[groupMode];
  let source = lf(input);
  const version = source.match(/^const VERSION = '(v[^']+)'$/m)?.[1];
  if (!version?.startsWith(`${SOURCE_GRAPH_VERSION}-flclash.`)) {
    throw new Error(`FlClash source version ${version ?? '(missing)'} does not match ${SOURCE_GRAPH_VERSION}`);
  }
  const versionLine = `const VERSION = '${version}'`;
  source = source.slice(anchorIndex(source, versionLine));
  source = replaceOnce(source, versionLine, `const VERSION = '${VERSION}'`);
  const healthCheckOption = "const SCKI_HEALTH_CHECK_PROFILE = 'standard'";
  source = replaceOnce(source, healthCheckOption, [
    `// 测速组模式：'smart' 使用 Concord 原生智能组选路，'url-test' 按测速结果选路。本版本默认 '${groupMode}'。`,
    `const SCKI_CONCORD_GROUP_MODE = '${groupMode}'`,
    `const CONCORD_ZEROTIER_SELECTOR = ${JSON.stringify(getClashPartyZeroTierPlanetProxyPolicy())}`,
    healthCheckOption,
  ].join('\n'));

  // Shared routing, node preflight and DNS policy come from the maintained FlClash script.
  // FlClash v0.9.7 pins Concord 75f4014f32e149732979cf167485820199263400.
  // https://github.com/concord-net/concord/blob/75f4014f32e149732979cf167485820199263400/schema/config-schema.json
  source = replaceOnce(source, "  config['unified-delay'] = true", [
    "  delete config['global-client-fingerprint']",
    "  delete config['geodata-mode']",
    "  if (config['geox-url'] && typeof config['geox-url'] === 'object') delete config['geox-url'].geoip",
    "  config['unified-delay'] = true",
  ].join('\n'));
  source = replaceOnce(source, "  if (!config.dns.listen) config.dns.listen = '0.0.0.0:1053'\n", '');
  source = replaceOnce(source, "  config.dns['use-system-hosts'] = false", [
    "  config.dns['use-hosts'] = true",
    "  config.dns['use-system-hosts'] = false",
  ].join('\n'));
  source = replaceOnce(source, "  if (!config.profile) config.profile = {}", [
    "  if (!config.profile || typeof config.profile !== 'object' || Array.isArray(config.profile)) config.profile = {}",
    '  delete config.profile.tracing',
  ].join('\n'));
  source = replaceOnce(source, "  config.profile['tracing'] = true\n", '');
  const fingerprintStart = anchorIndex(source, '//  模块 K：注入智能 TLS 指纹\n');
  const sortingStart = anchorIndex(source, '//  模块 L：proxy-groups 最终排序\n');
  if (sortingStart <= fingerprintStart) throw new Error('FlClash fingerprint section must precede group sorting');
  source = source.slice(0, fingerprintStart) + source.slice(sortingStart);
  const customGroupBoundary = '    if (customInfo.installed) log()';
  source = replaceOnce(source, '    injectSmartFingerprint(config)\n', '');
  source = replaceOnce(source, customGroupBoundary, [
    customGroupBoundary,
    '    // Concord requires a recognized client fingerprint for REALITY. Preserve explicit node choices.',
    '    config.proxies.forEach(function(proxy) {',
    "      if (proxy['reality-opts']?.['public-key'] && !proxy['client-fingerprint']) proxy['client-fingerprint'] = 'chrome'",
    '    })',
  ].join('\n'));

  // FlClash v0.9.7 builds and checks profiles in Concord. Propagate script failures to the app.
  source = replaceOnce(source, "    if (!config || typeof config !== 'object') return config", [
    "    if (!config || typeof config !== 'object' || Array.isArray(config)) {",
    "      throw new Error('FlClash Concord: expected a subscription configuration object')",
    '    }',
    "    if (SCKI_CONCORD_GROUP_MODE !== 'url-test' && SCKI_CONCORD_GROUP_MODE !== 'smart') {",
    "      throw new Error(\"Invalid SCKI_CONCORD_GROUP_MODE: expected 'url-test' or 'smart'\")",
    '    }',
  ].join('\n'));
  source = replaceOnce(source,
    ' catch (customError) { log(`[${VERSION}] Custom proxy rejected: ${customError.message}`); return config }',
    ' catch (customError) { throw new Error(`[${VERSION}] Custom proxy rejected: ${customError.message}`) }');
  source = replaceOnce(source,
    "      log(`[${VERSION}] Node preflight rejected: ${nodePlan.reason}${nodePlan.reason === 'provider-input' ? '; flatten in SubStore for provider subscriptions' : ''}`)\n      return config",
    [
      "      var nextStep = nodePlan.reason === 'provider-input'",
      "        ? '; export inline proxies in Sub-Store or import the standalone Concord YAML profile for a remote provider'",
      "        : nodePlan.reason === 'no-explicit-nodes' ? '; select a profile containing proxies or literal inline provider payloads' : ''",
      '      throw new Error(`[${VERSION}] Node preflight rejected: ${nodePlan.reason}${nextStep}`)',
    ].join('\n'));
  source = replaceOnce(source, '    if (nodePlan.sourceCount === 0 && nodePlan.flattenedProviders === 0) return config', [
    '    if (nodePlan.sourceCount === 0) {',
    "      throw new Error(`[${VERSION}] Subscription contains no nodes; select a profile containing proxies or literal inline provider payloads`)",
    '    }',
    "    if (config['sub-rules'] && nodePlan.proxies.concat(rawCustomProxies).some(function(proxy) {",
    "      return proxy.type.toLowerCase() === 'rematch' && proxy['target-sub-rule']",
    '    })) {',
    '      throw new Error(`[${VERSION}] A rematch node depends on subscription sub-rules; use its original profile or export a plain node subscription`)',
    '    }',
  ].join('\n'));
  source = replaceOnce(source, '    cleanupSubscription(config)', [
    '    // Concord validates subscription sub-rules even if the new main rules never reference them.',
    "    delete config['sub-rules']",
    '    cleanupSubscription(config)',
  ].join('\n'));
  source = replaceOnce(source, '//  模块 E：区域组创建（url-test，非 Smart 内核等价写法）',
    '//  模块 E：构建区域测速组');
  source = replaceOnce(source, 'log(`[${VERSION}] url-test: "${name}" -> ${proxies.length} nodes`)',
    'log(`[${VERSION}] ${SCKI_CONCORD_GROUP_MODE}: "${name}" -> ${proxies.length} nodes`)');
  source = replaceOnce(source, 'Active url-test region groups:', 'Active business group candidates:');
  source = replaceOnce(source, [
    '  // FlClash: 必须用原地修改（splice/length=0），不能重新赋值（= []）。',
    '  //    QuickJS ↔ Dart FFI 桥接层：若创建新数组，Dart 端仍持有旧引用 → 修改丢失。',
  ].join('\n'), '  // 原地清空订阅组和规则数组，再按基线重建。');
  source = replaceOnce(source, '  // FlClash: 必须原地修改，不能重新赋值（QuickJS FFI 桥接层限制）',
    '  // 原地写回排序后的分组。');
  source = replaceOnce(source, "    // Preflight is side-effect free; keep FlClash's source array reference when committing it.",
    '    // Preflight is side-effect free. Replace subscription entries after validation.');

  const nodePreflight = 'SckiSubscriptionNodeFilter.preflight(config, Object.values(SMART).concat([GLOBAL_AUTO], Object.values(BIZ)), SCKI_MAX_NODE_MULTIPLIER)';
  source = replaceOnce(source, nodePreflight,
    'SckiSubscriptionNodeFilter.preflight(config, Object.values(SMART).concat([GLOBAL_AUTO, CONCORD_ZEROTIER_SELECTOR.groupName], Object.values(BIZ)), SCKI_MAX_NODE_MULTIPLIER)');
  const zeroTierApply = "    SckiTrafficOptions.applyZeroTierPlanetProxy(config.rules, runtimeOptions.zeroTierPlanetProxy, config['proxy-groups'].map(function(group) { return group.name }))";
  source = replaceOnce(source, zeroTierApply, [
    '    // FlClash applies the saved profile choice after JS. PASS resumes rule matching in Concord.',
    '    const { groupName, disabledChoice, targetGroup, rules } = CONCORD_ZEROTIER_SELECTOR',
    '    const zeroTierChoices = [disabledChoice]',
    "    if (config['proxy-groups'].some(group => group.name === targetGroup)) {",
    '      if (runtimeOptions.zeroTierPlanetProxy) zeroTierChoices.unshift(targetGroup)',
    '      else zeroTierChoices.push(targetGroup)',
    '    }',
    "    config['proxy-groups'].push({ name: groupName, type: 'select', proxies: zeroTierChoices })",
    '    config.rules.unshift(...rules)',
  ].join('\n'));

  const sortGroups = '    sortProxyGroups(config)';
  source = replaceOnce(source, sortGroups, [
    sortGroups,
    '    // 业务候选和测速参数确定后，再切换已生成测速组的组型。',
    "    if (SCKI_CONCORD_GROUP_MODE === 'smart') {",
    "      config['proxy-groups'].forEach(function(group) {",
    "        if (group.type === 'url-test' && activeSmartNames.has(group.name)) group.type = 'smart'",
    '      })',
    '    }',
  ].join('\n'));

  // Remove the inherited log-and-return catch. This is the final block of the source file.
  const swallowedFailure = '  } catch (e) {\n    log(`[${VERSION}] Error:`, e)\n    return config\n  }\n}';
  const mainStart = anchorIndex(source, 'function main(config) {\n  try {\n');
  const catchStart = anchorIndex(source, swallowedFailure);
  if (catchStart <= mainStart || source.slice(catchStart + swallowedFailure.length).trim()) {
    throw new Error('FlClash main error handler must be the final block');
  }
  const bodyStart = mainStart + 'function main(config) {\n  try {\n'.length;
  const body = source.slice(bodyStart, catchStart).replace(/^  /gm, '');
  source = source.slice(0, mainStart) + `function main(config) {\n${body}}\n`;

  return [
    `// FlClash Concord ${label} JavaScript 覆写脚本 ${VERSION} | Build: ${BUILD}`,
    `// FlClash v0.9.7 (Concord) · 普通 URL 或文件配置的扩展脚本 · 动态分组、${groupMode} 与融合规则`,
    `// 规则源：rulesets/source/routing-graph.js ${SOURCE_GRAPH_VERSION}`,
    `// 变更历史：见 ${CHANGELOG}`,
    `// 由 node tools/generate-flclash-concord.js 从 ${INPUT} 生成，请在生成器或上游源中修改。`,
    '// 订阅需要内联 proxies 或纯 type: inline 的 provider payload，远程 provider 需先导出为内联节点。',
    '', source,
  ].join('\n');
}

function main(args) {
  const check = args.length === 1 && args[0] === '--check';
  if (args.length && !check) throw new Error('Usage: node tools/generate-flclash-concord.js [--check]');
  const input = fs.readFileSync(path.join(ROOT, INPUT), 'utf8');
  for (const [groupMode, { output }] of Object.entries(VARIANTS)) {
    const target = path.join(ROOT, output);
    const expected = renderConcordScript(input, groupMode);
    if (check) {
      if (!fs.existsSync(target) || lf(fs.readFileSync(target, 'utf8')) !== expected) {
        throw new Error(`${output} is missing or out of date; run node tools/generate-flclash-concord.js`);
      }
      console.log(`${output} is up to date (${VERSION})`);
    } else {
      writeRepositoryArtifact(target, expected);
      console.log(`Generated ${output} (${VERSION})`);
    }
  }
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { renderConcordScript };
