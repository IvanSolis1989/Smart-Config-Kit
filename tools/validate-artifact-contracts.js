#!/usr/bin/env node
'use strict';
const { resolveContractSegments } = require('./lib/fused-contract-segments');
const CONTRACT_SEGMENTS = resolveContractSegments();

const childProcess = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const vm = require('node:vm');
const {
  MAX_JSDELIVR_ASSET_BYTES,
  generatedAssetUrls,
  validateGeneratedRemoteAssetSizes,
} = require('./validate-generated-remote-asset-size');
const { validateEgernGenerationManifest } = require('./lib/egern-generation-manifest');
const { buildKaring, readInputs: readKaringInputs, checkKaringOutputs,
  PROFILE_PATH: KARING_PROFILE_PATH, MANIFEST_PATH: KARING_MANIFEST_PATH } = require('./generate-karing');
const { parseCidr } = require('./lib/fused-rule-optimizer');
const { validateQxRunningModeTrigger } = require('./lib/qx-running-mode-trigger');
const { prepareUpdates: prepareBusinessDnsUpdates, renderBlock: renderBusinessDnsBlock } = require('./sync-business-dns-policy');
const { compileBusinessDnsPolicy } = require('./lib/business-dns-policy');
const {
  getAssetRevisionFromUrl,
  repositoryAssetUrl,
} = require('./lib/generated-asset-url');
const {
  formatIssues: formatCapabilityMatrixIssues,
  readClientCapabilityMatrix,
  renderClientCapabilityMatrix,
  validateClientCapabilityMatrix,
} = require('./lib/client-capability-matrix');
const {
  readProfileContract,
  validateProfileContract,
} = require('./lib/subscription-adapter-profiles');
const {
  SOURCE_GRAPH_ID,
  GLOBAL_SELECTOR,
  DOMESTIC_AUTHORITY_ANCHOR_RULE,
  GENERIC_INTL_FALLBACK_RULES,
  getRawRoutingGraph,
  getMihomoNormalizedRoutingGraph,
  getTrafficOptions,
  getQuicRules,
} = require('../rulesets/source/routing-graph');

const REPO_ROOT = path.resolve(__dirname, '..');
const CURRENT_FUSED = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'rulesets/generated/fused/manifest.json'), 'utf8'));
const CURRENT_MRS = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'rulesets/generated/mihomo-mrs/manifest.json'), 'utf8'));
const CURRENT_SOURCE = getMihomoNormalizedRoutingGraph();
const GAME_CN_GUARD_ID = CURRENT_FUSED.source_segments.find(row => row.policy === '🕹️ 国内游戏' && row.source_rules.some(rule => rule.startsWith('RULE-SET,scki-game-cn-guard,')))?.id;
if (!GAME_CN_GUARD_ID) throw new Error('Missing source-bound domestic game guard segment');
const EXPECTED_BUSINESS_GROUPS = 33;
const EXPECTED_REGION_GROUPS = 22;
const EXPECTED_GROUPS = EXPECTED_BUSINESS_GROUPS + EXPECTED_REGION_GROUPS + 1;
const EXPECTED_SINGBOX_GROUPS = 54;
const EXPECTED_SINGBOX_URLTEST_GROUPS = 2;
const EXPECTED_PASSWALL_RULES = CURRENT_FUSED.generated_passwall_files;
const TRAFFIC_OPTIONS = getTrafficOptions();
const EXPECTED_REGION_TEST_INTERVAL_SECONDS = TRAFFIC_OPTIONS.healthCheckProfile === 'power-save' ? 900 : 300;
const EXPECTED_SINGBOX_URLTEST_INTERVAL = TRAFFIC_OPTIONS.healthCheckProfile === 'power-save' ? '15m' : '5m';
const EXPECTED_QUIC_RULES = getQuicRules(TRAFFIC_OPTIONS.quicPolicy);
const SOURCE_FULL_PROVIDERS = Object.keys(CURRENT_SOURCE["rule-providers"]).length;
const SOURCE_FULL_RULES = CURRENT_SOURCE.rules.length;
const MIN_FULL_PROVIDERS = CURRENT_FUSED.fused_provider_count;
const EXPECTED_SINGBOX_RUNTIME_GEO_RULE_SETS = 7;
const MIN_FULL_RULES = CURRENT_FUSED.fused_rule_count;
const EXPECTED_FUSED_SEGMENTS = CURRENT_FUSED.segment_count;
const EXPECTED_FUSED_MOBILE_SEGMENTS = CURRENT_FUSED.generated_srs_files;
const EXPECTED_FUSED_INLINE_RULES = CURRENT_FUSED.inline_rule_count;
const EXPECTED_FUSED_MRS_FILES = CURRENT_FUSED.generated_mrs_files;
const EXPECTED_FUSED_SRS_FILES = CURRENT_FUSED.generated_srs_files;
const EXPECTED_FUSED_PASSWALL_FILES = CURRENT_FUSED.generated_passwall_files;
const EXPECTED_FUSED_XRAY_SEGMENTS = CURRENT_FUSED.generated_xray_fused_segments;
const EXPECTED_XRAY_RULES = CURRENT_FUSED.generated_xray_rules;
const EXPECTED_MIHOMO_MRS_CONVERTED = CURRENT_MRS.converted.length;
const EXPECTED_MIHOMO_MRS_SPLIT = CURRENT_MRS.split.length;
const EXPECTED_MIHOMO_MRS_PARTIAL = CURRENT_MRS.partial.length;
const EXPECTED_MIHOMO_MRS_EXISTING = CURRENT_MRS.existing_mrs.length;
const EXPECTED_MIHOMO_MRS_RETAINED = CURRENT_MRS.retained.length;
const EXPECTED_MIHOMO_MRS_FILES = [...CURRENT_MRS.converted, ...CURRENT_MRS.split, ...CURRENT_MRS.partial].reduce((sum, row) => sum + row.generated.length, 0);
const EXPECTED_MIHOMO_MRS_RESIDUAL_FILES = CURRENT_MRS.partial.length;
const EXPECTED_MIHOMO_MRS_PROVIDER_REFS = EXPECTED_MIHOMO_MRS_FILES + EXPECTED_MIHOMO_MRS_EXISTING;
const EXPECTED_SINGBOX_ROUTE_RULES = CURRENT_FUSED.generated_xray_rules - 1;
const RESTRICTED_SITE = '\u{1F6AB} \u53D7\u9650\u7F51\u7AD9';
const RESTRICTED_SITE_RUBY = '\\U0001F6AB \u53D7\u9650\u7F51\u7AD9';
const CLOUD_CDN = '\u2601\uFE0F \u4E91\u4E0ECDN';
const SUPPLEMENTAL_RULESET_BASE = 'https://fastly.jsdelivr.net/gh/IvanSolis1989/Smart-Config-Kit@main/rulesets/supplemental';
const SOURCE_GRAPH_FILE = 'rulesets/source/routing-graph.js';
const SUPPLEMENTAL_CLASH_RULESETS = [
  { id: 'scki-adfp-direct', file: 'adfp-direct', policy: 'DIRECT' },
  { id: 'scki-adfp-intl-site', file: 'adfp-intl-site', policy: '🌐 国外网站' },
  { id: 'scki-adfp-payments', file: 'adfp-payments', policy: '🏦 金融支付' },
  { id: 'scki-adfp-ai', file: 'adfp-ai', policy: '🤖 AI 服务' },
  { id: 'scki-cnmedia-guard', file: 'cnmedia-guard', policy: '📺 国内流媒体' },
  { id: 'scki-local-direct', file: 'local-direct', policy: 'DIRECT' },
  { id: 'scki-local-process-direct', file: 'local-process-direct', policy: 'DIRECT', process: true },
  { id: 'scki-work-process', file: 'work-process', policy: '🧑‍💼 会议协作', process: true },
  { id: 'scki-gfw-guard', file: 'gfw-guard', policy: '🚫 受限网站' },
  { id: 'scki-youtube-guard', file: 'youtube-guard', policy: '📹 YouTube' },
  { id: 'scki-google-mail-intl', file: 'google-mail-intl', policy: '🌐 国外网站' },
  { id: 'scki-google-work', file: 'google-work', policy: '🧑‍💼 会议协作' },
  { id: 'scki-download-guard', file: 'download-guard', policy: '📥 下载更新' },
  { id: 'scki-cnsite-guard', file: 'cnsite-guard', policy: '🏠 国内网站' },
  { id: 'scki-work-guard', file: 'work-guard', policy: '🧑‍💼 会议协作' },
  { id: 'scki-ai-supplement', file: 'ai-supplement', policy: '🤖 AI 服务' },
];
const SUPPLEMENTAL_MOBILE_CLASH_RULESETS = SUPPLEMENTAL_CLASH_RULESETS.filter((spec) => !spec.process);
const SUPPLEMENTAL_SURGE_PROCESS_RULESETS = [
  { id: 'scki-local-process-direct', file: 'local-process-direct', policy: 'DIRECT' },
  { id: 'scki-work-process', file: 'work-process', policy: '🧑‍💼 会议协作' },
];
// v5.4.21 #4: DoH-over-IP bootstrap + 1 plaintext fallback
const DNS_BOOTSTRAP_DOH_OVER_IP = ['https://223.5.5.5/dns-query', 'https://223.6.6.6/dns-query', 'https://8.8.8.8/dns-query', 'https://1.1.1.1/dns-query'];
const DNS_BOOTSTRAP_IPS = [...DNS_BOOTSTRAP_DOH_OVER_IP, '223.5.5.5'];
const DNS_BOOTSTRAP_PLAINTEXT = ['223.5.5.5', '119.29.29.29', '1.1.1.1', '8.8.8.8'];
const DNS_DOMESTIC_DOH = ['https://dns.alidns.com/dns-query', 'https://doh.pub/dns-query'];
const DNS_FOREIGN_DOH = ['https://cloudflare-dns.com/dns-query', 'https://dns.google/dns-query'];
const DNS_PROXY_DOH = [...DNS_FOREIGN_DOH, ...DNS_DOMESTIC_DOH];
const STUN_DIRECT_PORTS = [3478, 3479, 5349, 19302, 19305, 19307];
const STUN_FAKE_IP_FILTER_ENTRIES = [
  '+.stun.*.*',
  '+.stun.*.*.*',
  '+.turn.*.*',
  '+.turn.*.*.*',
  'stun.l.google.com',
  'stun1.l.google.com',
  'stun2.l.google.com',
  'stun3.l.google.com',
  'stun4.l.google.com',
  'global.turn.twilio.com',
];
const REQUIRED_FAKE_IP_FILTER_ENTRIES = [
  '+.pub.3gppnetwork.org',
  '+.ntp.org.cn',
  '+.time.edu.cn',
  'time1.cloud.tencent.com',
  'captive.apple.com',
  '+.bing.com',
  '+.miwifi.com',
  '+.courier.push.apple.com',
  '+.miui.com',
  '+.xiaomi.com',
  '+.xiaomi.net',
  '+.mijia.tech',
  '+.gotui.com',
  '+.argotunnel.com',
  '+.tailscale.com',
  '+.tailscale.io',
  'time-ios.apple.com',
  '+.srv.nintendo.net',
  'xbox.*.microsoft.com',
  'teredo.*.*',
  'teredo.*.*.*',
];
const DOUYIN_CNMEDIA_DOMAINS = [
  'douyin.com',
  'douyincdn.com',
  'douyinpic.com',
  'douyinstatic.com',
  'douyinvod.com',
  'idouyinvod.com',
  'iesdouyin.com',
  'iesdouyin.net',
  'amemv.com',
  'zjcdn.com',
];
const AMAP_DOMAINS = [
  'a-map.cn',
  'a-map.co',
  'a-map.link',
  'a-map.vip',
  'acloudrender.com',
  'amap.com',
  'amapauto.com',
  'anav.com',
  'autonavi.com',
  'gaode.com',
];
const PASSWALL_AMAP_REQUIRED = AMAP_DOMAINS.map((domain) => `domain:${domain}`);
const CN_GAME_PRIORITY_DOMAINS = ['mihoyo.com', 'yuanshen.com'];
const PASSWALL_CN_GAME_REQUIRED = [
  'domain:mihoyo.com',
  'domain:miyoushe.com',
  'domain:yuanshen.com',
  'domain:game.163.com',
  'domain:netease.com',
  'domain:wegame.com',
  'domain:wanmei.com',
  'domain:battlenet.com.cn',
];
const PRE_AD_NEUTRAL_PROVIDERS = new Set(['scki-local-direct', 'scki-local-direct-domain', 'scki-local-direct-ipcidr']);
const SINGBOX_BUSINESS_ORDER = [
  '🤖 AI 服务',
  '💰 加密货币',
  '🏦 金融支付',
  '💬 即时通讯',
  '📱 社交媒体',
  '🧑‍💼 会议协作',
  '📺 国内流媒体',
  '🎵 TikTok',
  '🎥 Netflix',
  '🎬 Disney+',
  '📡 HBO/Max',
  '📺 Hulu',
  '🎬 Prime Video',
  '📹 YouTube',
  '🎵 音乐流媒体',
  '🇭🇰 香港流媒体',
  '🇹🇼 台湾流媒体',
  '🇯🇵 日韩流媒体',
  '🇪🇺 欧洲流媒体',
  '🌐 其他国外流媒体',
  '🕹️ 国内游戏',
  '🎮 国外游戏',
  '🔍 Google 服务',
  '🔧 工具与服务',
  'Ⓜ️ 微软服务',
  '🍎 苹果服务',
  '📥 下载更新',
  '🛰️ BT/PT Tracker',
  '🏠 国内网站',
  '🚫 受限网站',
  '🌐 国外网站',
  '🐟 漏网之鱼',
  '🛑 广告拦截',
];

// 用户报告的真实节点名：小写 ISO alpha-2 紧接数字编号必须进入主区域及其大区。
// 这组用例同时约束 JS、Mihomo YAML、OpenClash Ruby 和 Apple 文本产物。
const LOWERCASE_NUMBERED_REGION_CASES = [
  { name: 'yun hk01', region: 'HK', primary: '🇭🇰 香港节点', aggregate: '🌏 亚太节点', home: '🏡 香港家宽', aggregateHome: '🏡 亚太家宽', loonFilter: 'HK_Filter' },
  { name: 'yun hk02', region: 'HK', primary: '🇭🇰 香港节点', aggregate: '🌏 亚太节点', home: '🏡 香港家宽', aggregateHome: '🏡 亚太家宽', loonFilter: 'HK_Filter' },
  { name: 'yun hk03', region: 'HK', primary: '🇭🇰 香港节点', aggregate: '🌏 亚太节点', home: '🏡 香港家宽', aggregateHome: '🏡 亚太家宽', loonFilter: 'HK_Filter' },
  { name: 'yun hk04', region: 'HK', primary: '🇭🇰 香港节点', aggregate: '🌏 亚太节点', home: '🏡 香港家宽', aggregateHome: '🏡 亚太家宽', loonFilter: 'HK_Filter' },
  { name: 'yun us01', region: 'US', primary: '🇺🇸 美国节点', aggregate: '🌎 美洲节点', home: '🏡 美国家宽', aggregateHome: '🏡 美洲家宽', loonFilter: 'US_Filter' },
  { name: 'yun us02', region: 'US', primary: '🇺🇸 美国节点', aggregate: '🌎 美洲节点', home: '🏡 美国家宽', aggregateHome: '🏡 美洲家宽', loonFilter: 'US_Filter' },
  { name: 'yun us03', region: 'US', primary: '🇺🇸 美国节点', aggregate: '🌎 美洲节点', home: '🏡 美国家宽', aggregateHome: '🏡 美洲家宽', loonFilter: 'US_Filter' },
  { name: 'yun us04', region: 'US', primary: '🇺🇸 美国节点', aggregate: '🌎 美洲节点', home: '🏡 美国家宽', aggregateHome: '🏡 美洲家宽', loonFilter: 'US_Filter' },
  { name: 'yun jp01', region: 'JP', primary: '🇯🇵 日韩节点', aggregate: '🌏 亚太节点', home: '🏡 日韩家宽', aggregateHome: '🏡 亚太家宽', loonFilter: 'JPKR_Filter' },
  { name: 'yun sg01', region: 'SG', primary: '🇸🇬 狮城节点', aggregate: '🌏 亚太节点', home: '🏡 狮城家宽', aggregateHome: '🏡 亚太家宽', loonFilter: 'SG_Filter' },
  { name: 'yun us05', region: 'US', primary: '🇺🇸 美国节点', aggregate: '🌎 美洲节点', home: '🏡 美国家宽', aggregateHome: '🏡 美洲家宽', loonFilter: 'US_Filter' },
  { name: 'yun tw01', region: 'TW', primary: '🇹🇼 台湾节点', aggregate: '🌏 亚太节点', home: '🏡 台湾家宽', aggregateHome: '🏡 亚太家宽', loonFilter: 'TW_Filter' },
];
// Apple 文本产物仅应为小写短码紧接编号的写法新增匹配，不能吸收普通英文短词。
const LOWERCASE_UNNUMBERED_ISO_GUARDS = [
  { name: 'plain hk label', group: '🇭🇰 香港节点' },
  { name: 'plain us label', group: '🇺🇸 美国节点' },
  { name: 'plain jp label', group: '🇯🇵 日韩节点' },
  { name: 'plain sg label', group: '🇸🇬 狮城节点' },
  { name: 'plain tw label', group: '🇹🇼 台湾节点' },
  { name: 'plain in label', group: '🌏 亚太节点' },
];
const LOON_REGION_GROUP_TO_FILTER = {
  '🇭🇰 香港节点': 'HK_Filter',
  '🏡 香港家宽': 'HK_HOME_Filter',
  '🇹🇼 台湾节点': 'TW_Filter',
  '🏡 台湾家宽': 'TW_HOME_Filter',
  '🇯🇵 日韩节点': 'JPKR_Filter',
  '🏡 日韩家宽': 'JPKR_HOME_Filter',
  '🇸🇬 狮城节点': 'SG_Filter',
  '🏡 狮城家宽': 'SG_HOME_Filter',
  '🌏 亚太节点': 'APAC_Filter',
  '🏡 亚太家宽': 'APAC_HOME_Filter',
  '🇺🇸 美国节点': 'US_Filter',
  '🏡 美国家宽': 'US_HOME_Filter',
  '🌎 美洲节点': 'AM_Filter',
  '🏡 美洲家宽': 'AM_HOME_Filter',
};

const ARTIFACT_FILES = [
  KARING_PROFILE_PATH,
  KARING_MANIFEST_PATH,
  'Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js',
  'Mihomo内核系/Clash Party/ClashParty(mihomo).js',
  'Mihomo内核系/FlClash/FlClash(mihomo).js',
  'Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml',
  'Concord内核系/FlClash/FlClash(concord).yaml',
  '独立内核系/Stash/Stash.yaml',
  'Mihomo内核系/OpenClash/OpenClash(mihomo).conf',
  'Mihomo内核系/OpenClash/OpenClash(mihomo).sh',
  'Mihomo内核系/OpenClash/OpenClash(mihomo-smart).sh',
  '独立内核系/Shadowrocket/Shadowrocket.conf',
  '独立内核系/Surge/Surge.conf',
  '独立内核系/Loon/Loon.conf',
  '独立内核系/Quantumult X/QuantumultX.conf',
  'Sing-box内核系/SingBox/SingBox(sing-box)-full.json',
  'Sing-box内核系/SingBox/SingBox(sing-box)-1.13.json',
  '独立内核系/Egern/Egern.yaml',
  'Xray内核系/v2rayN/v2rayN(xray).json',
  '双内核系/Passwall/Passwall(xray+sing-box)-apply.sh',
  '双内核系/Passwall/Passwall(xray+sing-box).conf',
  '双内核系/Passwall2/Passwall2(xray+sing-box)-apply.sh',
  '双内核系/Passwall2/Passwall2(xray+sing-box).conf',
];

function usage() {
  return [
    'Usage: node tools/validate-artifact-contracts.js [--json] [--verbose]',
    '       [--write-manifest <path>] [--strict-ruby]',
    '',
    'Validates cross-client artifact contracts without changing published files.',
  ].join('\n');
}

function parseArgs(argv) {
  const options = {
    json: false,
    verbose: false,
    strictRuby: false,
    manifestPath: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      process.exit(0);
    }
    if (arg === '--json') {
      options.json = true;
      continue;
    }
    if (arg === '--verbose') {
      options.verbose = true;
      continue;
    }
    if (arg === '--strict-ruby') {
      options.strictRuby = true;
      continue;
    }
    if (arg === '--write-manifest') {
      options.manifestPath = argv[i + 1];
      if (!options.manifestPath) throw new Error('--write-manifest requires a path');
      i += 1;
      continue;
    }
    throw new Error(`Unknown argument: ${arg}\n${usage()}`);
  }
  return options;
}

function relPath(...parts) {
  return path.join(REPO_ROOT, ...parts);
}

function readText(relativePath) {
  // Git may check out repository text as CRLF. sha256() still hashes exact bytes.
  return fs.readFileSync(relPath(relativePath), 'utf8').replace(/\r\n/g, '\n');
}

function readJson(relativePath) {
  return JSON.parse(readText(relativePath));
}

function sha256(relativePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(relPath(relativePath))).digest('hex');
}

function countMatches(source, regex) {
  const matches = source.match(regex);
  return matches ? matches.length : 0;
}

function checkNeedleBefore(record, id, source, beforeNeedle, afterNeedle) {
  const beforeIndex = source.indexOf(beforeNeedle);
  const afterIndex = source.indexOf(afterNeedle);
  record.check(`${id}.exists`, beforeIndex !== -1, failureMessage(beforeIndex !== -1, `missing ${beforeNeedle}`));
  record.check(`${id}.guard-order`, beforeIndex !== -1 && afterIndex !== -1 && beforeIndex < afterIndex, {
    message: afterIndex === -1 ? `missing ${afterNeedle}` : `${beforeNeedle} must appear before ${afterNeedle}`,
  });
}

function fusedTextRuleSetFiles(segment, platform) {
  const entry = segment.files && segment.files[platform];
  if (!entry) return [];
  if (Array.isArray(entry.parts)) return entry.parts;
  return entry.file ? [entry.file] : [];
}

function supplementalUrl(flavor, file) {
  return `${SUPPLEMENTAL_RULESET_BASE}/${flavor}/${file}.list`;
}

function generatedMihomoMrsUrl(file) {
  return `rulesets/generated/mihomo-mrs/${file}`;
}

function generatedEgernUrl(id) {
  return `${SUPPLEMENTAL_RULESET_BASE.replace('/rulesets/supplemental', '/rulesets/generated/egern')}/provider-${id}.yaml`;
}

function validateGeneratedAssetRevision(record) {
  const manifest = readJson('rulesets/generated/fused/manifest.json');
  const assetRevision = manifest.asset_revision;
  const expectedRevision = getMihomoNormalizedRoutingGraph().version;
  record.check('generated-assets.manifest-revision', assetRevision === expectedRevision, {
    value: { assetRevision, expectedRevision },
    message: 'fused manifest asset revision must match the source routing graph version',
  });

  const products = [
    { id: 'clash-party-smart', file: 'Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js', mihomo: true },
    { id: 'clash-party-normal', file: 'Mihomo内核系/Clash Party/ClashParty(mihomo).js', mihomo: true },
    { id: 'flclash', file: 'Mihomo内核系/FlClash/FlClash(mihomo).js', mihomo: true },
    { id: 'cmfa', file: 'Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml', mihomo: true },
    { id: 'stash', file: '独立内核系/Stash/Stash.yaml', mihomo: true },
    { id: 'openclash-normal', file: 'Mihomo内核系/OpenClash/OpenClash(mihomo).sh', mihomo: true },
    { id: 'openclash-smart', file: 'Mihomo内核系/OpenClash/OpenClash(mihomo-smart).sh', mihomo: true },
    { id: 'shadowrocket', file: '独立内核系/Shadowrocket/Shadowrocket.conf' },
    { id: 'surge', file: '独立内核系/Surge/Surge.conf' },
    { id: 'loon', file: '独立内核系/Loon/Loon.conf' },
    { id: 'quantumult-x', file: '独立内核系/Quantumult X/QuantumultX.conf' },
    { id: 'egern', file: '独立内核系/Egern/Egern.yaml' },
    { id: 'sing-box', file: 'Sing-box内核系/SingBox/SingBox(sing-box)-full.json' },
    { id: 'passwall', file: '双内核系/Passwall/Passwall(xray+sing-box)-apply.sh' },
    { id: 'passwall2', file: '双内核系/Passwall2/Passwall2(xray+sing-box)-apply.sh' },
  ];
  for (const product of products) {
    const source = readText(product.file);
    const urls = generatedAssetUrls(source);
    const revisionOk = urls.length > 0 && urls.every((url) => getAssetRevisionFromUrl(url) === assetRevision);
    record.check(`generated-assets.${product.id}.revisioned-urls`, revisionOk, {
      value: { urlCount: urls.length, assetRevision },
      message: `${product.file} must reference every generated asset with ?scki=${assetRevision}`,
    });
    if (product.mihomo) {
      const cachePath = `./ruleset/${assetRevision}/`;
      record.check(`generated-assets.${product.id}.versioned-mihomo-cache`, source.includes(cachePath) && !source.includes(`./ruleset/scki-fused-`), {
        message: `${product.file} must use a versioned Mihomo local rule-provider path`,
      });
    }
  }
}

function supplementalMihomoProviderExpectations(spec) {
  if (spec.process) {
    return [{ id: spec.id, url: supplementalUrl('clash', spec.file) }];
  }
  if (spec.id === 'scki-local-direct') {
    return [
      { id: 'scki-local-direct-domain', url: generatedMihomoMrsUrl('scki-local-direct-domain.mrs') },
      { id: 'scki-local-direct-ipcidr', url: generatedMihomoMrsUrl('scki-local-direct-ipcidr.mrs') },
    ];
  }
  return [{ id: spec.id, url: generatedMihomoMrsUrl(`${spec.id}.mrs`) }];
}

function supplementalMihomoRuleExpectations(spec) {
  if (spec.id === 'scki-local-direct') {
    return [
      { id: 'scki-local-direct-domain', policy: spec.policy },
      { id: 'scki-local-direct-ipcidr', policy: spec.policy },
    ];
  }
  return [{ id: spec.id, policy: spec.policy }];
}

function supplementalEgernExpectations(spec) {
  if (spec.id === 'scki-local-direct') {
    return [
      { id: 'scki-local-direct-domain', file: 'provider-scki-local-direct-domain.yaml', policy: spec.policy },
      { id: 'scki-local-direct-ipcidr', file: 'provider-scki-local-direct-ipcidr.yaml', policy: spec.policy },
    ];
  }
  return [{ id: spec.id, file: `provider-${spec.id}.yaml`, policy: spec.policy }];
}

function validateMihomoMrsRuleSets(record) {
  const manifest = readJson('rulesets/generated/mihomo-mrs/manifest.json');
  const mrsDir = relPath('rulesets/generated/mihomo-mrs');
  const mrsFiles = fs.readdirSync(mrsDir).filter((file) => file.endsWith('.mrs'));
  const residualFilesOnDisk = fs.readdirSync(mrsDir).filter((file) => file.endsWith('.yaml'));
  const generatedRows = [...manifest.converted, ...manifest.split, ...(manifest.partial || [])];
  const generatedFiles = generatedRows.flatMap((row) => row.generated || []);
  const generatedFileNames = generatedFiles.map((row) => row.file);
  const residualFiles = (manifest.partial || []).map((row) => row.residual).filter(Boolean);
  const residualFileNames = residualFiles.map((row) => row.file);
  const missingFiles = generatedFileNames.filter((file) => !fs.existsSync(path.join(mrsDir, file)));
  const emptyFiles = generatedFileNames.filter((file) => {
    const fullPath = path.join(mrsDir, file);
    return fs.existsSync(fullPath) && fs.statSync(fullPath).size === 0;
  });
  const missingResidualFiles = residualFileNames.filter((file) => !fs.existsSync(path.join(mrsDir, file)));
  const emptyResidualFiles = residualFileNames.filter((file) => {
    const fullPath = path.join(mrsDir, file);
    return fs.existsSync(fullPath) && fs.statSync(fullPath).size === 0;
  });
  const badBehaviors = generatedFiles.filter((row) => !['domain', 'ipcidr'].includes(row.behavior));
  const badResiduals = residualFiles.filter((row) => row.behavior !== 'classical' || !row.file.endsWith('.yaml'));
  const retainedWithoutReason = manifest.retained.filter((row) => !row.reason);

  record.check('mihomo-mrs.converted-count', manifest.converted.length === EXPECTED_MIHOMO_MRS_CONVERTED, { value: manifest.converted.length });
  record.check('mihomo-mrs.split-count', manifest.split.length === EXPECTED_MIHOMO_MRS_SPLIT, { value: manifest.split.length });
  record.check('mihomo-mrs.partial-count', (manifest.partial || []).length === EXPECTED_MIHOMO_MRS_PARTIAL, { value: (manifest.partial || []).length });
  record.check('mihomo-mrs.existing-count', manifest.existing_mrs.length === EXPECTED_MIHOMO_MRS_EXISTING, { value: manifest.existing_mrs.length });
  record.check('mihomo-mrs.retained-count', manifest.retained.length === EXPECTED_MIHOMO_MRS_RETAINED, { value: manifest.retained.length });
  record.check('mihomo-mrs.failed-count', manifest.failed.length === 0, { value: manifest.failed.length });
  record.check('mihomo-mrs.generated-file-count', mrsFiles.length === EXPECTED_MIHOMO_MRS_FILES, { value: mrsFiles.length });
  record.check('mihomo-mrs.residual-file-count', residualFilesOnDisk.length === EXPECTED_MIHOMO_MRS_RESIDUAL_FILES, { value: residualFilesOnDisk.length });
  record.check('mihomo-mrs.generated-files-present', missingFiles.length === 0, { message: missingFiles.join(', ') });
  record.check('mihomo-mrs.generated-files-nonempty', emptyFiles.length === 0, { message: emptyFiles.join(', ') });
  record.check('mihomo-mrs.residual-files-present', missingResidualFiles.length === 0, { message: missingResidualFiles.join(', ') });
  record.check('mihomo-mrs.residual-files-nonempty', emptyResidualFiles.length === 0, { message: emptyResidualFiles.join(', ') });
  record.check('mihomo-mrs.domain-ipcidr-only', badBehaviors.length === 0, { message: badBehaviors.map((row) => `${row.file}:${row.behavior}`).join(', ') });
  record.check('mihomo-mrs.residual-classical-yaml', badResiduals.length === 0, { message: badResiduals.map((row) => `${row.file}:${row.behavior}`).join(', ') });
  record.check('mihomo-mrs.retained-has-reason', retainedWithoutReason.length === 0, { message: retainedWithoutReason.map((row) => row.id).join(', ') });

  const sourceGraph = readText(SOURCE_GRAPH_FILE);
  const rawGraph = getRawRoutingGraph();
  const normalizedGraph = getMihomoNormalizedRoutingGraph();
  record.check('mihomo-mrs.source-graph.tool-disable-switch', sourceGraph.includes('SCKI_DISABLE_MIHOMO_MRS_OVERRIDES'), {
    message: 'Source graph must expose a tool-only disable switch so MRS sync can read raw upstream providers',
  });
  record.check('mihomo-mrs.source-graph.raw-provider-count', Object.keys(rawGraph['rule-providers'] || {}).length > 0, {
    value: Object.keys(rawGraph['rule-providers'] || {}).length,
  });
  record.check('mihomo-mrs.source-graph.normalized-provider-count', Object.keys(normalizedGraph['rule-providers'] || {}).length === SOURCE_FULL_PROVIDERS, {
    value: Object.keys(normalizedGraph['rule-providers'] || {}).length,
  });
  record.check('mihomo-mrs.source-graph.normalized-rule-count', (normalizedGraph.rules || []).length === SOURCE_FULL_RULES, {
    value: (normalizedGraph.rules || []).length,
  });
  checkMihomoQuicPolicy(record, 'source-graph', (normalizedGraph.rules || []).join('\n'));

  for (const spec of [
    { id: 'js-smart', file: 'Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js' },
    { id: 'js-normal', file: 'Mihomo内核系/Clash Party/ClashParty(mihomo).js' },
    { id: 'flclash', file: 'Mihomo内核系/FlClash/FlClash(mihomo).js' },
  ]) {
    const source = readText(spec.file);
    record.check(`mihomo-mrs.${spec.id}.no-source-mrs-block`, !source.includes('SCKI_DISABLE_MIHOMO_MRS_OVERRIDES'), {
      message: 'Client JS products must not carry source MRS override blocks',
    });
    record.check(`mihomo-mrs.${spec.id}.no-source-provider-injection`, !source.includes('function injectRuleProviders'), {
      message: 'Client JS products must consume fused rule-providers only',
    });
    record.check(`mihomo-mrs.${spec.id}.no-source-rule-injection`, !source.includes('function injectRules'), {
      message: 'Client JS products must consume fused rules only',
    });
  }
}

function xrayDomainIncludes(rule, value) {
  const domains = Array.isArray(rule && rule.domain) ? rule.domain : [];
  const normalized = String(value).replace(/^(domain|full|keyword|regexp):/, '');
  return domains.some((candidate) => {
    if (candidate === value || candidate === normalized || candidate === `full:${normalized}`) return true;
    if (candidate.startsWith('domain:')) {
      const suffix = candidate.slice('domain:'.length);
      return normalized === suffix || normalized.endsWith(`.${suffix}`);
    }
    if (candidate.startsWith('keyword:')) return normalized.includes(candidate.slice('keyword:'.length));
    return false;
  });
}

function singBoxSourceCoversDomain(id, domain) {
  const source = JSON.parse(fusedSingBoxText(id));
  return (source.rules || []).some((rule) => (
    (rule.domain || []).includes(domain)
    || (rule.domain_suffix || []).some((suffix) => domain === suffix || domain.endsWith(`.${suffix}`))
    || (rule.domain_keyword || []).some((keyword) => domain.includes(keyword))
  ));
}

function generatedYamlPayloadEntries(filePath) {
  return fs.readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*-\s+(.+)\s*$/))
    .filter(Boolean)
    .map((match) => JSON.parse(match[1]));
}

function fusedSegmentClashEntries(segment) {
  const artifact = segment && segment.files && segment.files.clash;
  if (!artifact) return [];
  const files = Array.isArray(artifact.parts) ? artifact.parts : [artifact.file];
  return files.filter(Boolean).flatMap((file) => meaningfulRuleLines(path.join('rulesets/generated/fused/clash', file)));
}

function fusedSegmentResidualEntries(segment) {
  const artifact = segment && segment.files && segment.files.residual;
  if (!artifact || !artifact.file) return [];
  return generatedYamlPayloadEntries(relPath('rulesets/generated/fused/mihomo', artifact.file));
}

function getDomesticAuthorityFusedPriority(manifest) {
  const segments = manifest.segments || [];
  const cnSegment = segments.find((segment) => (
    segment.policy === '🏠 国内网站'
    && fusedSegmentClashEntries(segment).includes('DOMAIN-SUFFIX,cn')
  ));
  const internationalGeoSegment = segments.find((segment) => (
    segment.policy === '🌐 国外网站'
    && fusedSegmentClashEntries(segment).includes('DOMAIN-SUFFIX,akamaiedge.net')
    && fusedSegmentClashEntries(segment).includes('GEOIP,US,no-resolve')
  ));
  return { segments, cnSegment, internationalGeoSegment };
}

function checkDomesticAuthorityPriorityOrder(record, artifactId, beforeIndex, afterIndex, beforeLabel, afterLabel) {
  const ok = beforeIndex !== -1 && afterIndex !== -1 && beforeIndex < afterIndex;
  record.check(`${artifactId}.domestic-authority-before-generic-international-fallback`, ok, {
    value: { beforeIndex, afterIndex, before: beforeLabel, after: afterLabel },
    message: `expected ${beforeLabel} before ${afterLabel}`,
  });
}

function validateMihomoDomainPayloadGrammar(record, manifest, fusedDir) {
  const classicalPrefix = /^(?:DOMAIN(?:-(?:SUFFIX|KEYWORD|REGEX|WILDCARD))?|IP-CIDR6?|SRC-IP-CIDR|GEOIP|GEOSITE|IP-ASN),/i;
  const invalid = [];
  const bySegment = new Map();
  for (const segment of manifest.segments || []) {
    const domain = segment.files && segment.files.domain;
    if (!domain || !domain.source) continue;
    const entries = generatedYamlPayloadEntries(path.join(fusedDir, 'mihomo', domain.source));
    bySegment.set(segment.id, entries);
    for (const entry of entries) {
      if (classicalPrefix.test(entry)) invalid.push(`${domain.source}:${entry}`);
    }
  }
  record.check('fused.mihomo-domain-payload-wildcard-grammar', invalid.length === 0, {
    message: invalid.slice(0, 20).join(', '),
  });

  const guardEntries = ['browser-intake-datadoghq.com', 'o33249.ingest.sentry.io', 'o33249.ingest.us.sentry.io'];
  const guardSegment = (manifest.segments || []).find((segment) => {
    const entries = bySegment.get(segment.id) || [];
    return guardEntries.every((entry) => entries.includes(entry));
  });
  const adIndex = (manifest.segments || []).findIndex((segment) => segment.policy === '🛑 广告拦截');
  const guardIndex = guardSegment ? (manifest.segments || []).indexOf(guardSegment) : -1;
  record.check('fused.ai-guard-domain-payload', Boolean(guardSegment), {
    message: `missing AI false-positive guard payload: ${guardEntries.join(', ')}`,
  });
  record.check('fused.ai-guard-before-ad', guardIndex !== -1 && adIndex !== -1 && guardIndex < adIndex, {
    value: { guard: guardSegment && guardSegment.id, adIndex, guardIndex },
    message: 'ChatGPT Sentry/DataDog guard must precede the broad ad rule set',
  });

  const requiredAiDomainPayloads = [
    {
      segmentId: `${CONTRACT_SEGMENTS["scki-fused-014-ai"]}`,
      entries: ['+.chatgpt.com', '+.oaistatic.com', '+.openai.com'],
    },
    {
      segmentId: `${CONTRACT_SEGMENTS["scki-fused-024-ai"]}`,
      entries: ['+.a.nel.cloudflare.com'],
    },
  ];
  for (const required of requiredAiDomainPayloads) {
    const entries = bySegment.get(required.segmentId) || [];
    record.check(`fused.${required.segmentId}.chatgpt-domain-coverage`, required.entries.every((entry) => entries.includes(entry)), {
      message: `missing AI domain payloads: ${required.entries.filter((entry) => !entries.includes(entry)).join(', ')}`,
    });
  }

  const openAiIndex = (manifest.segments || []).findIndex((segment) => segment.id === `${CONTRACT_SEGMENTS["scki-fused-014-ai"]}`);
  const aiAuxIndex = (manifest.segments || []).findIndex((segment) => segment.id === `${CONTRACT_SEGMENTS["scki-fused-024-ai"]}`);
  const intlSiteIndex = (manifest.segments || []).findIndex((segment) => segment.id === `${CONTRACT_SEGMENTS["scki-fused-062-intl-site"]}`);
  record.check('fused.chatgpt-ai-before-intl-site', openAiIndex !== -1 && aiAuxIndex !== -1 && intlSiteIndex !== -1 && openAiIndex < intlSiteIndex && aiAuxIndex < intlSiteIndex, {
    value: { openAiIndex, aiAuxIndex, intlSiteIndex },
    message: 'ChatGPT/OpenAI domain segments must precede the final international-site fallback',
  });
}

function validateFusedRuleSets(record) {
  const manifest = readJson('rulesets/generated/fused/manifest.json');
  const fusedDir = relPath('rulesets/generated/fused');
  const countFiles = (subdir, suffix) => fs.readdirSync(path.join(fusedDir, subdir)).filter((file) => file.endsWith(suffix)).length;
  const checkTextPlatformFiles = (platform) => {
    const expected = (manifest.segments || [])
      .flatMap((segment) => fusedTextRuleSetFiles(segment, platform))
      .sort();
    const actual = fs.readdirSync(path.join(fusedDir, platform))
      .filter((file) => file.endsWith('.list'))
      .sort();
    record.check(`fused.${platform}-file-count`, actual.length === expected.length, {
      value: { actual: actual.length, expected: expected.length },
    });
    record.check(`fused.${platform}-file-names`, JSON.stringify(actual) === JSON.stringify(expected), {
      message: 'generated text files must exactly match fused manifest parts',
    });
  };
  const checkTargetFileNames = (platform, suffix, manifestKey = platform) => {
    const expected = (manifest.segments || [])
      .map((segment) => segment.files && segment.files[manifestKey] && segment.files[manifestKey].file)
      .filter((file) => file && file.endsWith(suffix))
      .sort();
    const actual = fs.readdirSync(path.join(fusedDir, platform))
      .filter((file) => file.endsWith(suffix))
      .sort();
    record.check(`fused.${platform}-file-names`, JSON.stringify(actual) === JSON.stringify(expected), {
      value: { actual, expected },
    });
  };

  record.check('fused.authority-source-graph', String(manifest.authority || '').includes(SOURCE_GRAPH_ID), { value: manifest.authority });
  record.check('fused.source-provider-count', manifest.source_provider_count === SOURCE_FULL_PROVIDERS, { value: manifest.source_provider_count });
  record.check('fused.source-rule-count', manifest.source_rule_count === SOURCE_FULL_RULES, { value: manifest.source_rule_count });
  record.check('fused.provider-count', manifest.fused_provider_count === MIN_FULL_PROVIDERS, { value: manifest.fused_provider_count });
  record.check('fused.rule-count', manifest.fused_rule_count === MIN_FULL_RULES, { value: manifest.fused_rule_count });
  record.check('fused.segment-count', manifest.segment_count === EXPECTED_FUSED_SEGMENTS, { value: manifest.segment_count });
  record.check('fused.inline-rule-count', manifest.inline_rule_count === EXPECTED_FUSED_INLINE_RULES, { value: manifest.inline_rule_count });
  record.check('fused.generated-mrs-files', manifest.generated_mrs_files === EXPECTED_FUSED_MRS_FILES, { value: manifest.generated_mrs_files });
  record.check('fused.generated-srs-files', manifest.generated_srs_files === EXPECTED_FUSED_SRS_FILES, { value: manifest.generated_srs_files });
  record.check('fused.generated-passwall-files', manifest.generated_passwall_files === EXPECTED_FUSED_PASSWALL_FILES, { value: manifest.generated_passwall_files });
  record.check('fused.generated-xray-segments', manifest.generated_xray_fused_segments === EXPECTED_FUSED_XRAY_SEGMENTS, { value: manifest.generated_xray_fused_segments });
  record.check('fused.remote-asset-max-bytes', manifest.remote_asset_max_bytes === MAX_JSDELIVR_ASSET_BYTES, {
    value: manifest.remote_asset_max_bytes,
  });
  record.check('fused.unresolved-providers', (manifest.unresolved_providers || []).length === 0, { value: manifest.unresolved_providers });
  record.check('fused.unresolved-sources', (manifest.unresolved_sources || []).length === 0, { value: manifest.unresolved_sources });
  record.check('fused.passthrough-providers', (manifest.passthrough_providers || []).length === 0, { value: manifest.passthrough_providers });
  record.check('fused.pruned-empty-segments', (manifest.pruned_empty_segments || []).includes(CONTRACT_SEGMENTS['scki-fused-073-cn-site']) && (manifest.pruned_empty_segments || []).every(id => manifest.source_segments.some(row => row.id === id) && !manifest.segments.some(row => row.id === id)), {
    value: manifest.pruned_empty_segments,
  });
  validateMihomoDomainPayloadGrammar(record, manifest, fusedDir);
  checkTextPlatformFiles('clash');
  checkTextPlatformFiles('surge');
  checkTextPlatformFiles('quantumultx');
  record.check('fused.egern-file-count', countFiles('egern', '.yaml') === EXPECTED_FUSED_MOBILE_SEGMENTS, { value: countFiles('egern', '.yaml') });
  record.check('fused.sing-box-srs-count', countFiles('sing-box', '.srs') === EXPECTED_FUSED_SRS_FILES, { value: countFiles('sing-box', '.srs') });
  record.check('fused.passwall-file-count', countFiles('passwall', '.list') === EXPECTED_FUSED_PASSWALL_FILES, { value: countFiles('passwall', '.list') });
  checkTargetFileNames('egern', '.yaml');
  checkTargetFileNames('sing-box', '.srs', 'sing_box');
  checkTargetFileNames('passwall', '.list');
  for (const id of [
    `${CONTRACT_SEGMENTS["scki-fused-006-ad"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-008-direct"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-009-work"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-022-google"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-036-work"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-039-tiktok"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-059-gfw"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}`,
    `${CONTRACT_SEGMENTS["scki-fused-062-intl-site"]}`,
  ]) {
    const segment = (manifest.segments || []).find((row) => row.id === id);
    record.check(`fused.segment.${id}`, Boolean(segment), { message: `missing ${id}` });
    record.check(`fused.segment-passwall.${id}`, Boolean(segment && segment.files && segment.files.passwall && segment.files.passwall.file === `${id}.list`), {
      message: `missing Passwall fused mapping for ${id}`,
    });
    record.check(`fused.segment-xray.${id}`, Boolean(segment && segment.files && segment.files.xray && segment.files.xray.file === 'Xray内核系/v2rayN/v2rayN(xray).json'), {
      message: `missing Xray fused mapping for ${id}`,
    });
  }
}

function checkSupplementalProviderRefs(record, id, providersBlock) {
  for (const expected of [
    `${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}-domain`,
    `${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}-domain`,
    `${CONTRACT_SEGMENTS["scki-fused-006-ad"]}-domain`,
    `${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]}-domain`,
    `${CONTRACT_SEGMENTS["scki-fused-008-direct"]}-residual`,
    `${CONTRACT_SEGMENTS["scki-fused-009-work"]}-residual`,
    `${CONTRACT_SEGMENTS["scki-fused-022-google"]}-domain`,
    `${CONTRACT_SEGMENTS["scki-fused-036-work"]}-residual`,
    `${CONTRACT_SEGMENTS["scki-fused-039-tiktok"]}-domain`,
    `${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}-domain`,
    `${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}-domain`,
    `${CONTRACT_SEGMENTS["scki-fused-062-intl-site"]}-domain`,
  ]) {
    const hasProvider = new RegExp(`^\\s{2}${expected}:\\s*$`, 'm').test(providersBlock);
    const hasUrl = providersBlock.includes(`/rulesets/generated/fused/mihomo/${expected.replace(/-residual$/, '-residual.yaml').replace(/-(domain|ipcidr|ipcidr-no-resolve)$/, '-$1.mrs')}`);
    record.check(`${id}.fused-provider.${expected}`, hasProvider && hasUrl, {
      message: `${expected} must point to generated fused Mihomo ruleset`,
    });
  }
}

function checkSupplementalMihomoRules(record, id, rulesSource) {
  for (const needle of [
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}-domain,🌐 国外网站`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}-domain,📺 国内流媒体`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-006-ad"]}-domain,🛑 广告拦截`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]}-domain,🏠 国内网站`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-008-direct"]}-residual,DIRECT`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-009-work"]}-residual,🧑‍💼 会议协作`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-022-google"]}-domain,🔍 Google 服务`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-036-work"]}-residual,🧑‍💼 会议协作`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-039-tiktok"]}-domain,🎵 TikTok`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}-domain,🕹️ 国内游戏`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}-domain,🎮 国外游戏`,
    `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-062-intl-site"]}-domain,🌐 国外网站`,
  ]) {
    record.check(`${id}.fused-rule.${needle.split(',')[1]}`, rulesSource.includes(needle), {
      message: `missing ${needle}`,
    });
  }
  checkNeedleBefore(record, `${id}.fused.cloudflarestorage-before-ads`, rulesSource, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}-domain,🌐 国外网站`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-006-ad"]}-domain,🛑 广告拦截`);
  checkNeedleBefore(record, `${id}.fused.cnmedia-before-tiktok`, rulesSource, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}-domain,📺 国内流媒体`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-039-tiktok"]}-domain,🎵 TikTok`);
  checkNeedleBefore(record, `${id}.fused.cnmedia-before-foreign-tail`, rulesSource, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}-domain,📺 国内流媒体`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-062-intl-site"]}-domain,🌐 国外网站`);
  checkNeedleBefore(record, `${id}.fused.cnsite-before-foreign-tail`, rulesSource, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]}-domain,🏠 国内网站`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-062-intl-site"]}-domain,🌐 国外网站`);
  checkNeedleBefore(record, `${id}.fused.cn-game-before-intl-game`, rulesSource, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}-domain,🕹️ 国内游戏`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}-domain,🎮 国外游戏`);
}

function extractMobileProxyGroups(source, id) {
  const qx = id === 'qx';
  const section = extractConfSection(source, qx ? 'policy' : 'Proxy Group');
  return section.split(/\r?\n/).map(line => line.match(/^([^#;=]+?)\s*=\s*(.+)$/)).filter(Boolean)
    .map(([, key, definition]) => {
      const [first, ...members] = definition.split(',').map(token => token.trim());
      const type = qx ? key.trim() : first;
      const name = qx ? first : key.trim();
      return { name, type: type === 'static' ? 'select' : type, proxies: members.filter(token => !token.includes('=')) };
    });
}

function checkMobileFusedRuleSets(record, id, source, manifest, groups = extractMobileProxyGroups(source, id)) {
  const namedPolicy = id === 'qx' ? 'force-policy' : id === 'loon' ? 'policy' : null;
  const section = id === 'qx' ? 'filter_remote' : id === 'loon' ? 'Remote Rule' : 'Rule';
  const platform = id === 'qx' ? 'quantumultx' : id === 'surge' ? 'surge' : 'clash';
  const qxBuiltInPolicies = { DIRECT: 'direct', REJECT: 'reject', 'REJECT-DROP': 'reject' };
  const definedPolicies = new Set(groups.map(group => group.name));
  for (const policy of ['DIRECT', 'REJECT', 'REJECT-DROP']) {
    definedPolicies.add(id === 'qx' ? qxBuiltInPolicies[policy] : policy);
  }
  const expected = [];
  const unmapped = [];
  for (const segment of manifest.segments) {
    const files = fusedTextRuleSetFiles(segment, platform);
    if (files.length === 0 && segment.target_counts?.mobile !== 0) unmapped.push(segment.id);
    const policy = id === 'qx' ? qxBuiltInPolicies[segment.policy] ?? segment.policy : segment.policy;
    for (const file of files) {
      const asset = `rulesets/generated/fused/${platform}/${file}`;
      if (!meaningfulRuleLines(asset).length) continue;
      expected.push({ url: repositoryAssetUrl(asset, manifest.asset_revision), policy, enabled: true });
    }
  }
  record.check(`${id}.fused.manifest-mappings`, unmapped.length === 0, {
    message: unmapped.length ? `missing ${platform} mappings for ${unmapped.join(', ')}` : undefined,
  });

  const actual = [];
  for (const line of extractConfSection(source, section).split(/\r?\n/)) {
    const fields = line.split(',').map(field => field.trim());
    const url = fields[namedPolicy ? 0 : 1];
    if (!/^https?:\/\//.test(url) || !url.includes('/rulesets/generated/fused/')) continue;
    if (!namedPolicy) {
      if (fields[0] === 'RULE-SET') actual.push({ url, policy: fields[2], enabled: true });
      continue;
    }
    const options = fields.slice(1).map(field => {
      const delimiter = field.indexOf('=');
      return delimiter === -1 ? [field] : [field.slice(0, delimiter).trim(), field.slice(delimiter + 1).trim()];
    });
    const policyFields = options.filter(([key]) => key === namedPolicy);
    const enabledFields = options.filter(([key]) => key === 'enabled');
    // Generated QX payloads have no embedded policy and rely on force-policy.
    const policy = policyFields.length === 1 ? policyFields[0][1] : undefined;
    const enabled = enabledFields.length === 0 || (enabledFields.length === 1 && enabledFields[0][1] === 'true');
    actual.push({ url, policy, enabled });
  }

  let mismatch = actual.findIndex((got, index) => {
    const want = expected[index];
    return !want || got.url !== want.url || got.policy !== want.policy || got.enabled !== want.enabled;
  });
  if (mismatch === -1 && actual.length < expected.length) mismatch = actual.length;
  const describe = (rule) => rule
    ? `${rule.url} policy=${rule.policy ?? '(missing or ambiguous)'} enabled=${rule.enabled}`
    : '(no rule)';
  record.check(`${id}.fused.rule-set-bindings`, mismatch === -1, {
    message: mismatch === -1 ? undefined
      : `fused reference #${mismatch + 1}: expected ${describe(expected[mismatch])}, got ${describe(actual[mismatch])}`,
  });
  const missingPolicies = [...new Set(actual.map(rule => rule.policy).filter(policy => policy && !definedPolicies.has(policy)))];
  record.check(`${id}.fused.rule-set-targets`, missingPolicies.length === 0, {
    message: missingPolicies.length ? `undefined policy groups: ${missingPolicies.join(', ')}` : undefined,
  });
}

function countLiteral(source, literal) {
  return source.split(literal).length - 1;
}

function extractJsVersion(source) {
  const match = source.match(/const\s+VERSION\s*=\s*['"]([^'"]+)['"]/);
  return match ? match[1] : null;
}

function extractVersionPrefix(version) {
  const match = String(version || '').match(/^(v\d+\.\d+\.\d+)/);
  return match ? match[1] : null;
}

function compileJs(relativePath) {
  const source = readText(relativePath);
  new vm.Script(source, { filename: relativePath });
  return source;
}

function extractYamlBlock(source, key) {
  const lines = source.split(/\r?\n/);
  const output = [];
  let inBlock = false;
  for (const line of lines) {
    if (line === `${key}:`) {
      inBlock = true;
      continue;
    }
    if (inBlock && /^[A-Za-z0-9_.-]+:/.test(line)) break;
    if (inBlock) output.push(line);
  }
  return output.join('\n');
}

function extractOpenClashOverride(relativePath) {
  const source = readText(relativePath);
  const output = [];
  let inBlock = false;
  for (const line of source.split(/\r?\n/)) {
    if (/^cat (?:>|>>) "\$OVERRIDE_YAML" << '?OVERRIDE_EOF'?/.test(line)) {
      inBlock = true;
      continue;
    }
    if (line === 'OVERRIDE_EOF') {
      inBlock = false;
      continue;
    }
    if (inBlock) output.push(line);
  }
  return `${output.join('\n')}\n`;
}

function extractIndentedListBlock(source, key) {
  const lines = source.split(/\r?\n/);
  const output = [];
  let inBlock = false;
  const keyPattern = new RegExp(`^\\s*${key}:\\s*$`);
  for (const line of lines) {
    if (keyPattern.test(line)) {
      inBlock = true;
      continue;
    }
    if (inBlock && /^\s*(?!-\s).+:\s*$/.test(line)) break;
    if (inBlock) output.push(line.trim());
  }
  return output.join('\n');
}

function extractYamlListItems(source, key) {
  return extractIndentedListBlock(source, key)
    .split(/\r?\n/)
    .map((line) => {
      const match = line.trim().match(/^-\s+(.+?)\s*$/);
      return match ? match[1].replace(/^['"]|['"]$/g, '') : null;
    })
    .filter(Boolean);
}

function extractConfSection(source, sectionName) {
  const lines = source.split(/\r?\n/);
  const output = [];
  let inSection = false;
  for (const line of lines) {
    if (line.trim() === `[${sectionName}]`) {
      inSection = true;
      continue;
    }
    if (inSection && /^\s*\[[^\]]+\]\s*$/.test(line)) break;
    if (inSection) output.push(line);
  }
  return output.join('\n');
}

function unquoteConfigValue(value) {
  const trimmed = String(value || '').trim();
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
    || (trimmed.startsWith('"') && trimmed.endsWith('"'))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function compileNodeNameFilter(pattern) {
  let source = String(pattern || '');
  let flags = '';
  if (source.startsWith('(?i)')) {
    source = source.slice(4);
    flags = 'i';
  }
  return new RegExp(source, flags);
}

function extractYamlGroupFilters(source) {
  const filters = new Map();
  let currentName = null;
  for (const line of source.split(/\r?\n/)) {
    const nameMatch = line.match(/^\s*name:\s*(.+?)\s*$/);
    if (nameMatch) {
      currentName = unquoteConfigValue(nameMatch[1]);
      continue;
    }
    const filterMatch = line.match(/^\s*filter:\s*(.+?)\s*$/);
    if (filterMatch && currentName) filters.set(currentName, unquoteConfigValue(filterMatch[1]));
  }
  return filters;
}

function validateYamlGroupFilterSyntax(record, productId, filters) {
  for (const [groupName, pattern] of filters) {
    let valid = true;
    let message;
    if (/(?:\(\?(?:[=!]|<[=!])|\\[1-9])/.test(pattern)) {
      valid = false;
      message = 'node filter for ' + groupName + ' uses lookaround or backreference unsupported by Go RE2';
    } else {
      try {
        compileNodeNameFilter(pattern);
      } catch (error) {
        valid = false;
        message = 'invalid node filter for ' + groupName + ': ' + error.message;
      }
    }
    record.check(productId + '.filter-syntax.' + groupName, valid, { message });
  }
}

function extractConfGroupFilter(source, groupName, key) {
  for (const line of source.split(/\r?\n/)) {
    if (line.startsWith('#') || !line.includes(key + '=')) continue;
    const expectedPrefix = key === 'server-tag-regex'
      ? 'url-latency-benchmark=' + groupName + ','
      : groupName + ' =';
    if (!line.startsWith(expectedPrefix)) continue;
    const start = line.indexOf(key + '=') + key.length + 1;
    const end = key === 'server-tag-regex' ? line.indexOf(', check-interval=', start) : line.length;
    if (end === -1) return null;
    return line.slice(start, end).trim();
  }
  return null;
}

function extractLoonFilter(source, filterName) {
  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith(filterName) || !trimmed.includes('NameRegex')) continue;
    const marker = 'FilterKey = ';
    const index = trimmed.indexOf(marker);
    if (index === -1) return null;
    return unquoteConfigValue(trimmed.slice(index + marker.length));
  }
  return null;
}

function validateNumberedLowercaseRegionFilters(record, productId, lookup) {
  for (const sample of LOWERCASE_NUMBERED_REGION_CASES) {
    const checks = [
      { target: sample.primary, name: sample.name },
      { target: sample.aggregate, name: sample.name },
      { target: sample.home, name: sample.name + ' IEPL' },
      { target: sample.aggregateHome, name: sample.name + ' IEPL' },
    ];
    for (const check of checks) {
      const pattern = lookup(check.target);
      let ok = false;
      let message;
      if (!pattern) {
        message = 'missing node filter for ' + check.target;
      } else {
        try {
          ok = compileNodeNameFilter(pattern).test(check.name);
        } catch (error) {
          message = 'invalid node filter for ' + check.target + ': ' + error.message;
        }
      }
      record.check(
        productId + '.lowercase-numbered.' + sample.name + '.' + check.target,
        ok,
        {
          message: message || ('expected ' + check.target + ' filter to match ' + check.name),
        },
      );
    }
  }
}

function validateUnnumberedLowercaseIsoGuards(record, productId, lookup) {
  for (const sample of LOWERCASE_UNNUMBERED_ISO_GUARDS) {
    const pattern = lookup(sample.group);
    let matches = false;
    let message;
    if (!pattern) {
      message = 'missing node filter for ' + sample.group;
    } else {
      try {
        matches = compileNodeNameFilter(pattern).test(sample.name);
      } catch (error) {
        message = 'invalid node filter for ' + sample.group + ': ' + error.message;
      }
    }
    const ok = !matches;
    record.check(
      productId + '.lowercase-unnumbered-guard.' + sample.name,
      ok,
      {
        message: message || ('expected ' + sample.group + ' filter not to match ' + sample.name),
      },
    );
  }
}

function checkExactList(record, id, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  record.check(id, ok, failureMessage(ok, `expected ${JSON.stringify(expected)} got ${JSON.stringify(actual)}`));
}

function listFiles(relativeDir) {
  return fs.readdirSync(relPath(relativeDir), { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(relativeDir, entry.name).replace(/\\/g, '/'))
    .sort();
}

function meaningfulRuleLines(relativePath) {
  return readText(relativePath)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

function fusedSingBoxText(segmentId) {
  return readText(`rulesets/generated/fused/sing-box/${segmentId}.json`);
}

function findRuby() {
  const candidates = [];
  if (process.env.RUBY) candidates.push(process.env.RUBY);
  candidates.push('ruby');
  if (process.platform === 'win32') {
    candidates.push('C:\\Ruby33-x64\\bin\\ruby.exe');
    candidates.push('C:\\Ruby34-x64\\bin\\ruby.exe');
    candidates.push('C:\\Ruby32-x64\\bin\\ruby.exe');
  }
  for (const candidate of candidates) {
    try {
      const result = childProcess.spawnSync(candidate, ['-v'], { encoding: 'utf8' });
      if (result.status === 0) return candidate;
    } catch {
      // Try the next candidate.
    }
  }
  return null;
}

function rubyOpenClashProbe(yamlText, rubyPath) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scki-openclash-'));
  const yamlPath = path.join(tempDir, 'override.yaml');
  fs.writeFileSync(yamlPath, yamlText, 'utf8');
  const rubyScript = [
    'require "yaml"',
    'require "json"',
    'path = ARGV.fetch(0)',
    'raw = File.read(path, encoding: "UTF-8")',
    'data = YAML.load_file(path, permitted_classes: [Symbol], aliases: true)',
    'puts JSON.generate({',
    '  top_providers: raw.scan(/^rule-providers:$/).length,',
    '  top_rules: raw.scan(/^rules:$/).length,',
    '  providers: (data["rule-providers"] || {}).size,',
    '  rules: (data["rules"] || []).size,',
    '  groups: (data["proxy-groups"] || []).size',
    '})',
  ].join('\n');
  const result = childProcess.spawnSync(rubyPath, ['-e', rubyScript, yamlPath], { encoding: 'utf8' });
  fs.rmSync(tempDir, { recursive: true, force: true });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || 'Ruby YAML probe failed').trim());
  }
  return JSON.parse(result.stdout);
}

function rubyOpenClashRegionClassificationProbe(source, rubyPath) {
  const start = source.indexOf('REGIONS = {');
  const end = source.indexOf('\nbuckets =', start);
  const moduleBegin = '# >>> SCKI SUBSCRIPTION NODE FILTER: BEGIN';
  const moduleEnd = '# <<< SCKI SUBSCRIPTION NODE FILTER: END';
  const moduleStart = source.indexOf(moduleBegin);
  const moduleFinish = source.indexOf(moduleEnd, moduleStart);
  if (start === -1 || end === -1 || moduleStart === -1 || moduleFinish === -1) {
    throw new Error('OpenClash Ruby region-classification block not found');
  }
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scki-openclash-region-'));
  const statusPath = path.join(tempDir, 'probe.status');
  const rubyScript = [
    'require "json"',
    source.slice(moduleStart + moduleBegin.length, moduleFinish).trim(),
    'nodes = ' + JSON.stringify(LOWERCASE_NUMBERED_REGION_CASES.map((sample) => sample.name)),
    'config = { "proxies" => nodes.map { |name| { "name" => name, "type" => "ss", "server" => "example.invalid", "port" => 443 } } }',
    'override = { "proxy-groups" => [] }',
    'ARGV.replace(["", "", "", "off", ""])',
    'VERSION = "region-probe"',
    'STATUS_LOG = ' + JSON.stringify(statusPath),
    'def status(_msg); end',
    'is_residential = ->(_name) { false }',
    'module SckiSubscriptionAdapterProfiles; def self.resolve(_profile); "off"; end; end',
    'module SckiSubscriptionAdapter; def self.capture_node_dns(_config, _servers, _profile); {}; end; end',
    source.slice(start, end),
    'results = {}',
    'nodes.each { |name| results[name] = classify.call(name) }',
    'puts JSON.generate(results)',
  ].join('\n');
  // Windows Ruby can decode non-ASCII source passed through the -e argument
  // with the active console code page. Persist this Unicode-heavy probe as UTF-8.
  const scriptPath = path.join(tempDir, 'region-probe.rb');
  fs.writeFileSync(scriptPath, '# encoding: UTF-8\n' + rubyScript, 'utf8');
  let result;
  try {
    result = childProcess.spawnSync(rubyPath, [scriptPath], { encoding: 'utf8' });
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || 'OpenClash Ruby region probe failed').trim());
  }
  return JSON.parse(result.stdout);
}

function rubyYamlFileProbe(relativePath, rubyPath) {
  const rubyScript = [
    'require "yaml"',
    'require "json"',
    'path = ARGV.fetch(0)',
    'raw = File.read(path, encoding: "UTF-8")',
    'data = YAML.load_file(path, permitted_classes: [Symbol], aliases: true)',
    'puts JSON.generate({',
    '  top_providers: raw.scan(/^rule-providers:$/).length,',
    '  top_rules: raw.scan(/^rules:$/).length,',
    '  providers: (data["rule-providers"] || {}).size,',
    '  rules: (data["rules"] || []).size,',
    '  groups: (data["proxy-groups"] || []).size,',
    '  proxy_groups: data["proxy-groups"],',
    '  policy_groups: data["policy_groups"]',
    '})',
  ].join('\n');
  const result = childProcess.spawnSync(rubyPath, ['-e', rubyScript, relPath(relativePath)], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || 'Ruby YAML file probe failed').trim());
  }
  return JSON.parse(result.stdout);
}

function checkGlobalSelector(record, id, groups, automaticType) {
  const byName = new Map(groups.map(group => [group.name, group]));
  const global = byName.get(GLOBAL_SELECTOR.name);
  const automatic = byName.get(GLOBAL_SELECTOR.automatic);
  const expected = [GLOBAL_SELECTOR.automatic, ...GLOBAL_SELECTOR.regions, ...GLOBAL_SELECTOR.residential];
  const actual = global?.proxies;
  record.check(`${id}.global-selector`, global?.type === 'select'
    && Array.isArray(actual) && actual.length === expected.length
    && expected.every((name, index) => actual[index] === name && byName.has(name))
    && automatic?.type === automaticType && !automatic.proxies?.includes(GLOBAL_SELECTOR.name),
  { message: 'Global selector must offer automatic selection, ordinary regions, then residential groups', value: actual });
}

function makeRecorder() {
  const checks = [];
  const failures = [];
  const warnings = [];
  return {
    checks,
    failures,
    warnings,
    check(id, condition, details = {}) {
      checks.push({ id, ok: Boolean(condition), ...details });
      if (!condition) failures.push(`${id}${details.message ? `: ${details.message}` : ''}`);
    },
    warn(id, message) {
      warnings.push(`${id}: ${message}`);
    },
  };
}

function failureMessage(condition, message) {
  return condition ? {} : { message };
}

function checkMihomoQuicPolicy(record, id, rulesText, expectedRules = EXPECTED_QUIC_RULES) {
  const rules = String(rulesText).split(/\r?\n/).map((line) => line.trim()
    .replace(/^-\s*/, '').replace(/^['"]|['"]$/g, ''));
  const udp443 = rules.filter((rule) => rule.includes('DST-PORT,443') && rule.includes('NETWORK,UDP'));
  record.check(`${id}.quic.no-global-direct-exemption`, !rules.includes('DST-PORT,443,DIRECT'), {
    message: 'UDP/443 must not be globally forced DIRECT in either policy',
  });
  record.check(`${id}.quic.${TRAFFIC_OPTIONS.quicPolicy}`, JSON.stringify(udp443) === JSON.stringify(expectedRules), {
    value: udp443,
    message: `expected exactly ${expectedRules.length} dedicated UDP/443 rules in source order`,
  });
  const portGuard = rules.indexOf('DST-PORT,7680,REJECT');
  record.check(`${id}.quic.port-guard`, portGuard !== -1, { message: 'missing 7680 port guard' });
  if (expectedRules.length && portGuard !== -1) {
    record.check(`${id}.quic.priority`, JSON.stringify(rules.slice(portGuard - expectedRules.length, portGuard)) === JSON.stringify(expectedRules), {
      message: 'dedicated QUIC rules must directly precede the 7680/private routing guards',
    });
    const adGuard = rules.findIndex((rule) => rule.endsWith(',🛑 广告拦截'));
    record.check(`${id}.quic.ad-guard-first`, adGuard !== -1 && adGuard < portGuard - expectedRules.length, {
      message: 'ad and threat policy must take priority over dedicated QUIC rules',
    });
  }
}

function validateJsProducts(record) {
  const smart = compileJs('Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js');
  const normal = compileJs('Mihomo内核系/Clash Party/ClashParty(mihomo).js');
  const flclash = compileJs('Mihomo内核系/FlClash/FlClash(mihomo).js');
  const runtimeVersion = extractJsVersion(smart);
  // A runtime-only Adapter can receive a platform suffix without changing the
  // source routing-graph revision consumed by static client artifacts.
  const baselineVersion = extractVersionPrefix(runtimeVersion);
  const normalVersion = extractJsVersion(normal);
  const flclashVersion = extractJsVersion(flclash);
  record.check('js.smart.no-removed-strategy', !/strategy:\s*['"]sticky-sessions['"]/.test(smart));
  record.check('openclash.smart.no-removed-strategy', !/"strategy"\s*=>\s*"sticky-sessions"/.test(readText('Mihomo内核系/OpenClash/OpenClash(mihomo-smart).sh')));

  record.check('js.smart.version', /^v\d+\.\d+\.\d+(?:-[a-z0-9]+(?:\.[a-z0-9]+)*)?$/.test(String(runtimeVersion)), { value: runtimeVersion, message: `got ${runtimeVersion}` });
  record.check('js.smart.routing-baseline', Boolean(baselineVersion), { value: baselineVersion, message: `cannot extract routing baseline from ${runtimeVersion}` });
  record.check('js.normal.version-prefix', Boolean(baselineVersion && normalVersion && normalVersion.startsWith(`${baselineVersion}-normal`)), { value: normalVersion });
  record.check('js.flclash.version-prefix', Boolean(baselineVersion && flclashVersion && flclashVersion.startsWith(`${baselineVersion}-flclash`)), { value: flclashVersion });
  record.check('js.smart.region-baseline-interval', smart.includes('interval: 300, tolerance: 30') && smart.includes('SckiTrafficOptions.applyHealthCheckProfile(config, runtimeOptions.healthCheckProfile'), {
    message: 'Smart groups must retain the 300s baseline constructor and apply the selected profile',
  });
  record.check('js.normal.region-baseline-interval', normal.includes('interval: 300, tolerance: 10') && normal.includes('SckiTrafficOptions.applyHealthCheckProfile(config, runtimeOptions.healthCheckProfile'), {
    message: 'Normal groups must retain the 300s baseline constructor and apply the selected profile',
  });
  record.check('js.flclash.region-baseline-interval', flclash.includes('interval: 300, tolerance: 10') && flclash.includes('SckiTrafficOptions.applyHealthCheckProfile(config, runtimeOptions.healthCheckProfile'), {
    message: 'FlClash groups must retain the 300s baseline constructor and apply the selected profile',
  });
  for (const [id, source] of [['smart', smart], ['normal', normal], ['flclash', flclash]]) {
    record.check(`js.${id}.health-profile`, source.includes(`const SCKI_HEALTH_CHECK_PROFILE = '${TRAFFIC_OPTIONS.healthCheckProfile}'`), {
      message: `JS option must match ${TRAFFIC_OPTIONS.healthCheckProfile}`,
    });
    record.check(`js.${id}.quic-policy`, source.includes(`const SCKI_QUIC_POLICY = '${TRAFFIC_OPTIONS.quicPolicy}'`)
      && source.includes('SckiTrafficOptions.applyQuicPolicy(config.rules, runtimeOptions.quicPolicy)'), {
      message: `JS option must match ${TRAFFIC_OPTIONS.quicPolicy} and be applied to runtime rules`,
    });
    record.check(`js.${id}.zerotier-local-default`, source.includes('const SCKI_ZEROTIER_PLANET_PROXY = false')
      && source.includes(id === 'flclash' ? 'SckiTrafficOptions.applyZeroTierPlanetProxy(config.rules, runtimeOptions.zeroTierPlanetProxy,' : 'SckiClashPartyZeroTier.apply(config, runtimeOptions.zeroTierPlanetProxy)')
      && source.includes('SckiTrafficOptions.requireZeroTierPlanetProxyTarget(true,'), {
      message: 'ZeroTier is default-off and validates its target before writes; Clash Party uses the device selector',
    });
  }
  record.check('js.no-legacy-fast-region-interval', !/interval:\s*(120|180),\s*tolerance:/.test(`${smart}\n${normal}\n${flclash}`), {
    message: 'JS region interval must not regress to 120s/180s',
  });
  return { baselineVersion, runtimeVersion };
}

function validateClashYaml(record, baselineVersion, options) {
  const file = 'Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml';
  const source = readText(file);
  validateYamlGroupFilterSyntax(record, 'cmfa', extractYamlGroupFilters(source));
  const providersBlock = extractYamlBlock(source, 'rule-providers');
  const rulesBlock = extractYamlBlock(source, 'rules');
  const groupCount = countMatches(source, /^- name: |^  name: /gm);
  const providerCount = countMatches(providersBlock, /^  [^ #][^:]+:\s*$/gm);
  const ruleCount = countMatches(rulesBlock, /^- /gm);

  record.check('cmfa.group-count', groupCount === EXPECTED_GROUPS, { value: groupCount });
  record.check('cmfa.provider-count', providerCount >= MIN_FULL_PROVIDERS, { value: providerCount });
  record.check('cmfa.rule-count', ruleCount === MIN_FULL_RULES, { value: ruleCount });
  const hasBaselineHeader = source.includes(`Clash Party ${baselineVersion}`);
  record.check('cmfa.baseline-header', hasBaselineHeader, failureMessage(hasBaselineHeader, `missing Clash Party ${baselineVersion}`));
  record.check('cmfa.rule-provider-singleton', countMatches(source, /^rule-providers:$/gm) === 1, { value: countMatches(source, /^rule-providers:$/gm) });
  record.check('cmfa.rules-singleton', countMatches(source, /^rules:$/gm) === 1, { value: countMatches(source, /^rules:$/gm) });
  const cmfaSelectedIntervalCount = countMatches(source, new RegExp(`^\\s+interval:\\s*${EXPECTED_REGION_TEST_INTERVAL_SECONDS}\\s*$`, 'gm'));
  const cmfaLegacyRegionIntervals = (source.match(/^\s+interval:\s*(120|180)\s*$/gm) || []).length;
  record.check('cmfa.region-test-interval-selected', cmfaSelectedIntervalCount === EXPECTED_REGION_GROUPS + 1, {
    value: cmfaSelectedIntervalCount,
    message: `CMFA region groups plus provider health-check must use ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}s`,
  });
  record.check('cmfa.no-legacy-fast-region-interval', cmfaLegacyRegionIntervals === 0, {
    value: cmfaLegacyRegionIntervals,
    message: 'CMFA must not use 120s/180s region test intervals',
  });
  const nativeRegionGroups = extractYamlBlock(source, 'proxy-groups').split(/(?=^- )/m).filter(block => /^- type: url-test$/m.test(block));
  record.check('cmfa.region-health-profile-exact', nativeRegionGroups.length === EXPECTED_REGION_GROUPS && nativeRegionGroups.every((block) => (
    new RegExp(`^  interval: ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}$`, 'm').test(block)
    && /^  lazy: true$/m.test(block)
  )), { message: 'Each CMFA region group must use the selected interval and lazy mode' });
  const cmfaHealthCheck = source.match(/^    health-check:\s*\r?\n((?:^      .*\r?\n?)*)/m);
  record.check('cmfa.provider-health-profile-exact', Boolean(cmfaHealthCheck)
    && new RegExp(`^      interval: ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}$`, 'm').test(cmfaHealthCheck[1])
    && /^      lazy: true$/m.test(cmfaHealthCheck[1]), {
    message: 'CMFA Subscribe provider health-check must use selected interval and explicit lazy true',
  });
  checkMihomoQuicPolicy(record, 'cmfa', rulesBlock);
  record.check('cmfa.region-excludes-local-outbounds', nativeRegionGroups.length === EXPECTED_REGION_GROUPS && nativeRegionGroups.every(block => /^  exclude-type: ['"]direct\|reject['"]$/m.test(block)), {
    message: 'Every CMFA region group must exclude direct/reject provider members without deleting dialer dependencies',
  });
  record.check('cmfa.region-empty-reject', nativeRegionGroups.length === EXPECTED_REGION_GROUPS && nativeRegionGroups.every(block => /^  empty-fallback: REJECT$/m.test(block)), {
    message: 'A region with no remote nodes must not fall back to COMPATIBLE/direct',
  });
  const rubyPath = findRuby();
  if (!rubyPath) {
    const message = 'Ruby not found; exact CMFA YAML parsing skipped';
    if (options.strictRuby) record.check('cmfa.ruby-available', false, { message });
    else record.warn('cmfa.ruby-available', message);
  } else {
    try {
      const parsed = rubyYamlFileProbe(file, rubyPath);
      record.check('cmfa.ruby-top-provider-singleton', parsed.top_providers === 1, { value: parsed.top_providers });
      record.check('cmfa.ruby-top-rules-singleton', parsed.top_rules === 1, { value: parsed.top_rules });
      record.check('cmfa.ruby-group-count', parsed.groups === EXPECTED_GROUPS, { value: parsed.groups });
      checkGlobalSelector(record, 'cmfa', parsed.proxy_groups, 'url-test');
      record.check('cmfa.ruby-provider-count', parsed.providers >= MIN_FULL_PROVIDERS, { value: parsed.providers });
      record.check('cmfa.ruby-rule-count', parsed.rules === MIN_FULL_RULES, { value: parsed.rules });
    } catch (error) {
      record.check('cmfa.ruby-parse', false, { message: error.message });
    }
  }
  record.check('cmfa.no-direct-provider-downloads', !/proxy:\s*['"]?DIRECT['"]?/.test(source));
  record.check('cmfa.no-cloud-cdn-provider-downloads', !source.includes(CLOUD_CDN));
  record.check('cmfa.restricted-provider-downloads', countLiteral(source, RESTRICTED_SITE) >= MIN_FULL_PROVIDERS, {
    value: countLiteral(source, RESTRICTED_SITE),
  });
  checkSupplementalProviderRefs(record, 'cmfa', providersBlock);
  checkSupplementalMihomoRules(record, 'cmfa', rulesBlock);
  record.check('cmfa.no-legacy-amap-provider', !/^  amap:\s*$/m.test(providersBlock));
  record.check('cmfa.no-legacy-scholar-rule', !/RULE-SET,scholar,/.test(rulesBlock));
  record.check('cmfa.no-foldable-domain-inline-rules', !/^- "DOMAIN(?:-SUFFIX|-KEYWORD)?,/m.test(rulesBlock));
  const fakeIpFilterBlock = extractIndentedListBlock(source, 'fake-ip-filter');
  record.check('cmfa.fake-ip-filter-blacklist-mode', /fake-ip-filter-mode:\s*blacklist/.test(source));
  const hasNoFakeIpRuleSetRefs = !/RULE-SET,/.test(fakeIpFilterBlock);
  record.check(
    'cmfa.fake-ip-filter-no-ruleset-references',
    hasNoFakeIpRuleSetRefs,
    failureMessage(hasNoFakeIpRuleSetRefs, 'fake-ip blacklist mode must not contain rule-mode RULE-SET entries'),
  );
  for (const entry of STUN_FAKE_IP_FILTER_ENTRIES) {
    const hasEntry = fakeIpFilterBlock.includes(entry);
    record.check(`cmfa.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
  }
  for (const entry of REQUIRED_FAKE_IP_FILTER_ENTRIES) {
    const hasEntry = fakeIpFilterBlock.includes(entry);
    record.check(`cmfa.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
  }
  for (const entry of ['+.msftconnecttest.com', '+.msftncsi.com', '+.in-addr.arpa', '+.ip6.arpa']) {
    const hasEntry = fakeIpFilterBlock.includes(entry);
    record.check(`cmfa.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
  }
  record.check('cmfa.dns.prefer-h3-disabled-with-respect-rules', /prefer-h3:\s*false/.test(source));
  record.check('cmfa.dns.respect-rules-enabled', /respect-rules:\s*true/.test(source));
  record.check('cmfa.dns.cache-arc', /cache-algorithm:\s*arc/.test(source));
  // v5.4.22 review (FIX#HOSTS-DEDUP 防复发)：dns 块标量键不得重复（YAML last-wins 静默覆盖）
  for (const dnsKey of ['use-hosts', 'use-system-hosts', 'enhanced-mode', 'prefer-h3', 'respect-rules']) {
    const dupN = countMatches(source, new RegExp(`^\\s+${dnsKey}:`, 'gm'));
    if (dupN >= 1) record.check(`cmfa.dns.singleton.${dnsKey}`, dupN === 1, { value: dupN, message: `dns 块标量键 ${dnsKey} 出现 ${dupN} 次（重复键 → YAML last-wins 静默覆盖）` });
  }
  record.check('cmfa.dns.githubusercontent-policy', /['"]?\+\.githubusercontent\.com['"]?:/.test(source));
  checkExactList(record, 'cmfa.dns.policy-geosite-cn', extractYamlListItems(source, 'geosite:cn'), DNS_DOMESTIC_DOH);
  checkExactList(record, 'cmfa.dns.policy-geosite-not-cn', extractYamlListItems(source, 'geosite:geolocation-!cn'), DNS_FOREIGN_DOH);
  record.check('cmfa.dns.fallback-geosite-gfw', /fallback-filter:[^]*?geosite:[^]*?-\s*gfw/.test(source));
  record.check('cmfa.dns.fallback-geosite-not-cn', /fallback-filter:[^]*?geosite:[^]*?-\s*geolocation-!cn/.test(source));
  checkExactList(record, 'cmfa.dns.default-nameserver-exact', extractYamlListItems(source, 'default-nameserver'), DNS_BOOTSTRAP_IPS);
  checkExactList(record, 'cmfa.dns.nameserver-exact', extractYamlListItems(source, 'nameserver'), DNS_DOMESTIC_DOH);
  checkExactList(record, 'cmfa.dns.direct-nameserver-exact', extractYamlListItems(source, 'direct-nameserver'), DNS_DOMESTIC_DOH);
  checkExactList(record, 'cmfa.dns.proxy-server-nameserver-exact', extractYamlListItems(source, 'proxy-server-nameserver'), DNS_PROXY_DOH);
  checkExactList(record, 'cmfa.dns.fallback-exact', extractYamlListItems(source, 'fallback'), DNS_FOREIGN_DOH);
  for (const port of STUN_DIRECT_PORTS) {
    const hasPortRule = source.includes(`DST-PORT,${port},DIRECT`);
    record.check(`cmfa.stun-port.${port}`, hasPortRule, failureMessage(hasPortRule, `missing DST-PORT,${port},DIRECT`));
  }
  checkNeedleBefore(record, 'cmfa.cn-game-before-intl-game-fused', rulesBlock, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}-domain,🕹️ 国内游戏`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}-domain,🎮 国外游戏`);
}

function validateConcordYaml(record, baselineVersion, options) {
  const file = 'Concord内核系/FlClash/FlClash(concord).yaml';
  const source = readText(file);
  validateYamlGroupFilterSyntax(record, 'concord', extractYamlGroupFilters(source));
  const providersBlock = extractYamlBlock(source, 'rule-providers');
  const rulesBlock = extractYamlBlock(source, 'rules');
  const proxyProvidersBlock = extractYamlBlock(source, 'proxy-providers');
  const groupCount = countMatches(source, /^- name: |^  name: /gm);
  const providerCount = countMatches(providersBlock, /^  [^ #][^:]+:\s*$/gm);
  const ruleCount = countMatches(rulesBlock, /^- /gm);
  const header = source.split(/\r?\n/).slice(0, 12).join('\n');
  record.check('concord.version-header', /FlClash Concord v\d+\.\d+\.\d+-concord\.\d+/.test(header), {
    message: 'missing FlClash Concord artifact version header',
  });
  record.check('concord.client-prerelease-header', header.includes('FlClash v0.9.6-pre.4') && /Concord Rust Core/.test(header));
  record.check('concord.baseline-header', source.includes(`Clash Party ${baselineVersion}`), failureMessage(source.includes(`Clash Party ${baselineVersion}`), `missing Clash Party ${baselineVersion}`));
  record.check('concord.group-count', groupCount === EXPECTED_GROUPS, { value: groupCount });
  record.check('concord.provider-count', providerCount >= MIN_FULL_PROVIDERS, { value: providerCount });
  record.check('concord.rule-count', ruleCount === MIN_FULL_RULES, { value: ruleCount });
  record.check('concord.rule-provider-singleton', countMatches(source, /^rule-providers:$/gm) === 1, { value: countMatches(source, /^rule-providers:$/gm) });
  record.check('concord.rules-singleton', countMatches(source, /^rules:$/gm) === 1, { value: countMatches(source, /^rules:$/gm) });
  record.check('concord.proxy-providers-subscribe', /^  Subscribe:\s*$/m.test(proxyProvidersBlock) && /health-check:/.test(proxyProvidersBlock));
  const selectedIntervalCount = countMatches(source, new RegExp(`^\\s+interval:\\s*${EXPECTED_REGION_TEST_INTERVAL_SECONDS}\\s*$`, 'gm'));
  const legacyIntervals = (source.match(/^\s+interval:\s*(120|180)\s*$/gm) || []).length;
  record.check('concord.region-test-interval-selected', selectedIntervalCount === EXPECTED_REGION_GROUPS + 1, {
    value: selectedIntervalCount,
    message: `Concord region groups plus provider health-check must use ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}s`,
  });
  record.check('concord.no-legacy-fast-region-interval', legacyIntervals === 0, { value: legacyIntervals });
  const regionGroups = extractYamlBlock(source, 'proxy-groups').split(/(?=^- )/m).filter(block => /^- type: url-test$/m.test(block));
  record.check('concord.region-health-profile-exact', regionGroups.length === EXPECTED_REGION_GROUPS && regionGroups.every((block) => (
    new RegExp(`^  interval: ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}$`, 'm').test(block)
    && /^  lazy: true$/m.test(block)
  )), { message: 'Each Concord region group must use the selected interval and lazy mode' });
  record.check('concord.region-excludes-local-outbounds', regionGroups.length === EXPECTED_REGION_GROUPS && regionGroups.every(block => /^  exclude-type: ['"]direct\|reject['"]$/m.test(block)));
  record.check('concord.region-empty-reject', regionGroups.length === EXPECTED_REGION_GROUPS && regionGroups.every(block => /^  empty-fallback: REJECT$/m.test(block)));
  const healthCheck = proxyProvidersBlock.match(/^    health-check:\s*\r?\n((?:^      .*\r?\n?)*)/m);
  record.check('concord.provider-health-profile-exact', Boolean(healthCheck)
    && new RegExp(`^      interval: ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}$`, 'm').test(healthCheck[1])
    && /^      lazy: true$/m.test(healthCheck[1]));
  checkMihomoQuicPolicy(record, 'concord', rulesBlock);
  record.check('concord.no-direct-provider-downloads', !/proxy:\s*['"]?DIRECT['"]?/.test(source));
  record.check('concord.no-cloud-cdn-provider-downloads', !source.includes(CLOUD_CDN));
  record.check('concord.restricted-provider-downloads', countLiteral(source, RESTRICTED_SITE) >= MIN_FULL_PROVIDERS, {
    value: countLiteral(source, RESTRICTED_SITE),
  });
  checkSupplementalProviderRefs(record, 'concord', providersBlock);
  checkSupplementalMihomoRules(record, 'concord', rulesBlock);
  record.check('concord.no-foldable-domain-inline-rules', !/^- "DOMAIN(?:-SUFFIX|-KEYWORD)?,/m.test(rulesBlock));
  const providerBlocks = providersBlock.split(/\n(?=  [^ #][^:\n]+:$)/m).filter(block => /^  [^ #][^:\n]+:$/m.test(block));
  record.check('concord.rule-providers-mrs-and-yaml', providerBlocks.every((block) => {
    if (/^    behavior: (?:domain|ipcidr)$/m.test(block)) return /^    format: mrs$/m.test(block);
    if (/^    behavior: classical$/m.test(block)) return /^    format: yaml$/m.test(block);
    return true;
  }), { message: 'Concord rule providers must keep MRS for domain/ipcidr and YAML for classical residual sets' });
  const fakeIpFilterBlock = extractIndentedListBlock(source, 'fake-ip-filter');
  record.check('concord.fake-ip-filter-blacklist-mode', /fake-ip-filter-mode:\s*blacklist/.test(source));
  record.check('concord.fake-ip-filter-no-ruleset-references', !/RULE-SET,/.test(fakeIpFilterBlock));
  for (const entry of [...STUN_FAKE_IP_FILTER_ENTRIES, ...REQUIRED_FAKE_IP_FILTER_ENTRIES, '+.msftconnecttest.com', '+.msftncsi.com', '+.in-addr.arpa', '+.ip6.arpa']) {
    const hasEntry = fakeIpFilterBlock.includes(entry);
    record.check(`concord.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
  }
  record.check('concord.dns.prefer-h3-disabled-with-respect-rules', /prefer-h3:\s*false/.test(source));
  record.check('concord.dns.respect-rules-enabled', /respect-rules:\s*true/.test(source));
  record.check('concord.dns.cache-arc', /cache-algorithm:\s*arc/.test(source));
  checkExactList(record, 'concord.dns.policy-geosite-cn', extractYamlListItems(source, 'geosite:cn'), DNS_DOMESTIC_DOH);
  checkExactList(record, 'concord.dns.policy-geosite-not-cn', extractYamlListItems(source, 'geosite:geolocation-!cn'), DNS_FOREIGN_DOH);
  record.check('concord.dns.fallback-geosite-gfw', /fallback-filter:[^]*?geosite:[^]*?-\s*gfw/.test(source));
  record.check('concord.dns.fallback-geosite-not-cn', /fallback-filter:[^]*?geosite:[^]*?-\s*geolocation-!cn/.test(source));
  record.check('concord.unsupported-keys-omitted', !/^geodata-mode:/m.test(source) && !/^\s+tracing:/m.test(source)
    && !/^geox-url:\n(?: {2}.*\n)*? {2}geoip:/m.test(source) && !/uselightgbm|lgbm-|path-in-bundle/.test(source));
  record.check('concord.geox-url-mmdb-asn-geosite', /^ {2}mmdb:\s/m.test(source) && /^ {2}asn:\s/m.test(source) && /^ {2}geosite:\s/m.test(source));
  record.check('concord.profile-keys-supported', /^profile:\n(?: {2}(?:store-selected|store-fake-ip): true\n){2}/m.test(source));
  const rubyPath = findRuby();
  if (!rubyPath) {
    const message = 'Ruby not found; exact Concord YAML parsing skipped';
    if (options.strictRuby) record.check('concord.ruby-available', false, { message });
    else record.warn('concord.ruby-available', message);
  } else {
    try {
      const parsed = rubyYamlFileProbe(file, rubyPath);
      record.check('concord.ruby-top-provider-singleton', parsed.top_providers === 1, { value: parsed.top_providers });
      record.check('concord.ruby-top-rules-singleton', parsed.top_rules === 1, { value: parsed.top_rules });
      record.check('concord.ruby-group-count', parsed.groups === EXPECTED_GROUPS, { value: parsed.groups });
      checkGlobalSelector(record, 'concord', parsed.proxy_groups, 'url-test');
      record.check('concord.ruby-provider-count', parsed.providers >= MIN_FULL_PROVIDERS, { value: parsed.providers });
      record.check('concord.ruby-rule-count', parsed.rules === MIN_FULL_RULES, { value: parsed.rules });
    } catch (error) {
      record.check('concord.ruby-parse', false, { message: error.message });
    }
  }
  checkNeedleBefore(record, 'concord.cn-game-before-intl-game-fused', rulesBlock, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}-domain,🕹️ 国内游戏`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}-domain,🎮 国外游戏`);
}

function validateStashYaml(record, baselineVersion, options) {
  const file = '独立内核系/Stash/Stash.yaml';
  const source = readText(file);
  validateYamlGroupFilterSyntax(record, 'stash', extractYamlGroupFilters(source));
  const generator = readText('tools/generate-stash-from-cmfa.js');
  const providersBlock = extractYamlBlock(source, 'rule-providers');
  const rulesBlock = extractYamlBlock(source, 'rules');
  const groupCount = countMatches(source, /^- name: |^  name: /gm);
  const providerCount = countMatches(providersBlock, /^  [^ #][^:]+:\s*$/gm);
  const ruleCount = countMatches(rulesBlock, /^- /gm);
  const stashSelectedIntervalCount = countMatches(source, new RegExp(`^\\s+interval:\\s*${EXPECTED_REGION_TEST_INTERVAL_SECONDS}\\s*$`, 'gm'));
  const legacyRegionIntervals = countMatches(source, /^\s+interval:\s*(120|180)\s*$/gm);

  record.check('stash.group-count', groupCount === EXPECTED_GROUPS, { value: groupCount });
  record.check('stash.provider-count', providerCount >= MIN_FULL_PROVIDERS, { value: providerCount });
  record.check('stash.rule-count', ruleCount === MIN_FULL_RULES, { value: ruleCount });
  record.check('stash.baseline-header', source.includes(`rulesets/source/routing-graph.js ${baselineVersion}`), {
    message: `missing source graph ${baselineVersion}`,
  });
  record.check('stash.version-prefix', source.includes(`Stash Smart ${baselineVersion}-stash.`), {
    message: `missing Stash Smart ${baselineVersion}-stash.*`,
  });
  record.check('stash.generated-header', source.includes('node tools/generate-stash-from-cmfa.js'));
  record.check('stash.generator-from-cmfa', generator.includes('Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml'));
  record.check('stash.generator-not-reading-generated-output', !/readFileSync\([^)]*Stash\/Stash\.yaml/.test(generator));
  record.check('stash.rule-provider-singleton', countMatches(source, /^rule-providers:$/gm) === 1, { value: countMatches(source, /^rule-providers:$/gm) });
  record.check('stash.rules-singleton', countMatches(source, /^rules:$/gm) === 1, { value: countMatches(source, /^rules:$/gm) });
  record.check('stash.region-test-interval-selected', stashSelectedIntervalCount === EXPECTED_REGION_GROUPS, {
    value: stashSelectedIntervalCount,
    message: `Stash region groups must use ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}s; provider health-check is omitted`,
  });
  const stashRegionGroups = extractYamlBlock(source, 'proxy-groups').split(/(?=^- )/m).filter((block) => /^- type: url-test$/m.test(block));
  record.check('stash.region-health-profile-exact', stashRegionGroups.length === EXPECTED_REGION_GROUPS && stashRegionGroups.every((block) => (
    new RegExp(`^  interval: ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}$`, 'm').test(block)
    && /^  lazy: true$/m.test(block)
  )), { message: 'Each Stash region group must use the selected interval and supported lazy behavior' });
  record.check('stash.lazy-field-count', countMatches(source, /^  lazy:/gm) === EXPECTED_REGION_GROUPS, {
    message: 'Stash must emit explicit lazy true for all 22 region groups',
  });
  checkMihomoQuicPolicy(record, 'stash', rulesBlock);
  record.check('stash.no-legacy-fast-region-interval', legacyRegionIntervals === 0, {
    value: legacyRegionIntervals,
    message: 'Stash must not use 120s/180s region test intervals',
  });

  const rubyPath = findRuby();
  if (!rubyPath) {
    const message = 'Ruby not found; exact Stash YAML parsing skipped';
    if (options.strictRuby) record.check('stash.ruby-available', false, { message });
    else record.warn('stash.ruby-available', message);
  } else {
    try {
      const parsed = rubyYamlFileProbe(file, rubyPath);
      record.check('stash.ruby-top-provider-singleton', parsed.top_providers === 1, { value: parsed.top_providers });
      record.check('stash.ruby-top-rules-singleton', parsed.top_rules === 1, { value: parsed.top_rules });
      record.check('stash.ruby-group-count', parsed.groups === EXPECTED_GROUPS, { value: parsed.groups });
      checkGlobalSelector(record, 'stash', parsed.proxy_groups, 'url-test');
      record.check('stash.ruby-provider-count', parsed.providers >= MIN_FULL_PROVIDERS, { value: parsed.providers });
      record.check('stash.ruby-rule-count', parsed.rules === MIN_FULL_RULES, { value: parsed.rules });
    } catch (error) {
      record.check('stash.ruby-parse', false, { message: error.message });
    }
  }

  const forbiddenMihomoKeys = [
    'bind-address',
    'unified-delay',
    'tcp-concurrent',
    'find-process-mode',
    'keep-alive-idle',
    'keep-alive-interval',
    'geodata-mode',
    'geo-auto-update',
    'geo-update-interval',
    'geox-url',
    'profile',
    'sniffer',
    'prefer-h3',
    'fake-ip-filter-mode',
    'use-hosts',
    'use-system-hosts',
    'cache-algorithm',
    'respect-rules',
    'proxy-server-nameserver',
    'direct-nameserver',
    'direct-nameserver-follow-policy',
    'fallback',
    'fallback-filter',
    'health-check',
    'exclude-filter',
    'tolerance',
    'exclude-type',
    'empty-fallback',
  ];
  for (const key of forbiddenMihomoKeys) {
    const pattern = new RegExp(`^\\s*${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:`, 'm');
    record.check(`stash.no-mihomo-key.${key}`, !pattern.test(source), {
      message: `Stash YAML must not carry unverified Mihomo-only key ${key}`,
    });
  }

  record.check('stash.no-direct-provider-downloads', !/proxy:\s*['"]?DIRECT['"]?/.test(providersBlock));
  record.check('stash.no-provider-download-proxy-key', !/^    proxy:\s*/m.test(providersBlock), {
    message: 'Stash rule-providers do not document a provider download proxy field',
  });
  record.check('stash.no-restricted-provider-proxy-key', !/^\s+proxy:\s*['"]?\u{1F6AB} \u53D7\u9650\u7F51\u7AD9['"]?\s*$/mu.test(providersBlock), {
    message: 'Stash rule-providers do not document a provider download proxy field',
  });
  record.check('stash.no-cloud-cdn-provider-downloads', !providersBlock.includes(CLOUD_CDN));
  const badMrsProviders = [];
  let currentProvider = null;
  for (const line of providersBlock.split(/\r?\n/)) {
    const providerHeader = line.match(/^  ([^ #][^:]+):\s*$/);
    if (providerHeader) currentProvider = { name: providerHeader[1], behavior: null };
    if (!currentProvider) continue;
    const behavior = line.match(/^    behavior:\s*(\S+)/);
    if (behavior) currentProvider.behavior = behavior[1];
    const format = line.match(/^    format:\s*(\S+)/);
    if (format && format[1] === 'mrs' && !['domain', 'ipcidr'].includes(currentProvider.behavior)) {
      badMrsProviders.push(currentProvider.name);
    }
  }
  record.check('stash.mrs-domain-ipcidr-only', badMrsProviders.length === 0, {
    value: badMrsProviders,
    message: 'Stash MRS rule sets support domain/ipcidr only',
  });
  checkSupplementalProviderRefs(record, 'stash', providersBlock);
  checkSupplementalMihomoRules(record, 'stash', rulesBlock);
  record.check('stash.no-legacy-amap-provider', !/^  amap:\s*$/m.test(providersBlock));
  record.check('stash.no-legacy-scholar-rule', !/RULE-SET,scholar,/.test(rulesBlock));
  record.check('stash.no-foldable-domain-inline-rules', !/^- "DOMAIN(?:-SUFFIX|-KEYWORD)?,/m.test(rulesBlock));

  const fakeIpFilterBlock = extractIndentedListBlock(source, 'fake-ip-filter');
  const hasNoFakeIpRuleSetRefs = !/RULE-SET,/.test(fakeIpFilterBlock);
  record.check(
    'stash.fake-ip-filter-no-ruleset-references',
    hasNoFakeIpRuleSetRefs,
    failureMessage(hasNoFakeIpRuleSetRefs, 'Stash fake-ip-filter must not contain rule-mode RULE-SET entries'),
  );
  for (const entry of STUN_FAKE_IP_FILTER_ENTRIES) {
    const hasEntry = fakeIpFilterBlock.includes(entry);
    record.check(`stash.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
  }
  for (const entry of REQUIRED_FAKE_IP_FILTER_ENTRIES) {
    const hasEntry = fakeIpFilterBlock.includes(entry);
    record.check(`stash.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
  }
  for (const entry of ['+.msftconnecttest.com', '+.msftncsi.com', '+.in-addr.arpa', '+.ip6.arpa']) {
    const hasEntry = fakeIpFilterBlock.includes(entry);
    record.check(`stash.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
  }
  record.check('stash.dns.githubusercontent-policy', /['"]?\+\.githubusercontent\.com['"]?:/.test(source));
  checkExactList(record, 'stash.dns.default-nameserver-plaintext', extractYamlListItems(source, 'default-nameserver'), DNS_BOOTSTRAP_PLAINTEXT);
  checkExactList(record, 'stash.dns.nameserver-exact', extractYamlListItems(source, 'nameserver'), DNS_DOMESTIC_DOH);
  checkExactList(record, 'stash.dns.policy-geosite-cn', extractYamlListItems(source, 'geosite:cn'), DNS_DOMESTIC_DOH);
  checkExactList(record, 'stash.dns.policy-geosite-not-cn', extractYamlListItems(source, 'geosite:geolocation-!cn'), DNS_FOREIGN_DOH);
  for (const port of STUN_DIRECT_PORTS) {
    const hasPortRule = source.includes(`DST-PORT,${port},DIRECT`);
    record.check(`stash.stun-port.${port}`, hasPortRule, failureMessage(hasPortRule, `missing DST-PORT,${port},DIRECT`));
  }
  checkNeedleBefore(record, 'stash.cn-game-before-intl-game-fused', rulesBlock, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}-domain,🕹️ 国内游戏`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}-domain,🎮 国外游戏`);
}

function validateOpenClash(record, baselineVersion, options) {
  const conf = readText('Mihomo内核系/OpenClash/OpenClash(mihomo).conf');
  if (!conf.includes(baselineVersion)) {
    record.warn('openclash.conf.baseline', `OpenClash(mihomo).conf does not advertise ${baselineVersion}; primary .sh artifacts remain authoritative`);
  }

  const rubyPath = findRuby();
  if (!rubyPath) {
    const message = 'Ruby not found; exact OpenClash heredoc YAML parsing skipped';
    if (options.strictRuby) record.check('openclash.ruby-available', false, { message });
    else record.warn('openclash.ruby-available', message);
  } else if (options.verbose && !options.json) {
    console.log(`Ruby probe: ${rubyPath}`);
  }

  for (const spec of [
    { id: 'normal', file: 'Mihomo内核系/OpenClash/OpenClash(mihomo).sh', suffix: 'oc-normal', minProviders: MIN_FULL_PROVIDERS, minRules: MIN_FULL_RULES },
    { id: 'smart', file: 'Mihomo内核系/OpenClash/OpenClash(mihomo-smart).sh', suffix: 'oc-smart', minProviders: MIN_FULL_PROVIDERS, minRules: MIN_FULL_RULES },
  ]) {
    const source = readText(spec.file);
    const yaml = extractOpenClashOverride(spec.file);
    const providersOnly = extractYamlBlock(yaml, 'rule-providers');
    const rulesOnly = extractYamlBlock(yaml, 'rules');
    const staticBizGroups = countMatches(source, /^- name: /gm);
    const topProviders = countMatches(yaml, /^rule-providers:$/gm);
    const topRules = countMatches(yaml, /^rules:$/gm);
    const restrictedCount = countLiteral(source, RESTRICTED_SITE_RUBY) + countLiteral(yaml, RESTRICTED_SITE);

    record.check(`openclash.${spec.id}.static-business-groups`, staticBizGroups === EXPECTED_BUSINESS_GROUPS, { value: staticBizGroups });
    const hasBaselineHeader = source.includes(`Clash Party ${baselineVersion}`);
    record.check(`openclash.${spec.id}.baseline-header`, hasBaselineHeader, failureMessage(hasBaselineHeader, `missing Clash Party ${baselineVersion}`));
    const versionPrefixPattern = `${baselineVersion}-${spec.suffix}.`;
    const hasShellVersionPrefix = source.includes(`VERSION_TAG="${versionPrefixPattern}`);
    const hasRubyVersionPrefix = source.includes(`VERSION = "${versionPrefixPattern}`);
    record.check(`openclash.${spec.id}.shell-version-prefix`, hasShellVersionPrefix, failureMessage(hasShellVersionPrefix, `missing VERSION_TAG ${versionPrefixPattern}*`));
    record.check(`openclash.${spec.id}.ruby-version-prefix`, hasRubyVersionPrefix, failureMessage(hasRubyVersionPrefix, `missing Ruby VERSION ${versionPrefixPattern}*`));
    record.check(`openclash.${spec.id}.region-health-profile`, source.includes('health_profile == \'power-save\' ? 900 : 300')
      && /"lazy"\s*=>\s*true\b/.test(source)
      && source.includes(`SCKI_DEFAULT_HEALTH_CHECK_PROFILE="${TRAFFIC_OPTIONS.healthCheckProfile}"`), {
      message: 'OpenClash must use 300s/900s interval and explicit lazy true with source default',
    });
    record.check(`openclash.${spec.id}.quic-policy-default`, source.includes(`SCKI_DEFAULT_QUIC_POLICY="${TRAFFIC_OPTIONS.quicPolicy}"`), {
      message: 'OpenClash QUIC default must match the source option',
    });
    checkMihomoQuicPolicy(record, `openclash.${spec.id}.template`, rulesOnly);
    record.check(`openclash.${spec.id}.quic-runtime-selection`, source.includes(`SCKI_SOURCE_QUIC_RULES = ${JSON.stringify(getQuicRules('block-foreign'))}.freeze`)
      && source.includes('config["rules"].reject! { |rule| SCKI_SOURCE_QUIC_RULES.include?(rule) }')
      && source.includes("if quic_policy == 'block-foreign'")
      && source.includes('config["rules"].insert(quic_anchor, *SCKI_SOURCE_QUIC_RULES)'), {
      message: 'OpenClash must remove only the exact source QUIC rules and reinsert them only for block-foreign',
    });
    record.check(`openclash.${spec.id}.no-legacy-fast-region-interval`, !/"interval"\s*=>\s*(120|180)\b/.test(source), {
      message: 'OpenClash interval must not regress to 120s/180s',
    });
    const hasNumberedIsoNormalization = source.includes('normalize_region_name')
      && source.includes('(?<=[A-Za-z])(?=\\d)');
    record.check(
      'openclash.' + spec.id + '.lowercase-numbered-normalizer',
      hasNumberedIsoNormalization,
      failureMessage(hasNumberedIsoNormalization, 'missing ASCII letter-to-digit region-name normalization'),
    );
    record.check(`openclash.${spec.id}.rule-provider-singleton`, topProviders === 1, { value: topProviders });
    record.check(`openclash.${spec.id}.rules-singleton`, topRules === 1, { value: topRules });
    record.check(`openclash.${spec.id}.no-direct-provider-downloads`, !/proxy:\s*['"]?DIRECT['"]?/.test(source));
    record.check(`openclash.${spec.id}.restricted-provider-downloads`, restrictedCount >= spec.minProviders, { value: restrictedCount });
    checkSupplementalProviderRefs(record, `openclash.${spec.id}`, providersOnly);
    checkSupplementalMihomoRules(record, `openclash.${spec.id}`, rulesOnly);
    record.check(`openclash.${spec.id}.no-legacy-amap-provider`, !/^  amap:\s*$/m.test(providersOnly));
    record.check(`openclash.${spec.id}.no-legacy-scholar-rule`, !/RULE-SET,scholar,/.test(rulesOnly));
    record.check(`openclash.${spec.id}.no-foldable-domain-inline-rules`, !/^- "DOMAIN(?:-SUFFIX|-KEYWORD)?,/m.test(rulesOnly));
    for (const entry of STUN_FAKE_IP_FILTER_ENTRIES) {
      const hasEntry = yaml.includes(entry);
      record.check(`openclash.${spec.id}.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
    }
    for (const entry of REQUIRED_FAKE_IP_FILTER_ENTRIES) {
      const hasEntry = yaml.includes(entry);
      record.check(`openclash.${spec.id}.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
    }
    for (const entry of ['+.msftconnecttest.com', '+.msftncsi.com', '+.in-addr.arpa', '+.ip6.arpa']) {
      const hasEntry = yaml.includes(entry);
      record.check(`openclash.${spec.id}.fake-ip-filter.${entry}`, hasEntry, failureMessage(hasEntry, `missing ${entry}`));
    }
    record.check(`openclash.${spec.id}.dns.prefer-h3-disabled-with-respect-rules`, /prefer-h3:\s*false/.test(yaml));
    record.check(`openclash.${spec.id}.dns.respect-rules-enabled`, /respect-rules:\s*true/.test(yaml));
    record.check(`openclash.${spec.id}.dns.cache-arc`, /cache-algorithm:\s*arc/.test(yaml));
    // v5.4.22 review (FIX#HOSTS-DEDUP 防复发)：dns 块标量键不得重复——YAML last-wins 会静默覆盖前者，
    //   #159(#4) 曾用重复 `use-hosts: false` 回退 #156 的 `use-hosts: true`，validator 此前未覆盖嵌套层重复键。
    for (const dnsKey of ['use-hosts', 'use-system-hosts', 'enhanced-mode', 'prefer-h3', 'respect-rules']) {
      const dupN = countMatches(source, new RegExp(`^\\s+${dnsKey}:`, 'gm'));
      if (dupN >= 1) record.check(`openclash.${spec.id}.dns.singleton.${dnsKey}`, dupN === 1, { value: dupN, message: `dns 块标量键 ${dnsKey} 出现 ${dupN} 次（重复键 → YAML last-wins 静默覆盖；见 FIX#HOSTS-DEDUP）` });
    }
    record.check(`openclash.${spec.id}.dns.githubusercontent-policy`, /['"]?\+\.githubusercontent\.com['"]?:/.test(yaml));
    checkExactList(record, `openclash.${spec.id}.dns.policy-geosite-cn`, extractYamlListItems(yaml, 'geosite:cn'), DNS_DOMESTIC_DOH);
    checkExactList(record, `openclash.${spec.id}.dns.policy-geosite-not-cn`, extractYamlListItems(yaml, 'geosite:geolocation-!cn'), DNS_FOREIGN_DOH);
    record.check(`openclash.${spec.id}.dns.fallback-geosite-gfw`, /fallback-filter:[^]*?geosite:[^]*?-\s*gfw/.test(yaml));
    record.check(`openclash.${spec.id}.dns.fallback-geosite-not-cn`, /fallback-filter:[^]*?geosite:[^]*?-\s*geolocation-!cn/.test(yaml));
    checkExactList(record, `openclash.${spec.id}.dns.default-nameserver-exact`, extractYamlListItems(yaml, 'default-nameserver'), DNS_BOOTSTRAP_IPS);
    checkExactList(record, `openclash.${spec.id}.dns.nameserver-exact`, extractYamlListItems(yaml, 'nameserver'), DNS_DOMESTIC_DOH);
    checkExactList(record, `openclash.${spec.id}.dns.direct-nameserver-exact`, extractYamlListItems(yaml, 'direct-nameserver'), DNS_DOMESTIC_DOH);
    checkExactList(record, `openclash.${spec.id}.dns.proxy-server-nameserver-exact`, extractYamlListItems(yaml, 'proxy-server-nameserver'), DNS_PROXY_DOH);
    checkExactList(record, `openclash.${spec.id}.dns.fallback-exact`, extractYamlListItems(yaml, 'fallback'), DNS_FOREIGN_DOH);
    for (const port of STUN_DIRECT_PORTS) {
      const hasPortRule = yaml.includes(`DST-PORT,${port},DIRECT`);
      record.check(`openclash.${spec.id}.stun-port.${port}`, hasPortRule, failureMessage(hasPortRule, `missing DST-PORT,${port},DIRECT`));
    }
    checkNeedleBefore(record, `openclash.${spec.id}.cn-game-before-intl-game-fused`, rulesOnly, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}-domain,🕹️ 国内游戏`, `RULE-SET,${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}-domain,🎮 国外游戏`);

    if (rubyPath) {
      try {
        const parsed = rubyOpenClashProbe(yaml, rubyPath);
        record.check(`openclash.${spec.id}.ruby-top-provider-singleton`, parsed.top_providers === 1, { value: parsed.top_providers });
        record.check(`openclash.${spec.id}.ruby-top-rules-singleton`, parsed.top_rules === 1, { value: parsed.top_rules });
        record.check(`openclash.${spec.id}.ruby-provider-count`, parsed.providers >= spec.minProviders, { value: parsed.providers });
        record.check(`openclash.${spec.id}.ruby-rule-count`, parsed.rules >= spec.minRules, { value: parsed.rules });
        record.check(`openclash.${spec.id}.ruby-business-group-count`, parsed.groups === EXPECTED_BUSINESS_GROUPS, { value: parsed.groups });
      } catch (error) {
        record.check(`openclash.${spec.id}.ruby-parse`, false, { message: error.message });
      }
      try {
        const classifications = rubyOpenClashRegionClassificationProbe(source, rubyPath);
        for (const sample of LOWERCASE_NUMBERED_REGION_CASES) {
          const actual = classifications[sample.name];
          const ok = actual === sample.region;
          record.check(
            'openclash.' + spec.id + '.lowercase-numbered.' + sample.name,
            ok,
            failureMessage(ok, 'expected ' + sample.name + ' to classify as ' + sample.region + ', got ' + actual),
          );
        }
      } catch (error) {
        record.check('openclash.' + spec.id + '.lowercase-numbered-ruby-probe', false, { message: error.message });
      }
    }
  }
}

function validateConfProducts(record, baselineVersion) {
  const fusedManifest = readJson('rulesets/generated/fused/manifest.json');
  const specs = [
    { id: 'shadowrocket', file: '独立内核系/Shadowrocket/Shadowrocket.conf', regex: / = select,|= url-test,/g },
    { id: 'surge', file: '独立内核系/Surge/Surge.conf', regex: / = select,|= url-test,/g },
    { id: 'loon', file: '独立内核系/Loon/Loon.conf', regex: / = select,|= url-test,/g },
    { id: 'qx', file: '独立内核系/Quantumult X/QuantumultX.conf', regex: /^(url-latency-benchmark|static)=/gm },
  ];
  for (const spec of specs) {
    const source = readText(spec.file);
    const groupCount = countMatches(source, spec.regex);
    record.check(`${spec.id}.group-count`, groupCount === EXPECTED_GROUPS, { value: groupCount });
    const groups = extractMobileProxyGroups(source, spec.id);
    checkMobileFusedRuleSets(record, spec.id, source, fusedManifest, groups);
    checkGlobalSelector(record, spec.id, groups, spec.id === 'qx' ? 'url-latency-benchmark' : 'url-test');
    const hasBaselineHeader = source.includes(`Clash Party ${baselineVersion}`);
    record.check(`${spec.id}.baseline-header`, hasBaselineHeader, failureMessage(hasBaselineHeader, `missing Clash Party ${baselineVersion}`));
    record.check(`${spec.id}.changelog-reference`, source.includes('CHANGELOG.md'));
    const intervalToken = spec.id === 'qx' ? `check-interval=${EXPECTED_REGION_TEST_INTERVAL_SECONDS}` : `interval=${EXPECTED_REGION_TEST_INTERVAL_SECONDS}`;
    const legacyIntervalPattern = spec.id === 'qx' ? /check-interval=(120|180)\b/ : /interval=(120|180)\b/;
    const intervalCount = countLiteral(source, intervalToken);
    record.check(`${spec.id}.region-test-interval-selected`, intervalCount === EXPECTED_REGION_GROUPS, {
      value: intervalCount,
      message: `${spec.id} must emit ${EXPECTED_REGION_GROUPS} region test intervals at ${EXPECTED_REGION_TEST_INTERVAL_SECONDS}s`,
    });
    record.check(`${spec.id}.no-legacy-fast-region-interval`, !legacyIntervalPattern.test(source), {
      message: `${spec.id} must not regress to 120s/180s interval`,
    });
  }

  const shadowrocket = readText('独立内核系/Shadowrocket/Shadowrocket.conf');
  const surge = readText('独立内核系/Surge/Surge.conf');
  const loon = readText('独立内核系/Loon/Loon.conf');
  const qx = readText('独立内核系/Quantumult X/QuantumultX.conf');
  // Surge DNS responders and Fake IP destinations must remain inside VIF.
  // https://manual.nssurge.com/dns/advanced.html (issue #190)
  const surgeFakeIpPool = parseCidr('198.18.0.0/15');
  const surgeFakeIpBypass = [...extractConfSection(surge, 'General')
    .matchAll(/^\s*tun-excluded-routes\s*=\s*([^#\r\n]*)/gmi)]
    .flatMap(match => match[1].split(',').map(value => value.trim()).filter(Boolean))
    .filter(value => {
      const route = parseCidr(value);
      if (route.family !== surgeFakeIpPool.family) return false;
      const shift = BigInt(route.bits - Math.min(route.prefix, surgeFakeIpPool.prefix));
      return (route.network >> shift) === (surgeFakeIpPool.network >> shift);
    });
  record.check('surge.tun.fake-ip-captured', surgeFakeIpBypass.length === 0, {
    message: `tun-excluded-routes must not overlap Surge Fake IP/DNS range 198.18.0.0/15: ${surgeFakeIpBypass.join(', ')}`,
  });
  const loonRuleSection = extractConfSection(loon, 'Rule');
  const qxFilterRemote = extractConfSection(qx, 'filter_remote');
  const qxFilterLocal = extractConfSection(qx, 'filter_local');
  const blockQuicValue = (source) => (source.match(/^block-quic\s*=\s*([^\r\n#]+)/m) || [])[1]?.trim();
  const loonDisabledUdpPorts = (loon.match(/^disable-udp-ports\s*=\s*([^\r\n#]+)/m) || [])[1]?.trim();
  for (const [id, source] of [['shadowrocket', shadowrocket], ['surge', surge]]) {
    const value = blockQuicValue(source);
    record.check(`${id}.quic-engine-policy`, TRAFFIC_OPTIONS.quicPolicy === 'block-foreign'
      ? value === 'all-proxy'
      : value === undefined, {
      value,
      message: `${id} engine QUIC switch must reflect ${TRAFFIC_OPTIONS.quicPolicy}`,
    });
  }
  record.check('loon.quic-engine-policy', TRAFFIC_OPTIONS.quicPolicy === 'block-foreign'
    ? loonDisabledUdpPorts === '443'
    : loonDisabledUdpPorts === undefined, {
    value: loonDisabledUdpPorts,
    message: `Loon UDP/443 engine switch must reflect ${TRAFFIC_OPTIONS.quicPolicy}`,
  });
  record.check('qx.udp-fallback-policy-preserved', /^fallback_udp_policy=reject$/m.test(qx), {
    message: 'QX unsupported-node UDP fallback remains REJECT independently of QUIC routing mode',
  });
  record.check('shadowrocket.no-legacy-scholar-list', !shadowrocket.includes('/Scholar/Scholar.list'));
  record.check('surge.no-legacy-scholar-list', !surge.includes('/Scholar/Scholar.list'));
  record.check('loon.no-legacy-scholar-list', !loon.includes('/Scholar/Scholar.list'));
  record.check('qx.no-legacy-scholar-list', !qx.includes('/Scholar/Scholar.list'));
  record.check('shadowrocket.no-foldable-domain-inline-rules', !/^DOMAIN(?:-SUFFIX|-KEYWORD)?,/m.test(shadowrocket));
  record.check('surge.no-foldable-domain-inline-rules', !/^DOMAIN(?:-SUFFIX|-KEYWORD)?,/m.test(surge));
  record.check('loon.no-foldable-domain-inline-rules', !/^DOMAIN(?:-SUFFIX|-KEYWORD)?,/m.test(loonRuleSection));
  record.check('qx.no-foldable-host-inline-rules', !/^\s*host(?:-suffix|-keyword)?,/mi.test(qxFilterLocal));
  // v5.4.18: normalize whitespace around commas to avoid false failures on cosmetic formatting changes
  const srNorm = (s) => s.replace(/\s*,\s*/g, ',');
  // v5.4.21 #4: DoH-over-IP — all DoH URLs use IP host to eliminate bootstrap leak
  record.check('shadowrocket.dns.nameserver-doh-over-ip', srNorm(shadowrocket).includes('dns-server = https://223.5.5.5/dns-query,https://223.6.6.6/dns-query,https://8.8.8.8/dns-query,https://1.1.1.1/dns-query'));
  record.check('shadowrocket.dns.proxy-server-doh-over-ip', srNorm(shadowrocket).includes('proxy-dns-server = https://8.8.8.8/dns-query,https://1.1.1.1/dns-query,https://223.5.5.5/dns-query,https://223.6.6.6/dns-query'));
  record.check('shadowrocket.dns.fallback-doh-over-ip', srNorm(shadowrocket).includes('fallback-dns-server = https://8.8.8.8/dns-query,https://1.1.1.1/dns-query'));
  record.check('surge.dns.bootstrap-plaintext', surge.includes('dns-server = 223.5.5.5, 119.29.29.29, 1.1.1.1, 8.8.8.8'));
  record.check('surge.dns.encrypted-doh-over-ip', surge.includes('encrypted-dns-server = https://223.5.5.5/dns-query, https://223.6.6.6/dns-query, https://8.8.8.8/dns-query, https://1.1.1.1/dns-query'));
  record.check('surge.dns.no-unsupported-section', !/^\s*\[DNS\]\s*$/mi.test(surge));
  record.check('surge.dns.no-unsupported-fallback', !/^\s*(?:fallback-dns-server|dns-direct-fallback-proxy)\s*=/mi.test(surge));
  record.check('loon.dns.bootstrap-plaintext-fallback', loon.includes('dns-server = 223.5.5.5, 119.29.29.29, 1.1.1.1, 8.8.8.8'));
  record.check('loon.dns.doh-over-ip', loon.includes('doh-server = https://223.5.5.5/dns-query, https://223.6.6.6/dns-query, https://8.8.8.8/dns-query, https://1.1.1.1/dns-query'));
  for (const server of DNS_BOOTSTRAP_PLAINTEXT) record.check(`qx.dns.server.${server}`, qx.includes(`server=${server}`));
  const qxDohLines = [...qx.matchAll(/^\s*doh-server\s*=([^\r\n]+)$/gm)];
  record.check('qx.dns.single-concurrent-doh-line', qxDohLines.length === 1, { value: qxDohLines.length });
  const qxDohServers = qxDohLines.flatMap(match => match[1].split(',').map(value => value.trim()));
  checkExactList(record, 'qx.dns.concurrent-doh-order', qxDohServers, DNS_BOOTSTRAP_DOH_OVER_IP);
  for (const port of STUN_DIRECT_PORTS) {
    const srHasPortRule = shadowrocket.includes(`DST-PORT,${port},DIRECT`);
    const surgeHasPortRule = surge.includes(`DEST-PORT,${port},DIRECT`);
    const loonHasPortRule = loon.includes(`DEST-PORT,${port},DIRECT`);
    const qxHasPortRule = qx.includes(`dest-port, ${port}, direct`);
    record.check(`shadowrocket.stun-port.${port}`, srHasPortRule, failureMessage(srHasPortRule, `missing DST-PORT,${port},DIRECT`));
    record.check(`surge.stun-port.${port}`, surgeHasPortRule, failureMessage(surgeHasPortRule, `missing DEST-PORT,${port},DIRECT`));
    record.check(`loon.stun-port.${port}`, loonHasPortRule, failureMessage(loonHasPortRule, `missing DEST-PORT,${port},DIRECT`));
    record.check(`qx.stun-port.${port}`, qxHasPortRule, failureMessage(qxHasPortRule, `missing dest-port, ${port}, direct`));
  }

  const loonHasNoDstPortPrefix = !loon.split(/\r?\n/).some((line) => /^DST-PORT,/.test(line));
  record.check(
    'loon.no-dst-port-prefix',
    loonHasNoDstPortPrefix,
    failureMessage(loonHasNoDstPortPrefix, 'Loon must use DEST-PORT, not DST-PORT'),
  );

  const surgeHasNoDstPortPrefix = !surge.split(/\r?\n/).some((line) => /^DST-PORT,/.test(line));
  record.check(
    'surge.no-dst-port-prefix',
    surgeHasNoDstPortPrefix,
    failureMessage(surgeHasNoDstPortPrefix, 'Surge must use DEST-PORT, not DST-PORT'),
  );

  const qxHasNoDohUrlInServerField = !qx.split(/\r?\n/).some((line) => /^server=https:\/\//.test(line));
  record.check(
    'qx.no-doh-url-in-server-field',
    qxHasNoDohUrlInServerField,
    failureMessage(qxHasNoDohUrlInServerField, 'QX DoH URLs must use doh-server='),
  );
  const qxRunningModeTrigger = validateQxRunningModeTrigger(qx);
  const qxHasValidRunningModeTrigger = qxRunningModeTrigger.ok;
  record.check(
    'qx.running-mode-trigger-values',
    qxHasValidRunningModeTrigger,
    failureMessage(qxHasValidRunningModeTrigger, qxRunningModeTrigger.errors.join('; ')),
  );
  const qxLocalRuleInRemote = qxFilterRemote.split(/\r?\n/).some((line) => /^\s*(host|host-suffix|host-keyword|ip-cidr|ip6-cidr|dst-port),/i.test(line));
  record.check(
    'qx.filter-remote-no-local-rules',
    !qxLocalRuleInRemote,
    failureMessage(!qxLocalRuleInRemote, 'QX local filter rules must live in [filter_local], not [filter_remote]'),
  );
}

function validateRuntimeNodeNameProducts(record) {
  for (const spec of [
    { id: 'cmfa', file: 'Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml' },
    { id: 'stash', file: '独立内核系/Stash/Stash.yaml' },
    { id: 'egern', file: '独立内核系/Egern/Egern.yaml' },
  ]) {
    const filters = extractYamlGroupFilters(readText(spec.file));
    validateNumberedLowercaseRegionFilters(record, spec.id, (groupName) => filters.get(groupName));
  }

  const loon = readText('独立内核系/Loon/Loon.conf');
  validateNumberedLowercaseRegionFilters(
    record,
    'loon',
    (groupName) => extractLoonFilter(loon, LOON_REGION_GROUP_TO_FILTER[groupName]),
  );

  for (const spec of [
    { id: 'shadowrocket', file: '独立内核系/Shadowrocket/Shadowrocket.conf', key: 'policy-regex-filter' },
    { id: 'surge', file: '独立内核系/Surge/Surge.conf', key: 'policy-regex-filter' },
    { id: 'qx', file: '独立内核系/Quantumult X/QuantumultX.conf', key: 'server-tag-regex' },
  ]) {
    const source = readText(spec.file);
    validateNumberedLowercaseRegionFilters(
      record,
      spec.id,
      (groupName) => extractConfGroupFilter(source, groupName, spec.key),
    );
    validateUnnumberedLowercaseIsoGuards(
      record,
      spec.id,
      (groupName) => extractConfGroupFilter(source, groupName, spec.key),
    );
  }
}

function validateJsonProducts(record, baselineVersion) {
  const singbox = readJson('Sing-box内核系/SingBox/SingBox(sing-box)-full.json');
  const singboxCompat = readJson('Sing-box内核系/SingBox/SingBox(sing-box)-1.13.json');
  const singboxGenerator = readText('Sing-box内核系/SingBox/SingBox(sing-box)-generator.js');
  const generatorVersion = (singboxGenerator.match(/const\s+VERSION\s*=\s*'([^']+)'/) || [])[1];
  const generatorBuild = (singboxGenerator.match(/const\s+BUILD(?:_DATE)?\s*=\s*'([^']+)'/) || [])[1];
  const generatorBaseline = (singboxGenerator.match(/const\s+BASELINE\s*=\s*'([^']+)'/) || [])[1];
  const selectorCount = (singbox.outbounds || []).filter((outbound) => outbound.type === 'selector' || outbound.type === 'urltest').length;
  const singboxUrltests = (singbox.outbounds || []).filter((outbound) => outbound.type === 'urltest');
  const outboundTags = (singbox.outbounds || []).map((outbound) => outbound.tag).filter(Boolean);
  const singboxBusinessOrder = outboundTags.filter((tag) => SINGBOX_BUSINESS_ORDER.includes(tag));
  const routeRules = ((singbox.route || {}).rules || []);
  const ruleSetCount = ((singbox.route || {}).rule_set || []).length;
  const routeRuleCount = routeRules.filter(rule => rule.action !== 'sniff').length;
  const dnsRules = ((singbox.dns || {}).rules || []);
  const dnsServers = ((singbox.dns || {}).servers || []);
  const dnsServerByTag = Object.fromEntries(dnsServers.filter((server) => server && server.tag).map((server) => [server.tag, server]));
  const singboxReadme = readText('Sing-box内核系/SingBox/README.md');
  record.check('singbox.no-unknown-meta', !Object.hasOwn(singbox, '_meta'));
  record.check('singbox.generator-version-documented', Boolean(generatorVersion && generatorVersion.startsWith(`${baselineVersion}-sing.`))
    && singboxReadme.includes(generatorVersion) && readText('Sing-box内核系/SingBox/CHANGELOG.md').includes(`## ${generatorVersion} (${generatorBuild})`));
  record.check('singbox.generator-build-documented', /^\d{4}-\d{2}-\d{2}$/.test(generatorBuild) && singboxReadme.includes(generatorBuild));
  record.check('singbox.generator-baseline', generatorBaseline === `Clash Party ${baselineVersion}`, { value: generatorBaseline });
  const downloadClient = (singbox.http_clients || []).find(client => client.tag === 'rules-download');
  record.check('singbox.named-rule-download-client', downloadClient && downloadClient.detour === '🌍 全球节点'
    && singbox.route.rule_set.every(ruleSet => ruleSet.http_client === downloadClient.tag && !Object.hasOwn(ruleSet, 'download_detour')));
  record.check('singbox.sniff-nonfinal-first', routeRules[0]?.action === 'sniff'
    && JSON.stringify(routeRules[0].inbound) === JSON.stringify(['tun-in'])
    && routeRules.filter(rule => rule.action === 'sniff').length === 1
    && singbox.inbounds.every(inbound => !Object.hasOwn(inbound, 'sniff')));
  record.check('singbox.compat.outbound-and-route-parity', JSON.stringify(singboxCompat.outbounds) === JSON.stringify(singbox.outbounds)
    && JSON.stringify(singboxCompat.route.rules) === JSON.stringify(routeRules) && singboxCompat.route.final === singbox.route.final);
  const ruleSetPayload = ({ http_client, download_detour, ...payload }) => payload;
  record.check('singbox.compat.rule-set-payload-parity', JSON.stringify(singboxCompat.route.rule_set.map(ruleSetPayload)) === JSON.stringify(singbox.route.rule_set.map(ruleSetPayload)));
  record.check('singbox.compat.supported-download-schema', !Object.hasOwn(singboxCompat, '_meta') && !Object.hasOwn(singboxCompat, 'http_clients')
    && singboxCompat.route.rule_set.every(ruleSet => ruleSet.download_detour === downloadClient?.detour && !Object.hasOwn(ruleSet, 'http_client')));
  record.check('singbox.compat.typed-dns-and-version-boundary', JSON.stringify(singboxCompat.dns.servers) === JSON.stringify(dnsServers)
    && !singboxCompat.dns.rules.some(rule => rule.match_response || rule.action === 'evaluate')
    && singboxCompat.dns.rules.some(rule => rule.rule_set?.includes('geoip-cn') && rule.server === 'dns_direct'));
  record.check('singbox.generator-clean-base', !/readFileSync\(['"]SingBox\/SingBox\(sing-box\)-full\.json['"]/.test(singboxGenerator));
  record.check('singbox.selector-urltest-count', selectorCount === EXPECTED_SINGBOX_GROUPS, { value: selectorCount });
  record.check('singbox.urltest-interval-selected', singboxUrltests.length === EXPECTED_SINGBOX_URLTEST_GROUPS && singboxUrltests.every((outbound) => outbound.interval === EXPECTED_SINGBOX_URLTEST_INTERVAL), {
    value: Array.from(new Set(singboxUrltests.map((outbound) => outbound.interval))).sort(),
    message: `SingBox urltest outbounds must use ${EXPECTED_SINGBOX_URLTEST_INTERVAL}`,
  });
  record.check('singbox.generator-urltest-profile', singboxGenerator.includes("TRAFFIC_OPTIONS.healthCheckProfile === 'power-save' ? '15m' : '5m'"), {
    message: 'SingBox generator must map standard to 5m and power-save to 15m',
  });
  checkExactList(record, 'singbox.business-group-order', singboxBusinessOrder, SINGBOX_BUSINESS_ORDER);
  const finalAsUnconditionalRule = routeRules.some((rule) => (
    rule
      && rule.action === 'route'
      && rule.outbound === '🐟 漏网之鱼'
      && Object.keys(rule).every((key) => key === 'action' || key === 'outbound')
  ));
  record.check('singbox.no-unconditional-final-route-rule', !finalAsUnconditionalRule, {
    message: 'SingBox must use route.final for MATCH fallback; an unconditional final rule would shadow later QUIC rules',
  });
  record.check('singbox.rule-set-count', ruleSetCount === EXPECTED_FUSED_SRS_FILES + EXPECTED_SINGBOX_RUNTIME_GEO_RULE_SETS, { value: ruleSetCount });
  record.check('singbox.route-rule-count', routeRuleCount === EXPECTED_SINGBOX_ROUTE_RULES, { value: routeRuleCount });
  const expectedSingboxQuic = TRAFFIC_OPTIONS.quicPolicy === 'block-foreign' ? [
    { rule_set: ['geosite-youtube'], port: [443], network: 'udp', action: 'route', outbound: '📹 YouTube' },
    { rule_set: ['geosite-google'], port: [443], network: 'udp', action: 'route', outbound: '🔍 Google 服务' },
    { rule_set: ['geosite-microsoft'], port: [443], network: 'udp', action: 'route', outbound: 'Ⓜ️ 微软服务' },
    { rule_set: ['geosite-apple'], port: [443], network: 'udp', action: 'route', outbound: '🍎 苹果服务' },
    { rule_set: ['geosite-cn'], port: [443], network: 'udp', action: 'route', outbound: 'DIRECT' },
    { port: [443], network: 'udp', action: 'reject' },
  ] : [];
  const singboxQuic = routeRules.filter((rule) => Array.isArray(rule.port) && rule.port.includes(443) && rule.network === 'udp');
  record.check('singbox.quic-policy-exact', JSON.stringify(singboxQuic) === JSON.stringify(expectedSingboxQuic), {
    value: singboxQuic,
    message: `SingBox ${TRAFFIC_OPTIONS.quicPolicy} must emit exactly ${expectedSingboxQuic.length} UDP/443 route rules`,
  });
  if (expectedSingboxQuic.length) {
    const firstQuic = routeRules.indexOf(singboxQuic[0]);
    record.check('singbox.quic-contiguous', JSON.stringify(routeRules.slice(firstQuic, firstQuic + expectedSingboxQuic.length)) === JSON.stringify(expectedSingboxQuic), {
      message: 'SingBox QUIC exemptions and fallback reject must remain contiguous and ordered',
    });
    const singboxAdGuard = routeRules.findIndex((rule) => Array.isArray(rule.rule_set)
      && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-006-ad"]}`));
    record.check('singbox.quic-after-ad', singboxAdGuard !== -1 && singboxAdGuard < firstQuic, {
      message: 'SingBox ad rejection must precede dedicated UDP/443 handling',
    });
  }
  const singboxScholarGoogle = routeRules.some((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-022-google"]}`) && rule.outbound === '🔍 Google 服务'
  ));
  record.check('singbox.scholar-target-google-fused', singboxScholarGoogle, failureMessage(singboxScholarGoogle, 'Google service fused rule_set must include scholar coverage'));
  record.check('singbox.dns.typed-https-only', dnsServers.every(server => server.type === 'https' && !Object.hasOwn(server, 'address') && !Object.hasOwn(server, 'address_resolver')));
  record.check('singbox.dns.bootstrap-doh-over-ip', dnsServerByTag.dns_bootstrap && dnsServerByTag.dns_bootstrap.server === '223.5.5.5' && dnsServerByTag.dns_bootstrap.path === '/dns-query' && dnsServerByTag.dns_bootstrap.tls && dnsServerByTag.dns_bootstrap.tls.server_name === 'dns.alidns.com', {
    value: dnsServerByTag.dns_bootstrap && dnsServerByTag.dns_bootstrap.server,
  });
  record.check('singbox.dns.direct-doh', dnsServerByTag.dns_direct && dnsServerByTag.dns_direct.server === 'dns.alidns.com' && dnsServerByTag.dns_direct.path === '/dns-query', {
    value: dnsServerByTag.dns_direct && dnsServerByTag.dns_direct.server,
  });
  record.check('singbox.dns.proxy-doh', dnsServerByTag.dns_proxy && dnsServerByTag.dns_proxy.server === 'cloudflare-dns.com' && dnsServerByTag.dns_proxy.path === '/dns-query', {
    value: dnsServerByTag.dns_proxy && dnsServerByTag.dns_proxy.server,
  });
  record.check('singbox.dns.direct-bootstrap-resolver', dnsServerByTag.dns_direct && dnsServerByTag.dns_direct.domain_resolver?.server === 'dns_bootstrap');
  record.check('singbox.dns.proxy-bootstrap-resolver', dnsServerByTag.dns_proxy && dnsServerByTag.dns_proxy.domain_resolver?.server === 'dns_bootstrap');
  record.check('singbox.dns.proxy-detour-main-selector', dnsServerByTag.dns_proxy && dnsServerByTag.dns_proxy.detour === '🚀 节点选择', {
    value: dnsServerByTag.dns_proxy && dnsServerByTag.dns_proxy.detour,
  });
  // v5.4.18: verify DNS redundancy — bootstrap/direct/proxy each have backup servers
  record.check('singbox.dns.bootstrap-redundancy', dnsServers.filter((s) => s.tag && s.tag.startsWith('dns_bootstrap')).length >= 2, {
    value: dnsServers.filter((s) => s.tag && s.tag.startsWith('dns_bootstrap')).map((s) => s.tag),
  });
  record.check('singbox.dns.direct-redundancy', dnsServers.filter((s) => s.tag && s.tag.startsWith('dns_direct')).length >= 2, {
    value: dnsServers.filter((s) => s.tag && s.tag.startsWith('dns_direct')).map((s) => s.tag),
  });
  record.check('singbox.dns.proxy-redundancy', dnsServers.filter((s) => s.tag && s.tag.startsWith('dns_proxy')).length >= 2, {
    value: dnsServers.filter((s) => s.tag && s.tag.startsWith('dns_proxy')).map((s) => s.tag),
  });
  const firstDnsAdSegment = CURRENT_FUSED.segments.find(segment => segment.policy === '🛑 广告拦截' && segment.files.sing_box);
  const adSourceIndex = CURRENT_FUSED.source_segments.findIndex(segment => segment.id === firstDnsAdSegment?.id);
  const precedingAdExceptions = adSourceIndex < 0 ? [] : CURRENT_FUSED.source_segments.slice(0, adSourceIndex)
    .filter(segment => segment.source_rules.length && segment.source_rules.every(rule => rule.startsWith('RULE-SET,scki-adfp-')
      || (rule.startsWith('RULE-SET,') && PRE_AD_NEUTRAL_PROVIDERS.has(rule.split(',')[1]))))
    .map(segment => segment.id);
  const expectedDnsHead = [
    { rule_set: ['geosite-private'], action: 'route', server: 'dns_direct' },
    {
      type: 'logical',
      mode: 'and',
      rules: [
        { rule_set: [firstDnsAdSegment?.id] },
        { rule_set: precedingAdExceptions, invert: true },
      ],
      action: 'reject',
    },
  ];
  for (const [id, rules] of [['singbox', dnsRules], ['singbox.compat', singboxCompat.dns.rules]]) {
    record.check(`${id}.dns.private-and-ad-before-cn`, precedingAdExceptions.length > 0
      && isDeepStrictEqual(rules.slice(0, expectedDnsHead.length), expectedDnsHead), {
      message: 'DNS must route private domains directly, then reject first-block ad matches outside the precise pre-ad exceptions, before CN routing',
    });
  }
  const cnQueryRule = dnsRules.findIndex(rule => rule.rule_set?.includes('geosite-cn') && rule.server === 'dns_direct' && rule.action === 'route');
  const evaluateIndex = dnsRules.findIndex(rule => rule.action === 'evaluate' && rule.server === 'dns_direct');
  const cnResponseRule = dnsRules[evaluateIndex + 1];
  record.check('singbox.dns.cn-direct', cnQueryRule >= 0 && evaluateIndex > cnQueryRule && cnResponseRule?.match_response === true
    && cnResponseRule.action === 'respond' && cnResponseRule.rule_set?.includes('geoip-cn'), {
    message: 'CN domains route directly; evaluated direct responses are accepted only when geoip-cn matches',
  });
  record.check('singbox.dns.final-proxy', (singbox.dns || {}).final === 'dns_proxy', { value: (singbox.dns || {}).final });
  for (const port of STUN_DIRECT_PORTS) {
    const hasPortRule = ((singbox.route || {}).rules || []).some((rule) => (
      Array.isArray(rule.port) && rule.port.includes(port) && rule.outbound === 'DIRECT'
    ));
    record.check(`singbox.stun-port.${port}`, hasPortRule, failureMessage(hasPortRule, `missing route rule for port ${port} -> DIRECT`));
  }
  const singboxRules = (singbox.route || {}).rules || [];
  const singboxCloudflareR2Index = singboxRules.findIndex((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}`) && rule.outbound === '🌐 国外网站'
  ));
  const singboxAntiAdIndex = singboxRules.findIndex((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-006-ad"]}`) && rule.action === 'reject'
  ));
  record.check('singbox.cloudflarestorage-before-ads', singboxCloudflareR2Index !== -1 && singboxAntiAdIndex !== -1 && singboxCloudflareR2Index < singboxAntiAdIndex, {
    value: { cloudflarestorage: singboxCloudflareR2Index, antiAd: singboxAntiAdIndex },
  });
  const singboxDouyinIndex = singboxRules.findIndex((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}`) && rule.outbound === '📺 国内流媒体'
  ));
  const singboxTikTokIndex = singboxRules.findIndex((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-039-tiktok"]}`) && rule.outbound === '🎵 TikTok'
  ));
  const singboxForeignTailIndex = singboxRules.findIndex((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-062-intl-site"]}`) && rule.outbound === '🌐 国外网站'
  ));
  const singboxAmapIndex = singboxRules.findIndex((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]}`) && rule.outbound === '🏠 国内网站'
  ));
  record.check('singbox.douyin-zjcdn-cnmedia', singboxDouyinIndex !== -1, failureMessage(singboxDouyinIndex !== -1, 'zjcdn.com must route to CN media'));
  record.check('singbox.douyin-zjcdn-before-tiktok', singboxDouyinIndex !== -1 && singboxTikTokIndex !== -1 && singboxDouyinIndex < singboxTikTokIndex, {
    value: { douyin: singboxDouyinIndex, tiktok: singboxTikTokIndex },
  });
  record.check('singbox.douyin-zjcdn-before-foreign-tail', singboxDouyinIndex !== -1 && singboxForeignTailIndex !== -1 && singboxDouyinIndex < singboxForeignTailIndex, {
    value: { douyin: singboxDouyinIndex, foreignTail: singboxForeignTailIndex },
  });
  record.check('singbox.amap-cnsite', singboxAmapIndex !== -1, failureMessage(singboxAmapIndex !== -1, 'amap rule_set must route to CN site'));
  record.check('singbox.amap-before-foreign-tail', singboxAmapIndex !== -1 && singboxForeignTailIndex !== -1 && singboxAmapIndex < singboxForeignTailIndex, {
    value: { amap: singboxAmapIndex, foreignTail: singboxForeignTailIndex },
  });
  const singboxCnGameIndex = singboxRules.findIndex((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}`) && rule.outbound === '🕹️ 国内游戏'
  ));
  const singboxIntlGameIndex = singboxRules.findIndex((rule) => (
    Array.isArray(rule.rule_set) && rule.rule_set.includes(`${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}`) && rule.outbound === '🎮 国外游戏'
  ));
  record.check('singbox.cn-game-before-intl-game-fused', singboxCnGameIndex !== -1 && singboxIntlGameIndex !== -1 && singboxCnGameIndex < singboxIntlGameIndex, {
    value: { cnGame: singboxCnGameIndex, intlGame: singboxIntlGameIndex },
  });

  const v2rayn = readJson('Xray内核系/v2rayN/v2rayN(xray).json');
  const allowedTags = new Set(['proxy', 'direct', 'block']);
  record.check('v2rayn.top-level-array', Array.isArray(v2rayn));
  record.check('v2rayn.rule-count', Array.isArray(v2rayn) && v2rayn.length === EXPECTED_XRAY_RULES, { value: Array.isArray(v2rayn) ? v2rayn.length : null });
  record.check('v2rayn.baseline-remarks', Array.isArray(v2rayn) && String(v2rayn[0] && v2rayn[0].remarks).includes(`Clash Party ${baselineVersion}`));
  record.check('v2rayn.generated-from-fused', Array.isArray(v2rayn) && String(v2rayn[0] && v2rayn[0].remarks).includes('rulesets/generated/fused/sing-box'), {
    message: 'v2rayN Xray output must be generated from fused sing-box source JSON',
  });
  record.check('v2rayn.outbound-tags', Array.isArray(v2rayn) && v2rayn.every((rule) => allowedTags.has(rule.outboundTag)), {
    value: Array.isArray(v2rayn) ? Array.from(new Set(v2rayn.map((rule) => rule.outboundTag))).sort() : null,
  });
  for (const id of [`${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}`, `${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}`, `${CONTRACT_SEGMENTS["scki-fused-006-ad"]}`, `${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]}`, `${CONTRACT_SEGMENTS["scki-fused-022-google"]}`, `${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}`, `${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}`]) {
    record.check(`v2rayn.fused-rule.${id}`, Array.isArray(v2rayn) && v2rayn.some((rule) => rule.id === id), {
      message: `missing ${id}`,
    });
  }
  record.check('v2rayn.no-legacy-handwritten-rule-ids', Array.isArray(v2rayn) && !v2rayn.some((rule) => /^scki-(000[abcde]|00[1-9]|0[1-9][0-9])-/.test(String(rule.id || ''))), {
    message: 'v2rayN must not retain old handwritten scki-NNN route ids',
  });
  for (const port of STUN_DIRECT_PORTS) {
    const hasPortRule = Array.isArray(v2rayn) && v2rayn.some((rule) => (
      rule.outboundTag === 'direct' && String(rule.port || '').split(',').map((item) => item.trim()).includes(String(port))
    ));
    record.check(`v2rayn.stun-port.${port}`, hasPortRule, failureMessage(hasPortRule, `missing port ${port} -> direct`));
  }
  const v2CloudflareR2Index = Array.isArray(v2rayn) ? v2rayn.findIndex((rule) => (
    rule.id === `${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}`
      && rule.outboundTag === 'proxy'
      && xrayDomainIncludes(rule, 'domain:cloudflarestorage.com')
  )) : -1;
  const v2AdsIndex = Array.isArray(v2rayn) ? v2rayn.findIndex((rule) => rule.id === `${CONTRACT_SEGMENTS["scki-fused-006-ad"]}`) : -1;
  const v2DouyinIndex = Array.isArray(v2rayn) ? v2rayn.findIndex((rule) => (
    rule.id === `${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}`
      && rule.outboundTag === 'direct'
      && DOUYIN_CNMEDIA_DOMAINS.every((domain) => xrayDomainIncludes(rule, `domain:${domain}`))
  )) : -1;
  const v2AmapIndex = Array.isArray(v2rayn) ? v2rayn.findIndex((rule) => (
    rule.id === `${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]}`
      && rule.outboundTag === 'direct'
      && PASSWALL_AMAP_REQUIRED.every((domain) => xrayDomainIncludes(rule, domain))
  )) : -1;
  const v2ScholarGoogle = Array.isArray(v2rayn) && v2rayn.some((rule) => (
    rule.id === `${CONTRACT_SEGMENTS["scki-fused-022-google"]}` && rule.outboundTag === 'proxy' && xrayDomainIncludes(rule, 'domain:scholar.google.com')
  ));
  const v2CnGameIndex = Array.isArray(v2rayn) ? v2rayn.findIndex((rule) => rule.id === `${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}`) : -1;
  const v2IntlGameIndex = Array.isArray(v2rayn) ? v2rayn.findIndex((rule) => rule.id === `${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}`) : -1;
  const v2CnGame = v2CnGameIndex === -1 ? null : v2rayn[v2CnGameIndex];
  const v2GameGuard = v2rayn.find(rule => rule.id === GAME_CN_GUARD_ID);
  record.check('v2rayn.douyin-web-direct-guard', v2DouyinIndex !== -1, failureMessage(v2DouyinIndex !== -1, `${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]} must direct all Douyin Web guard domains`));
  record.check('v2rayn.douyin-web-before-ads', v2DouyinIndex !== -1 && v2AdsIndex !== -1 && v2DouyinIndex < v2AdsIndex, {
    value: { douyin: v2DouyinIndex, ads: v2AdsIndex },
  });
  record.check('v2rayn.amap-direct-guard', v2AmapIndex !== -1, failureMessage(v2AmapIndex !== -1, `${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]} must direct all GaoDe/AMap fallback domains`));
  record.check('v2rayn.amap-after-ads', v2AmapIndex !== -1 && v2AdsIndex !== -1 && v2AdsIndex < v2AmapIndex, {
    value: { amap: v2AmapIndex, ads: v2AdsIndex },
  });
  record.check('v2rayn.cn-game-before-intl-game', v2CnGameIndex !== -1 && v2IntlGameIndex !== -1 && v2CnGameIndex < v2IntlGameIndex, {
    value: { cnGame: v2CnGameIndex, intlGame: v2IntlGameIndex },
  });
  for (const domain of PASSWALL_CN_GAME_REQUIRED) {
    record.check(
      `v2rayn.cn-game.${domain}`,
      (domain === "domain:wegame.com" ? v2GameGuard : v2CnGame) && xrayDomainIncludes(domain === "domain:wegame.com" ? v2GameGuard : v2CnGame, domain),
      failureMessage(v2CnGame && xrayDomainIncludes(v2CnGame, domain), `${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]} missing ${domain}`),
    );
  }
  record.check('v2rayn.scholar-target-google', v2ScholarGoogle, failureMessage(v2ScholarGoogle, `${CONTRACT_SEGMENTS["scki-fused-022-google"]} must include domain:scholar.google.com`));
  record.check('v2rayn.cloudflarestorage-before-ads', v2CloudflareR2Index !== -1 && v2AdsIndex !== -1 && v2CloudflareR2Index < v2AdsIndex, {
    value: { cloudflarestorage: v2CloudflareR2Index, ads: v2AdsIndex },
  });
  const v2ForeignQuicBlock = Array.isArray(v2rayn) && v2rayn.some((rule) => (
    rule.outboundTag === 'block' && String(rule.port) === '443' && rule.network === 'udp'
      && Array.isArray(rule.domain) && rule.domain.includes('geosite:geolocation-!cn') && !rule.domain.includes('geosite:cn')
  ));
  record.check('v2rayn.quic-not-cn-not-inverted', v2ForeignQuicBlock, {
    message: 'NOT GEOSITE,cn QUIC guard must block geosite:geolocation-!cn, not geosite:cn',
  });
}

function validateEgern(record, baselineVersion, options) {
  const file = '独立内核系/Egern/Egern.yaml';
  const source = readText(file);
  const rulesStart = source.search(/\r?\nrules:\r?\n/);
  const rulesSource = rulesStart === -1 ? '' : source.slice(rulesStart);
  const smartCount = countMatches(source, /^\s+- smart:\s*$/gm);
  const autoTestCount = countMatches(source, /^\s+- auto_test:\s*$/gm);
  const selectCount = countMatches(source, /^\s+- select:\s*$/gm);
  const ruleSetCount = countMatches(rulesSource, /^  - rule_set:\s*$/gm);
  const ruleCount = countMatches(rulesSource, /^  - [a-z_]+:\s*$/gm);

  record.check('egern.version-prefix', source.includes(`Egern Smart ${baselineVersion}-egern.`), {
    message: `missing Egern Smart ${baselineVersion}-egern.*`,
  });
  record.check('egern.baseline-header', source.includes(`Baseline: Clash Party ${baselineVersion}`), {
    message: `missing Clash Party ${baselineVersion}`,
  });
  record.check('egern.not-preview', !/Preview/i.test(source), {
    message: 'Egern is a formal generated artifact, not a Preview profile',
  });
  record.check('egern.generated-from-cmfa', source.includes('Generated from Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml.'), {
    message: 'missing CMFA generation marker',
  });
  record.check('egern.rule-parity-header', source.includes(`Rule parity: generated from CMFA ${MIN_FULL_PROVIDERS} rule-providers and ${MIN_FULL_RULES} rules.`), {
    message: 'missing formal CMFA parity header',
  });
  record.check('egern.external-subscription', /^\s+- external:\s*$/m.test(source) && source.includes('name: Subscribe'));
  record.check('egern.region-smart-count', smartCount === EXPECTED_REGION_GROUPS, { value: smartCount });
  record.check('egern.no-region-auto-test', autoTestCount === 0, { value: autoTestCount });
  record.check('egern.select-count', selectCount === EXPECTED_BUSINESS_GROUPS + 2, { value: selectCount });
  for (const group of SINGBOX_BUSINESS_ORDER) {
    const hasGroup = source.includes(`name: ${group}`);
    record.check(`egern.business-group.${group}`, hasGroup, failureMessage(hasGroup, `missing ${group}`));
  }
  record.check('egern.no-mrs-url', !source.includes('.mrs'), {
    message: 'Egern official rule_set docs do not document Mihomo .mrs consumption',
  });
  record.check('egern.no-process-rulesets', !/local-process-direct|work-process/.test(source), {
    message: 'Egern must not include Clash-style process rule set files',
  });
  const generatedEgernDirectory = relPath('rulesets/generated/egern');
  const generatedEgernFiles = fs.readdirSync(generatedEgernDirectory).filter((entry) => entry.endsWith('.yaml'));
  const egernGenerationManifestFile = 'rulesets/generated/egern/manifest.json';
  let egernGenerationManifest;
  try {
    egernGenerationManifest = readJson(egernGenerationManifestFile);
  } catch (error) {
    record.check('egern.generation-manifest.readable', false, { message: error.message });
  }
  if (egernGenerationManifest) {
    const generationValidation = validateEgernGenerationManifest({
      manifest: egernGenerationManifest,
      cmfaSource: readText('Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml'),
      routingGraphSource: readText(SOURCE_GRAPH_FILE),
      profileSource: source,
      generatedRuleSetDirectory: generatedEgernDirectory,
      expectedSourceProviderCount: MIN_FULL_PROVIDERS,
      expectedSourceRuleCount: MIN_FULL_RULES,
      expectedAssetRevision: getMihomoNormalizedRoutingGraph().version,
    });
    for (const failure of generationValidation.failures) {
      record.check(`egern.generation-manifest.${failure.id}`, false, {
        message: failure.message,
        value: failure.value,
      });
    }
    record.check('egern.generation-manifest.valid', generationValidation.failures.length === 0, {
      value: {
        rules: ruleCount,
        rule_set_refs: ruleSetCount,
        generated_assets: generatedEgernFiles.length,
      },
    });
  }
  for (const fusedId of [
    `provider-${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}-domain`,
    `provider-${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}-domain`,
    `provider-${CONTRACT_SEGMENTS["scki-fused-006-ad"]}-domain`,
    `provider-${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]}-domain`,
    `provider-${CONTRACT_SEGMENTS["scki-fused-053-google"]}-domain`,
    `provider-${CONTRACT_SEGMENTS["scki-fused-039-tiktok"]}-domain`,
    `provider-${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}-domain`,
    `provider-${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}-domain`,
    `provider-${CONTRACT_SEGMENTS["scki-fused-062-intl-site"]}-domain`,
  ]) {
    const fusedFiles = generatedEgernFiles
      .filter((file) => file === `${fusedId}.yaml` || new RegExp(`^${fusedId}-part-\\d+\\.yaml$`).test(file))
      .sort();
    record.check(`egern.generated-fused.${fusedId}`, fusedFiles.length > 0 && fusedFiles.every((file) => source.includes(`/rulesets/generated/egern/${file}`)), {
      message: `missing generated Egern fused mapping ${fusedId}`,
    });
  }
  const { internationalGeoSegment } = getDomesticAuthorityFusedPriority(readJson('rulesets/generated/fused/manifest.json'));
  const egernGeoipResidualFile = internationalGeoSegment
    && internationalGeoSegment.files
    && internationalGeoSegment.files.residual
    && `rulesets/generated/egern/provider-${internationalGeoSegment.id}-residual.yaml`;
  const egernGeoipResidual = egernGeoipResidualFile ? readText(egernGeoipResidualFile) : '';
  record.check('egern.geoip-native', egernGeoipResidual.includes('geoip_set:') && !/Skipped unsupported source rule types:.*GEOIP/.test(egernGeoipResidual), {
    value: egernGeoipResidualFile,
    message: 'Egern generic international GEOIP residual must preserve country GEOIP through geoip_set',
  });
  for (const fileName of fs.readdirSync(relPath('rulesets/generated/egern')).filter((entry) => entry.endsWith('.yaml'))) {
    const egernFile = `rulesets/generated/egern/${fileName}`;
    const egernSource = readText(egernFile);
    record.check(`egern.generated-file.${fileName}`, /_set:\s*(?:\[\])?$/m.test(egernSource), {
      message: `${egernFile} must contain Egern YAML set fields`,
    });
    record.check(`egern.generated-file-no-process.${fileName}`, !/^PROCESS-NAME,/m.test(egernSource), {
      message: `${egernFile} must not contain active process rules`,
    });
  }

  const rubyPath = findRuby();
  if (!rubyPath) {
    const message = 'Ruby not found; exact Egern YAML parsing skipped';
    if (options.strictRuby) record.check('egern.ruby-available', false, { message });
    else record.warn('egern.ruby-available', message);
  } else {
    try {
      const parsed = rubyYamlFileProbe(file, rubyPath);
      const groups = parsed.policy_groups.map((entry) => {
        const [type, group] = Object.entries(entry)[0];
        return { name: group.name, type, proxies: group.policies };
      });
      checkGlobalSelector(record, 'egern', groups, 'smart');
      for (const fileName of fs.readdirSync(relPath('rulesets/generated/egern')).filter((entry) => entry.endsWith('.yaml'))) {
        rubyYamlFileProbe(`rulesets/generated/egern/${fileName}`, rubyPath);
      }
      record.check('egern.ruby-parse', true);
    } catch (error) {
      record.check('egern.ruby-parse', false, { message: error.message });
    }
  }
}

function validatePasswall(record, baselineVersion) {
  const manifest = readJson('rulesets/generated/fused/manifest.json');
  const passwallSegments = (manifest.segments || []).filter((segment) => segment.files && segment.files.sing_box);
  const expectedListNames = passwallSegments.map((segment) => `${segment.id}.list`).sort();
  const passwallGeneratedLists = listFiles('rulesets/generated/fused/passwall').filter((file) => file.endsWith('.list')).map((file) => path.basename(file)).sort();
  record.check('passwall.generated-fused-list-count', passwallGeneratedLists.length === EXPECTED_FUSED_PASSWALL_FILES, { value: passwallGeneratedLists.length });
  record.check('passwall.generated-fused-list-names', JSON.stringify(passwallGeneratedLists) === JSON.stringify(expectedListNames), {
    value: { expected: expectedListNames, actual: passwallGeneratedLists },
  });

  const specs = [
    { id: 'passwall', file: '双内核系/Passwall/Passwall(xray+sing-box)-apply.sh', reference: '双内核系/Passwall/Passwall(xray+sing-box).conf', dir: '双内核系/Passwall/shunt-rules' },
    { id: 'passwall2', file: '双内核系/Passwall2/Passwall2(xray+sing-box)-apply.sh', reference: '双内核系/Passwall2/Passwall2(xray+sing-box).conf', dir: '双内核系/Passwall2/shunt-rules' },
  ];

  for (const spec of specs) {
    const source = readText(spec.file);
    const reference = readText(spec.reference);
    const shuntFiles = listFiles(spec.dir).filter((file) => file.endsWith('.list'));
    const activeRuleText = [source, reference, ...shuntFiles.map((file) => readText(file))].join('\n');
    const ruleAdds = countMatches(source, /^add_fused_shunt_rule /gm);
    const hasBaselineHeader = source.includes(baselineVersion);
    record.check(`${spec.id}.baseline-header`, hasBaselineHeader, failureMessage(hasBaselineHeader, `missing ${baselineVersion}`));
    record.check(`${spec.id}.script-rule-count`, ruleAdds === EXPECTED_PASSWALL_RULES, { value: ruleAdds });
    record.check(`${spec.id}.list-file-count`, shuntFiles.length === EXPECTED_PASSWALL_RULES, { value: shuntFiles.length });
    record.check(`${spec.id}.list-file-names`, JSON.stringify(shuntFiles.map((file) => path.basename(file)).sort()) === JSON.stringify(expectedListNames), {
      value: shuntFiles.map((file) => path.basename(file)).sort(),
    });
    record.check(`${spec.id}.generated-marker`, source.includes('node tools/generate-fused-fallback-artifacts.js'), {
      message: 'Passwall fallback artifacts must be generated, not hand-maintained',
    });
    record.check(`${spec.id}.apply-script-replace-mode`, source.includes('MODE="${1:---replace}"') && source.includes('cleanup_existing_scki_rules'), {
      message: 'apply script must default to --replace and delete existing Smart-Config-Kit shunt rules before recreating them',
    });
    record.check(`${spec.id}.singbox-backend-preflight`, source.includes('require_sing_box_shunts()')
      && source.includes('[ "${backend}" != "sing-box" ]')
      && source.includes('[ "${protocol}" = "_shunt" ]')
      && source.indexOf('\nrequire_sing_box_shunts\n') < source.indexOf('\nif [ "${MODE}" = "--replace" ]; then'));
    if (!reference.includes(baselineVersion)) {
      record.warn(`${spec.id}.reference-conf.baseline`, `${spec.reference} does not advertise ${baselineVersion}; apply script plus shunt-rules are authoritative`);
    }

    for (const segment of passwallSegments) {
      const url = `${repositoryAssetUrl(`rulesets/generated/fused/sing-box/${segment.id}.srs`, manifest.asset_revision)}&format=.srs`;
      record.check(`${spec.id}.script-fused-url.${segment.id}`, source.includes(`add_fused_shunt_rule '${segment.id} | ${segment.policy}' '${url}'`), {
        message: `missing ${segment.id} in apply script`,
      });
      record.check(`${spec.id}.reference-fused-url.${segment.id}`, reference.includes(`rule-set:remote:${url}`), {
        message: `missing ${segment.id} in reference conf`,
      });
      const listFile = path.join(spec.dir, `${segment.id}.list`);
      const lines = meaningfulRuleLines(listFile);
      record.check(`${spec.id}.list-fused-url.${segment.id}`, lines.length === 1 && lines[0] === `rule-set:remote:${url}`, {
        message: `${listFile} must contain exactly one native Passwall rule-set:remote entry`,
        value: lines,
      });
    }

    const cnmediaJson = fusedSingBoxText(`${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}`);
    const cnSiteJson = fusedSingBoxText(`${CONTRACT_SEGMENTS["scki-fused-007-cn-site"]}`);
    const googleJson = fusedSingBoxText(`${CONTRACT_SEGMENTS["scki-fused-022-google"]}`);
    const cnGameJson = fusedSingBoxText(`${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}`) + fusedSingBoxText(GAME_CN_GUARD_ID);
    const intlGameJson = fusedSingBoxText(`${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}`);
    const imJson = `${fusedSingBoxText(`${CONTRACT_SEGMENTS["scki-fused-019-im"]}`)}\n${fusedSingBoxText(`${CONTRACT_SEGMENTS["scki-fused-032-im"]}`)}`;

    record.check(`${spec.id}.cloudflarestorage-fused-source`, fusedSingBoxText(`${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}`).includes('cloudflarestorage.com'));
    record.check(`${spec.id}.scholar-target-google`, singBoxSourceCoversDomain(`${CONTRACT_SEGMENTS["scki-fused-022-google"]}`, 'scholar.google.com'), {
      message: 'Google fused source must semantically cover scholar.google.com',
    });
    record.check(
      `${spec.id}.douyin-web-domain-fallbacks`,
      DOUYIN_CNMEDIA_DOMAINS.every((domain) => cnmediaJson.includes(domain)),
      { message: 'CN media fused source must include explicit Douyin Web / zjcdn.com domain fallbacks' },
    );
    record.check(
      `${spec.id}.amap-domain-fallbacks`,
      PASSWALL_AMAP_REQUIRED.every((domain) => cnSiteJson.includes(domain.replace(/^domain:/, ''))),
      { message: 'CN site fused source must include explicit GaoDe / AMap domain fallbacks' },
    );
    checkNeedleBefore(
      record,
      `${spec.id}.cloudflarestorage-script-before-ads`,
      source,
      `add_fused_shunt_rule '${CONTRACT_SEGMENTS["scki-fused-002-intl-site"]}`,
      `add_fused_shunt_rule '${CONTRACT_SEGMENTS["scki-fused-006-ad"]}`,
    );
    checkNeedleBefore(
      record,
      `${spec.id}.cnmedia-script-before-tiktok`,
      source,
      `add_fused_shunt_rule '${CONTRACT_SEGMENTS["scki-fused-005-cnmedia"]}`,
      `add_fused_shunt_rule '${CONTRACT_SEGMENTS["scki-fused-039-tiktok"]}`,
    );
    checkNeedleBefore(
      record,
      `${spec.id}.cn-game-script-before-intl-game`,
      source,
      `add_fused_shunt_rule '${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}`,
      `add_fused_shunt_rule '${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}`,
    );
    for (const domain of PASSWALL_CN_GAME_REQUIRED) {
      const normalized = domain.replace(/^domain:/, '');
      record.check(
        `${spec.id}.cn-game-fused-source.${normalized}`,
        cnGameJson.includes(normalized),
        failureMessage(cnGameJson.includes(normalized), `${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]} missing ${normalized}`),
      );
    }
    record.check(`${spec.id}.cn-game-mihoyo-before-intl-game`, cnGameJson.includes('"mihoyo.com"') && source.indexOf(`add_fused_shunt_rule '${CONTRACT_SEGMENTS["scki-fused-060-game-cn"]}`) < source.indexOf(`add_fused_shunt_rule '${CONTRACT_SEGMENTS["scki-fused-061-game-intl"]}`), {
      message: 'domain:mihoyo.com must be protected by an earlier CN game fused segment even if later broad game providers also contain it',
    });
    record.check(`${spec.id}.no-legacy-kakaotalk-geosite`, !activeRuleText.includes('geosite:kakaotalk'), {
      message: 'geosite:kakaotalk is not a valid v2fly/domain-list-community category; use geosite:kakao plus domain fallbacks',
    });
    record.check(
      `${spec.id}.kakao-domain-fallbacks`,
      imJson.includes('kakao.com') && imJson.includes('kakaocorp.com') && imJson.includes('kakaotalk.com'),
      { message: 'KakaoTalk fused source must include explicit kakao.com/kakaocorp.com/kakaotalk.com fallbacks' },
    );
    for (const file of shuntFiles) {
      const badLine = readText(file).split(/\r?\n/).find((line) => !/^\s*#/.test(line) && /^(DOMAIN|DOMAIN-SUFFIX|DOMAIN-KEYWORD|IP-CIDR|IP-CIDR6|RULE-SET),/.test(line));
      record.check(`${spec.id}.${path.basename(file)}.passwall-syntax`, !badLine, { message: badLine ? `Clash-style prefix: ${badLine}` : undefined });
    }
  }

  const passwallLists = listFiles('双内核系/Passwall/shunt-rules').filter((file) => file.endsWith('.list')).map((file) => path.basename(file)).sort();
  const passwall2Lists = listFiles('双内核系/Passwall2/shunt-rules').filter((file) => file.endsWith('.list')).map((file) => path.basename(file)).sort();
  record.check('passwall2.same-list-names-as-passwall', JSON.stringify(passwall2Lists) === JSON.stringify(passwallLists), {
    value: { passwall: passwallLists, passwall2: passwall2Lists },
  });
  for (const fileName of passwallLists) {
    const pwRules = meaningfulRuleLines(path.join('双内核系/Passwall/shunt-rules', fileName));
    const pw2Rules = meaningfulRuleLines(path.join('双内核系/Passwall2/shunt-rules', fileName));
    record.check(`passwall2.${fileName}.same-rules-as-passwall`, JSON.stringify(pw2Rules) === JSON.stringify(pwRules), {
      message: `${fileName} differs between Passwall and Passwall2`,
    });
  }
}

function extractMihomoFusedRules(relativePath) {
  const source = readText(relativePath);
  const match = source.match(/const\s+MIHOMO_FUSED_RULES\s*=\s*(\[[^\r\n]*\])/);
  if (!match) return [];
  try {
    return JSON.parse(match[1]);
  } catch {
    return [];
  }
}

function validateDomesticAuthorityPriorityAcrossArtifacts(record) {
  const graph = getRawRoutingGraph();
  const cnSourceIndex = graph.rules.indexOf(DOMESTIC_AUTHORITY_ANCHOR_RULE);
  const genericFallbackIndexes = GENERIC_INTL_FALLBACK_RULES.map((rule) => graph.rules.indexOf(rule));
  record.check(
    'domestic-authority.source.cn-before-generic-cdn-geo-fallbacks',
    cnSourceIndex !== -1 && genericFallbackIndexes.every((index) => index > cnSourceIndex),
    {
      value: { cnSourceIndex, genericFallbackIndexes },
      message: `${DOMESTIC_AUTHORITY_ANCHOR_RULE} must precede every shared edge, CDN, geolocation and GeoIP fallback`,
    },
  );
  const regionalFallbackIndexes = graph.rules
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule }) => /^RULE-SET,acc-geo-(?:d|ip)-(?!asia-china,)[^,]+,🌐 国外网站/.test(rule))
    .map(({ index }) => index);
  record.check(
    'domestic-authority.source.cn-before-regional-fallbacks',
    regionalFallbackIndexes.length === 32 && regionalFallbackIndexes.every((index) => index > cnSourceIndex),
    {
      value: { cnSourceIndex, regionalFallbackIndexes },
      message: 'all non-China regional domain/IP fallbacks must follow domestic authority',
    },
  );

  const manifest = readJson('rulesets/generated/fused/manifest.json');
  const { segments, cnSegment, internationalGeoSegment } = getDomesticAuthorityFusedPriority(manifest);
  const cnSegmentIndex = segments.indexOf(cnSegment);
  const internationalGeoSegmentIndex = segments.indexOf(internationalGeoSegment);
  record.check('domestic-authority.fused.cn-domain-coverage', Boolean(cnSegment), {
    value: cnSegment && cnSegment.id,
    message: 'one domestic fused segment must cover the .cn authority suffix',
  });
  record.check('domestic-authority.fused.generic-international-fallback', Boolean(internationalGeoSegment), {
    value: internationalGeoSegment && internationalGeoSegment.id,
    message: 'one generic international fused segment must contain shared edge domains and GEOIP fallback',
  });
  checkDomesticAuthorityPriorityOrder(
    record,
    'fused',
    cnSegmentIndex,
    internationalGeoSegmentIndex,
    cnSegment ? cnSegment.id : 'missing domestic segment',
    internationalGeoSegment ? internationalGeoSegment.id : 'missing generic international segment',
  );

  const cnId = cnSegment && cnSegment.id;
  const internationalGeoId = internationalGeoSegment && internationalGeoSegment.id;
  const cnMihomoRule = cnId ? `RULE-SET,${cnId}-domain,🏠 国内网站` : '';
  const internationalGeoMihomoRule = internationalGeoId ? `RULE-SET,${internationalGeoId}-residual,🌐 国外网站` : '';
  for (const spec of [
    { id: 'clash-party-smart', file: 'Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js' },
    { id: 'clash-party-normal', file: 'Mihomo内核系/Clash Party/ClashParty(mihomo).js' },
    { id: 'flclash', file: 'Mihomo内核系/FlClash/FlClash(mihomo).js' },
  ]) {
    const rules = extractMihomoFusedRules(spec.file);
    checkDomesticAuthorityPriorityOrder(record, spec.id, rules.indexOf(cnMihomoRule), rules.indexOf(internationalGeoMihomoRule), cnMihomoRule, internationalGeoMihomoRule);
  }

  const mihomoProducts = [
    { id: 'cmfa', source: readText('Mihomo内核系/Clash Meta For Android/CMFA(mihomo).yaml') },
    { id: 'stash', source: readText('独立内核系/Stash/Stash.yaml') },
    { id: 'openclash-normal', source: extractOpenClashOverride('Mihomo内核系/OpenClash/OpenClash(mihomo).sh') },
    { id: 'openclash-smart', source: extractOpenClashOverride('Mihomo内核系/OpenClash/OpenClash(mihomo-smart).sh') },
  ];
  for (const product of mihomoProducts) {
    const rules = extractYamlBlock(product.source, 'rules');
    checkDomesticAuthorityPriorityOrder(record, product.id, rules.indexOf(cnMihomoRule), rules.indexOf(internationalGeoMihomoRule), cnMihomoRule, internationalGeoMihomoRule);
  }

  const cnMobileNeedle = cnId ? `${cnId}.list` : '';
  const internationalGeoMobileNeedle = internationalGeoId ? `${internationalGeoId}.list` : '';
  for (const spec of [
    { id: 'shadowrocket', file: '独立内核系/Shadowrocket/Shadowrocket.conf', section: 'Rule' },
    { id: 'surge', file: '独立内核系/Surge/Surge.conf', section: 'Rule' },
    { id: 'loon', file: '独立内核系/Loon/Loon.conf', section: 'Remote Rule' },
    { id: 'quantumult-x', file: '独立内核系/Quantumult X/QuantumultX.conf', section: 'filter_remote' },
  ]) {
    const section = extractConfSection(readText(spec.file), spec.section);
    checkDomesticAuthorityPriorityOrder(record, spec.id, section.indexOf(cnMobileNeedle), section.indexOf(internationalGeoMobileNeedle), cnMobileNeedle, internationalGeoMobileNeedle);
  }

  const egernRules = extractYamlBlock(readText('独立内核系/Egern/Egern.yaml'), 'rules');
  const cnEgernNeedle = cnId ? `provider-${cnId}-domain.yaml` : '';
  const internationalGeoEgernNeedle = internationalGeoId ? `provider-${internationalGeoId}-residual.yaml` : '';
  checkDomesticAuthorityPriorityOrder(record, 'egern', egernRules.indexOf(cnEgernNeedle), egernRules.indexOf(internationalGeoEgernNeedle), cnEgernNeedle, internationalGeoEgernNeedle);

  const singBox = readJson('Sing-box内核系/SingBox/SingBox(sing-box)-full.json');
  const singBoxRules = singBox.route && Array.isArray(singBox.route.rules) ? singBox.route.rules : [];
  const singBoxRuleIndex = (segmentId) => segmentId ? singBoxRules.findIndex((rule) => {
    const ruleSets = Array.isArray(rule.rule_set) ? rule.rule_set : [rule.rule_set];
    return ruleSets.includes(segmentId);
  }) : -1;
  checkDomesticAuthorityPriorityOrder(record, 'sing-box', singBoxRuleIndex(cnId), singBoxRuleIndex(internationalGeoId), cnId, internationalGeoId);

  const xrayRules = readJson('Xray内核系/v2rayN/v2rayN(xray).json');
  const xrayRuleIndex = (segmentId) => segmentId ? (Array.isArray(xrayRules) ? xrayRules : []).findIndex((rule) => rule.id === segmentId) : -1;
  checkDomesticAuthorityPriorityOrder(record, 'v2rayn-xray', xrayRuleIndex(cnId), xrayRuleIndex(internationalGeoId), cnId, internationalGeoId);

  for (const spec of [
    { id: 'passwall', file: '双内核系/Passwall/Passwall(xray+sing-box)-apply.sh' },
    { id: 'passwall2', file: '双内核系/Passwall2/Passwall2(xray+sing-box)-apply.sh' },
  ]) {
    const source = readText(spec.file);
    const cnNeedle = cnId ? `add_fused_shunt_rule '${cnId} | 🏠 国内网站'` : '';
    const internationalGeoNeedle = internationalGeoId ? `add_fused_shunt_rule '${internationalGeoId} | 🌐 国外网站'` : '';
    checkDomesticAuthorityPriorityOrder(record, spec.id, source.indexOf(cnNeedle), source.indexOf(internationalGeoNeedle), cnNeedle, internationalGeoNeedle);
  }
}

function validateSubscriptionAdapterProfileContract(record) {
  try {
    const errors = validateProfileContract(readProfileContract(REPO_ROOT));
    record.check('subscription-adapter-profiles.schema', errors.length === 0, {
      message: errors.join('; '),
    });
  } catch (error) {
    record.check('subscription-adapter-profiles.schema', false, {
      message: error && error.message ? error.message : String(error),
    });
  }
}

function validateClientCapabilityMatrixContract(record) {
  try {
    const matrix = readClientCapabilityMatrix(REPO_ROOT);
    const validation = validateClientCapabilityMatrix(matrix, REPO_ROOT);
    record.check('client-capability-matrix.schema-and-evidence', validation.ok, {
      message: formatCapabilityMatrixIssues(validation.issues),
    });
    if (!validation.ok) return;

    const expected = renderClientCapabilityMatrix(matrix);
    const current = readText('docs/client-capability-matrix.md');
    record.check('client-capability-matrix.generated-doc-current', current === expected, {
      message: 'docs/client-capability-matrix.md is stale; run node tools/generate-client-capability-matrix.js',
    });
  } catch (error) {
    record.check('client-capability-matrix.schema-and-evidence', false, {
      message: error && error.message ? error.message : String(error),
    });
  }
}

function validateKaringProducts(record, baselineVersion) {
  try {
    const built = buildKaring(readKaringInputs(REPO_ROOT));
    const drift = checkKaringOutputs(REPO_ROOT, built);
    record.check('karing.source-bound-native-profile', drift.length === 0, {
      message: drift.join('; '),
    });
    record.check('karing.baseline-version', built.manifest.baseline_version === baselineVersion, {
      value: built.manifest.baseline_version,
    });
  } catch (error) {
    record.check('karing.source-bound-native-profile', false, { message: error.message });
  }
}

function buildManifest(baselineVersion) {
  return {
    generatedAt: new Date().toISOString(),
    baselineVersion,
    expectations: {
      groups: EXPECTED_GROUPS,
      businessGroups: EXPECTED_BUSINESS_GROUPS,
      singBoxSelectorUrltestGroups: EXPECTED_SINGBOX_GROUPS,
      passwallShuntRules: EXPECTED_PASSWALL_RULES,
    },
    artifacts: ARTIFACT_FILES.map((file) => {
      const stat = fs.statSync(relPath(file));
      return {
        path: file,
        bytes: stat.size,
        sha256: sha256(file),
      };
    }),
  };
}

function printHuman(result) {
  const ok = result.failures.length === 0;
  console.log(`${ok ? 'PASS' : 'FAIL'} artifact contracts baseline=${result.manifest.baselineVersion}`);
  for (const check of result.checks) {
    if (!check.ok) console.log(`  - ${check.id}${check.message ? `: ${check.message}` : ''}`);
  }
  for (const warning of result.warnings) console.log(`  ! ${warning}`);
  console.log(`checks=${result.checks.length} artifacts=${result.manifest.artifacts.length}`);
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const record = makeRecorder();
  try {
    const stale = prepareBusinessDnsUpdates().filter(item => item.original !== item.updated);
    record.check('business-dns.source-bound-projections', stale.length === 0, {
      message: stale.map(item => path.relative(REPO_ROOT, item.file)).join(', '),
    });
    const projection = compileBusinessDnsPolicy(require('../rulesets/source/routing-graph').getBusinessDnsPolicy(), getRawRoutingGraph());
    record.check('stash.dns.business-policy-source', readText('独立内核系/Stash/Stash.yaml').includes(renderBusinessDnsBlock(projection.yaml, 'yaml')), {
      message: 'Stash must inherit the source-generated business DNS policy from CMFA',
    });
    record.check('concord.dns.business-policy-source', readText('Concord内核系/FlClash/FlClash(concord).yaml').includes(renderBusinessDnsBlock(projection.yaml, 'yaml')), {
      message: 'FlClash Concord profile must inherit the source-generated business DNS policy',
    });
  } catch (error) {
    record.check('business-dns.source-bound-projections', false, { message: error.message });
  }
  const { baselineVersion } = validateJsProducts(record);
  validateMihomoMrsRuleSets(record);
  validateFusedRuleSets(record);
  validateClashYaml(record, baselineVersion, options);
  validateConcordYaml(record, baselineVersion, options);
  validateStashYaml(record, baselineVersion, options);
  validateOpenClash(record, baselineVersion, options);
  validateConfProducts(record, baselineVersion);
  validateRuntimeNodeNameProducts(record);
  validateJsonProducts(record, baselineVersion);
  validateEgern(record, baselineVersion, options);
  validatePasswall(record, baselineVersion);
  validateGeneratedAssetRevision(record);
  validateDomesticAuthorityPriorityAcrossArtifacts(record);
  validateSubscriptionAdapterProfileContract(record);
  validateClientCapabilityMatrixContract(record);
  validateKaringProducts(record, baselineVersion);
  const remoteAssetValidation = validateGeneratedRemoteAssetSizes();
  record.check('generated-remote-assets.size-limit', remoteAssetValidation.failures.length === 0, {
    value: { referenced_assets: remoteAssetValidation.references.size, max_bytes: MAX_JSDELIVR_ASSET_BYTES },
    message: remoteAssetValidation.failures.join('; '),
  });
  const manifest = buildManifest(baselineVersion);
  const result = {
    ok: record.failures.length === 0,
    checks: record.checks,
    failures: record.failures,
    warnings: record.warnings,
    manifest,
  };

  if (options.manifestPath) {
    const target = path.resolve(REPO_ROOT, options.manifestPath);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  }

  if (options.json) console.log(JSON.stringify(result, null, 2));
  else printHuman(result);
  if (!result.ok) process.exit(1);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error && error.stack ? error.stack : String(error));
    process.exit(1);
  }
}

module.exports = { checkMobileFusedRuleSets };
