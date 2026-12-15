const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { repositoryAssetUrl } = require('../../tools/lib/generated-asset-url');
const { getTrafficOptions } = require('../../rulesets/source/routing-graph');
const TRAFFIC_OPTIONS = getTrafficOptions();

// SingBox Smart Full; minimum core: sing-box 1.14.3.
// 20 regional + 33 business groups + one node selector; source graph stays authoritative.
// Change history: Sing-box内核系/SingBox/CHANGELOG.md. Metadata belongs here, outside the core JSON schema.
const VERSION = 'v6.0.35-sing.26';
const BUILD = '2026-12-15';
const BASELINE = 'Clash Party v6.0.35';
const RULE_SET_HTTP_CLIENT = 'rules-download';

const SMART = {
  GLOBAL: '🌍 全球节点',
  GLOBAL_HOME: '🏡 全球家宽',
  HK: '🇭🇰 香港节点',
  HK_HOME: '🏡 香港家宽',
  TW: '🇹🇼 台湾节点',
  TW_HOME: '🏡 台湾家宽',
  JPKR: '🇯🇵 日韩节点',
  JPKR_HOME: '🏡 日韩家宽',
  SG: '🇸🇬 狮城节点',
  SG_HOME: '🏡 狮城家宽',
  APAC: '🌏 亚太节点',
  APAC_HOME: '🏡 亚太家宽',
  US: '🇺🇸 美国节点',
  US_HOME: '🏡 美国家宽',
  EU: '🇪🇺 欧洲节点',
  EU_HOME: '🏡 欧洲家宽',
  AMERICAS: '🌎 美洲节点',
  AMERICAS_HOME: '🏡 美洲家宽',
  AFRICA: '🌍 非洲节点',
  AFRICA_HOME: '🏡 非洲家宽'
};

const BIZ = {
  AI: '🤖 AI 服务',
  CRYPTO: '💰 加密货币',
  PAYMENTS: '🏦 金融支付',
  IM: '💬 即时通讯',
  SOCIAL: '📱 社交媒体',
  WORK: '🧑‍💼 会议协作',
  CNMEDIA: '📺 国内流媒体',
  TOK: '🎵 TikTok',
  NFLX: '🎥 Netflix',
  DSNP: '🎬 Disney+',
  HBO: '📡 HBO/Max',
  HULU: '📺 Hulu',
  PRIME: '🎬 Prime Video',
  YT: '📹 YouTube',
  MUSIC: '🎵 音乐流媒体',
  STREAM_HK: '🇭🇰 香港流媒体',
  STREAM_TW: '🇹🇼 台湾流媒体',
  STREAM_JP: '🇯🇵 日韩流媒体',
  STREAM_EU: '🇪🇺 欧洲流媒体',
  STREAM_OTHER: '🌐 其他国外流媒体',
  GAME_CN: '🕹️ 国内游戏',
  GAME_INTL: '🎮 国外游戏',
  GOOGLE: '🔍 Google 服务',
  TOOLS: '🔧 工具与服务',
  MS: 'Ⓜ️ 微软服务',
  APPLE: '🍎 苹果服务',
  DOWNLOAD: '📥 下载更新',
  TRACKER: '🛰️ BT/PT Tracker',
  CN_SITE: '🏠 国内网站',
  GFW: '🚫 受限网站',
  INTL_SITE: '🌐 国外网站',
  FINAL: '🐟 漏网之鱼',
  AD: '🛑 广告拦截'
};

const REGION_ORDER = ['GLOBAL', 'HK', 'TW', 'JPKR', 'SG', 'APAC', 'US', 'EU', 'AMERICAS', 'AFRICA'];
const REGION_HOME_MAP = {
  GLOBAL: 'GLOBAL_HOME',
  HK: 'HK_HOME',
  TW: 'TW_HOME',
  JPKR: 'JPKR_HOME',
  SG: 'SG_HOME',
  APAC: 'APAC_HOME',
  US: 'US_HOME',
  EU: 'EU_HOME',
  AMERICAS: 'AMERICAS_HOME',
  AFRICA: 'AFRICA_HOME'
};

const REGION_SELECTOR_MEMBERS = {
  HK: ['proxy-hk-1', 'proxy-hk-2', 'DIRECT'],
  HK_HOME: ['proxy-hk-home-1', 'DIRECT'],
  TW: ['proxy-tw-1', 'DIRECT'],
  TW_HOME: ['proxy-tw-home-1', 'DIRECT'],
  JPKR: ['proxy-jp-1', 'proxy-kr-1', 'DIRECT'],
  JPKR_HOME: ['proxy-jp-home-1', 'proxy-kr-home-1', 'DIRECT'],
  SG: ['proxy-sg-1', 'DIRECT'],
  SG_HOME: ['proxy-sg-home-1', 'DIRECT'],
  APAC: ['proxy-sg-1', 'proxy-id-1', 'proxy-hk-1', 'proxy-jp-1', 'DIRECT'],
  APAC_HOME: ['proxy-sg-home-1', 'proxy-hk-home-1', 'proxy-jp-home-1', 'proxy-tw-home-1', 'DIRECT'],
  US: ['proxy-us-1', 'proxy-us-2', 'DIRECT'],
  US_HOME: ['proxy-us-home-1', 'DIRECT'],
  EU: ['proxy-eu-1', 'DIRECT'],
  EU_HOME: ['proxy-eu-home-1', 'DIRECT'],
  AMERICAS: ['proxy-ca-1', 'proxy-us-1', 'DIRECT'],
  AMERICAS_HOME: ['proxy-ca-home-1', 'proxy-us-home-1', 'DIRECT'],
  AFRICA: ['proxy-af-1', 'DIRECT'],
  AFRICA_HOME: ['proxy-af-home-1', 'DIRECT']
};

const REGION_PLACEHOLDERS = [
  ['proxy-hk-1', 'example-hk-1.com'],
  ['proxy-hk-2', 'example-hk-2.com'],
  ['proxy-hk-home-1', 'example-hk-home-1.com'],
  ['proxy-tw-1', 'example-tw-1.com'],
  ['proxy-tw-home-1', 'example-tw-home-1.com'],
  ['proxy-jp-1', 'example-jp-1.com'],
  ['proxy-kr-1', 'example-kr-1.com'],
  ['proxy-jp-home-1', 'example-jp-home-1.com'],
  ['proxy-kr-home-1', 'example-kr-home-1.com'],
  ['proxy-sg-1', 'example-sg-1.com'],
  ['proxy-id-1', 'example-id-1.com'],
  ['proxy-sg-home-1', 'example-sg-home-1.com'],
  ['proxy-us-1', 'example-us-1.com'],
  ['proxy-us-2', 'example-us-2.com'],
  ['proxy-us-home-1', 'example-us-home-1.com'],
  ['proxy-eu-1', 'example-eu-1.com'],
  ['proxy-eu-home-1', 'example-eu-home-1.com'],
  ['proxy-ca-1', 'example-ca-1.com'],
  ['proxy-ca-home-1', 'example-ca-home-1.com'],
  ['proxy-af-1', 'example-af-1.com'],
  ['proxy-af-home-1', 'example-af-home-1.com']
];

const clashScript = fs.readFileSync('Mihomo内核系/Clash Party/ClashParty(mihomo-smart).js', 'utf8');
const baseConfig = {
  log: {
    level: 'info',
    timestamp: true
  },
  http_clients: [{ tag: RULE_SET_HTTP_CLIENT, detour: SMART.GLOBAL }],
  experimental: {
    cache_file: {
      enabled: true,
      path: 'cache.db',
      store_fakeip: true
    }
  }
};

const sandbox = { console: { log: function(){}, error: function(){}, warn: function(){} } };
vm.createContext(sandbox);
vm.runInContext(clashScript + '\nthis.__main = main;', sandbox);
if (typeof sandbox.__main !== 'function') throw new Error('main() not found');

function p(name) {
  return { name, type: 'trojan', server: 'example.com', port: 443, password: 'x', tls: true };
}

const proxies = [
  p('🇭🇰 HK-01'),
  p('🇭🇰 HK-Home'),
  p('🇹🇼 TW-Home'),
  p('🇯🇵 JP-Home'),
  p('🇸🇬 SG-Home'),
  p('🇺🇸 US-Home'),
  p('🇪🇺 EU-Home'),
  p('🇨🇦 CA-Home'),
  p('🇿🇦 South Africa-Home'),
  p('🇹🇼 TW-01'),
  p('🇯🇵 JP-01'),
  p('🇰🇷 KR-01'),
  p('🇸🇬 SG-01'),
  p('印尼 Jakarta 01'),
  p('🇺🇸 US-01'),
  p('🇺🇸 US-02'),
  p('🇪🇺 DE-01'),
  p('🇨🇦 CA-01'),
  p('🇿🇦 South Africa-01'),
  p('🇨🇳 回国专线-01')
];

const clashConfig = { proxies, 'proxy-groups': [], rules: [] };
const out = sandbox.__main(clashConfig);
const providers = out['rule-providers'] || {};
const rules = out.rules || [];
const ADS_OUTBOUND = '🛑 广告拦截';
const FUSED_MANIFEST_FILE = path.join(__dirname, '..', '..', 'rulesets', 'generated', 'fused', 'manifest.json');

function loadFusedManifest() {
  if (!fs.existsSync(FUSED_MANIFEST_FILE)) throw new Error(`missing fused manifest: ${FUSED_MANIFEST_FILE}`);
  const manifest = JSON.parse(fs.readFileSync(FUSED_MANIFEST_FILE, 'utf8'));
  if (!Array.isArray(manifest.segments) || manifest.segments.length === 0) throw new Error('fused manifest has no segments');
  return manifest;
}

const fusedManifest = loadFusedManifest();
const fusedAssetRevision = fusedManifest.asset_revision;
const fusedProviderToSegment = new Map();
for (const segment of fusedManifest.segments) {
  const targetTag = segment.files && segment.files.sing_box ? segment.id : null;
  for (const [fileKey, suffix] of [
    ['domain', 'domain'],
    ['ipcidr', 'ipcidr'],
    ['ipcidr_no_resolve', 'ipcidr-no-resolve'],
    ['residual', 'residual'],
  ]) {
    if (segment.files && segment.files[fileKey]) fusedProviderToSegment.set(`${segment.id}-${suffix}`, targetTag);
  }
}
const unmappedFusedProviders = Object.keys(providers).filter((tag) => !fusedProviderToSegment.has(tag));
if (unmappedFusedProviders.length > 0) {
  throw new Error(`Mihomo fused providers absent from fused manifest: ${unmappedFusedProviders.join(',')}`);
}

function withResidential(keys) {
  const result = [];
  for (const key of keys) {
    if (SMART[key]) result.push(SMART[key]);
    const homeKey = REGION_HOME_MAP[key];
    if (homeKey && SMART[homeKey]) result.push(SMART[homeKey]);
  }
  return result;
}

function buildHomeFirstProxies(keys) {
  const homes = [];
  const full = [];
  for (const key of keys) {
    const homeKey = REGION_HOME_MAP[key];
    if (homeKey && SMART[homeKey]) homes.push(SMART[homeKey]);
  }
  for (const key of keys) {
    if (SMART[key]) full.push(SMART[key]);
  }
  return homes.concat(full, ['DIRECT']);
}

function buildStandardProxies() {
  return withResidential(REGION_ORDER).concat('DIRECT');
}

function buildDirectFirstProxies() {
  return ['DIRECT'].concat(withResidential(REGION_ORDER));
}

function buildTrackerProxies() {
  return ['REJECT', 'DIRECT'].concat(withResidential(['GLOBAL', 'HK', 'SG', 'APAC']));
}

function buildRegionPreferredProxies(primaryKey) {
  const order = [primaryKey].concat(REGION_ORDER.filter((key) => key !== primaryKey));
  return withResidential(order).concat('DIRECT');
}

function selector(tag, outbounds) {
  return {
    type: 'selector',
    tag,
    outbounds,
    default: outbounds[0]
  };
}

function urltest(tag, outbounds) {
  return {
    type: 'urltest',
    tag,
    outbounds,
    interval: TRAFFIC_OPTIONS.healthCheckProfile === 'power-save' ? '15m' : '5m',
    tolerance: 10
  };
}

function trojanTemplate(tag, server) {
  return {
    type: 'trojan',
    tag,
    server,
    server_port: 443,
    password: 'REPLACE_ME',
    tls: {
      enabled: true,
      server_name: server
    }
  };
}

function buildOutbounds() {
  const businessOutbounds = [
    selector(BIZ.AI, buildHomeFirstProxies(REGION_ORDER)),
    selector(BIZ.CRYPTO, buildStandardProxies()),
    selector(BIZ.PAYMENTS, buildStandardProxies()),
    selector(BIZ.IM, buildStandardProxies()),
    selector(BIZ.SOCIAL, buildStandardProxies()),
    selector(BIZ.WORK, buildStandardProxies()),
    selector(BIZ.CNMEDIA, buildDirectFirstProxies()),
    selector(BIZ.TOK, buildStandardProxies()),
    selector(BIZ.NFLX, buildStandardProxies()),
    selector(BIZ.DSNP, buildStandardProxies()),
    selector(BIZ.HBO, buildStandardProxies()),
    selector(BIZ.HULU, buildStandardProxies()),
    selector(BIZ.PRIME, buildStandardProxies()),
    selector(BIZ.YT, buildStandardProxies()),
    selector(BIZ.MUSIC, buildStandardProxies()),
    selector(BIZ.STREAM_HK, buildRegionPreferredProxies('HK')),
    selector(BIZ.STREAM_TW, buildRegionPreferredProxies('TW')),
    selector(BIZ.STREAM_JP, buildRegionPreferredProxies('JPKR')),
    selector(BIZ.STREAM_EU, buildRegionPreferredProxies('EU')),
    selector(BIZ.STREAM_OTHER, buildStandardProxies()),
    selector(BIZ.GAME_CN, buildDirectFirstProxies()),
    selector(BIZ.GAME_INTL, buildStandardProxies()),
    selector(BIZ.GOOGLE, buildStandardProxies()),
    selector(BIZ.TOOLS, buildStandardProxies()),
    selector(BIZ.MS, buildStandardProxies()),
    selector(BIZ.APPLE, buildDirectFirstProxies()),
    selector(BIZ.DOWNLOAD, buildStandardProxies()),
    selector(BIZ.TRACKER, buildTrackerProxies()),
    selector(BIZ.CN_SITE, buildDirectFirstProxies()),
    selector(BIZ.GFW, buildStandardProxies()),
    selector(BIZ.INTL_SITE, buildStandardProxies()),
    selector(BIZ.FINAL, buildStandardProxies()),
    selector(BIZ.AD, ['REJECT', 'DIRECT'])
  ];

  return [
    selector('🚀 节点选择', [SMART.GLOBAL, SMART.GLOBAL_HOME, 'DIRECT']),
    urltest(SMART.GLOBAL, [
      SMART.HK,
      SMART.TW,
      SMART.JPKR,
      SMART.SG,
      SMART.APAC,
      SMART.US,
      SMART.EU,
      SMART.AMERICAS,
      SMART.AFRICA
    ]),
    ...businessOutbounds,
    urltest(SMART.GLOBAL_HOME, [
      SMART.HK_HOME,
      SMART.TW_HOME,
      SMART.JPKR_HOME,
      SMART.SG_HOME,
      SMART.APAC_HOME,
      SMART.US_HOME,
      SMART.EU_HOME,
      SMART.AMERICAS_HOME,
      SMART.AFRICA_HOME
    ]),
    selector(SMART.HK, REGION_SELECTOR_MEMBERS.HK),
    selector(SMART.HK_HOME, REGION_SELECTOR_MEMBERS.HK_HOME),
    selector(SMART.TW, REGION_SELECTOR_MEMBERS.TW),
    selector(SMART.TW_HOME, REGION_SELECTOR_MEMBERS.TW_HOME),
    selector(SMART.JPKR, REGION_SELECTOR_MEMBERS.JPKR),
    selector(SMART.JPKR_HOME, REGION_SELECTOR_MEMBERS.JPKR_HOME),
    selector(SMART.SG, REGION_SELECTOR_MEMBERS.SG),
    selector(SMART.SG_HOME, REGION_SELECTOR_MEMBERS.SG_HOME),
    selector(SMART.APAC, REGION_SELECTOR_MEMBERS.APAC),
    selector(SMART.APAC_HOME, REGION_SELECTOR_MEMBERS.APAC_HOME),
    selector(SMART.US, REGION_SELECTOR_MEMBERS.US),
    selector(SMART.US_HOME, REGION_SELECTOR_MEMBERS.US_HOME),
    selector(SMART.EU, REGION_SELECTOR_MEMBERS.EU),
    selector(SMART.EU_HOME, REGION_SELECTOR_MEMBERS.EU_HOME),
    selector(SMART.AMERICAS, REGION_SELECTOR_MEMBERS.AMERICAS),
    selector(SMART.AMERICAS_HOME, REGION_SELECTOR_MEMBERS.AMERICAS_HOME),
    selector(SMART.AFRICA, REGION_SELECTOR_MEMBERS.AFRICA),
    selector(SMART.AFRICA_HOME, REGION_SELECTOR_MEMBERS.AFRICA_HOME),
    ...REGION_PLACEHOLDERS.map(([tag, server]) => trojanTemplate(tag, server)),
    { type: 'direct', tag: 'DIRECT' },
    { type: 'block', tag: 'REJECT' }
  ];
}

function isRejectTarget(target) {
  return target === 'REJECT' || target === ADS_OUTBOUND;
}

function splitTopLevel(rule) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const char of String(rule)) {
    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    current += char;
  }
  parts.push(current);
  return parts.map((part) => part.trim());
}

function splitTupleList(value) {
  const inner = String(value || '').trim().replace(/^\(/, '').replace(/\)$/, '');
  return splitTopLevel(inner)
    .map((item) => item.trim().replace(/^\(/, '').replace(/\)$/, ''))
    .filter(Boolean);
}

function toSingAndRule(ruleText) {
  const [type, value, policy] = splitTopLevel(ruleText);
  if (type !== 'AND' || !policy) return null;

  const conditions = splitTupleList(value).map(splitTopLevel);
  const process = conditions.find((condition) => condition[0] === 'PROCESS-NAME');
  const domain = conditions.find((condition) => ['DOMAIN', 'DOMAIN-SUFFIX', 'DOMAIN-KEYWORD', 'DOMAIN-REGEX'].includes(condition[0]));
  if (!process || !domain || conditions.length !== 2) return null;

  const result = isRejectTarget(policy)
    ? { process_name: [process[1]], action: 'reject' }
    : { process_name: [process[1]], action: 'route', outbound: policy };
  if (domain[0] === 'DOMAIN') result.domain = [domain[1]];
  else if (domain[0] === 'DOMAIN-SUFFIX') result.domain_suffix = [domain[1]];
  else if (domain[0] === 'DOMAIN-KEYWORD') result.domain_keyword = [domain[1]];
  else result.domain_regex = [domain[1]];
  return result;
}

function toSingRule(ruleText, availableRuleSets) {
  if (typeof ruleText !== 'string') return null;
  const parts = splitTopLevel(ruleText);
  const type = parts[0];

  if (type === 'RULE-SET') {
    if (!availableRuleSets.has(parts[1])) return null;
    if (isRejectTarget(parts[2])) return { rule_set: [parts[1]], action: 'reject' };
    return { rule_set: [parts[1]], action: 'route', outbound: parts[2] };
  }
  if (type === 'DOMAIN-SUFFIX') {
    if (isRejectTarget(parts[2])) return { domain_suffix: [parts[1]], action: 'reject' };
    return { domain_suffix: [parts[1]], action: 'route', outbound: parts[2] };
  }
  if (type === 'DOMAIN') {
    if (isRejectTarget(parts[2])) return { domain: [parts[1]], action: 'reject' };
    return { domain: [parts[1]], action: 'route', outbound: parts[2] };
  }
  if (type === 'DOMAIN-KEYWORD') {
    if (isRejectTarget(parts[2])) return { domain_keyword: [parts[1]], action: 'reject' };
    return { domain_keyword: [parts[1]], action: 'route', outbound: parts[2] };
  }
  if (type === 'IP-CIDR' || type === 'IP-CIDR6' || type === 'SRC-IP-CIDR') {
    if (isRejectTarget(parts[2])) return { ip_cidr: [parts[1]], action: 'reject' };
    return { ip_cidr: [parts[1]], action: 'route', outbound: parts[2] };
  }
  if (type === 'GEOIP') {
    if (parts[1] === 'private') {
      if (isRejectTarget(parts[2])) return { ip_is_private: true, action: 'reject' };
      return { ip_is_private: true, action: 'route', outbound: parts[2] };
    }
    if (isRejectTarget(parts[2])) return { geoip: [parts[1]], action: 'reject' };
    return { geoip: [parts[1]], action: 'route', outbound: parts[2] };
  }
  if (type === 'PROCESS-NAME') {
    if (isRejectTarget(parts[2])) return { process_name: [parts[1]], action: 'reject' };
    return { process_name: [parts[1]], action: 'route', outbound: parts[2] };
  }
  if (type === 'DST-PORT') {
    const port = Number(parts[1]);
    if (isRejectTarget(parts[2])) return { port: Number.isFinite(port) ? [port] : [parts[1]], action: 'reject' };
    return { port: Number.isFinite(port) ? [port] : [parts[1]], action: 'route', outbound: parts[2] };
  }
  if (type === 'GEOSITE') {
    const tag = `geosite-${parts[1]}`;
    if (!availableRuleSets.has(tag)) return null;
    if (isRejectTarget(parts[2])) return { rule_set: [tag], action: 'reject' };
    return { rule_set: [tag], action: 'route', outbound: parts[2] };
  }
  if (type === 'NETWORK') {
    if (isRejectTarget(parts[2])) return { network: parts[1], action: 'reject' };
    return { network: parts[1], action: 'route', outbound: parts[2] };
  }
  if (type === 'MATCH') {
    return null;
  }
  return null;
}

if (require.main !== module) {
  module.exports = { splitTopLevel, toSingRule, toSingAndRule };
  return;
}

const extraGeoSiteTags = Array.from(new Set(
  rules
    .map((r) => String(r).split(','))
    .filter((p) => p[0] === 'GEOSITE' && p[1])
    .map((p) => `geosite-${p[1]}`)
)).map((tag) => ({
  type: 'remote',
  tag,
  format: 'binary',
  url: `https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@sing/geo/geosite/${tag.replace('geosite-', '')}.srs`,
  http_client: RULE_SET_HTTP_CLIENT,
  update_interval: '1d'
}));

const ruleSet = fusedManifest.segments.filter((segment) => (
  segment.files && segment.files.sing_box
)).map((segment) => {
  return {
    type: 'remote',
    tag: segment.id,
    format: 'binary',
    url: repositoryAssetUrl(`rulesets/generated/fused/sing-box/${segment.files.sing_box.file}`, fusedAssetRevision),
    http_client: RULE_SET_HTTP_CLIENT,
    update_interval: '1d'
  };
});

function metaGeositeRuleSet(tag, name) {
  return {
    type: 'remote',
    tag,
    format: 'binary',
    url: `https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@sing/geo/geosite/${name}.srs`,
    http_client: RULE_SET_HTTP_CLIENT,
    update_interval: '1d'
  };
}

function metaGeoipRuleSet(tag, name) {
  return {
    type: 'remote',
    tag,
    format: 'binary',
    url: `https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@sing/geo/geoip/${name}.srs`,
    http_client: RULE_SET_HTTP_CLIENT,
    update_interval: '1d'
  };
}

// Runtime GEO helpers remain explicit sing-box rule_sets. They are not upstream
// business providers and are only used for DNS/private/CN/QUIC guard logic.
const requiredGeoRuleSets = [
  metaGeositeRuleSet('geosite-private', 'private'),
  metaGeositeRuleSet('geosite-youtube', 'youtube'),
  metaGeositeRuleSet('geosite-google', 'google'),
  metaGeositeRuleSet('geosite-microsoft', 'microsoft'),
  metaGeositeRuleSet('geosite-apple', 'apple'),
  metaGeositeRuleSet('geosite-cn', 'cn'),
  metaGeoipRuleSet('geoip-cn', 'cn')
];

function uniqueRuleSets(items) {
  const seen = new Set();
  return items.filter(function(item) {
    if (!item || seen.has(item.tag)) return false;
    seen.add(item.tag);
    return true;
  });
}

const allRouteRuleSets = uniqueRuleSets([...ruleSet, ...requiredGeoRuleSets, ...extraGeoSiteTags]);
const availableRuleSets = new Set(allRouteRuleSets.map((item) => item.tag));
const adFusedRuleSet = fusedManifest.segments.find((segment) => segment.policy === BIZ.AD && segment.files && segment.files.sing_box);
if (!adFusedRuleSet) throw new Error('missing fused ad rule set for Sing-box DNS rejection');
const adSourceIndex = fusedManifest.source_segments.findIndex((segment) => segment.id === adFusedRuleSet.id);
if (adSourceIndex < 0) throw new Error('missing source segment for Sing-box DNS rejection');
const isAdException = (rule) => rule.startsWith('RULE-SET,scki-adfp-');
// LOCAL-DIRECT is an explicit, tiny allowlist (LAN + selected direct hosts) that
// must stay resolvable. It shares the leading DIRECT segment with ADFP by design,
// so the segment is still a valid pre-ad DNS exception; no broad list may join it.
const preAdNeutralProviders = new Set(['scki-local-direct', 'scki-local-direct-domain', 'scki-local-direct-ipcidr']);
const isNeutralPreAdRule = (rule) => {
  const parts = String(rule).split(',');
  return parts[0] === 'RULE-SET' && preAdNeutralProviders.has(parts[1]);
};
const dnsAdExceptions = [];
for (const segment of fusedManifest.source_segments.slice(0, adSourceIndex)) {
  if (!segment.source_rules.some(isAdException)) continue;
  if (!segment.source_rules.every((rule) => isAdException(rule) || isNeutralPreAdRule(rule))
      || !availableRuleSets.has(segment.id)) {
    throw new Error(`cannot preserve exact Sing-box DNS ad exceptions from fused segment: ${segment.id}`);
  }
  dnsAdExceptions.push(segment.id);
}
if (!dnsAdExceptions.length) throw new Error('missing pre-ad exceptions for Sing-box DNS rejection');
const dnsPrivateRule = { rule_set: ['geosite-private'], action: 'route', server: 'dns_direct' };
const dnsAdRule = {
  type: 'logical',
  mode: 'and',
  rules: [
    { rule_set: [adFusedRuleSet.id] },
    { rule_set: dnsAdExceptions, invert: true }
  ],
  action: 'reject'
};
// v5.4.22 #1 借鉴 Proxy-override：QUIC 精细化——sing-box 首命中模型逐条匹配。
// 插入到 Clash 主线 5 条 AND/QUIC 规则所在位置，避免被后续普通规则或 route.final 改变语义。
// YouTube/Google/MS/Apple QUIC → 走对应业务组；CN QUIC → DIRECT 放行；其余海外 QUIC → REJECT。
const quicRules = TRAFFIC_OPTIONS.quicPolicy === 'block-foreign' ? [
  { rule_set: ['geosite-youtube'], port: [443], network: 'udp', action: 'route', outbound: '📹 YouTube' },
  { rule_set: ['geosite-google'], port: [443], network: 'udp', action: 'route', outbound: '🔍 Google 服务' },
  { rule_set: ['geosite-microsoft'], port: [443], network: 'udp', action: 'route', outbound: 'Ⓜ️ 微软服务' },
  { rule_set: ['geosite-apple'], port: [443], network: 'udp', action: 'route', outbound: '🍎 苹果服务' },
  { rule_set: ['geosite-cn'], port: [443], network: 'udp', action: 'route', outbound: 'DIRECT' },
  { port: [443], network: 'udp', action: 'reject' },
]: [];
let convertedRules = [];
let insertedQuicRules = false;
let convertedSourceRules = 0;
let skippedQuicSourceRules = 0;
const emittedFusedSegments = new Set();
for (const rule of rules) {
  if (String(rule).startsWith('AND,((DST-PORT,443),(NETWORK,UDP),')) {
    skippedQuicSourceRules++;
    if (!insertedQuicRules) {
      convertedRules.push(...quicRules);
      insertedQuicRules = true;
    }
    continue;
  }
  const logical = toSingAndRule(rule);
  if (logical) {
    convertedRules.push(logical);
    convertedSourceRules++;
    continue;
  }
  const parts = splitTopLevel(rule);
  if (parts[0] === 'RULE-SET' && fusedProviderToSegment.has(parts[1])) {
    convertedSourceRules++;
    const segmentTag = fusedProviderToSegment.get(parts[1]);
    if (!segmentTag || emittedFusedSegments.has(segmentTag)) continue;
    emittedFusedSegments.add(segmentTag);
    const converted = toSingRule(`RULE-SET,${segmentTag},${parts[2]}`, availableRuleSets);
    if (!converted) throw new Error(`cannot map fused segment to sing-box route rule: ${segmentTag}`);
    convertedRules.push(converted);
    continue;
  }
  const converted = toSingRule(rule, availableRuleSets);
  if (converted) {
    convertedRules.push(converted);
    convertedSourceRules++;
  }
}
if (!insertedQuicRules && quicRules.length) {
  throw new Error('QUIC rules missing from source routing order; refusing to move them ahead of advertisement rules');
}
const skippedProviders = unmappedFusedProviders.length;
const coalescedProviders = Object.keys(providers).length - ruleSet.length;
// v5.4.22: AND/QUIC rules handled out-of-band；MATCH fallback is represented by route.final.
const MATCH_FALLBACK_RULES = 1;
const skippedRules = rules.length - convertedSourceRules - skippedQuicSourceRules - MATCH_FALLBACK_RULES;

// v5.4.23-sing.2: Remove redundant domain_suffix rules that are fully covered by
// a corresponding rule_set pointing to the same outbound.  The "root" domain suffix
// (e.g. binance.com) is already included inside the rule_set list (e.g. RULE-SET,binance),
// so a standalone DOMAIN-SUFFIX entry for the same domain is a no-op duplicate.
// Defence-in-depth: even though the generator replaces rules entirely from Clash output
// (which never emits these duplicates), this filter protects against manual JSON edits.
const DOMAIN_SUFFIX_RULE_SET_PAIRS = [
  { domain: 'binance.com',       ruleSetTag: 'binance' },
  { domain: 'protonmail.com',    ruleSetTag: 'protonmail' },
  { domain: 'tumblr.com',        ruleSetTag: 'tumblr' },
  { domain: 'clubhouse.com',     ruleSetTag: 'clubhouse' },
  { domain: 'soundcloud.com',    ruleSetTag: 'soundcloud' },
  { domain: 'sndcdn.com',        ruleSetTag: 'soundcloud' },
  { domain: 'pandora.com',       ruleSetTag: 'pandora' },
  { domain: 'deezer.com',        ruleSetTag: 'deezer' },
  { domain: 'tidal.com',         ruleSetTag: 'tidal' },
  { domain: 'vimeo.com',         ruleSetTag: 'vimeo' },
  { domain: 'dailymotion.com',   ruleSetTag: 'dailymotion' },
];
const routeTargetKey = (rule) => (rule.action === 'reject' ? 'reject' : `${rule.action || 'route'}:${rule.outbound || ''}`);
const ruleSetTargets = new Map();
for (const rule of convertedRules) {
  if (rule.rule_set?.length === 1) ruleSetTargets.set(rule.rule_set[0], routeTargetKey(rule));
}
const redundantDomainTags = new Map(
  DOMAIN_SUFFIX_RULE_SET_PAIRS
    .filter((pair) => availableRuleSets.has(pair.ruleSetTag) && ruleSetTargets.has(pair.ruleSetTag))
    .map((pair) => [pair.domain, pair.ruleSetTag]),
);
if (redundantDomainTags.size > 0) {
  const before = convertedRules.length;
  convertedRules = convertedRules.flatMap((rule) => {
    if (!rule.domain_suffix || rule.rule_set) return [rule];
    if (!Object.keys(rule).every((key) => ['domain_suffix', 'action', 'outbound'].includes(key))) return [rule];
    const target = routeTargetKey(rule);
    const remaining = rule.domain_suffix.filter((domain) => {
      const tag = redundantDomainTags.get(domain);
      return !(tag && ruleSetTargets.get(tag) === target);
    });
    if (remaining.length === rule.domain_suffix.length) return [rule];
    if (remaining.length === 0) return [];
    return [{ ...rule, domain_suffix: remaining }];
  });
  if (before !== convertedRules.length) {
    console.log(`removed ${before - convertedRules.length} redundant domain_suffix rules`);
  }
}

function httpsDnsServer(tag, server, options = {}) {
  return { type: 'https', tag, server, path: '/dns-query', ...options };
}

baseConfig.dns = {
  servers: [
    // IP bootstrap needs no resolver; preserve certificate SNI for DoH over an IP.
    httpsDnsServer('dns_bootstrap', '223.5.5.5', { tls: { server_name: 'dns.alidns.com' } }),
    httpsDnsServer('dns_bootstrap2', '223.6.6.6', { tls: { server_name: 'dns.alidns.com' } }),
    httpsDnsServer('dns_bootstrap3', '1.1.1.1', { tls: { server_name: 'cloudflare-dns.com' } }),
    httpsDnsServer('dns_bootstrap4', '8.8.8.8', { tls: { server_name: 'dns.google' } }),
    httpsDnsServer('dns_direct', 'dns.alidns.com', {
      domain_resolver: { server: 'dns_bootstrap', strategy: 'prefer_ipv4' }, detour: 'DIRECT'
    }),
    httpsDnsServer('dns_direct2', 'doh.pub', {
      domain_resolver: { server: 'dns_bootstrap', strategy: 'prefer_ipv4' }, detour: 'DIRECT'
    }),
    httpsDnsServer('dns_proxy', 'cloudflare-dns.com', {
      domain_resolver: { server: 'dns_bootstrap', strategy: 'prefer_ipv4' }, detour: '🚀 节点选择'
    }),
    httpsDnsServer('dns_proxy2', 'dns.google', {
      domain_resolver: { server: 'dns_bootstrap', strategy: 'prefer_ipv4' }, detour: '🚀 节点选择'
    })
  ],
  rules: [
    dnsPrivateRule,
    // Reject by query name before any upstream lookup, preserving pre-ad exceptions.
    dnsAdRule,
    {
      rule_set: ['geosite-cn'],
      action: 'route',
      server: 'dns_direct'
    },
    // Preserve the former GeoIP acceptance filter: evaluate the direct response,
    // return it only for CN addresses, otherwise continue to the proxy resolver.
    { action: 'evaluate', server: 'dns_direct' },
    { match_response: true, rule_set: ['geoip-cn'], action: 'respond' }
  ],
  final: 'dns_proxy',
  strategy: 'prefer_ipv4'
};

baseConfig.inbounds = [
  {
    type: 'tun',
    tag: 'tun-in',
    address: ['172.19.0.1/30'],
    mtu: 9000,
    auto_route: true,
    strict_route: true,
    stack: 'mixed'
  }
];

baseConfig.outbounds = buildOutbounds();
baseConfig.route = {
  auto_detect_interface: true,
  default_domain_resolver: { server: 'dns_direct', strategy: 'prefer_ipv4' },
  default_http_client: RULE_SET_HTTP_CLIENT,
  final: BIZ.FINAL
};

// v5.4.23-sing.2: Remove redundant Google sub-service rule_sets (googlesearch, googledrive,
// googleearth) — these are fully covered by the unified 'google' rule_set.
const REDUNDANT_GOOGLE_TAGS = new Set(['googlesearch', 'googledrive', 'googleearth']);
const filteredRuleSets = allRouteRuleSets.filter((rs) => !REDUNDANT_GOOGLE_TAGS.has(rs.tag));
if (filteredRuleSets.length < allRouteRuleSets.length) {
  console.log(`removed ${allRouteRuleSets.length - filteredRuleSets.length} redundant google sub-service rule_sets`);
}
baseConfig.route.rule_set = filteredRuleSets;

// v5.4.23-sing.2: Remove duplicate GEOIP,ID route rule if present (defence-in-depth).
let seenGeoipId = false;
convertedRules = convertedRules.filter((rule) => {
  // Drop route rules referencing removed google sub-service rule_sets
  if (rule.rule_set && rule.rule_set.some((t) => REDUNDANT_GOOGLE_TAGS.has(t))) return false;
  // Drop duplicate GEOIP,ID
  if (rule.geoip && rule.geoip.includes('id')) {
    if (seenGeoipId) return false; // drop duplicate
    seenGeoipId = true;
  }
  return true;
});

// sniff is non-final and runs before the unchanged source-derived rule sequence.
baseConfig.route.rules = [{ inbound: ['tun-in'], action: 'sniff' }, ...convertedRules];

function buildConfiguration(coreLine) {
  const config = structuredClone(baseConfig);
  if (coreLine === '1.13') {
    // Hiddify 4.1.1 bundles a 1.13-derived core. HTTP clients and explicit DNS
    // response matching were added in 1.14; keep the equivalent 1.13 schema.
    delete config.http_clients;
    delete config.route.default_http_client;
    for (const ruleSet of config.route.rule_set) {
      delete ruleSet.http_client;
      ruleSet.download_detour = SMART.GLOBAL;
    }
    config.dns.rules = [
      dnsPrivateRule,
      dnsAdRule,
      { rule_set: ['geosite-cn', 'geoip-cn'], action: 'route', server: 'dns_direct' }
    ];
  } else if (coreLine !== '1.14') {
    throw new Error(`Unsupported sing-box schema profile: ${coreLine}`);
  }
  return config;
}

for (const [coreLine, filename] of [
  ['1.14', 'SingBox(sing-box)-full.json'],
  ['1.13', 'SingBox(sing-box)-1.13.json']
]) {
  fs.writeFileSync(path.join('Sing-box内核系/SingBox', filename), JSON.stringify(buildConfiguration(coreLine), null, 2) + '\n');
}

console.log(`providers=${ruleSet.length} coalesced_providers=${coalescedProviders} extra_geosite=${extraGeoSiteTags.length} skipped_providers=${skippedProviders} rules=${convertedRules.length} skipped_rules=${skippedRules}`);
console.log(`generated ${VERSION} | Build ${BUILD} | Baseline ${BASELINE} | minimum sing-box 1.14.3`);
