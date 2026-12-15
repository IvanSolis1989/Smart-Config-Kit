'use strict';

// Repository-owned policy-group icon metadata. Deterministic, small SVG assets
// avoid third-party icon dependencies while keeping all group names unchanged.
const graph = require('../../rulesets/source/routing-graph');

const ICON_BASE_PATH = 'docs/assets/group-icons';
const ICON_PUBLIC_BASE = 'https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons';

const SMART_GROUPS = [
  ['🌍 全球节点', 'global', 'ALL', '#3b6ea8'],
  ['🏡 全球家宽', 'global-home', 'HOME', '#2f7f73'],
  ['🇭🇰 香港节点', 'hk', 'HK', '#b84b5a'],
  ['🏡 香港家宽', 'hk-home', 'HK H', '#2f7f73'],
  ['🇹🇼 台湾节点', 'tw', 'TW', '#4e7db3'],
  ['🏡 台湾家宽', 'tw-home', 'TW H', '#2f7f73'],
  ['🇸🇬 狮城节点', 'sg', 'SG', '#b65b52'],
  ['🏡 狮城家宽', 'sg-home', 'SG H', '#2f7f73'],
  ['🇯🇵 日韩节点', 'jpkr', 'J/K', '#8a5fa8'],
  ['🏡 日韩家宽', 'jpkr-home', 'JK H', '#2f7f73'],
  ['🌏 亚太节点', 'apac', 'APAC', '#397d99'],
  ['🏡 亚太家宽', 'apac-home', 'AP H', '#2f7f73'],
  ['🇺🇸 美国节点', 'us', 'US', '#4d6fa8'],
  ['🏡 美国家宽', 'us-home', 'US H', '#2f7f73'],
  ['🇪🇺 欧洲节点', 'eu', 'EU', '#4f6faa'],
  ['🏡 欧洲家宽', 'eu-home', 'EU H', '#2f7f73'],
  ['🌎 美洲节点', 'americas', 'AM', '#3e7890'],
  ['🏡 美洲家宽', 'americas-home', 'AM H', '#2f7f73'],
  ['🌍 非洲节点', 'africa', 'AF', '#9a6b3f'],
  ['🏡 非洲家宽', 'africa-home', 'AF H', '#2f7f73'],
  ['🌏 其他节点', 'other', 'OTH', '#5d6b7a'],
  ['🏡 其他家宽', 'other-home', 'OTH H', '#2f7f73'],
  ['♻️ 全球自动', 'auto', 'AUTO', '#2f7f73'],
];
const BUSINESS_GROUPS = [
  ['🤖 AI 服务', 'ai', 'AI', '#5b5fa8'],
  ['💰 加密货币', 'crypto', 'CRY', '#a8792f'],
  ['🏦 金融支付', 'payments', 'PAY', '#2f7f73'],
  ['💬 即时通讯', 'im', 'IM', '#2f7fa5'],
  ['📱 社交媒体', 'social', 'SOC', '#a85b7a'],
  ['🧑‍💼 会议协作', 'work', 'WRK', '#4f6fa8'],
  ['📺 国内流媒体', 'cnmedia', 'CN', '#b35b52'],
  ['🎵 TikTok', 'tiktok', 'TT', '#4a4a5a'],
  ['🎥 Netflix', 'netflix', 'NFX', '#a83b3b'],
  ['🎬 Disney+', 'disney', 'DS', '#3f5f9a'],
  ['📡 HBO/Max', 'hbo', 'HBO', '#6b4f9a'],
  ['📺 Hulu', 'hulu', 'HULU', '#3f8a6a'],
  ['🎬 Prime Video', 'primevideo', 'PV', '#3f7f9a'],
  ['📹 YouTube', 'youtube', 'YT', '#a8473f'],
  ['🎵 音乐流媒体', 'music', 'MUS', '#4f8a5f'],
  ['🇭🇰 香港流媒体', 'stream-hk', 'HKV', '#b84b5a'],
  ['🇹🇼 台湾流媒体', 'stream-tw', 'TWV', '#4e7db3'],
  ['🇯🇵 日韩流媒体', 'stream-jpkr', 'JPV', '#8a5fa8'],
  ['🇪🇺 欧洲流媒体', 'stream-eu', 'EUV', '#4f6faa'],
  ['🌐 其他国外流媒体', 'stream-other', 'INTL', '#397d99'],
  ['🕹️ 国内游戏', 'game-cn', 'GCN', '#b35b52'],
  ['🎮 国外游戏', 'game-intl', 'GIN', '#5b5fa8'],
  ['🔍 Google 服务', 'google', 'GOO', '#4f6fa8'],
  ['🔧 工具与服务', 'tools', 'TOOL', '#5d6b7a'],
  ['Ⓜ️ 微软服务', 'microsoft', 'MS', '#3f6fa8'],
  ['🍎 苹果服务', 'apple', 'APP', '#5d6b7a'],
  ['📥 下载更新', 'download', 'DL', '#3f7f9a'],
  ['🛰️ BT/PT Tracker', 'tracker', 'BT', '#7a5f9a'],
  ['🏠 国内网站', 'cn-site', 'CN', '#b35b52'],
  ['🚫 受限网站', 'gfw', 'GFW', '#7a4f4f'],
  ['🌐 国外网站', 'intl-site', 'WEB', '#3f7890'],
  ['🐟 漏网之鱼', 'final', 'END', '#5d6b7a'],
  ['🛑 广告拦截', 'ads', 'AD', '#8a4f4f'],
];
const EXTRA_GROUPS = [
  ['🛰️ ZeroTier 根节点', 'zerotier', 'ZT', '#4f6f9a'],
  ['🧩 自建节点', 'custom', 'CUS', '#3f7f73'],
  ['🔗 链式中转', 'chain', 'REL', '#7a5f9a'],
];

const CATALOG = [
  ...SMART_GROUPS,
  ...BUSINESS_GROUPS,
  ...EXTRA_GROUPS,
].map(([name, slug, label, color]) => ({ name, slug, label, color, file: `${slug}.svg` }));

function iconUrl(entry, version) {
  return `${ICON_PUBLIC_BASE}/${entry.file}?scki=${version}`;
}

function serviceToggleMetadata() {
  const definitions = graph.getBusinessProfileDefinitions();
  const direct = new Set(definitions.directFallbackKeys || []);
  return Object.entries(definitions.services).map(([id, key]) => ({
    id,
    key,
    name: graph.BIZ[key],
    fallback: direct.has(key) ? graph.BIZ.CN_SITE : graph.BIZ.INTL_SITE,
  }));
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char]));
}

function renderIconSvg(entry) {
  const label = escapeXml(entry.label);
  const fontSize = label.length > 4 ? 13 : label.length === 4 ? 15 : 20;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="' + escapeXml(entry.slug) + '">',
    '  <rect x="2" y="2" width="60" height="60" rx="15" fill="' + entry.color + '"/>',
    '  <rect x="5" y="5" width="54" height="54" rx="12" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>',
    '  <text x="32" y="38" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="' + fontSize + '" font-weight="700" fill="#ffffff">' + label + '</text>',
    '</svg>',
    '',
  ].join('\n');
}

function buildIconAssets() {
  return Object.fromEntries(CATALOG.map(entry => [`${ICON_BASE_PATH}/${entry.file}`, renderIconSvg(entry)]));
}

module.exports = {
  ICON_BASE_PATH,
  ICON_PUBLIC_BASE,
  CATALOG,
  iconUrl,
  serviceToggleMetadata,
  renderIconSvg,
  buildIconAssets,
};
