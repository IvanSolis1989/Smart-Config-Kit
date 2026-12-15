// Clash Smart 内核覆写脚本 - SUB-STORE 多机场精细分流版
// 适配 Bettbox 图形化开关（声明需位于脚本前 2000 字符内）
const Compatible_With_Bettbox = { ruleOptionsEnable: true };
// 版本：v6.0.35-dns.42 (2026-12-15)
// 架构：全球选择入口 + SUB-STORE 多机场融合 + 22 Smart 区域组（11 全部 + 11 家宽）+ 33 业务策略组 + 1 ZeroTier 设备选择组；148 融合 rule-providers / 167 基线 + 4 条 ZeroTier 规则
// 规则源：rulesets/source/routing-graph.js v6.0.35（同策略规范化与语义去重）
// 变更历史：见 `Mihomo内核系/Clash Party/CHANGELOG.md`

// ================================================================
//  版本常量
// ================================================================

const VERSION = 'v6.0.35-dns.42'
const GLOBAL_AUTO = '♻️ 全球自动'

// 受信任的本地订阅适配模式：off | policy | adaptive | enhanced | hosts-only。
// 默认 adaptive 不变；enhanced 显式扩展活动节点 hosts 与源 nameserver 私有 DNS 回退；hosts-only 仅显式导入活动节点精确 IP hosts。
const SCKI_SUBSCRIPTION_ADAPTER_PROFILE = 'adaptive'
// 仅本地可调；null 关闭倍率筛选，正数才按“倍率 > 阈值”剔除。
const SCKI_MAX_NODE_MULTIPLIER = null

// The ZeroTier constant only sets the initial candidate order. Store a device choice in the native selector.
const SCKI_HEALTH_CHECK_PROFILE = 'standard'
const SCKI_QUIC_POLICY = 'block-foreign'
const SCKI_ZEROTIER_PLANET_PROXY = false
// Windows Chrome/Edge/Firefox only: explicit local opt-in rejects all browser UDP.
const SCKI_BROWSER_UDP_POLICY = 'off'
// AI 候选节点：allow 保持默认；exclude 排除香港并禁止直连兜底。
const SCKI_AI_HONG_KONG_POLICY = 'allow'

// 节点 IP 版本偏好：off | ipv4-prefer | ipv6-prefer
const SCKI_NODE_IP_VERSION_POLICY = 'off'
// 自定义节点与链式代理：在 SCKI_CUSTOM_PROXIES 填入标准 Mihomo proxy 对象；链式代理开启后自定义节点经自动生成的链式中转组拨号。
const SCKI_CHAIN_PROXY = false
const SCKI_CUSTOM_PROXIES = []
// Bettbox 开关默认值跟随本地常量；Bettbox 会在执行 main 前用自定义开关覆盖对应布尔值。
const ruleOptionsEnable = {
  '节点测速省电': SCKI_HEALTH_CHECK_PROFILE === 'power-save',
  '屏蔽海外QUIC': SCKI_QUIC_POLICY === 'block-foreign',
  'Windows浏览器UDP拒绝': typeof SCKI_BROWSER_UDP_POLICY !== 'undefined' && SCKI_BROWSER_UDP_POLICY === 'reject',
  'AI服务排除香港节点': typeof SCKI_AI_HONG_KONG_POLICY !== 'undefined' && SCKI_AI_HONG_KONG_POLICY === 'exclude',
  'ZeroTier Planet代理': SCKI_ZEROTIER_PLANET_PROXY === true,
  '订阅Node-DNS增强': SCKI_SUBSCRIPTION_ADAPTER_PROFILE === 'enhanced',
  '节点IPv4优先': typeof SCKI_NODE_IP_VERSION_POLICY !== 'undefined' && SCKI_NODE_IP_VERSION_POLICY === 'ipv4-prefer',
  '节点IPv6优先': typeof SCKI_NODE_IP_VERSION_POLICY !== 'undefined' && SCKI_NODE_IP_VERSION_POLICY === 'ipv6-prefer',
  '链式代理': typeof SCKI_CHAIN_PROXY !== 'undefined' && SCKI_CHAIN_PROXY === true,
};
// >>> SCKI GROUP ICONS: BEGIN — generated from tools/lib/group-icons.js; do not edit in adapters.
var SCKI_GROUP_ICON_REVISION = "v6.0.35";
var serviceConfigs = [
  {"name":"🌍 全球节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/global.svg?scki=v6.0.35"},
  {"name":"🏡 全球家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/global-home.svg?scki=v6.0.35"},
  {"name":"🇭🇰 香港节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/hk.svg?scki=v6.0.35"},
  {"name":"🏡 香港家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/hk-home.svg?scki=v6.0.35"},
  {"name":"🇹🇼 台湾节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tw.svg?scki=v6.0.35"},
  {"name":"🏡 台湾家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tw-home.svg?scki=v6.0.35"},
  {"name":"🇸🇬 狮城节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/sg.svg?scki=v6.0.35"},
  {"name":"🏡 狮城家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/sg-home.svg?scki=v6.0.35"},
  {"name":"🇯🇵 日韩节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/jpkr.svg?scki=v6.0.35"},
  {"name":"🏡 日韩家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/jpkr-home.svg?scki=v6.0.35"},
  {"name":"🌏 亚太节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/apac.svg?scki=v6.0.35"},
  {"name":"🏡 亚太家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/apac-home.svg?scki=v6.0.35"},
  {"name":"🇺🇸 美国节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/us.svg?scki=v6.0.35"},
  {"name":"🏡 美国家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/us-home.svg?scki=v6.0.35"},
  {"name":"🇪🇺 欧洲节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/eu.svg?scki=v6.0.35"},
  {"name":"🏡 欧洲家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/eu-home.svg?scki=v6.0.35"},
  {"name":"🌎 美洲节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/americas.svg?scki=v6.0.35"},
  {"name":"🏡 美洲家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/americas-home.svg?scki=v6.0.35"},
  {"name":"🌍 非洲节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/africa.svg?scki=v6.0.35"},
  {"name":"🏡 非洲家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/africa-home.svg?scki=v6.0.35"},
  {"name":"🌏 其他节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/other.svg?scki=v6.0.35"},
  {"name":"🏡 其他家宽","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/other-home.svg?scki=v6.0.35"},
  {"name":"♻️ 全球自动","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/auto.svg?scki=v6.0.35"},
  {"name":"🤖 AI 服务","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/ai.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"💰 加密货币","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/crypto.svg?scki=v6.0.35"},
  {"name":"🏦 金融支付","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/payments.svg?scki=v6.0.35"},
  {"name":"💬 即时通讯","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/im.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"📱 社交媒体","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/social.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🧑‍💼 会议协作","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/work.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"📺 国内流媒体","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/cnmedia.svg?scki=v6.0.35","policyGroup":true,"fallback":"🏠 国内网站"},
  {"name":"🎵 TikTok","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tiktok.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🎥 Netflix","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/netflix.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🎬 Disney+","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/disney.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"📡 HBO/Max","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/hbo.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"📺 Hulu","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/hulu.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🎬 Prime Video","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/primevideo.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"📹 YouTube","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/youtube.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🎵 音乐流媒体","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/music.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🇭🇰 香港流媒体","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-hk.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🇹🇼 台湾流媒体","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-tw.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🇯🇵 日韩流媒体","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-jpkr.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🇪🇺 欧洲流媒体","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-eu.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🌐 其他国外流媒体","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-other.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🕹️ 国内游戏","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/game-cn.svg?scki=v6.0.35","policyGroup":true,"fallback":"🏠 国内网站"},
  {"name":"🎮 国外游戏","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/game-intl.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🔍 Google 服务","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/google.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🔧 工具与服务","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tools.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"Ⓜ️ 微软服务","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/microsoft.svg?scki=v6.0.35","policyGroup":true,"fallback":"🌐 国外网站"},
  {"name":"🍎 苹果服务","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/apple.svg?scki=v6.0.35","policyGroup":true,"fallback":"🏠 国内网站"},
  {"name":"📥 下载更新","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/download.svg?scki=v6.0.35"},
  {"name":"🛰️ BT/PT Tracker","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tracker.svg?scki=v6.0.35"},
  {"name":"🏠 国内网站","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/cn-site.svg?scki=v6.0.35"},
  {"name":"🚫 受限网站","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/gfw.svg?scki=v6.0.35"},
  {"name":"🌐 国外网站","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/intl-site.svg?scki=v6.0.35"},
  {"name":"🐟 漏网之鱼","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/final.svg?scki=v6.0.35"},
  {"name":"🛑 广告拦截","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/ads.svg?scki=v6.0.35"},
  {"name":"🛰️ ZeroTier 根节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/zerotier.svg?scki=v6.0.35"},
  {"name":"🧩 自建节点","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/custom.svg?scki=v6.0.35"},
  {"name":"🔗 链式中转","icon":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/chain.svg?scki=v6.0.35"}
];
var SCKI_GROUP_ICONS = {};
var SCKI_SERVICE_TOGGLES = [];
serviceConfigs.forEach(function(item) {
  SCKI_GROUP_ICONS[item.name] = item.icon;
  if (item.policyGroup) SCKI_SERVICE_TOGGLES.push({ name: item.name, fallback: item.fallback });
});
if (typeof ruleOptionsEnable !== 'undefined' && ruleOptionsEnable && typeof ruleOptionsEnable === 'object') {
  SCKI_SERVICE_TOGGLES.forEach(function(item) {
    if (!Object.prototype.hasOwnProperty.call(ruleOptionsEnable, item.name)) ruleOptionsEnable[item.name] = true;
  });
}
if (typeof Compatible_With_Bettbox !== 'undefined' && Compatible_With_Bettbox && typeof Compatible_With_Bettbox === 'object') {
  Compatible_With_Bettbox.policyGroupOptions = SCKI_SERVICE_TOGGLES.map(function(item) { return item.name; });
}
function sckiGroupIcon(name) { return SCKI_GROUP_ICONS[name] || ''; }
function applySckiGroupIcons(config) {
  if (!config || !Array.isArray(config['proxy-groups'])) return config;
  for (var i = 0; i < config['proxy-groups'].length; i++) {
    var group = config['proxy-groups'][i];
    if (!group || typeof group.name !== 'string') continue;
    var icon = SCKI_GROUP_ICONS[group.name];
    if (icon) group.icon = icon;
  }
  return config;
}
// <<< SCKI GROUP ICONS: END
// >>> SCKI TRAFFIC OPTIONS: BEGIN — generated from tools/runtime/traffic-options.js, routing-graph.js and traffic-options.json.
// Browser and QuickJS safe. Synchronize rule data from routing-graph.js with tools/sync-traffic-options.js.
var SckiTrafficOptions = (function() {
  // >>> SCKI HEALTH CHECK: BEGIN
  var HEALTH_CHECK_PROFILES = {"standard":{"intervalSeconds":300,"lazy":true},"power-save":{"intervalSeconds":900,"lazy":true}};
  // <<< SCKI HEALTH CHECK: END
  // >>> SCKI QUIC RULES: BEGIN
  var BLOCK_FOREIGN_QUIC_RULES = ["AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,youtube)),📹 YouTube","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,google)),🔍 Google 服务","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,microsoft)),Ⓜ️ 微软服务","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,apple)),🍎 苹果服务","AND,((DST-PORT,443),(NETWORK,UDP),(NOT,((GEOSITE,cn)))),REJECT"];
  // <<< SCKI QUIC RULES: END
  // >>> SCKI ZEROTIER PLANET: BEGIN
  var ZEROTIER_PLANET_PROXY_POLICY = {"targetGroup":"🇺🇸 美国节点","rules":["AND,((NETWORK,UDP),(DST-PORT,9993),(IP-CIDR,103.195.103.66/32,no-resolve)),🇺🇸 美国节点","AND,((NETWORK,UDP),(DST-PORT,9993),(IP-CIDR,79.127.159.187/32,no-resolve)),🇺🇸 美国节点","AND,((NETWORK,UDP),(DST-PORT,9993),(IP-CIDR,84.17.53.155/32,no-resolve)),🇺🇸 美国节点","AND,((NETWORK,UDP),(DST-PORT,9993),(IP-CIDR,185.152.67.145/32,no-resolve)),🇺🇸 美国节点"]};
  // <<< SCKI ZEROTIER PLANET: END
  // >>> SCKI BROWSER UDP: BEGIN
  var BROWSER_UDP_PRIVACY_POLICY = {"processNames":["chrome.exe","msedge.exe","firefox.exe"],"rules":["AND,((NETWORK,UDP),(PROCESS-NAME,chrome.exe)),REJECT","AND,((NETWORK,UDP),(PROCESS-NAME,msedge.exe)),REJECT","AND,((NETWORK,UDP),(PROCESS-NAME,firefox.exe)),REJECT"]};
  // <<< SCKI BROWSER UDP: END

  function validate(options) {
    if (!options || Object.prototype.toString.call(options) !== '[object Object]' ||
        (options.healthCheckProfile !== 'standard' && options.healthCheckProfile !== 'power-save') ||
        (options.quicPolicy !== 'block-foreign' && options.quicPolicy !== 'follow-rules') ||
        (options.zeroTierPlanetProxy !== undefined && typeof options.zeroTierPlanetProxy !== 'boolean') ||
        (Object.prototype.hasOwnProperty.call(options, 'browserUdpPolicy') && options.browserUdpPolicy !== 'off' && options.browserUdpPolicy !== 'reject') ||
        (Object.prototype.hasOwnProperty.call(options, 'aiHongKongPolicy') && options.aiHongKongPolicy !== 'allow' && options.aiHongKongPolicy !== 'exclude') ||
        (Object.prototype.hasOwnProperty.call(options, 'nodeIpVersionPolicy') && options.nodeIpVersionPolicy !== 'off' && options.nodeIpVersionPolicy !== 'ipv4-prefer' && options.nodeIpVersionPolicy !== 'ipv6-prefer') ||
        (Object.prototype.hasOwnProperty.call(options, 'chainProxy') && typeof options.chainProxy !== 'boolean')) {
      throw new Error('Invalid SCKI traffic options');
    }
    return options;
  }

  function resolveCompatibleOptions(toggles, defaults) {
    toggles = toggles && typeof toggles === 'object' ? toggles : {};
    defaults = defaults && typeof defaults === 'object' ? defaults : {};
    var pick = function(key, fallback) { return typeof toggles[key] === 'boolean' ? toggles[key] : fallback; };
    var defaultProfile = ['off', 'policy', 'adaptive', 'enhanced', 'hosts-only'].indexOf(defaults.subscriptionAdapterProfile) >= 0
      ? defaults.subscriptionAdapterProfile : 'adaptive';
    var defaultIpVersion = ['off', 'ipv4-prefer', 'ipv6-prefer'].indexOf(defaults.nodeIpVersionPolicy) >= 0
      ? defaults.nodeIpVersionPolicy : 'off';
    var health = pick('节点测速省电', defaults.healthCheckProfile === 'power-save') ? 'power-save' : 'standard';
    var quic = pick('屏蔽海外QUIC', defaults.quicPolicy === 'block-foreign') ? 'block-foreign' : 'follow-rules';
    var browser = pick('Windows浏览器UDP拒绝', defaults.browserUdpPolicy === 'reject') ? 'reject' : 'off';
    var ai = pick('AI服务排除香港节点', defaults.aiHongKongPolicy === 'exclude') ? 'exclude' : 'allow';
    var zero = pick('ZeroTier Planet代理', defaults.zeroTierPlanetProxy === true);
    var enhanced = pick('订阅Node-DNS增强', defaultProfile === 'enhanced');
    var profile = enhanced ? 'enhanced' : (defaultProfile === 'enhanced' ? 'adaptive' : defaultProfile);
    var v4 = pick('节点IPv4优先', defaultIpVersion === 'ipv4-prefer');
    var v6 = pick('节点IPv6优先', defaultIpVersion === 'ipv6-prefer');
    var ipVersion = v4 && !v6 ? 'ipv4-prefer' : v6 && !v4 ? 'ipv6-prefer' : 'off';
    var chain = pick('链式代理', defaults.chainProxy === true);
    return { healthCheckProfile: health, quicPolicy: quic, browserUdpPolicy: browser, aiHongKongPolicy: ai,
      zeroTierPlanetProxy: zero, subscriptionAdapterProfile: profile, nodeIpVersionPolicy: ipVersion, chainProxy: chain };
  }

  function applyNodeIpVersionPolicy(proxies, policy) {
    if (policy !== 'off' && policy !== 'ipv4-prefer' && policy !== 'ipv6-prefer') throw new Error('Invalid SCKI node IP version policy');
    if (!Array.isArray(proxies)) throw new Error('SCKI proxies must be an array');
    if (policy === 'off') return proxies;
    for (var i = 0; i < proxies.length; i++) {
      var proxy = proxies[i];
      if (!proxy || typeof proxy !== 'object') continue;
      var type = String(proxy.type || '').toLowerCase();
      if (type === 'direct' || type === 'reject' || type === 'reject-drop') continue;
      proxy['ip-version'] = policy;
    }
    return proxies;
  }

  function splitRuleFields(rule) {
    var parts = [], token = '', depth = 0;
    var text = String(rule);
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === ',' && depth === 0) { parts.push(token.trim()); token = ''; continue; }
      if (ch === '(') depth += 1;
      else if (ch === ')') depth -= 1;
      if (depth < 0) throw new Error('Unbalanced SCKI rule: ' + rule);
      token += ch;
    }
    if (depth !== 0) throw new Error('Unbalanced SCKI rule: ' + rule);
    parts.push(token.trim());
    return parts;
  }

  function applyBusinessGroupToggles(config, toggles, serviceToggles) {
    if (!Array.isArray(serviceToggles)) throw new Error('SCKI service toggle catalog must be an array');
    if (!config || !Array.isArray(config['proxy-groups']) || !Array.isArray(config.rules)) throw new Error('Invalid SCKI config for service toggles');
    var disabled = Object.create(null);
    var fallbacks = Object.create(null);
    var changed = false;
    for (var i = 0; i < serviceToggles.length; i++) {
      var item = serviceToggles[i];
      if (!item || typeof item.name !== 'string' || typeof item.fallback !== 'string') throw new Error('Invalid SCKI service toggle catalog row');
      if (toggles && toggles[item.name] === false) {
        disabled[item.name] = true;
        fallbacks[item.name] = item.fallback;
        changed = true;
      }
    }
    if (!changed) return config;
    var groups = config['proxy-groups'];
    for (var g = groups.length - 1; g >= 0; g--) {
      if (groups[g] && disabled[groups[g].name]) groups.splice(g, 1);
    }
    var rewritten = [];
    for (var r = 0; r < config.rules.length; r++) {
      var rule = config.rules[r];
      var parts = splitRuleFields(rule);
      var index = parts[parts.length - 1] === 'no-resolve' ? parts.length - 2 : parts.length - 1;
      var target = parts[index];
      if (disabled[target]) {
        parts[index] = fallbacks[target];
        rewritten.push(parts.join(','));
      } else {
        rewritten.push(rule);
      }
    }
    config.rules.splice.apply(config.rules, [0, config.rules.length].concat(rewritten));
    return config;
  }

  function customProxyClone(value) {
    if (!value || Object.prototype.toString.call(value) !== '[object Object]') throw new Error('SCKI custom proxy must be an object');
    var text;
    try { text = JSON.stringify(value); } catch (_) { throw new Error('SCKI custom proxy must be JSON-serializable'); }
    if (!text || /"(?:__proto__|prototype|constructor)"\s*:/.test(text)) throw new Error('SCKI custom proxy contains an unsafe key');
    var clone = JSON.parse(text);
    if (!clone || Object.prototype.toString.call(clone) !== '[object Object]') throw new Error('SCKI custom proxy must be an object');
    return clone;
  }

  function prepareCustomProxies(rawList, reservedNames, chainEnabled, chainGroupName) {
    if (!Array.isArray(rawList)) throw new Error('SCKI_CUSTOM_PROXIES must be an array');
    if (!rawList.length) return { proxies: [], names: [], rename: Object.create(null) };
    var used = Object.create(null);
    var addReserved = function(name) { if (typeof name === 'string' && name) used[name] = true; };
    if (Array.isArray(reservedNames)) reservedNames.forEach(addReserved);
    addReserved('DIRECT'); addReserved('REJECT'); addReserved(chainGroupName);
    var seenRaw = Object.create(null);
    var rename = Object.create(null);
    var output = [];
    for (var i = 0; i < rawList.length; i++) {
      var clone = customProxyClone(rawList[i]);
      var rawName = typeof clone.name === 'string' ? clone.name.trim() : '';
      var type = typeof clone.type === 'string' ? clone.type.trim() : '';
      var server = typeof clone.server === 'string' ? clone.server.trim() : '';
      if (!rawName || !type || !server) throw new Error('SCKI custom proxy requires name, type and server');
      if (!Number.isInteger(clone.port) || clone.port < 1 || clone.port > 65535) throw new Error('SCKI custom proxy port must be an integer 1-65535: ' + rawName);
      if (seenRaw[rawName]) throw new Error('Duplicate SCKI custom proxy name: ' + rawName);
      seenRaw[rawName] = true;
      var name = rawName;
      while (used[name]) name = '自建-' + name;
      if (!name) throw new Error('Invalid SCKI custom proxy name');
      used[name] = true;
      rename[rawName] = name;
      clone.name = name;
      output.push(clone);
    }
    for (var j = 0; j < output.length; j++) {
      var proxy = output[j];
      if (typeof proxy['dialer-proxy'] === 'string' && Object.prototype.hasOwnProperty.call(rename, proxy['dialer-proxy'])) proxy['dialer-proxy'] = rename[proxy['dialer-proxy']];
      if (chainEnabled) proxy['dialer-proxy'] = chainGroupName;
    }
    return { proxies: output, names: output.map(function(proxy) { return proxy.name; }), rename: rename };
  }

  function installCustomProxies(config, rawList, options) {
    if (!config || !Array.isArray(config.proxies) || !Array.isArray(config['proxy-groups'])) throw new Error('Invalid SCKI config for custom proxies');
    options = options || {};
    var chainEnabled = options.chainEnabled === true;
    var customGroupName = options.customGroupName || '🧩 自建节点';
    var chainGroupName = options.chainGroupName || '🔗 链式中转';
    if (typeof customGroupName !== 'string' || typeof chainGroupName !== 'string') throw new Error('Invalid SCKI custom group names');
    var subscriptionNames = config.proxies.map(function(proxy) { return proxy && proxy.name; }).filter(function(name) { return typeof name === 'string' && name; });
    var reserved = (Array.isArray(options.reservedGroupNames) ? options.reservedGroupNames.slice() : []).concat([customGroupName, chainGroupName], subscriptionNames);
    var chainApplied = chainEnabled && subscriptionNames.length > 0;
    var prepared = prepareCustomProxies(rawList, reserved, chainApplied, chainGroupName);
    if (!prepared.names.length) return { installed: false, count: 0, customGroupName: null, chainGroupName: null, chainApplied: false };
    if (chainEnabled && !chainApplied) console.log('[SCKI] Chain proxy requires subscription nodes; custom nodes keep their own dialer-proxy');
    for (var i = 0; i < prepared.proxies.length; i++) config.proxies.push(prepared.proxies[i]);
    if (chainApplied) {
      config['proxy-groups'].push({ name: chainGroupName, type: 'select', proxies: subscriptionNames.slice(), icon: options.chainIcon });
    }
    config['proxy-groups'].push({ name: customGroupName, type: 'select', proxies: prepared.names.slice(), icon: options.customIcon });
    return { installed: true, count: prepared.names.length, customGroupName: customGroupName, chainGroupName: chainApplied ? chainGroupName : null, chainApplied: chainApplied };
  }

  function applyHealthCheckProfile(config, profile, platform) {
    if (profile !== 'standard' && profile !== 'power-save') throw new Error('Invalid SCKI health check profile');
    if (platform !== 'smart' && platform !== 'normal') throw new Error('Invalid SCKI health check platform');
    var type = platform === 'smart' ? 'smart' : 'url-test';
    var settings = HEALTH_CHECK_PROFILES[profile];
    var groups = config['proxy-groups'];
    for (var i = 0; i < groups.length; i++) {
      var group = groups[i];
      if (!group || group.type !== type) continue;
      group.interval = settings.intervalSeconds;
      group.lazy = settings.lazy;
    }
    return config;
  }

  function applyQuicPolicy(rules, mode) {
    if (mode !== 'block-foreign' && mode !== 'follow-rules') throw new Error('Invalid SCKI QUIC policy');
    if (!Array.isArray(rules)) throw new Error('SCKI rules must be an array');
    var anchor = rules.indexOf('DST-PORT,7680,REJECT');
    if (anchor < 0) throw new Error('Missing SCKI QUIC insertion anchor');
    for (var i = rules.length - 1; i >= 0; i--) {
      if (BLOCK_FOREIGN_QUIC_RULES.indexOf(rules[i]) >= 0) rules.splice(i, 1);
    }
    if (mode === 'block-foreign') {
      anchor = rules.indexOf('DST-PORT,7680,REJECT');
      for (var j = 0; j < BLOCK_FOREIGN_QUIC_RULES.length; j++) rules.splice(anchor + j, 0, BLOCK_FOREIGN_QUIC_RULES[j]);
    }
    return rules;
  }

  function requireZeroTierPlanetProxyTarget(enabled, groupNames) {
    if (typeof enabled !== 'boolean') throw new Error('Invalid SCKI ZeroTier planet proxy option');
    if (enabled && (!Array.isArray(groupNames) || groupNames.indexOf(ZEROTIER_PLANET_PROXY_POLICY.targetGroup) < 0)) {
      throw new Error('SCKI ZeroTier planet proxy requires existing ' + ZEROTIER_PLANET_PROXY_POLICY.targetGroup);
    }
  }

  function applyZeroTierPlanetProxy(rules, enabled, groupNames) {
    requireZeroTierPlanetProxyTarget(enabled, groupNames);
    if (!Array.isArray(rules)) throw new Error('SCKI rules must be an array');
    var ownedRules = ZEROTIER_PLANET_PROXY_POLICY.rules;
    for (var i = rules.length - 1; i >= 0; i--) {
      if (ownedRules.indexOf(rules[i]) >= 0) rules.splice(i, 1);
    }
    if (enabled) {
      for (var j = ownedRules.length - 1; j >= 0; j--) rules.unshift(ownedRules[j]);
    }
    return rules;
  }

  function applyBrowserUdpPolicy(rules, mode) {
    if (mode !== 'off' && mode !== 'reject') throw new Error('Invalid SCKI browser UDP policy');
    if (!Array.isArray(rules)) throw new Error('SCKI rules must be an array');
    var ownedRules = BROWSER_UDP_PRIVACY_POLICY.rules;
    for (var i = rules.length - 1; i >= 0; i--) {
      if (ownedRules.indexOf(rules[i]) >= 0) rules.splice(i, 1);
    }
    if (mode === 'reject') {
      // Explicit local safety choice overrides all routing, including DIRECT
      // policy groups, QUIC service exceptions and local ZeroTier routing.
      for (var j = ownedRules.length - 1; j >= 0; j--) rules.unshift(ownedRules[j]);
    }
    return rules;
  }

  function applyAiHongKongPolicy(config, mode, hongKongNodes, aiGroupName) {
    if (mode !== 'allow' && mode !== 'exclude') throw new Error('Invalid SCKI AI Hong Kong policy');
    if (mode === 'allow') return config;
    var groups = config['proxy-groups'];
    var byName = Object.create(null);
    var excluded = Object.create(null);
    var seen = Object.create(null);
    var candidates = [];
    for (var h = 0; h < hongKongNodes.length; h++) excluded[hongKongNodes[h]] = true;
    // Flag-only names are unambiguous for this local AI policy. Do not alter
    // the shared classifier or any other group's membership to recognize them.
    for (var p = 0; p < config.proxies.length; p++) {
      var proxyName = config.proxies[p].name;
      if (proxyName.indexOf('🇭🇰') >= 0) excluded[proxyName] = true;
    }
    for (var g = 0; g < groups.length; g++) byName[groups[g].name] = groups[g];
    var ai = byName[aiGroupName];
    function append(name) {
      if (name !== 'DIRECT' && !excluded[name] && !seen[name]) {
        seen[name] = true;
        candidates.push(name);
      }
    }
    function collectLeaves(name, result) {
      var group = byName[name];
      if (!group) {
        result.push(name);
        return;
      }
      for (var n = 0; n < group.proxies.length; n++) collectLeaves(group.proxies[n], result);
    }
    // Keep safe selectors intact, including the global selector. For a group
    // containing excluded nodes, keep only its eligible leaf choices.
    for (var i = 0; i < ai.proxies.length; i++) {
      var name = ai.proxies[i];
      var nodes = [];
      collectLeaves(name, nodes);
      if (nodes.some(function(node) { return !!excluded[node]; })) {
        for (var n = 0; n < nodes.length; n++) append(nodes[n]);
      } else {
        append(name);
      }
    }
    ai.proxies = candidates.length ? candidates : ['REJECT'];
    return config;
  }

  return { validate: validate, resolveCompatibleOptions: resolveCompatibleOptions, applyHealthCheckProfile: applyHealthCheckProfile, applyQuicPolicy: applyQuicPolicy, requireZeroTierPlanetProxyTarget: requireZeroTierPlanetProxyTarget, applyZeroTierPlanetProxy: applyZeroTierPlanetProxy, applyBrowserUdpPolicy: applyBrowserUdpPolicy, applyAiHongKongPolicy: applyAiHongKongPolicy, applyNodeIpVersionPolicy: applyNodeIpVersionPolicy, applyBusinessGroupToggles: applyBusinessGroupToggles, prepareCustomProxies: prepareCustomProxies, installCustomProxies: installCustomProxies };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = SckiTrafficOptions;
// <<< SCKI TRAFFIC OPTIONS: END

// >>> SCKI CLASH PARTY ZEROTIER: BEGIN — generated from tools/runtime/clash-party-zerotier.js.
// Clash Party device selector v1.0.0. Rule data is owned by routing-graph.js.
var SckiClashPartyZeroTier = (function() {
  // >>> SCKI CLASH PARTY ZEROTIER POLICY: BEGIN
  var POLICY = {"groupName":"🛰️ ZeroTier 根节点","disabledChoice":"PASS","targetGroup":"🇺🇸 美国节点","rules":["AND,((NETWORK,UDP),(DST-PORT,9993),(IP-CIDR,103.195.103.66/32,no-resolve)),🛰️ ZeroTier 根节点","AND,((NETWORK,UDP),(DST-PORT,9993),(IP-CIDR,79.127.159.187/32,no-resolve)),🛰️ ZeroTier 根节点","AND,((NETWORK,UDP),(DST-PORT,9993),(IP-CIDR,84.17.53.155/32,no-resolve)),🛰️ ZeroTier 根节点","AND,((NETWORK,UDP),(DST-PORT,9993),(IP-CIDR,185.152.67.145/32,no-resolve)),🛰️ ZeroTier 根节点"]};
  // <<< SCKI CLASH PARTY ZEROTIER POLICY: END

  function apply(config, initiallyEnabled) {
    if (typeof initiallyEnabled !== 'boolean') throw new Error('Invalid SCKI ZeroTier planet proxy option');
    var groups = config['proxy-groups'];
    if (!Array.isArray(groups) || !Array.isArray(config.rules)) throw new Error('SCKI ZeroTier selector requires generated groups and rules');
    var hasTarget = groups.some(function(group) { return group && group.name === POLICY.targetGroup; });
    SckiTrafficOptions.requireZeroTierPlanetProxyTarget(initiallyEnabled, hasTarget ? [POLICY.targetGroup] : []);
    var choices = hasTarget ? (initiallyEnabled ? [POLICY.targetGroup, POLICY.disabledChoice] : [POLICY.disabledChoice, POLICY.targetGroup]) : [POLICY.disabledChoice];

    // Rebuild only our group/rules. Native store-selected restores an explicit
    // device choice after reload/restart; never trust subscription fields as state.
    config['proxy-groups'] = groups.filter(function(group) { return group.name !== POLICY.groupName; });
    config['proxy-groups'].push({ name: POLICY.groupName, type: 'select', proxies: choices });
    SckiTrafficOptions.applyZeroTierPlanetProxy(config.rules, false, []);
    for (var i = config.rules.length - 1; i >= 0; i--) {
      if (POLICY.rules.indexOf(config.rules[i]) >= 0) config.rules.splice(i, 1);
    }
    for (var j = POLICY.rules.length - 1; j >= 0; j--) config.rules.unshift(POLICY.rules[j]);
    return config;
  }

  return { groupName: POLICY.groupName, apply: apply };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = SckiClashPartyZeroTier;
// <<< SCKI CLASH PARTY ZEROTIER: END

// >>> SCKI SUBSCRIPTION NODE FILTER: BEGIN — generated from tools/runtime/subscription-node-filter.js; edit runtime then synchronize.
// Shared browser-safe runtime. Embedded verbatim in the three JS overwrite adapters.
var SckiSubscriptionNodeFilter = (function() {
  'use strict'

  var INFO_TEXT = ['导航网址', '距离下次重置', '剩余流量', '套餐到期', '网址导航', '官网', '订阅', '到期', '剩余', '重置', '免费', '试用', '应急', '已用流量', '到期时间', '下次重置']
  var INFO_RE = /\b(?:USE|USED|TOTAL|EXPIRE|EMAIL|Panel|Channel|Author|Sign|Login|Register|Help|FAQ)\b/i
  var DIALER_BUILTIN = ['DIRECT', 'REJECT', 'REJECT-DROP', 'PASS', 'COMPATIBLE']
  var RESERVED_BUILTIN = DIALER_BUILTIN.concat(['GLOBAL', 'PASS-RULE'])
  var NUMBER = '(?:[0-9]+(?:\\.[0-9]+)?)'
  var LEFT = '(^|[\\s|/\\(\\)\\[\\]{}【】（）,，;；:_·｜])'
  var RIGHT = '(?=$|[\\s|/\\(\\)\\[\\]{}【】（）,，;；:_·｜])'
  // The delimiter excludes dots and hyphens so IPs, ports and negative values cannot look like rates.
  var RATE_RE = new RegExp(LEFT + '(?:[xX×]\\s*(' + NUMBER + ')|(' + NUMBER + ')\\s*[xX×倍]|倍率\\s*(' + NUMBER + '))' + RIGHT, 'g')
  var UNKNOWN_RATE_RE = new RegExp(LEFT + '(?:[xX×]\\s*(?:\\?|未知|unknown|nan|∞)|\\?\\s*[xX×倍]|倍率\\s*(?:\\?|未知|unknown|nan|∞))' + RIGHT, 'i')

  function isInfoNode(name) {
    if (typeof name !== 'string') return false
    for (var i = 0; i < INFO_TEXT.length; i++) if (name.indexOf(INFO_TEXT[i]) !== -1) return true
    return INFO_RE.test(name)
  }

  // Keep named direct outbounds for interface/dialer settings, but never auto-select them as remote nodes.
  function isSelectableProxy(proxy) {
    var type = proxy.type.toLowerCase()
    return type !== 'direct' && type !== 'reject'
  }

  function multiplier(name) {
    if (UNKNOWN_RATE_RE.test(name)) return null
    RATE_RE.lastIndex = 0
    var values = []
    var match
    while ((match = RATE_RE.exec(name)) !== null) {
      var value = Number(match[2] || match[3] || match[4])
      if (!Number.isFinite(value) || value <= 0) return null
      values.push(value)
    }
    if (!values.length) return null
    for (var i = 1; i < values.length; i++) if (values[i] !== values[0]) return null
    return values[0]
  }

  function canonical(value, stack, depth) {
    if (depth > 32) throw new Error('invalid-node-shape')
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return JSON.stringify(value)
    if (typeof value === 'number' && Number.isFinite(value)) return JSON.stringify(value)
    if (!value || typeof value !== 'object' || stack.indexOf(value) !== -1) throw new Error('invalid-node-shape')
    stack.push(value)
    var result
    if (Array.isArray(value)) {
      result = '[' + value.map(function(item) { return canonical(item, stack, depth + 1) }).join(',') + ']'
    } else {
      if (Object.prototype.toString.call(value) !== '[object Object]') throw new Error('invalid-node-shape')
      var keys = Object.keys(value).sort()
      result = '{' + keys.map(function(key) { return JSON.stringify(key) + ':' + canonical(value[key], stack, depth + 1) }).join(',') + '}'
    }
    stack.pop()
    return result
  }

  function preflight(config, reservedNames, maxMultiplier) {
    try {
      var providers = config['proxy-providers']
      var providerNames = []
      var inlineNodes = []
      if (providers !== undefined && providers !== null) {
        if (Object.prototype.toString.call(providers) !== '[object Object]') return { ok: false, reason: 'provider-input' }
        providerNames = Object.keys(providers)
        for (var pi = 0; pi < providerNames.length; pi++) {
          var provider = providers[providerNames[pi]]
          // Flatten only literal payloads. Filters, overrides and remote refresh semantics require a separate adapter.
          if (!provider || Object.prototype.toString.call(provider) !== '[object Object]' ||
              provider.type !== 'inline' || !Array.isArray(provider.payload) ||
              Object.keys(provider).some(function(key) { return key !== 'type' && key !== 'payload' })) {
            return { ok: false, reason: 'provider-input' }
          }
          for (var pn = 0; pn < provider.payload.length; pn++) inlineNodes.push(provider.payload[pn])
        }
      }
      if (maxMultiplier !== null && (typeof maxMultiplier !== 'number' || !Number.isFinite(maxMultiplier) || maxMultiplier <= 0)) {
        return { ok: false, reason: 'invalid-multiplier-limit' }
      }
      var explicit = config.proxies
      if (explicit === undefined && providerNames.length) explicit = []
      if (!Array.isArray(explicit)) return { ok: false, reason: 'no-explicit-nodes' }
      var source = explicit.concat(inlineNodes)
      var reserved = Object.create(null)
      RESERVED_BUILTIN.concat(reservedNames).forEach(function(name) { reserved[name] = true })
      var seen = Object.create(null)
      var unique = []
      var duplicates = 0
      for (var i = 0; i < source.length; i++) {
        var proxy = source[i]
        if (!proxy || Object.prototype.toString.call(proxy) !== '[object Object]' ||
            typeof proxy.name !== 'string' || !proxy.name.trim() ||
            typeof proxy.type !== 'string' || !proxy.type.trim() ||
            (proxy.flow !== undefined && typeof proxy.flow !== 'string')) return { ok: false, reason: 'invalid-node-shape' }
        if (reserved[proxy.name]) return { ok: false, reason: 'reserved-name' }
        var fingerprint = canonical(proxy, [], 0)
        if (Object.prototype.hasOwnProperty.call(seen, proxy.name)) {
          if (seen[proxy.name] !== fingerprint) return { ok: false, reason: 'duplicate-name-conflict' }
          duplicates++
          continue
        }
        seen[proxy.name] = fingerprint
        // Payloads can be shared with another provider or a YAML alias; subsequent fingerprint injection owns this copy.
        unique.push(i < explicit.length ? proxy : JSON.parse(fingerprint))
      }
      var limit = maxMultiplier
      var kept = []
      var removedInfo = 0
      var removedRate = 0
      for (var j = 0; j < unique.length; j++) {
        var item = unique[j]
        if (isInfoNode(item.name)) { removedInfo++; continue }
        var rate = limit === null ? null : multiplier(item.name)
        if (rate !== null && rate > limit) { removedRate++; continue }
        kept.push(item)
      }
      var keptNames = Object.create(null)
      kept.forEach(function(item) { keptNames[item.name] = true })
      DIALER_BUILTIN.forEach(function(name) { keptNames[name] = true })
      var dialerTargets = Object.create(null)
      for (var k = 0; k < kept.length; k++) {
        var dialer = kept[k]['dialer-proxy']
        if (dialer !== undefined && (typeof dialer !== 'string' || !keptNames[dialer])) return { ok: false, reason: 'dialer-dependency' }
        if (dialer !== undefined) dialerTargets[kept[k].name] = dialer
      }
      // Each node is marked once; iterative traversal avoids recursion limits on large subscriptions.
      var dialerState = Object.create(null)
      for (var n = 0; n < kept.length; n++) {
        var cursor = kept[n].name
        var path = []
        while (cursor && dialerState[cursor] !== 2) {
          if (dialerState[cursor] === 1) return { ok: false, reason: 'dialer-cycle' }
          dialerState[cursor] = 1
          path.push(cursor)
          cursor = dialerTargets[cursor]
        }
        for (var p = 0; p < path.length; p++) dialerState[path[p]] = 2
      }
      return { ok: true, proxies: kept, duplicates: duplicates, removedInfo: removedInfo, removedRate: removedRate,
        sourceCount: source.length, flattenedProviders: providerNames.length, flattenedNodes: inlineNodes.length }
    } catch (_) {
      return { ok: false, reason: 'invalid-node-shape' }
    }
  }

  return { isInfoNode: isInfoNode, isSelectableProxy: isSelectableProxy, multiplier: multiplier, preflight: preflight }
})()
// <<< SCKI SUBSCRIPTION NODE FILTER: END

// ================================================================
//  模块 A：节点过滤 / 家宽识别
// ================================================================

function isInfoNode(name) {
  return SckiSubscriptionNodeFilter.isInfoNode(name)
}

const RESIDENTIAL_PATTERNS = [
  /家宽|家庭宽带|家庭住宅|住宅宽带|住宅|宽带/,
  /\bresi(?:dential)?\b/i,
  /\bhome(?:\s|-|_)?ip\b/i,
  /\bhome(?:\s|-|_)?broadband\b/i,
  /\bhome\b/i,
  /\bbroadband\b/i,
  /\bisp\b/i,
  // v5.4.4 FEAT#143: IEPL/IPLC 专线节点纳入家宽组——专线质量与家宽同级
  /\biplc\b/i,
  /\biepl\b/i,
  /专线/,
]

function isResidentialNode(name) {
  const s = String(name || '')
  return RESIDENTIAL_PATTERNS.some(re => re.test(s))
}

// ================================================================
//  模块 B：国家/地区分类数据库（v4.5.1 修复 CN 区域）
// ================================================================

const REGION_DB = [
  // v5.2.6 FIX#24-P0: 补齐 ISO alpha-3 代码（TWN/JPN/KOR/SGP/USA/CHN/HKG），
  //   避免 "TWN 01"、"JPN 01"、"KOR 01"、"SGP 01" 命名的节点被归为 UNCLASSIFIED
  //   进而触发 apacNodes / c.ALL fallback，把 HK 等节点塞入 🇹🇼 台湾节点 / 🇯🇵 日韩节点
  { id: 'HK', kw: ['香港', 'hong kong', 'hongkong', 'hkg', '港'], iso: ['HK'] },
  { id: 'TW', kw: ['台湾', '台北', '台中', '高雄', '新北', '桃园', 'taiwan', 'taipei', 'taichung', 'kaohsiung', 'tpe', 'twn'], iso: ['TW'] },
  { id: 'CN', kw: ['中国', '大陆', '国内', '中国大陆', 'china', 'mainland', '回国节点', '回国专线', '回国线路', '回国加速', '回国服务', '直连国内', '国内直连', '中转国内', '落地国内', '北京', '上海', '广州', '深圳', 'beijing', 'shanghai', 'guangzhou', 'shenzhen', '成都', '重庆', '杭州', '南京', '武汉', '天津', '苏州', '西安', '长沙', 'chengdu', 'chongqing', 'hangzhou', 'nanjing', 'wuhan', 'tianjin', 'suzhou', 'xian', 'changsha', '沈阳', '青岛', '郑州', '大连', '东莞', '宁波', '厦门', '济南', '无锡', '合肥', '昆明', '福州', '哈尔滨', '佛山', '长春', '石家庄', '太原', '南宁', '贵阳', '乌鲁木齐', '兰州', '海口', '银川', '西宁', '拉萨', '呼和浩特', '电信', '联通', '移动', '铁通', 'chinatelecom', 'chinaunicom', 'chinamobile', 'chn', 'pek', 'pkx', 'pvg', 'szx', 'ctu', 'ckg', 'hgh', 'nkg', 'wuh', 'tsn', 'syx', 'xiy', 'csx', 'kmg', 'hak', 'dlc', 'tao', 'she', 'hrb', 'cgo'], iso: ['CN'] },
  { id: 'JP', kw: ['日本', '东京', '大阪', '横滨', '名古屋', '福冈', '札幌', '京都', '神户', '千叶', '埼玉', '仙台', '广岛', '冲绳', '那霸', 'japan', 'tokyo', 'osaka', 'yokohama', 'nagoya', 'fukuoka', 'sapporo', 'kyoto', 'kobe', 'chiba', 'sendai', 'hiroshima', 'okinawa', 'naha', 'jpn', 'nrt', 'hnd', 'kix', 'ngo', 'fuk', 'cts', 'oka'], iso: ['JP'] },
  { id: 'KR', kw: ['韩国', '首尔', '釜山', '仁川', '大田', '大邱', '光州', '济州', 'korea', 'seoul', 'busan', 'incheon', 'daejeon', 'daegu', 'gwangju', 'jeju', 'kor', 'icn', 'gmp', 'pus'], iso: ['KR'] },
  { id: 'SG', kw: ['新加坡', 'singapore', 'sgp', 'sin'], iso: ['SG'] },
  { id: 'US', kw: ['美国', 'united states', 'america', 'usa', '洛杉矶', 'los angeles', '圣何塞', 'san jose', '旧金山', '三藩市', 'san francisco', '西雅图', 'seattle', '纽约', 'new york', '芝加哥', 'chicago', '达拉斯', 'dallas', '丹佛', 'denver', '凤凰城', 'phoenix', '亚特兰大', 'atlanta', '迈阿密', 'miami', '波士顿', 'boston', '华盛顿', 'washington', '费城', 'philadelphia', '休斯顿', 'houston', '圣地亚哥', 'san diego', '拉斯维加斯', 'las vegas', '波特兰', 'portland', '硅谷', 'silicon valley', '弗吉尼亚', 'virginia', '夏洛特', 'charlotte', '奥斯汀', 'austin', '纳什维尔', 'nashville', '盐湖城', 'salt lake', '明尼阿波利斯', 'minneapolis', '圣路易斯', 'st louis', '堪萨斯', 'kansas city', '底特律', 'detroit', '匹兹堡', 'pittsburgh', '克利夫兰', 'cleveland', '檀香山', 'honolulu', '安克雷奇', 'anchorage', 'lax', 'sjc', 'sfo', 'sea', 'jfk', 'ewr', 'ord', 'dfw', 'iad', 'atl', 'mia', 'bos', 'den', 'phx', 'iah', 'msp', 'dtw', 'phl', 'san', 'las', 'slc', 'pdx', 'clt', 'hnl', 'anc'], iso: ['US'] },
  { id: 'EU', kw: ['欧洲', 'europe', '英国', 'united kingdom', 'england', 'britain', 'london', '伦敦', 'manchester', '曼彻斯特', 'birmingham', 'glasgow', 'edinburgh', 'liverpool', 'leeds', 'bristol', 'lhr', 'lgw', 'man', 'edi', '爱尔兰', 'ireland', 'dublin', '都柏林', '法国', 'france', 'paris', '巴黎', 'marseille', '马赛', 'lyon', '里昂', 'nice', 'toulouse', 'cdg', 'ory', '德国', 'germany', 'frankfurt', '法兰克福', 'berlin', '柏林', 'munich', '慕尼黑', 'hamburg', '汉堡', 'dusseldorf', 'cologne', 'fra', 'muc', 'ber', '荷兰', 'netherlands', 'holland', 'amsterdam', '阿姆斯特丹', 'rotterdam', 'ams', '比利时', 'belgium', 'brussels', '布鲁塞尔', '卢森堡', 'luxembourg', '瑞士', 'switzerland', 'zurich', '苏黎世', 'geneva', '日内瓦', 'bern', 'zrh', '奥地利', 'austria', 'vienna', '维也纳', 'vie', '列支敦士登', 'liechtenstein', '摩纳哥', 'monaco', '丹麦', 'denmark', 'copenhagen', '哥本哈根', '冰岛', 'iceland', 'reykjavik', '挪威', 'norway', 'oslo', '奥斯陆', '瑞典', 'sweden', 'stockholm', '斯德哥尔摩', '芬兰', 'finland', 'helsinki', '赫尔辛基', '爱沙尼亚', 'estonia', 'tallinn', '塔林', '拉脱维亚', 'latvia', 'riga', '里加', '立陶宛', 'lithuania', 'vilnius', '维尔纽斯', '意大利', 'italy', 'rome', '罗马', 'milan', '米兰', 'naples', 'florence', 'fco', 'mxp', '西班牙', 'spain', 'madrid', '马德里', 'barcelona', '巴塞罗那', 'mad', 'bcn', '葡萄牙', 'portugal', 'lisbon', '里斯本', '希腊', 'greece', 'athens', '雅典', '马耳他', 'malta', '安道尔', 'andorra', '圣马力诺', 'san marino', '波兰', 'poland', 'warsaw', '华沙', 'krakow', 'waw', '捷克', 'czech', 'prague', '布拉格', '斯洛伐克', 'slovakia', 'bratislava', '匈牙利', 'hungary', 'budapest', '布达佩斯', '罗马尼亚', 'romania', 'bucharest', '布加勒斯特', '保加利亚', 'bulgaria', 'sofia', '索菲亚', '俄罗斯', 'russia', 'moscow', '莫斯科', 'svo', 'dme', '乌克兰', 'ukraine', 'kiev', 'kyiv', '基辅', '白俄罗斯', 'belarus', 'minsk', '明斯克', '摩尔多瓦', 'moldova', 'chisinau', '塞尔维亚', 'serbia', 'belgrade', '贝尔格莱德', '黑山', 'montenegro', '克罗地亚', 'croatia', 'zagreb', '斯洛文尼亚', 'slovenia', 'ljubljana', '波黑', 'bosnia', 'herzegovina', 'sarajevo', '马其顿', 'macedonia', 'skopje', '阿尔巴尼亚', 'albania', 'tirana', '科索沃', 'kosovo', 'pristina', '塞浦路斯', 'cyprus', 'nicosia', '格鲁吉亚', 'georgia', 'tbilisi', '第比利斯'], iso: ['GB', 'UK', 'IE', 'FR', 'DE', 'NL', 'LU', 'CH', 'DK', 'SE', 'FI', 'EE', 'LV', 'LT', 'ES', 'PT', 'GR', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'RU', 'UA', 'MD', 'RS', 'HR', 'SI', 'MK', 'XK', 'CY', 'GE', 'EU'] },
  { id: 'AM', kw: ['美洲', 'americas', '拉丁美洲', 'latin america', '南美', 'south america', '中美洲', 'central america', '加勒比', 'caribbean', '加拿大', 'canada', 'toronto', '多伦多', 'vancouver', '温哥华', 'montreal', '蒙特利尔', 'ottawa', '渥太华', 'calgary', '卡尔加里', 'edmonton', 'winnipeg', 'yyz', 'yvr', 'yul', '墨西哥', 'mexico', 'mexico city', '墨西哥城', 'cancun', '坎昆', 'guadalajara', 'monterrey', 'mex', '危地马拉', 'guatemala', '伯利兹', 'belize', '萨尔瓦多', 'el salvador', '洪都拉斯', 'honduras', '尼加拉瓜', 'nicaragua', '哥斯达黎加', 'costa rica', '巴拿马', 'panama', '古巴', 'cuba', '牙买加', 'jamaica', '多米尼加', 'dominican republic', '波多黎各', 'puerto rico', '巴哈马', 'bahamas', '巴巴多斯', 'barbados', '特立尼达', 'trinidad', '海地', 'haiti', '巴西', 'brazil', 'sao paulo', '圣保罗', 'rio de janeiro', '里约热内卢', 'gru', 'gig', '阿根廷', 'argentina', 'buenos aires', '布宜诺斯艾利斯', 'eze', '智利', 'chile', 'santiago', '秘鲁', 'peru', 'lima', '利马', '哥伦比亚', 'colombia', 'bogota', '波哥大', 'medellin', '委内瑞拉', 'venezuela', '厄瓜多尔', 'ecuador', '玻利维亚', 'bolivia', '巴拉圭', 'paraguay', '乌拉圭', 'uruguay', 'montevideo', '圭亚那', 'guyana', '苏里南', 'suriname'], iso: ['CA', 'MX', 'GT', 'BZ', 'SV', 'HN', 'NI', 'CR', 'PA', 'CU', 'JM', 'PR', 'BS', 'BB', 'TT', 'HT', 'BR', 'AR', 'CL', 'PE', 'CO', 'VE', 'EC', 'BO', 'PY', 'UY', 'GY', 'SR'] },
  { id: 'AF', kw: ['非洲', 'africa', '埃及', 'egypt', 'cairo', '开罗', 'cai', '苏丹', 'sudan', '南苏丹', 'south sudan', '利比亚', 'libya', '突尼斯', 'tunisia', '阿尔及利亚', 'algeria', '摩洛哥', 'morocco', 'casablanca', '埃塞俄比亚', 'ethiopia', '索马里', 'somalia', '肯尼亚', 'kenya', 'nairobi', 'nbo', '坦桑尼亚', 'tanzania', '乌干达', 'uganda', '卢旺达', 'rwanda', '布隆迪', 'burundi', '厄立特里亚', 'eritrea', '吉布提', 'djibouti', '马达加斯加', 'madagascar', '毛里求斯', 'mauritius', '莫桑比克', 'mozambique', '塞舌尔', 'seychelles', '赞比亚', 'zambia', '津巴布韦', 'zimbabwe', '马拉维', 'malawi', '喀麦隆', 'cameroon', '刚果', 'congo', '安哥拉', 'angola', '加蓬', 'gabon', '乍得', 'chad', '中非', 'central african', '赤道几内亚', 'equatorial guinea', '南非', 'south africa', 'johannesburg', '约翰内斯堡', 'cape town', '开普敦', 'pretoria', 'jnb', 'cpt', '纳米比亚', 'namibia', '博茨瓦纳', 'botswana', '莱索托', 'lesotho', '斯威士兰', 'eswatini', 'swaziland', '尼日利亚', 'nigeria', 'lagos', 'abuja', '加纳', 'ghana', 'accra', '塞内加尔', 'senegal', 'dakar', '马里', 'mali', '布基纳法索', 'burkina faso', '几内亚', 'guinea', '科特迪瓦', 'ivory coast', "cote d'ivoire", '塞拉利昂', 'sierra leone', '利比里亚', 'liberia', '多哥', 'togo', '贝宁', 'benin', '尼日尔', 'niger', '毛里塔尼亚', 'mauritania', '冈比亚', 'gambia', '佛得角', 'cape verde'], iso: ['EG', 'SD', 'SS', 'LY', 'TN', 'DZ', 'ET', 'KE', 'TZ', 'UG', 'RW', 'MG', 'MU', 'MZ', 'ZM', 'ZW', 'MW', 'CM', 'CD', 'CG', 'AO', 'GA', 'TD', 'ZA', 'BW', 'LS', 'SZ', 'NG', 'GH', 'SN', 'ML', 'BF', 'GN', 'CI', 'SL', 'LR', 'TG', 'BJ', 'NE', 'MR', 'GM', 'CV'] },
  { id: 'APAC_OTHER', kw: ['马来','亚太', 'apac', 'asia pacific', 'asia', '亚洲', '大洋洲', 'oceania', 'iplc', 'iepl', '专线', '低延迟', 'cn2', 'gia', '马来西亚', 'malaysia', 'kuala lumpur', '吉隆坡', 'kul', '印度尼西亚', '印尼', 'indonesia', 'jakarta', '雅加达', '泰国', 'thailand', 'bangkok', '曼谷', 'bkk', '越南', 'vietnam', 'hanoi', '河内', 'ho chi minh', '胡志明', 'saigon', 'sgn', 'han', '菲律宾', 'philippines', 'manila', '马尼拉', 'mnl', '柬埔寨', 'cambodia', 'phnom penh', '金边', '缅甸', 'myanmar', 'yangon', '老挝', 'laos', 'vientiane', '文莱', 'brunei', '东帝汶', 'timor-leste', '印度', 'india', 'mumbai', '孟买', 'delhi', '新德里', 'bangalore', '班加罗尔', 'chennai', 'hyderabad', 'kolkata', 'bom', 'del', 'blr', '巴基斯坦', 'pakistan', 'karachi', 'islamabad', '孟加拉', 'bangladesh', 'dhaka', '斯里兰卡', 'sri lanka', 'colombo', '尼泊尔', 'nepal', 'kathmandu', '马尔代夫', 'maldives', '不丹', 'bhutan', '阿富汗', 'afghanistan', '土耳其', 'turkey', 'turkiye', 'istanbul', '伊斯坦布尔', 'ankara', 'ist', '以色列', 'israel', 'tel aviv', 'tlv', '沙特', 'saudi', 'riyadh', '阿联酋', 'uae', 'emirates', 'dubai', '迪拜', 'abu dhabi', 'dxb', 'auh', '卡塔尔', 'qatar', 'doha', 'doh', '科威特', 'kuwait', '巴林', 'bahrain', '阿曼', 'oman', 'muscat', '伊拉克', 'iraq', 'baghdad', '伊朗', 'iran', 'tehran', '约旦', 'jordan', 'amman', '黎巴嫩', 'lebanon', 'beirut', '叙利亚', 'syria', '也门', 'yemen', '巴勒斯坦', 'palestine', '亚美尼亚', 'armenia', 'yerevan', '阿塞拜疆', 'azerbaijan', 'baku', '哈萨克斯坦', 'kazakhstan', 'almaty', 'astana', '乌兹别克斯坦', 'uzbekistan', 'tashkent', '吉尔吉斯斯坦', 'kyrgyzstan', '土库曼斯坦', 'turkmenistan', '塔吉克斯坦', 'tajikistan', '澳门', 'macau', 'macao', '蒙古', 'mongolia', 'ulaanbaatar', '澳大利亚', 'australia', 'sydney', '悉尼', 'melbourne', '墨尔本', 'brisbane', 'perth', 'adelaide', 'syd', 'mel', '新西兰', 'new zealand', 'auckland', '奥克兰', 'wellington', 'akl', '斐济', 'fiji', '巴布亚新几内亚', 'papua new guinea', '关岛', 'guam', '新喀里多尼亚', 'new caledonia'], iso: ['IN','IND','MY','ID', 'TH', 'VN', 'PH', 'KH', 'MM', 'BN', 'TL', 'PK', 'BD', 'LK', 'NP', 'MV', 'BT', 'AF', 'TR', 'IL', 'AE', 'QA', 'KW', 'BH', 'OM', 'IQ', 'IR', 'JO', 'LB', 'SY', 'YE', 'PS', 'AZ', 'KZ', 'UZ', 'KG', 'TM', 'TJ', 'MO', 'MN', 'AU', 'NZ', 'FJ', 'PG', 'GU', 'NC', 'PF'] },
]

// ================================================================
//  模块 C：单次分类引擎
// ================================================================

const _regexCache = new Map()
function _getWordBoundaryRegex(keyword, caseSensitive) {
  const key = (caseSensitive ? 'S:' : 'I:') + keyword
  if (_regexCache.has(key)) return _regexCache.get(key)
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const flags = caseSensitive ? '' : 'i'
  const re = new RegExp('(^|[^a-zA-Z])' + escaped + '([^a-zA-Z]|$)', flags)
  _regexCache.set(key, re)
  return re
}
// ISO alpha-2 在机场节点中常被写成 hk01 / us-05。不能直接让全部 ISO
// 忽略大小写：US、IN 等会误命中普通英文词。仅在紧随编号时放开大小写，
// 并继续沿用“非英文字母”为边界的跨平台约定。
function _getNumberedIsoRegex(keyword) {
  const key = 'N:' + keyword
  if (_regexCache.has(key)) return _regexCache.get(key)
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp('(^|[^a-zA-Z])' + escaped + '(?=[^a-zA-Z]*[0-9])', 'i')
  _regexCache.set(key, re)
  return re
}
const _CHINESE_RE = /[\u4e00-\u9fa5]/
function _isChinese(str) { return _CHINESE_RE.test(str) }

const _compiledRegions = REGION_DB.map(function(region) {
  var matchers = []
  for (var i = 0; i < region.iso.length; i++) {
    matchers.push({ type: 'iso', regex: _getWordBoundaryRegex(region.iso[i], true) })
    matchers.push({ type: 'iso-numbered', regex: _getNumberedIsoRegex(region.iso[i]) })
  }
  for (var j = 0; j < region.kw.length; j++) {
    var kw = region.kw[j]
    if (_isChinese(kw)) { matchers.push({ type: 'cn', text: kw }) }
    else { matchers.push({ type: 'en', regex: _getWordBoundaryRegex(kw, false) }) }
  }
  return { id: region.id, matchers: matchers }
})

// 运营商/线路营销词不表示节点落地地区。先从分类输入中剥离；仅当没有任何
// 地区信号命中时，才把只含此类标签的节点兜底归为 CN。
const _CN_CARRIER_LABEL_RE = /中国(?:电信|联通|移动|铁通)|电信|联通|移动|铁通|\bchina[\s_-]*(?:telecom|unicom|mobile)\b|\b(?:chinatelecom|chinaunicom|chinamobile)\b/i
function _stripCnCarrierLabels(name) {
  return name.replace(/中国(?:电信|联通|移动|铁通)|电信|联通|移动|铁通|\bchina[\s_-]*(?:telecom|unicom|mobile)\b|\b(?:chinatelecom|chinaunicom|chinamobile)\b/ig, ' ')
}

function classifyNode(name) {
  var originalName = String(name || '')
  if (!originalName) return null
  var nameStr = _stripCnCarrierLabels(originalName)
  for (var i = 0; i < _compiledRegions.length; i++) {
    var region = _compiledRegions[i]
    for (var j = 0; j < region.matchers.length; j++) {
      var m = region.matchers[j]
      if (m.type === 'cn') { if (nameStr.indexOf(m.text) !== -1) return region.id }
      else { if (m.regex.test(nameStr)) return region.id }
    }
  }
  if (_CN_CARRIER_LABEL_RE.test(originalName)) return 'CN'
  return 'OTHER'
}

function classifyAllNodes(proxies) {
  var result = {
    HK: [], TW: [], CN: [], JP: [], KR: [], SG: [], US: [], EU: [], AM: [], AF: [], APAC_OTHER: [], OTHER: [], ALL: [],
    HOME_HK: [], HOME_TW: [], HOME_CN: [], HOME_JP: [], HOME_KR: [], HOME_SG: [], HOME_US: [], HOME_EU: [], HOME_AM: [], HOME_AF: [], HOME_APAC_OTHER: [], HOME_OTHER: [], HOME_ALL: [],
  }
  for (var i = 0; i < proxies.length; i++) {
    var p = proxies[i]
    if (!p || typeof p !== 'object' || !p.name) continue
    if (!SckiSubscriptionNodeFilter.isSelectableProxy(p)) continue
    if (isInfoNode(p.name)) continue
    var name = String(p.name)
    var isHome = isResidentialNode(name)
    result.ALL.push(name)
    if (isHome) result.HOME_ALL.push(name)
    var region = classifyNode(name)
    if (region && result[region]) {
      result[region].push(name)
      if (isHome && result['HOME_' + region]) result['HOME_' + region].push(name)
    } else {
      result.OTHER.push(name)
      if (isHome) result.HOME_OTHER.push(name)
    }
  }
  return result
}

// ================================================================
//  模块 D：常量定义
// ================================================================

const SMART = {
  GLOBAL: '🌍 全球节点', GLOBAL_HOME: '🏡 全球家宽',
  HK: '🇭🇰 香港节点', HK_HOME: '🏡 香港家宽',
  TW: '🇹🇼 台湾节点', TW_HOME: '🏡 台湾家宽',
  SG: '🇸🇬 狮城节点', SG_HOME: '🏡 狮城家宽',
  JPKR: '🇯🇵 日韩节点', JPKR_HOME: '🏡 日韩家宽',
  APAC: '🌏 亚太节点', APAC_HOME: '🏡 亚太家宽',
  US: '🇺🇸 美国节点', US_HOME: '🏡 美国家宽',
  EU: '🇪🇺 欧洲节点', EU_HOME: '🏡 欧洲家宽',
  AMERICAS: '🌎 美洲节点', AMERICAS_HOME: '🏡 美洲家宽',
  AFRICA: '🌍 非洲节点', AFRICA_HOME: '🏡 非洲家宽',
  OTHER: '🌏 其他节点', OTHER_HOME: '🏡 其他家宽',
}

const BIZ = {
  AI: '🤖 AI 服务', CRYPTO: '💰 加密货币', PAYMENTS: '🏦 金融支付',
  IM: '💬 即时通讯', SOCIAL: '📱 社交媒体',
  WORK: '🧑‍💼 会议协作', CNMEDIA: '📺 国内流媒体',
  TOK: '🎵 TikTok',
  NFLX: '🎥 Netflix', DSNP: '🎬 Disney+', HBO: '📡 HBO/Max',
  HULU: '📺 Hulu', PRIME: '🎬 Prime Video',
  YT: '📹 YouTube', MUSIC: '🎵 音乐流媒体',
  STREAM_HK: '🇭🇰 香港流媒体', STREAM_TW: '🇹🇼 台湾流媒体',
  STREAM_JP: '🇯🇵 日韩流媒体', STREAM_EU: '🇪🇺 欧洲流媒体',
  STREAM_OTHER: '🌐 其他国外流媒体',
  GAME_CN: '🕹️ 国内游戏', GAME_INTL: '🎮 国外游戏',
  GOOGLE: '🔍 Google 服务',
  TOOLS: '🔧 工具与服务', MS: 'Ⓜ️ 微软服务', APPLE: '🍎 苹果服务',
  DOWNLOAD: '📥 下载更新', TRACKER: '🛰️ BT/PT Tracker',
  CN_SITE: '🏠 国内网站',
  GFW: '🚫 受限网站', INTL_SITE: '🌐 国外网站',
  FINAL: '🐟 漏网之鱼', AD: '🛑 广告拦截',
}


// BEGIN AUTO-GENERATED MIHOMO FUSED RULE-SETS
// Generated by tools/build-fused-rule-sets.js from rulesets/source/routing-graph.js.
const MIHOMO_FUSED_RULE_PROVIDERS = {"scki-fused-001-direct-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-001-direct-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-001-direct-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-001-direct-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-001-direct-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-001-direct-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-002-intl-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-002-intl-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-002-intl-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-003-payments-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-003-payments-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-003-payments-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-004-ai-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-004-ai-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-004-ai-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-005-cnmedia-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-005-cnmedia-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-005-cnmedia-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-006-cn-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-006-cn-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-006-cn-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-007-stream-jpkr-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-007-stream-jpkr-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-007-stream-jpkr-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-008-social-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-008-social-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-008-social-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-008-social-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-008-social-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-008-social-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-009-tiktok-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-009-tiktok-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-009-tiktok-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-009-tiktok-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-009-tiktok-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-009-tiktok-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-010-ad-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-010-ad-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-010-ad-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-010-ad-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-010-ad-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-010-ad-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-010-ad-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-010-ad-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-010-ad-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-011-tools-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-011-tools-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-011-tools-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-012-intl-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-012-intl-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-012-intl-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-013-ai-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-013-ai-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-013-ai-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-014-game-cn-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-014-game-cn-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-014-game-cn-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-015-microsoft-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-015-microsoft-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-015-microsoft-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-015-microsoft-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-015-microsoft-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-015-microsoft-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-016-ad-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-016-ad-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-016-ad-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-016-ad-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-016-ad-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-016-ad-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-016-ad-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-016-ad-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-016-ad-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-017-cn-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-017-cn-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-017-cn-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-018-direct-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-018-direct-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-018-direct-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-018-direct-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-018-direct-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-018-direct-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-019-work-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-019-work-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-019-work-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-020-crypto-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-020-crypto-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-020-crypto-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-021-gfw-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-021-gfw-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-021-gfw-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-022-youtube-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-022-youtube-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-022-youtube-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-023-ai-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-023-ai-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-023-ai-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-024-google-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-024-google-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-024-google-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-024-google-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-024-google-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-024-google-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-025-work-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-025-work-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-025-work-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-026-ai-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-026-ai-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-026-ai-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-026-ai-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-026-ai-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-026-ai-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-026-ai-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-026-ai-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-026-ai-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-027-intl-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-027-intl-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-027-intl-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-028-im-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-028-im-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-028-im-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-029-work-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-029-work-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-029-work-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-030-download-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-030-download-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-030-download-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-030-download-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-030-download-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-030-download-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-031-google-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-031-google-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-031-google-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-031-google-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-031-google-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-031-google-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-031-google-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-031-google-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-031-google-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-032-tools-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-032-tools-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-032-tools-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-033-ai-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-033-ai-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-033-ai-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-033-ai-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-033-ai-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-033-ai-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-033-ai-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-033-ai-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-033-ai-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-034-google-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-034-google-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-034-google-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-034-google-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-034-google-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-034-google-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-035-ai-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-035-ai-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-035-ai-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-035-ai-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-035-ai-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-035-ai-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-035-ai-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-035-ai-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-035-ai-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-036-crypto-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-036-crypto-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-036-crypto-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-036-crypto-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-036-crypto-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-036-crypto-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-037-payments-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-037-payments-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-037-payments-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-037-payments-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-037-payments-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-037-payments-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-038-microsoft-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-038-microsoft-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-038-microsoft-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-039-intl-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-039-intl-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-039-intl-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-040-direct-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-040-direct-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-040-direct-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-041-im-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-041-im-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-041-im-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-041-im-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-041-im-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-041-im-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-041-im-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-041-im-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-041-im-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-041-im-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-041-im-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-041-im-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-042-social-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-042-social-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-042-social-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-042-social-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-042-social-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-042-social-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-042-social-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-042-social-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-042-social-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-042-social-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-042-social-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-042-social-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-043-cn-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-043-cn-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-043-cn-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-044-social-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-044-social-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-044-social-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-045-work-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-045-work-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-045-work-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-045-work-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-045-work-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-045-work-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-045-work-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-045-work-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-045-work-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-046-direct-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-046-direct-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-046-direct-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-047-cnmedia-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-047-cnmedia-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-047-cnmedia-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-048-tiktok-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-048-tiktok-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-048-tiktok-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-050-netflix-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-050-netflix-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-050-netflix-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-050-netflix-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-050-netflix-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-050-netflix-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-051-disney-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-051-disney-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-051-disney-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-051-disney-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-051-disney-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-051-disney-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-052-hbo-max-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-052-hbo-max-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-052-hbo-max-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-052-hbo-max-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-052-hbo-max-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-052-hbo-max-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-053-hulu-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-053-hulu-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-053-hulu-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-053-hulu-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-053-hulu-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-053-hulu-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-054-prime-video-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-054-prime-video-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-054-prime-video-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-054-prime-video-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-054-prime-video-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-054-prime-video-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-055-intl-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-055-intl-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-055-intl-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-055-intl-site-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-055-intl-site-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-055-intl-site-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-055-intl-site-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-055-intl-site-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-055-intl-site-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-056-music-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-056-music-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-056-music-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-056-music-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-056-music-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-056-music-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-057-stream-hk-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-057-stream-hk-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-057-stream-hk-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-057-stream-hk-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-057-stream-hk-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-057-stream-hk-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-057-stream-hk-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-057-stream-hk-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-057-stream-hk-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-058-stream-tw-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-058-stream-tw-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-058-stream-tw-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-058-stream-tw-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-058-stream-tw-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-058-stream-tw-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-059-stream-jpkr-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-059-stream-jpkr-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-059-stream-jpkr-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-059-stream-jpkr-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-059-stream-jpkr-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-059-stream-jpkr-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-059-stream-jpkr-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-059-stream-jpkr-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-059-stream-jpkr-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-060-stream-eu-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-060-stream-eu-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-060-stream-eu-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-060-stream-eu-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-060-stream-eu-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-060-stream-eu-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-061-stream-other-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-061-stream-other-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-061-stream-other-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-061-stream-other-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-061-stream-other-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-061-stream-other-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-061-stream-other-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-061-stream-other-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-061-stream-other-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-062-tools-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-062-tools-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-062-tools-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-063-google-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-063-google-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-063-google-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-064-tools-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-064-tools-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-064-tools-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-064-tools-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-064-tools-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-064-tools-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-064-tools-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-064-tools-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-064-tools-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-065-microsoft-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-065-microsoft-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-065-microsoft-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-066-apple-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-066-apple-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-066-apple-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-066-apple-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-066-apple-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-066-apple-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-066-apple-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-066-apple-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-066-apple-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-067-download-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-067-download-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-067-download-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-067-download-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-067-download-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-067-download-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-067-download-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-067-download-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-067-download-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-068-tracker-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-068-tracker-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-068-tracker-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-068-tracker-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-068-tracker-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-068-tracker-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-068-tracker-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-068-tracker-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-068-tracker-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-069-gfw-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-069-gfw-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-069-gfw-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-069-gfw-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-069-gfw-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-069-gfw-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-069-gfw-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-069-gfw-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-069-gfw-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-070-game-cn-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-070-game-cn-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-070-game-cn-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-071-game-intl-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-071-game-intl-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-071-game-intl-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-071-game-intl-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-071-game-intl-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-071-game-intl-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-071-game-intl-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-071-game-intl-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-071-game-intl-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-072-intl-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-072-intl-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-072-intl-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-072-intl-site-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-072-intl-site-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-072-intl-site-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-072-intl-site-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-072-intl-site-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-072-intl-site-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-073-payments-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-073-payments-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-073-payments-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-074-cnmedia-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-074-cnmedia-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-074-cnmedia-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-074-cnmedia-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-074-cnmedia-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-074-cnmedia-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-074-cnmedia-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-074-cnmedia-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-074-cnmedia-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-075-cn-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-075-cn-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-075-cn-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-075-cn-site-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-075-cn-site-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-075-cn-site-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-076-direct-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-076-direct-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-076-direct-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-077-cn-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-077-cn-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-077-cn-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-077-cn-site-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-077-cn-site-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-077-cn-site-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-078-intl-site-domain":{"type":"http","behavior":"domain","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-078-intl-site-domain.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-078-intl-site-domain.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-078-intl-site-ipcidr":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-078-intl-site-ipcidr.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-078-intl-site-ipcidr.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-078-intl-site-ipcidr-no-resolve":{"type":"http","behavior":"ipcidr","format":"mrs","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-078-intl-site-ipcidr-no-resolve.mrs?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-078-intl-site-ipcidr-no-resolve.mrs","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-078-intl-site-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-078-intl-site-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-078-intl-site-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-079-im-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-079-im-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-079-im-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-080-netflix-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-080-netflix-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-080-netflix-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-081-social-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-081-social-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-081-social-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912},"scki-fused-082-google-residual":{"type":"http","behavior":"classical","format":"yaml","url":"https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-082-google-residual.yaml?scki=v6.0.35","path":"./ruleset/v6.0.35/scki-fused-082-google-residual.yaml","interval":86400,"proxy":"🚫 受限网站","size-limit":12582912}}
const MIHOMO_FUSED_RULES = ["RULE-SET,scki-fused-001-direct-domain,DIRECT","RULE-SET,scki-fused-001-direct-ipcidr-no-resolve,DIRECT,no-resolve","RULE-SET,scki-fused-002-intl-site-domain,🌐 国外网站","RULE-SET,scki-fused-003-payments-domain,🏦 金融支付","RULE-SET,scki-fused-004-ai-domain,🤖 AI 服务","RULE-SET,scki-fused-005-cnmedia-domain,📺 国内流媒体","RULE-SET,scki-fused-006-cn-site-domain,🏠 国内网站","RULE-SET,scki-fused-007-stream-jpkr-domain,🇯🇵 日韩流媒体","RULE-SET,scki-fused-008-social-domain,📱 社交媒体","RULE-SET,scki-fused-008-social-residual,📱 社交媒体","RULE-SET,scki-fused-009-tiktok-domain,🎵 TikTok","RULE-SET,scki-fused-009-tiktok-residual,🎵 TikTok","RULE-SET,scki-fused-010-ad-domain,🛑 广告拦截","RULE-SET,scki-fused-010-ad-ipcidr,🛑 广告拦截","RULE-SET,scki-fused-010-ad-residual,🛑 广告拦截","RULE-SET,scki-fused-011-tools-domain,🔧 工具与服务","RULE-SET,scki-fused-012-intl-site-domain,🌐 国外网站","RULE-SET,scki-fused-013-ai-domain,🤖 AI 服务","RULE-SET,scki-fused-014-game-cn-domain,🕹️ 国内游戏","RULE-SET,scki-fused-015-microsoft-domain,Ⓜ️ 微软服务","RULE-SET,scki-fused-015-microsoft-residual,Ⓜ️ 微软服务","RULE-SET,scki-fused-016-ad-domain,🛑 广告拦截","RULE-SET,scki-fused-016-ad-ipcidr,🛑 广告拦截","RULE-SET,scki-fused-016-ad-residual,🛑 广告拦截","RULE-SET,scki-fused-017-cn-site-domain,🏠 国内网站","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,youtube)),📹 YouTube","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,google)),🔍 Google 服务","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,microsoft)),Ⓜ️ 微软服务","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,apple)),🍎 苹果服务","AND,((DST-PORT,443),(NETWORK,UDP),(NOT,((GEOSITE,cn)))),REJECT","DST-PORT,7680,REJECT","RULE-SET,scki-fused-018-direct-domain,DIRECT","RULE-SET,scki-fused-018-direct-residual,DIRECT","RULE-SET,scki-fused-019-work-residual,🧑‍💼 会议协作","DST-PORT,26880,DIRECT","DST-PORT,6540,DIRECT","DST-PORT,33068,DIRECT","DST-PORT,123,DIRECT","DST-PORT,3478,DIRECT","DST-PORT,3479,DIRECT","DST-PORT,5349,DIRECT","DST-PORT,19302,DIRECT","DST-PORT,19305,DIRECT","DST-PORT,19307,DIRECT","RULE-SET,scki-fused-020-crypto-domain,💰 加密货币","RULE-SET,scki-fused-021-gfw-domain,🚫 受限网站","RULE-SET,scki-fused-022-youtube-domain,📹 YouTube","RULE-SET,scki-fused-023-ai-domain,🤖 AI 服务","RULE-SET,scki-fused-024-google-domain,🔍 Google 服务","RULE-SET,scki-fused-024-google-residual,🔍 Google 服务","RULE-SET,scki-fused-025-work-domain,🧑‍💼 会议协作","RULE-SET,scki-fused-026-ai-domain,🤖 AI 服务","RULE-SET,scki-fused-026-ai-ipcidr,🤖 AI 服务","RULE-SET,scki-fused-026-ai-residual,🤖 AI 服务","RULE-SET,scki-fused-027-intl-site-domain,🌐 国外网站","RULE-SET,scki-fused-028-im-domain,💬 即时通讯","RULE-SET,scki-fused-029-work-domain,🧑‍💼 会议协作","RULE-SET,scki-fused-030-download-domain,📥 下载更新","RULE-SET,scki-fused-030-download-residual,📥 下载更新","RULE-SET,scki-fused-031-google-domain,🔍 Google 服务","RULE-SET,scki-fused-031-google-ipcidr,🔍 Google 服务","RULE-SET,scki-fused-031-google-ipcidr-no-resolve,🔍 Google 服务,no-resolve","AND,((PROCESS-NAME,Code Helper),(DOMAIN,api.github.com)),🤖 AI 服务","AND,((PROCESS-NAME,Code Helper (Plugin)),(DOMAIN,api.github.com)),🤖 AI 服务","RULE-SET,scki-fused-032-tools-domain,🔧 工具与服务","RULE-SET,scki-fused-033-ai-domain,🤖 AI 服务","RULE-SET,scki-fused-033-ai-ipcidr-no-resolve,🤖 AI 服务,no-resolve","RULE-SET,scki-fused-033-ai-residual,🤖 AI 服务","RULE-SET,scki-fused-034-google-domain,🔍 Google 服务","RULE-SET,scki-fused-034-google-residual,🔍 Google 服务","RULE-SET,scki-fused-035-ai-domain,🤖 AI 服务","RULE-SET,scki-fused-035-ai-ipcidr-no-resolve,🤖 AI 服务,no-resolve","RULE-SET,scki-fused-035-ai-residual,🤖 AI 服务","RULE-SET,scki-fused-036-crypto-domain,💰 加密货币","RULE-SET,scki-fused-036-crypto-residual,💰 加密货币","RULE-SET,scki-fused-037-payments-domain,🏦 金融支付","RULE-SET,scki-fused-037-payments-residual,🏦 金融支付","RULE-SET,scki-fused-038-microsoft-domain,Ⓜ️ 微软服务","RULE-SET,scki-fused-039-intl-site-domain,🌐 国外网站","RULE-SET,scki-fused-040-direct-domain,DIRECT","RULE-SET,scki-fused-041-im-domain,💬 即时通讯","RULE-SET,scki-fused-041-im-ipcidr,💬 即时通讯","RULE-SET,scki-fused-041-im-ipcidr-no-resolve,💬 即时通讯,no-resolve","RULE-SET,scki-fused-041-im-residual,💬 即时通讯","RULE-SET,scki-fused-042-social-domain,📱 社交媒体","RULE-SET,scki-fused-042-social-ipcidr,📱 社交媒体","RULE-SET,scki-fused-042-social-ipcidr-no-resolve,📱 社交媒体,no-resolve","RULE-SET,scki-fused-042-social-residual,📱 社交媒体","RULE-SET,scki-fused-043-cn-site-domain,🏠 国内网站","RULE-SET,scki-fused-044-social-domain,📱 社交媒体","RULE-SET,scki-fused-045-work-domain,🧑‍💼 会议协作","RULE-SET,scki-fused-045-work-ipcidr,🧑‍💼 会议协作","RULE-SET,scki-fused-045-work-residual,🧑‍💼 会议协作","RULE-SET,scki-fused-046-direct-domain,DIRECT","RULE-SET,scki-fused-047-cnmedia-domain,📺 国内流媒体","RULE-SET,scki-fused-048-tiktok-domain,🎵 TikTok","RULE-SET,scki-fused-050-netflix-domain,🎥 Netflix","RULE-SET,scki-fused-050-netflix-ipcidr-no-resolve,🎥 Netflix,no-resolve","RULE-SET,scki-fused-051-disney-domain,🎬 Disney+","RULE-SET,scki-fused-051-disney-residual,🎬 Disney+","RULE-SET,scki-fused-052-hbo-max-domain,📡 HBO/Max","RULE-SET,scki-fused-052-hbo-max-residual,📡 HBO/Max","RULE-SET,scki-fused-053-hulu-domain,📺 Hulu","RULE-SET,scki-fused-053-hulu-residual,📺 Hulu","RULE-SET,scki-fused-054-prime-video-domain,🎬 Prime Video","RULE-SET,scki-fused-054-prime-video-residual,🎬 Prime Video","RULE-SET,scki-fused-055-intl-site-domain,🌐 国外网站","RULE-SET,scki-fused-055-intl-site-ipcidr,🌐 国外网站","RULE-SET,scki-fused-055-intl-site-residual,🌐 国外网站","RULE-SET,scki-fused-056-music-domain,🎵 音乐流媒体","RULE-SET,scki-fused-056-music-ipcidr,🎵 音乐流媒体","RULE-SET,scki-fused-057-stream-hk-domain,🇭🇰 香港流媒体","RULE-SET,scki-fused-057-stream-hk-ipcidr-no-resolve,🇭🇰 香港流媒体,no-resolve","RULE-SET,scki-fused-057-stream-hk-residual,🇭🇰 香港流媒体","RULE-SET,scki-fused-058-stream-tw-domain,🇹🇼 台湾流媒体","RULE-SET,scki-fused-058-stream-tw-residual,🇹🇼 台湾流媒体","RULE-SET,scki-fused-059-stream-jpkr-domain,🇯🇵 日韩流媒体","RULE-SET,scki-fused-059-stream-jpkr-ipcidr,🇯🇵 日韩流媒体","RULE-SET,scki-fused-059-stream-jpkr-residual,🇯🇵 日韩流媒体","RULE-SET,scki-fused-060-stream-eu-domain,🇪🇺 欧洲流媒体","RULE-SET,scki-fused-060-stream-eu-residual,🇪🇺 欧洲流媒体","RULE-SET,scki-fused-061-stream-other-domain,🌐 其他国外流媒体","RULE-SET,scki-fused-061-stream-other-ipcidr,🌐 其他国外流媒体","RULE-SET,scki-fused-061-stream-other-residual,🌐 其他国外流媒体","RULE-SET,scki-fused-062-tools-domain,🔧 工具与服务","RULE-SET,scki-fused-063-google-domain,🔍 Google 服务","RULE-SET,scki-fused-064-tools-domain,🔧 工具与服务","RULE-SET,scki-fused-064-tools-ipcidr,🔧 工具与服务","RULE-SET,scki-fused-064-tools-residual,🔧 工具与服务","RULE-SET,scki-fused-065-microsoft-domain,Ⓜ️ 微软服务","RULE-SET,scki-fused-066-apple-domain,🍎 苹果服务","RULE-SET,scki-fused-066-apple-ipcidr,🍎 苹果服务","RULE-SET,scki-fused-066-apple-residual,🍎 苹果服务","RULE-SET,scki-fused-067-download-domain,📥 下载更新","RULE-SET,scki-fused-067-download-ipcidr,📥 下载更新","RULE-SET,scki-fused-067-download-residual,📥 下载更新","RULE-SET,scki-fused-068-tracker-domain,🛰️ BT/PT Tracker","RULE-SET,scki-fused-068-tracker-ipcidr,🛰️ BT/PT Tracker","RULE-SET,scki-fused-068-tracker-residual,🛰️ BT/PT Tracker","RULE-SET,scki-fused-069-gfw-domain,🚫 受限网站","RULE-SET,scki-fused-069-gfw-ipcidr-no-resolve,🚫 受限网站,no-resolve","RULE-SET,scki-fused-069-gfw-residual,🚫 受限网站","RULE-SET,scki-fused-070-game-cn-domain,🕹️ 国内游戏","RULE-SET,scki-fused-071-game-intl-domain,🎮 国外游戏","RULE-SET,scki-fused-071-game-intl-ipcidr,🎮 国外游戏","RULE-SET,scki-fused-071-game-intl-residual,🎮 国外游戏","RULE-SET,scki-fused-072-intl-site-domain,🌐 国外网站","RULE-SET,scki-fused-072-intl-site-ipcidr,🌐 国外网站","RULE-SET,scki-fused-072-intl-site-residual,🌐 国外网站","RULE-SET,scki-fused-073-payments-domain,🏦 金融支付","RULE-SET,scki-fused-074-cnmedia-domain,📺 国内流媒体","RULE-SET,scki-fused-074-cnmedia-ipcidr,📺 国内流媒体","RULE-SET,scki-fused-074-cnmedia-residual,📺 国内流媒体","RULE-SET,scki-fused-075-cn-site-domain,🏠 国内网站","RULE-SET,scki-fused-075-cn-site-ipcidr-no-resolve,🏠 国内网站,no-resolve","RULE-SET,scki-fused-076-direct-domain,DIRECT","RULE-SET,scki-fused-077-cn-site-domain,🏠 国内网站","RULE-SET,scki-fused-077-cn-site-residual,🏠 国内网站","RULE-SET,scki-fused-078-intl-site-domain,🌐 国外网站","RULE-SET,scki-fused-078-intl-site-ipcidr,🌐 国外网站","RULE-SET,scki-fused-078-intl-site-ipcidr-no-resolve,🌐 国外网站,no-resolve","RULE-SET,scki-fused-078-intl-site-residual,🌐 国外网站","RULE-SET,scki-fused-079-im-residual,💬 即时通讯","RULE-SET,scki-fused-080-netflix-residual,🎥 Netflix","RULE-SET,scki-fused-081-social-residual,📱 社交媒体","RULE-SET,scki-fused-082-google-residual,🔍 Google 服务","MATCH,🐟 漏网之鱼"]

function applyMihomoFusedRuleSets(config) {
  if (typeof SCKI_DISABLE_FUSED_RULESETS !== 'undefined' && SCKI_DISABLE_FUSED_RULESETS) return
  var providers = config['rule-providers'] || {}
  Object.keys(providers).forEach(function(key) { delete providers[key] })
  Object.keys(MIHOMO_FUSED_RULE_PROVIDERS).forEach(function(key) { providers[key] = MIHOMO_FUSED_RULE_PROVIDERS[key] })
  config['rule-providers'] = providers
  if (Array.isArray(config.rules)) {
    config.rules.splice.apply(config.rules, [0, config.rules.length].concat(MIHOMO_FUSED_RULES))
  } else {
    config.rules = MIHOMO_FUSED_RULES.slice()
  }
}
// END AUTO-GENERATED MIHOMO FUSED RULE-SETS

const REGION_ORDER = ['GLOBAL', 'HK', 'TW', 'SG', 'JPKR', 'APAC', 'US', 'EU', 'AMERICAS', 'AFRICA', 'OTHER']
const REGION_HOME_MAP = {
  GLOBAL: 'GLOBAL_HOME', HK: 'HK_HOME', TW: 'TW_HOME',
  SG: 'SG_HOME', JPKR: 'JPKR_HOME', APAC: 'APAC_HOME',
  US: 'US_HOME', EU: 'EU_HOME', AMERICAS: 'AMERICAS_HOME', AFRICA: 'AFRICA_HOME',
  OTHER: 'OTHER_HOME',
}

function withResidential(keys) {
  var result = []
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i]
    if (SMART[key]) result.push(SMART[key])
    var homeKey = REGION_HOME_MAP[key]
    if (homeKey && SMART[homeKey]) result.push(SMART[homeKey])
  }
  return result
}

function buildStandardProxies() {
  return withResidential(REGION_ORDER).concat('DIRECT')
}

function buildHomeFirstProxies(keys) {
  var homes = []
  var full = []
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i]
    var homeKey = REGION_HOME_MAP[key]
    if (homeKey && SMART[homeKey]) homes.push(SMART[homeKey])
  }
  for (var j = 0; j < keys.length; j++) {
    var fullKey = keys[j]
    if (SMART[fullKey]) full.push(SMART[fullKey])
  }
  return homes.concat(full, ['DIRECT'])
}

function buildRegionPreferredProxies(primaryKey) {
  var order = [primaryKey].concat(REGION_ORDER.filter(function(key) { return key !== primaryKey }))
  return withResidential(order).concat('DIRECT')
}

function buildDirectFirstProxies() {
  return ['DIRECT'].concat(withResidential(REGION_ORDER))
}

function buildTrackerProxies() {
  return ['REJECT', 'DIRECT'].concat(withResidential(['GLOBAL', 'HK', 'SG', 'APAC']))
}

function buildSeaProxies() {
  return withResidential(['SG', 'APAC', 'GLOBAL', 'HK', 'JPKR', 'US']).concat('DIRECT')
}

// ================================================================
//  模块 E：Smart 组创建
// ================================================================

function upsertSmartGroup(config, name, proxies) {
  var group = { name: name, type: 'smart', uselightgbm: true, collectdata: false, interval: 300, tolerance: 30, proxies: proxies.slice() }
  var idx = config['proxy-groups'].findIndex(function(g) { return g && g.name === name })
  if (idx !== -1) { config['proxy-groups'][idx] = group } else { config['proxy-groups'].push(group) }
  console.log(`[${VERSION}] Smart: "${name}" -> ${proxies.length} nodes`)
}

// ================================================================
//  模块 F：业务策略组注入（33组）
// ================================================================

function injectBusinessGroups(config, activeSmartNames) {
  function filterActive(arr) {
    if (!activeSmartNames) return arr.slice()
    return arr.filter(function(p) { return activeSmartNames.has(p) })
  }
  var aiProxies = filterActive(buildHomeFirstProxies(REGION_ORDER))
  var standardProxies = filterActive(buildStandardProxies())
  var streamUsProxies = filterActive(buildRegionPreferredProxies('US'))
  var streamHkProxies = filterActive(buildRegionPreferredProxies('HK'))
  var streamTwProxies = filterActive(buildRegionPreferredProxies('TW'))
  var streamJpProxies = filterActive(buildRegionPreferredProxies('JPKR'))
  var streamEuProxies = filterActive(buildRegionPreferredProxies('EU'))
  var directFirstProxies = filterActive(buildDirectFirstProxies())
  var trackerProxies = filterActive(buildTrackerProxies())
  var seaProxies = filterActive(buildSeaProxies())
  var groups = [
    { name: BIZ.AI, type: 'select', proxies: aiProxies.slice() },
    { name: BIZ.CRYPTO, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.PAYMENTS, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.IM, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.SOCIAL, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.WORK, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.CNMEDIA, type: 'select', proxies: directFirstProxies.slice() },
    { name: BIZ.TOK, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.NFLX, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.DSNP, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.HBO, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.HULU, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.PRIME, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.YT, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.MUSIC, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.STREAM_HK, type: 'select', proxies: streamHkProxies.slice() },
    { name: BIZ.STREAM_TW, type: 'select', proxies: streamTwProxies.slice() },
    { name: BIZ.STREAM_JP, type: 'select', proxies: streamJpProxies.slice() },
    { name: BIZ.STREAM_EU, type: 'select', proxies: streamEuProxies.slice() },
    { name: BIZ.STREAM_OTHER, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.GAME_CN, type: 'select', proxies: directFirstProxies.slice() },
    { name: BIZ.GAME_INTL, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.GOOGLE, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.TOOLS, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.MS, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.APPLE, type: 'select', proxies: directFirstProxies.slice() },
    { name: BIZ.DOWNLOAD, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.TRACKER, type: 'select', proxies: trackerProxies.slice() },
    { name: BIZ.CN_SITE, type: 'select', proxies: directFirstProxies.slice() },
    { name: BIZ.GFW, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.INTL_SITE, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.FINAL, type: 'select', proxies: standardProxies.slice() },
    { name: BIZ.AD, type: 'select', proxies: ['REJECT', 'DIRECT'] },
  ]
  var firstSmartIdx = config['proxy-groups'].findIndex(function(g) { return g && g.type === 'smart' })
  groups.forEach(function(group, i) {
    var existIdx = config['proxy-groups'].findIndex(function(g) { return g && g.name === group.name })
    if (existIdx !== -1) { config['proxy-groups'][existIdx] = group }
    else if (firstSmartIdx !== -1) { config['proxy-groups'].splice(firstSmartIdx + i, 0, group) }
    else { config['proxy-groups'].push(group) }
  })
  console.log(`[${VERSION}] Injected ${groups.length} business groups`)
}

// ================================================================
// >>> SCKI NODE DNS HINTS: BEGIN — generated from tools/runtime/subscription-adapter-profiles.json + tools/runtime/node-dns-hints.js; edit the runtime Module, then run this synchronizer.
// Generated from tools/runtime/subscription-adapter-profiles.json; do not edit in adapters.
var SCKI_SUBSCRIPTION_ADAPTER_PROFILE_DEFAULT = "adaptive"
var SCKI_SUBSCRIPTION_ADAPTER_PROFILES = {
  "off": { id: "off", nodeDnsProjection: "off" },
  "policy": { id: "policy", nodeDnsProjection: "policy" },
  "adaptive": { id: "adaptive", nodeDnsProjection: "adaptive" },
  "enhanced": { id: "enhanced", nodeDnsProjection: "enhanced" },
  "hosts-only": { id: "hosts-only", nodeDnsProjection: "hosts-only" }
}
function sckiResolveSubscriptionAdapterProfile(requestedProfile) {
  var requested = typeof requestedProfile === 'string' ? requestedProfile : ''
  var profileId = Object.prototype.hasOwnProperty.call(SCKI_SUBSCRIPTION_ADAPTER_PROFILES, requested)
    ? requested : SCKI_SUBSCRIPTION_ADAPTER_PROFILE_DEFAULT
  var selected = SCKI_SUBSCRIPTION_ADAPTER_PROFILES[profileId]
  return { id: selected.id, nodeDnsProjection: selected.nodeDnsProjection }
}

// Subscription Adapter Module — embedded verbatim into runtime JS adapters.
//
// Interface:
//   captureNodeDns(sourceConfig, activeNodeServers, runtimeProfile) -> snapshot
//   applyNodeDns(repositoryConfig, snapshot, runtimeProfile) -> redacted report
//
// Trust boundary: source subscription DNS can only be projected to active proxy
// node FQDNs. It never replaces the repository-owned global DNS roles.
// The generated profile fragment supplies sckiResolveSubscriptionAdapterProfile.

var SckiSubscriptionAdapter = (function() {
  var NODE_DNS_HINT_LIMITS = {
    activeNodeServers: 512,
    domains: 128,
    resolvers: 64,
    policies: 64,
    hosts: 64,
    values: 8,
    sourceEntries: 256,
    sourceExactEntries: 4096,
    stringLength: 512
  }

  function isPlainObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value)
  }

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key)
  }

  function recordReject(snapshot, count) {
    snapshot.stats.rejected += count || 1
  }

  function pushUnique(list, value, keyFn) {
    var key = keyFn ? keyFn(value) : value
    for (var i = 0; i < list.length; i++) {
      if ((keyFn ? keyFn(list[i]) : list[i]) === key) return false
    }
    list.push(value)
    return true
  }

  function isIPv4(value) {
    var text = String(value || '')
    var parts = text.split('.')
    if (parts.length !== 4) return false
    for (var i = 0; i < parts.length; i++) {
      if (!/^\d{1,3}$/.test(parts[i])) return false
      var number = Number(parts[i])
      if (number < 0 || number > 255) return false
    }
    return true
  }

  function isIPv6(value) {
    var text = String(value || '')
    var match = text.match(/^\[([0-9a-fA-F:.]+)\]$/)
    if (match) text = match[1]
    if (!text || !/^[0-9a-fA-F:.]+$/.test(text) || text.indexOf(':') === -1 || text.indexOf(':::') !== -1) return false
    var lastColon = text.lastIndexOf(':')
    var ipv4Tail = lastColon !== -1 ? text.slice(lastColon + 1) : ''
    if (ipv4Tail.indexOf('.') !== -1) {
      if (!isIPv4(ipv4Tail)) return false
      text = text.slice(0, lastColon + 1) + '0:0'
    }
    var compressedAt = text.indexOf('::')
    if (compressedAt !== -1 && text.indexOf('::', compressedAt + 2) !== -1) return false
    var groups = text.split(':').filter(function(group) { return group !== '' })
    if (!groups.every(function(group) { return /^[0-9a-fA-F]{1,4}$/.test(group) })) return false
    return compressedAt === -1 ? groups.length === 8 : groups.length < 8
  }

  function unbracketIPv6(value) {
    var text = String(value || '')
    return text.charAt(0) === '[' && text.charAt(text.length - 1) === ']' ? text.slice(1, -1) : text
  }

  function normaliseDomain(value) {
    if (typeof value !== 'string') return ''
    if (value.length > NODE_DNS_HINT_LIMITS.stringLength) return ''
    var domain = value.trim().toLowerCase()
    while (domain.length > 0 && domain.charAt(domain.length - 1) === '.') domain = domain.slice(0, -1)
    if (!domain || domain.length > 253 || /[\x00-\x20\\/@:?#[\]]/.test(domain)) return ''
    if (domain === 'localhost' || /^\d+(?:\.\d+){3}$/.test(domain)) return ''
    var labels = domain.split('.')
    for (var i = 0; i < labels.length; i++) {
      if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(labels[i])) return ''
    }
    return domain
  }

  function normaliseResolver(value) {
    if (typeof value !== 'string') return ''
    if (value.length > NODE_DNS_HINT_LIMITS.stringLength) return ''
    var resolver = value.trim()
    if (!resolver || resolver.length > NODE_DNS_HINT_LIMITS.stringLength || /[\x00-\x20]/.test(resolver)) return ''
    var lowered = resolver.toLowerCase()
    if (resolver.indexOf('#') !== -1 || /^(?:system|dhcp)$/i.test(resolver) || /^rcode:/i.test(resolver)) return ''
    if (/[?&](?:skip-cert-verify|ecs|h3)=/i.test(resolver)) return ''
    if (isIPv4(resolver)) return lowered
    if (isIPv6(resolver)) return unbracketIPv6(resolver).toLowerCase()
    var rawDomain = normaliseDomain(resolver)
    if (rawDomain) return rawDomain
    var match = resolver.match(/^(udp|tcp|tls|https|quic):\/\/(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)(?::(\d{1,5}))?(\/[^\s]*)?$/i)
    if (!match) return ''
    var port = match[3] ? Number(match[3]) : 0
    if (match[3] && (port < 1 || port > 65535)) return ''
    var host = match[2]
    if (isIPv6(host)) host = unbracketIPv6(host).toLowerCase()
    else if (isIPv4(host)) host = host
    else {
      host = normaliseDomain(host)
      if (!host) return ''
    }
    return match[1].toLowerCase() + '://' + host + (match[3] ? ':' + match[3] : '') + (match[4] || '')
  }

  function resolverKey(value) {
    // normaliseResolver lower-cases only scheme and hostname. URL path/query
    // are deliberately preserved because they can be case-sensitive.
    return String(value || '')
  }

  function resolverHost(value) {
    var resolver = String(value || '')
    if (isIPv4(resolver) || isIPv6(resolver)) return ''
    var rawDomain = normaliseDomain(resolver)
    if (rawDomain) return rawDomain
    var match = resolver.match(/^(?:udp|tcp|tls|https|quic):\/\/(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)(?::\d{1,5})?(?:\/[^\s]*)?$/i)
    if (!match || isIPv4(match[1]) || isIPv6(match[1])) return ''
    return normaliseDomain(match[1])
  }

  var SHARED_PUBLIC_DNS_IPS = {
    '223.5.5.5': true, '223.6.6.6': true, '119.29.29.29': true, '119.28.28.28': true,
    '182.254.116.116': true, '182.254.118.118': true, '1.12.12.12': true, '120.53.53.53': true,
    '114.114.114.114': true, '114.114.115.115': true, '180.76.76.76': true,
    '8.8.8.8': true, '8.8.4.4': true, '1.1.1.1': true, '1.0.0.1': true,
    '9.9.9.9': true, '149.112.112.112': true, '208.67.222.222': true, '208.67.220.220': true,
    '94.140.14.14': true, '94.140.15.15': true, '101.101.101.101': true,
    '2001:4860:4860::8888': true, '2001:4860:4860::8844': true,
    '2606:4700:4700::1111': true, '2606:4700:4700::1001': true,
    '2620:fe::fe': true, '2620:fe::9': true, '2a10:50c0::ad1:ff': true, '2a10:50c0::ad2:ff': true
  }
  var SHARED_PUBLIC_DNS_HOSTS = [
    'alidns', 'doh.pub', 'dot.pub', 'dns.pub', 'dnspod', 'dns.google', 'dns.google.com',
    'cloudflare-dns', 'one.one.one.one', 'dns.quad9', 'quad9', 'opendns', 'adguard', 'dns.tuna'
  ]
  function resolverLookupHost(value) {
    var resolver = String(value || '')
    if (isIPv4(resolver)) return resolver.toLowerCase()
    if (isIPv6(resolver)) return unbracketIPv6(resolver).toLowerCase()
    var rawDomain = normaliseDomain(resolver)
    if (rawDomain) return rawDomain
    var match = resolver.match(/^(?:udp|tcp|tls|https|quic):\/\/(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)/i)
    if (!match) return ''
    var host = match[1]
    if (isIPv4(host)) return host
    if (isIPv6(host)) return unbracketIPv6(host).toLowerCase()
    return normaliseDomain(host)
  }
  function isSharedPublicResolver(resolver) {
    var host = resolverLookupHost(resolver)
    if (!host || SHARED_PUBLIC_DNS_IPS[host]) return true
    if (/^127\./.test(host) || host === '::1' || host === '0.0.0.0' || host === '::' || host === 'localhost') return true
    for (var i = 0; i < SHARED_PUBLIC_DNS_HOSTS.length; i++) {
      if (host === SHARED_PUBLIC_DNS_HOSTS[i] || host.indexOf(SHARED_PUBLIC_DNS_HOSTS[i] + '.') !== -1 || host.indexOf('.' + SHARED_PUBLIC_DNS_HOSTS[i]) !== -1) return true
    }
    return false
  }

  function normaliseResolverList(value, snapshot) {
    var rawValues = Array.isArray(value) ? value : (typeof value === 'string' ? [value] : [])
    if (!Array.isArray(value) && typeof value !== 'string') {
      recordReject(snapshot)
      return []
    }
    var output = []
    for (var i = 0; i < rawValues.length && i < NODE_DNS_HINT_LIMITS.values; i++) {
      var resolver = normaliseResolver(rawValues[i])
      if (!resolver) {
        recordReject(snapshot)
        continue
      }
      pushUnique(output, resolver, resolverKey)
    }
    if (rawValues.length > NODE_DNS_HINT_LIMITS.values) recordReject(snapshot, rawValues.length - NODE_DNS_HINT_LIMITS.values)
    return output
  }

  function normaliseHostValues(value, snapshot) {
    var rawValues = Array.isArray(value) ? value : (typeof value === 'string' ? [value] : [])
    if (!Array.isArray(value) && typeof value !== 'string') {
      recordReject(snapshot)
      return null
    }
    var ipValues = []
    var redirects = []
    for (var i = 0; i < rawValues.length && i < NODE_DNS_HINT_LIMITS.values; i++) {
      if (typeof rawValues[i] !== 'string') {
        recordReject(snapshot)
        continue
      }
      if (rawValues[i].length > NODE_DNS_HINT_LIMITS.stringLength) {
        recordReject(snapshot)
        continue
      }
      var host = rawValues[i].trim()
      var ipv6Literal = isIPv6(host)
      // IPv6 literals legitimately contain colons and may be bracketed. Other
      // URL/control syntax is rejected because hosts values are addresses or
      // resolver hostnames only.
      if (!host || host.length > NODE_DNS_HINT_LIMITS.stringLength || (!ipv6Literal && /[\x00-\x20\\/@?#[\]]/.test(host))) {
        recordReject(snapshot)
        continue
      }
      if (ipv6Literal) {
        host = unbracketIPv6(host).toLowerCase()
        pushUnique(ipValues, host, function(entry) { return String(entry).toLowerCase() })
      } else if (isIPv4(host)) {
        pushUnique(ipValues, host, function(entry) { return String(entry).toLowerCase() })
      } else {
        host = normaliseDomain(host)
        if (!host) {
          recordReject(snapshot)
          continue
        }
        pushUnique(redirects, host, function(entry) { return String(entry).toLowerCase() })
      }
    }
    if (rawValues.length > NODE_DNS_HINT_LIMITS.values) recordReject(snapshot, rawValues.length - NODE_DNS_HINT_LIMITS.values)
    if (redirects.length) {
      if (redirects.length === 1 && !ipValues.length) return redirects[0]
      recordReject(snapshot)
      return null
    }
    return ipValues.length ? ipValues : null
  }

  function normalisePattern(value) {
    if (typeof value !== 'string') return ''
    if (value.length > NODE_DNS_HINT_LIMITS.stringLength) return ''
    var pattern = value.trim().toLowerCase()
    while (pattern.length > 0 && pattern.charAt(pattern.length - 1) === '.') pattern = pattern.slice(0, -1)
    if (!pattern || pattern.length > 253 || /[\x00-\x20\\/@:?#[\]]/.test(pattern) || pattern === '*') return ''
    if (pattern.slice(0, 2) === '+.') return normaliseDomain(pattern.slice(2)) ? pattern : ''
    if (pattern.charAt(0) === '.') return normaliseDomain(pattern.slice(1)) ? pattern : ''
    if (pattern.indexOf('*') !== -1) {
      var labels = pattern.split('.')
      if (labels.length < 2) return ''
      for (var i = 0; i < labels.length; i++) {
        if (labels[i] !== '*' && !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(labels[i])) return ''
      }
      return pattern
    }
    return normaliseDomain(pattern)
  }

  function patternMatches(pattern, domain) {
    if (pattern.slice(0, 2) === '+.') {
      var plusBase = pattern.slice(2)
      return domain === plusBase || domain.slice(-(plusBase.length + 1)) === '.' + plusBase
    }
    if (pattern.charAt(0) === '.') {
      var dotBase = pattern.slice(1)
      return domain !== dotBase && domain.slice(-(dotBase.length + 1)) === '.' + dotBase
    }
    if (pattern.indexOf('*') !== -1) {
      var patternLabels = pattern.split('.')
      var domainLabels = domain.split('.')
      if (patternLabels.length !== domainLabels.length) return false
      for (var i = 0; i < patternLabels.length; i++) {
        if (patternLabels[i] !== '*' && patternLabels[i] !== domainLabels[i]) return false
      }
      return true
    }
    return pattern === domain
  }

  function patternScore(pattern) {
    if (pattern.indexOf('*') !== -1) return 3000 + (pattern.split('.').length * 10) + pattern.replace(/\*/g, '').length
    if (pattern.slice(0, 2) === '+.' || pattern.charAt(0) === '.') return 2000 + pattern.length
    return 10000 + pattern.length
  }

  function sameValues(left, right) {
    if (Array.isArray(left) || Array.isArray(right)) {
      if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false
      for (var i = 0; i < left.length; i++) {
        if (String(left[i]) !== String(right[i])) return false
      }
      return true
    }
    return typeof left === 'string' && typeof right === 'string' && left === right
  }

  function hasValues(value) {
    return Array.isArray(value) ? value.length > 0 : (typeof value === 'string' && value.length > 0)
  }

  function copyValue(value) {
    return Array.isArray(value) ? value.slice() : value
  }

  function isExactPattern(pattern) {
    return pattern.indexOf('*') === -1 && pattern.slice(0, 2) !== '+.' && pattern.charAt(0) !== '.'
  }

  // Preserve direct exact active-node keys even when an untrusted source has a
  // large number of unrelated entries. Wildcards remain bounded to prevent a
  // source map from turning into an unbounded scan surface.
  function buildSourceView(source, activeDomains, snapshot) {
    if (!isPlainObject(source)) return Object.create(null)
    var view = Object.create(null)
    var active = Object.create(null)
    activeDomains.forEach(function(domain) {
      active[domain] = true
      if (hasOwn(source, domain)) view[domain] = source[domain]
      if (hasOwn(source, domain + '.') && !hasOwn(view, domain + '.')) view[domain + '.'] = source[domain + '.']
    })
    // Do not call Object.keys(source): a malicious subscription could make it
    // allocate a massive array before the cap has a chance to work. Scan a
    // bounded prefix for case-insensitive exact active-node keys, while keeping
    // wildcard evaluation at the tighter cap.
    var scannedEntries = 0
    var wildcardEntries = 0
    for (var rawPattern in source) {
      if (!hasOwn(source, rawPattern)) continue
      scannedEntries += 1
      if (scannedEntries > NODE_DNS_HINT_LIMITS.sourceExactEntries) {
        recordReject(snapshot)
        break
      }
      var pattern = normalisePattern(rawPattern)
      if (!pattern) {
        recordReject(snapshot)
        continue
      }
      if (isExactPattern(pattern)) {
        if (active[pattern]) view[rawPattern] = source[rawPattern]
        continue
      }
      if (wildcardEntries >= NODE_DNS_HINT_LIMITS.sourceEntries) {
        recordReject(snapshot)
        continue
      }
      wildcardEntries += 1
      view[rawPattern] = source[rawPattern]
    }
    return view
  }

  function selectForDomain(source, domain, normaliseValues, snapshot) {
    if (!isPlainObject(source)) return { matched: false, value: null }
    var best = null
    var bestScore = -1
    var conflict = false
    var matched = false
    Object.keys(source).forEach(function(rawPattern) {
      var pattern = normalisePattern(rawPattern)
      if (!pattern || !patternMatches(pattern, domain)) return
      matched = true
      var values = normaliseValues(source[rawPattern], snapshot)
      if (!hasValues(values)) return
      var score = patternScore(pattern)
      if (score > bestScore) {
        best = copyValue(values)
        bestScore = score
        conflict = false
      } else if (score === bestScore && !sameValues(best, values)) {
        conflict = true
      }
    })
    if (conflict) {
      recordReject(snapshot)
      return { matched: true, value: null }
    }
    return { matched: matched, value: best }
  }

  function resolveProfile(runtimeProfile) {
    var requested = typeof runtimeProfile === 'string'
      ? runtimeProfile
      : (isPlainObject(runtimeProfile) && typeof runtimeProfile.id === 'string' ? runtimeProfile.id : '')
    return sckiResolveSubscriptionAdapterProfile(requested)
  }

  function createSnapshot(profile) {
    return {
      profile: profile.id,
      domains: [],
      resolvers: [],
      policy: Object.create(null),
      hosts: Object.create(null),
      stats: { domains: 0, resolvers: 0, policies: 0, hosts: 0, rejected: 0 }
    }
  }

  // A hosts-only snapshot is an in-process capability, never a serialized
  // subscription option. Keep a bounded identity/content receipt so callers
  // cannot expand its active-node closure or forge a new snapshot at apply.
  var hostsOnlyReceipts = []

  function strictHostIps(value, snapshot) {
    var values = Array.isArray(value) ? value : (typeof value === 'string' ? [value] : [])
    if (!values.length || values.length > NODE_DNS_HINT_LIMITS.values) { recordReject(snapshot); return null }
    var output = []
    for (var i = 0; i < values.length; i++) {
      if (typeof values[i] !== 'string' || values[i].length > NODE_DNS_HINT_LIMITS.stringLength) { recordReject(snapshot); return null }
      var rawIp = values[i].trim()
      if ((rawIp.indexOf('[') !== -1 || rawIp.indexOf(']') !== -1) && !isIPv6(rawIp)) { recordReject(snapshot); return null }
      var ip = unbracketIPv6(rawIp).toLowerCase()
      var ipv4 = isIPv4(ip) && ip.split('.').every(function(part) { return part === String(Number(part)) })
      var ipv6 = isIPv6(ip) && !/^:[^:]/.test(ip) && !/[^:]:$/.test(ip)
      if (ipv6 && ip.indexOf('.') !== -1) {
        var tail = ip.slice(ip.lastIndexOf(':') + 1)
        ipv6 = tail.indexOf('.') !== -1 && tail.split('.').every(function(part) { return part === String(Number(part)) })
      }
      if (!ipv4 && !ipv6) { recordReject(snapshot); return null }
      pushUnique(output, ip)
    }
    return output
  }

  function captureHostsOnly(sourceConfig, activeNodeServers, profile) {
    var snapshot = createSnapshot(profile)
    snapshot.hosts_only_version = 1
    var blocked = false
    if (isPlainObject(sourceConfig) && Array.isArray(activeNodeServers)) {
      if (activeNodeServers.length > NODE_DNS_HINT_LIMITS.activeNodeServers) blocked = true
      activeNodeServers.slice(0, NODE_DNS_HINT_LIMITS.activeNodeServers).forEach(function(server) {
        var domain = normaliseDomain(server)
        if (!domain || domain.indexOf('.') === -1) return
        if (snapshot.domains.indexOf(domain) !== -1) return
        if (snapshot.domains.length >= NODE_DNS_HINT_LIMITS.domains) { blocked = true; return }
        snapshot.domains.push(domain)
      })
      var sourceHosts = isPlainObject(sourceConfig.hosts) ? sourceConfig.hosts : Object.create(null)
      var scanned = 0
      for (var rawDomain in sourceHosts) {
        if (!hasOwn(sourceHosts, rawDomain)) continue
        scanned += 1
        if (scanned > NODE_DNS_HINT_LIMITS.sourceExactEntries) { blocked = true; break }
        var exactDomain = normaliseDomain(rawDomain)
        if (!exactDomain || snapshot.domains.indexOf(exactDomain) === -1) continue
        var values = strictHostIps(sourceHosts[rawDomain], snapshot)
        if (!values) continue
        if (hasOwn(snapshot.hosts, exactDomain) && !sameValues(snapshot.hosts[exactDomain], values)) { blocked = true; continue }
        if (!hasOwn(snapshot.hosts, exactDomain) && Object.keys(snapshot.hosts).length >= NODE_DNS_HINT_LIMITS.hosts) { blocked = true; continue }
        snapshot.hosts[exactDomain] = values
      }
    }
    if (blocked) { snapshot.hosts = Object.create(null); recordReject(snapshot) }
    snapshot.stats.domains = snapshot.domains.length
    snapshot.stats.hosts = Object.keys(snapshot.hosts).length
    hostsOnlyReceipts.push({ snapshot: snapshot, content: JSON.stringify(snapshot), blocked: blocked })
    if (hostsOnlyReceipts.length > NODE_DNS_HINT_LIMITS.hosts) hostsOnlyReceipts.shift()
    return snapshot
  }

  function validateHostsOnlySnapshot(snapshot) {
    var receipt = null
    for (var i = 0; i < hostsOnlyReceipts.length; i++) {
      if (hostsOnlyReceipts[i].snapshot === snapshot) receipt = hostsOnlyReceipts[i]
    }
    if (!receipt || receipt.blocked) return { ok: false, reason: 'invalid-snapshot' }
    var allowedFields = ['profile', 'domains', 'resolvers', 'policy', 'hosts', 'stats', 'hosts_only_version']
    for (var field in snapshot) { if (hasOwn(snapshot, field) && allowedFields.indexOf(field) === -1) return { ok: false, reason: 'invalid-snapshot' } }
    if (!Array.isArray(snapshot.domains) || snapshot.domains.length > NODE_DNS_HINT_LIMITS.domains || snapshot.domains.some(function(domain) { return typeof domain !== 'string' || normaliseDomain(domain) !== domain || domain.indexOf('.') === -1 })) return { ok: false, reason: 'invalid-snapshot' }
    if (snapshot.hosts_only_version !== 1 || !Array.isArray(snapshot.resolvers) || snapshot.resolvers.length || !isPlainObject(snapshot.stats)) return { ok: false, reason: 'invalid-snapshot' }
    for (var policyDomain in snapshot.policy) { if (hasOwn(snapshot.policy, policyDomain)) return { ok: false, reason: 'invalid-snapshot' } }
    for (var stat in snapshot.stats) { if (hasOwn(snapshot.stats, stat) && (['domains', 'resolvers', 'policies', 'hosts', 'rejected'].indexOf(stat) === -1 || typeof snapshot.stats[stat] !== 'number')) return { ok: false, reason: 'invalid-snapshot' } }
    var hostKeys = []
    for (var hostDomain in snapshot.hosts) { if (hasOwn(snapshot.hosts, hostDomain)) { if (hostKeys.length >= NODE_DNS_HINT_LIMITS.hosts) return { ok: false, reason: 'invalid-snapshot' }; hostKeys.push(hostDomain) } }
    for (var j = 0; j < hostKeys.length; j++) {
      var domain = hostKeys[j]
      var scratch = { stats: { rejected: 0 } }
      var values = strictHostIps(snapshot.hosts[domain], scratch)
      if (snapshot.domains.indexOf(domain) === -1 || normaliseDomain(domain) !== domain || domain.indexOf('.') === -1 || !values || !sameValues(values, snapshot.hosts[domain])) return { ok: false, reason: 'invalid-snapshot' }
    }
    try { if (JSON.stringify(snapshot) !== receipt.content) return { ok: false, reason: 'invalid-snapshot' } } catch (_) { return { ok: false, reason: 'invalid-snapshot' } }
    return { ok: true, policyKeys: [], hostKeys: hostKeys }
  }

  function addPolicy(snapshot, domain, values) {
    var newResolvers = []
    values.forEach(function(resolver) {
      var known = false
      for (var i = 0; i < snapshot.resolvers.length; i++) {
        if (resolverKey(snapshot.resolvers[i]) === resolverKey(resolver)) {
          known = true
          break
        }
      }
      if (!known) {
        for (var j = 0; j < newResolvers.length; j++) {
          if (resolverKey(newResolvers[j]) === resolverKey(resolver)) {
            known = true
            break
          }
        }
      }
      if (!known) newResolvers.push(resolver)
    })
    if (snapshot.resolvers.length + newResolvers.length > NODE_DNS_HINT_LIMITS.resolvers) {
      recordReject(snapshot, values.length)
      return false
    }
    snapshot.policy[domain] = values.slice()
    newResolvers.forEach(function(resolver) { snapshot.resolvers.push(resolver) })
    return true
  }

  function captureNodeDns(sourceConfig, activeNodeServers, runtimeProfile) {
    var profile = resolveProfile(runtimeProfile)
    if (profile.nodeDnsProjection === 'hosts-only') return captureHostsOnly(sourceConfig, activeNodeServers, profile)
    var snapshot = createSnapshot(profile)
    if (profile.nodeDnsProjection === 'off') return snapshot
    if (!sourceConfig || !Array.isArray(activeNodeServers)) return snapshot

    var servers = activeNodeServers.slice(0, NODE_DNS_HINT_LIMITS.activeNodeServers)
    if (activeNodeServers.length > NODE_DNS_HINT_LIMITS.activeNodeServers) recordReject(snapshot, activeNodeServers.length - NODE_DNS_HINT_LIMITS.activeNodeServers)
    servers.forEach(function(server) {
      var domain = normaliseDomain(server)
      if (!domain) return
      if (snapshot.domains.length >= NODE_DNS_HINT_LIMITS.domains) {
        recordReject(snapshot)
        return
      }
      pushUnique(snapshot.domains, domain)
    })
    snapshot.stats.domains = snapshot.domains.length
    if (!snapshot.domains.length) return snapshot

    var sourceDns = isPlainObject(sourceConfig.dns) ? sourceConfig.dns : Object.create(null)
    var enhanced = profile.nodeDnsProjection === 'enhanced'
    var sourceProxyResolvers = []
    if ((profile.nodeDnsProjection === 'adaptive' || enhanced) && hasOwn(sourceDns, 'proxy-server-nameserver')) {
      sourceProxyResolvers = normaliseResolverList(sourceDns['proxy-server-nameserver'], snapshot)
    }
    var fallbackResolvers = sourceProxyResolvers.slice()
    if (enhanced && hasOwn(sourceDns, 'nameserver')) {
      var sourceNameResolvers = normaliseResolverList(sourceDns['nameserver'], snapshot)
      sourceNameResolvers.forEach(function(resolver) {
        if (!isSharedPublicResolver(resolver)) pushUnique(fallbackResolvers, resolver, resolverKey)
      })
    }
    var sourceNodePolicy = buildSourceView(sourceDns['proxy-server-nameserver-policy'], snapshot.domains, snapshot)
    var sourceGlobalPolicy = buildSourceView(sourceDns['nameserver-policy'], snapshot.domains, snapshot)

    snapshot.domains.forEach(function(domain) {
      if (Object.keys(snapshot.policy).length >= NODE_DNS_HINT_LIMITS.policies) {
        recordReject(snapshot)
        return
      }
      var selection = selectForDomain(sourceNodePolicy, domain, normaliseResolverList, snapshot)
      if (!selection.matched) selection = selectForDomain(sourceGlobalPolicy, domain, normaliseResolverList, snapshot)
      if (!selection.matched && (profile.nodeDnsProjection === 'adaptive' || enhanced) && fallbackResolvers.length) {
        selection = { matched: true, value: fallbackResolvers.slice() }
      }
      if (!hasValues(selection.value)) return
      addPolicy(snapshot, domain, selection.value)
    })

    var hostTargets = []
    snapshot.resolvers.forEach(function(resolver) {
      var host = resolverHost(resolver)
      if (host) pushUnique(hostTargets, host)
    })
    Object.keys(snapshot.policy).forEach(function(domain) { pushUnique(hostTargets, domain) })
    if (enhanced) snapshot.domains.forEach(function(domain) { pushUnique(hostTargets, domain) })
    var sourceHosts = buildSourceView(sourceConfig.hosts, hostTargets, snapshot)
    hostTargets.forEach(function(domain) {
      if (Object.keys(snapshot.hosts).length >= NODE_DNS_HINT_LIMITS.hosts) {
        recordReject(snapshot)
        return
      }
      var selection = selectForDomain(sourceHosts, domain, normaliseHostValues, snapshot)
      if (hasValues(selection.value)) snapshot.hosts[domain] = copyValue(selection.value)
    })

    snapshot.stats.resolvers = snapshot.resolvers.length
    snapshot.stats.policies = Object.keys(snapshot.policy).length
    snapshot.stats.hosts = Object.keys(snapshot.hosts).length
    return snapshot
  }

  function hasRepositoryPssBaseline(dns) {
    var values = dns && dns['proxy-server-nameserver']
    if (typeof values === 'string') return values.trim().length > 0
    return Array.isArray(values) && values.some(function(value) { return typeof value === 'string' && value.trim().length > 0 })
  }

  function buildReport(profile, snapshot, applied, reason) {
    var stats = snapshot && isPlainObject(snapshot.stats) ? snapshot.stats : {}
    return {
      profile: profile.id,
      mode: profile.nodeDnsProjection,
      applied: !!applied,
      reason: reason,
      domains: Number(stats.domains || 0),
      resolvers: Number(stats.resolvers || 0),
      policies: Number(stats.policies || 0),
      hosts: Number(stats.hosts || 0),
      rejected: Number(stats.rejected || 0)
    }
  }

  // captureNodeDns produces an opaque snapshot, but applyNodeDns still
  // validates its declared active-node domain closure before touching
  // repository-owned DNS. This keeps the public seam fail-closed if a future
  // Adapter passes a stale or hand-built object.
  function isCanonicalResolverValues(values) {
    if (!Array.isArray(values) || !values.length || values.length > NODE_DNS_HINT_LIMITS.values) return false
    var seen = Object.create(null)
    for (var i = 0; i < values.length; i++) {
      if (typeof values[i] !== 'string' || normaliseResolver(values[i]) !== values[i]) return false
      var key = resolverKey(values[i])
      if (seen[key]) return false
      seen[key] = true
    }
    return true
  }

  function isCanonicalHostValue(value) {
    var scratch = { stats: { rejected: 0 } }
    var normalised = normaliseHostValues(value, scratch)
    return scratch.stats.rejected === 0 && hasValues(normalised) && sameValues(normalised, value)
  }

  function validateSnapshot(snapshot, profile) {
    if (!snapshot || !isPlainObject(snapshot.policy) || !isPlainObject(snapshot.hosts)) return { ok: false, reason: 'invalid-snapshot' }
    if (snapshot.profile !== profile.id) return { ok: false, reason: 'profile-mismatch' }
    if (profile.nodeDnsProjection === 'hosts-only') return validateHostsOnlySnapshot(snapshot)
    if (hasOwn(snapshot, 'hosts_only_version') || hostsOnlyReceipts.some(function(receipt) { return receipt.snapshot === snapshot })) return { ok: false, reason: 'invalid-snapshot' }
    if (!Array.isArray(snapshot.domains) || snapshot.domains.length > NODE_DNS_HINT_LIMITS.domains) return { ok: false, reason: 'invalid-snapshot' }

    var activeDomains = Object.create(null)
    for (var domainIndex = 0; domainIndex < snapshot.domains.length; domainIndex++) {
      var activeDomain = snapshot.domains[domainIndex]
      if (typeof activeDomain !== 'string' || normaliseDomain(activeDomain) !== activeDomain || activeDomains[activeDomain]) {
        return { ok: false, reason: 'invalid-snapshot' }
      }
      activeDomains[activeDomain] = true
    }
    var policyKeys = []
    var allowedHostDomains = Object.create(null)
    if (profile.nodeDnsProjection === 'enhanced') {
      for (var allowedActive in activeDomains) if (hasOwn(activeDomains, allowedActive)) allowedHostDomains[allowedActive] = true
    }
    for (var policyDomain in snapshot.policy) {
      if (!hasOwn(snapshot.policy, policyDomain)) continue
      if (policyKeys.length >= NODE_DNS_HINT_LIMITS.policies || !activeDomains[policyDomain] || normaliseDomain(policyDomain) !== policyDomain || !isCanonicalResolverValues(snapshot.policy[policyDomain])) {
        return { ok: false, reason: 'invalid-snapshot' }
      }
      policyKeys.push(policyDomain)
      allowedHostDomains[policyDomain] = true
      snapshot.policy[policyDomain].forEach(function(resolver) {
        var resolverDomain = resolverHost(resolver)
        if (resolverDomain) allowedHostDomains[resolverDomain] = true
      })
    }
    var hostKeys = []
    for (var hostDomain in snapshot.hosts) {
      if (!hasOwn(snapshot.hosts, hostDomain)) continue
      if (hostKeys.length >= NODE_DNS_HINT_LIMITS.hosts || !allowedHostDomains[hostDomain] || normaliseDomain(hostDomain) !== hostDomain || !isCanonicalHostValue(snapshot.hosts[hostDomain])) {
        return { ok: false, reason: 'invalid-snapshot' }
      }
      hostKeys.push(hostDomain)
    }
    return { ok: true, policyKeys: policyKeys, hostKeys: hostKeys }
  }

  function applyNodeDns(repositoryConfig, snapshot, runtimeProfile) {
    var profile = resolveProfile(runtimeProfile)
    if (profile.nodeDnsProjection === 'off') return buildReport(profile, snapshot, false, 'profile-off')
    if (!isPlainObject(repositoryConfig) || !isPlainObject(repositoryConfig.dns)) {
      return buildReport(profile, snapshot, false, 'invalid-repository-config')
    }
    if (!hasRepositoryPssBaseline(repositoryConfig.dns)) {
      return buildReport(profile, snapshot, false, 'missing-pss-baseline')
    }
    var validation = validateSnapshot(snapshot, profile)
    if (!validation.ok) return buildReport(profile, snapshot, false, validation.reason)
    var policyKeys = validation.policyKeys
    var hostKeys = validation.hostKeys
    if (!policyKeys.length && !hostKeys.length) return buildReport(profile, snapshot, false, 'no-hints')

    if (policyKeys.length) {
      repositoryConfig.dns['proxy-server-nameserver-policy'] = Object.create(null)
      policyKeys.forEach(function(domain) { repositoryConfig.dns['proxy-server-nameserver-policy'][domain] = snapshot.policy[domain].slice() })
    } else if (profile.nodeDnsProjection !== 'hosts-only') {
      delete repositoryConfig.dns['proxy-server-nameserver-policy']
    }
    if (!isPlainObject(repositoryConfig.hosts)) repositoryConfig.hosts = Object.create(null)
    hostKeys.forEach(function(domain) {
      if (profile.nodeDnsProjection === 'hosts-only' && Object.keys(repositoryConfig.hosts).some(function(key) { var pattern = normalisePattern(key); return pattern && patternMatches(pattern, domain) })) return
      if (!hasOwn(repositoryConfig.hosts, domain)) repositoryConfig.hosts[domain] = copyValue(snapshot.hosts[domain])
    })
    return buildReport(profile, snapshot, true, 'applied')
  }

  return {
    captureNodeDns: captureNodeDns,
    applyNodeDns: applyNodeDns,
    resolveProfile: resolveProfile
  }
}())
// <<< SCKI NODE DNS HINTS: END

function collectActiveSubscriptionNodeServers(proxies) {
  if (!Array.isArray(proxies)) return []
  var servers = []
  proxies.forEach(function(proxy) {
    if (!proxy || typeof proxy !== 'object' || !SckiSubscriptionNodeFilter.isSelectableProxy(proxy) || isInfoNode(proxy.name)) return
    if (typeof proxy.server === 'string') servers.push(proxy.server)
  })
  return servers
}

function logSubscriptionAdapterReport(report) {
  if (!report) return
  var message = '[' + VERSION + '] Node-DNS profile=' + report.profile + ' applied=' + report.applied + ' reason=' + report.reason + ' domains=' + report.domains + ' resolvers=' + report.resolvers + ' policies=' + report.policies + ' hosts=' + report.hosts + ' rejected=' + report.rejected
  if (typeof log === 'function') log(message)
  else if (typeof console !== 'undefined' && console.log) console.log(message)
}

// Clash Party v2.0.3+ 会在执行 JS 覆写前检查原始订阅中的这三类字段。
// 该检查只能由客户端主进程完成，JS 无法提前改变其结果；这里仅输出不含值的诊断，
// 让用户区分“客户端 controlDns 被保护逻辑关闭”和“本脚本没有写入 DNS”。
var CLASH_PARTY_DNS_GUARD_FIELDS = ['proxy-server-nameserver', 'proxy-server-nameserver-policy', 'nameserver-policy']
function logClashPartyDnsGuardBoundary(config) {
  var sourceDns = config && config.dns
  if (!sourceDns || typeof sourceDns !== 'object' || Array.isArray(sourceDns)) return
  var presentFields = CLASH_PARTY_DNS_GUARD_FIELDS.filter(function(field) {
    var value = sourceDns[field]
    if (Array.isArray(value)) return value.length > 0
    if (value && typeof value === 'object') return Object.keys(value).length > 0
    return typeof value === 'string' && value.trim().length > 0
  })
  if (!presentFields.length) return
  var message = '[' + VERSION + '] Clash Party v2.0.3+ DNS guard detected source fields=' + presentFields.join(',') + '; built-in DNS overwrite may be auto-disabled before this JS runs; repository DNS is still applied by this script.'
  if (typeof log === 'function') log(message)
  else if (typeof console !== 'undefined' && console.log) console.log(message)
}

//  模块 I：全局参数覆写
// ================================================================

function overwriteGeneral(config, nodeDnsHints, nodeDnsProfile) {
  config['unified-delay'] = true
  config['tcp-concurrent'] = true
  config['find-process-mode'] = 'strict'
  config['keep-alive-idle'] = 30
  config['keep-alive-interval'] = 15
  config['geodata-mode'] = true
  config['geox-url'] = {
    geoip:   'https://fastly.jsdelivr.net/gh/Loyalsoldier/geoip@release/geoip.dat',
    mmdb:    'https://fastly.jsdelivr.net/gh/Loyalsoldier/geoip@release/Country.mmdb',
    asn:     'https://fastly.jsdelivr.net/gh/Loyalsoldier/geoip@release/GeoLite2-ASN.mmdb',
  }
  config['geo-auto-update'] = true
  if (!config.profile) config.profile = {}
  config.profile['store-selected'] = true
  config.profile['store-fake-ip'] = true
  config.profile['tracing'] = true
  // v5.4.1 P2: Hosts DNS 预解析——消除 fake-ip 冷启动循环依赖
  // Node-DNS adapter is the only subscription-derived hosts seam.  Rebuild this
  // map from the baseline first so unrelated subscription host overrides cannot
  // silently become global traffic rewrites.
  config.hosts = {}
  var dnsHosts = {
    'dns.alidns.com': ['223.5.5.5', '223.6.6.6'],
    'doh.pub': ['119.29.29.29'],
    'dns.google': ['8.8.8.8', '8.8.4.4'],
    'cloudflare-dns.com': ['1.1.1.1', '1.0.0.1']
  }
  Object.keys(dnsHosts).forEach(function(k) { config.hosts[k] = dnsHosts[k].slice() })
  // v5.4.4 FIX#142: 修复 v5.4.1+ 引入的 DNS 空壳 bug——创建 config.dns 时未提供 nameserver
  //   导致内核跳过默认 DNS，国内网站 DIRECT 连接因 DNS 解析失败而超时
  if (!config.dns || typeof config.dns !== 'object' || Array.isArray(config.dns)) config.dns = {}
  config.dns.enable = true
  if (!config.dns.listen) config.dns.listen = '0.0.0.0:1053'
  if (!config.dns['enhanced-mode']) config.dns['enhanced-mode'] = 'fake-ip'
  config.dns['fake-ip-range'] = '198.18.0.1/16'
  config.dns.ipv6 = false
  config.dns['prefer-h3'] = false
  config.dns['respect-rules'] = true
  config.dns['use-system-hosts'] = false
  config.dns['cache-algorithm'] = 'arc'
  // v5.4.21 #4 借鉴 Proxy-override：default-nameserver 从纯明文 IP 升级为 DoH-over-IP（IP host + https scheme）+
  // 1 个明文兜底；消除 bootstrap 阶段的 DNS 泄漏，同时保留明文韧性（防 443 被劫持/首包失败）。
  var bootstrapDns = ['https://223.5.5.5/dns-query', 'https://223.6.6.6/dns-query', 'https://8.8.8.8/dns-query', 'https://1.1.1.1/dns-query', '223.5.5.5']
  var domesticDoH = ['https://dns.alidns.com/dns-query', 'https://doh.pub/dns-query']
  var foreignDoH = ['https://cloudflare-dns.com/dns-query', 'https://dns.google/dns-query']
  var proxyDoH = foreignDoH.concat(domesticDoH)
  config.dns['default-nameserver'] = bootstrapDns.slice()
  config.dns.nameserver = domesticDoH.slice()
  config.dns['direct-nameserver'] = domesticDoH.slice()
  // v5.4.19 #5 借鉴 Proxy-override：让 direct-nameserver 也遵循 nameserver-policy（默认 false 会忽略它）。
  // 官方 use case 即"direct 用国内 DoH + policy 指定域名走指定 DNS"；本仓库 policy 同时覆盖境外 CDN 与 geosite 级分流。
  config.dns['direct-nameserver-follow-policy'] = true
  config.dns['proxy-server-nameserver'] = proxyDoH.slice()
  config.dns.fallback = foreignDoH.slice()
  // Global DNS policy is repository-owned.  Subscription hints are projected
  // into proxy-server-nameserver-policy only, after exact node-domain filtering.
  // >>> SCKI BUSINESS DNS POLICY: BEGIN — generated from rulesets/source/business-dns-policy.json via routing-graph.js; run tools/sync-business-dns-policy.js.
  config.dns['nameserver-policy'] = {
    "+.jsdelivr.net": [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query"
    ],
    "+.github.com": [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query"
    ],
    "+.githubusercontent.com": [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query"
    ],
    "+.githubassets.com": [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query"
    ],
    "+.fastly.net": [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query"
    ],
    "geosite:cn": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "geosite:geolocation-!cn": [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query"
    ]
  };
  // <<< SCKI BUSINESS DNS POLICY: END
  // Clear any source PSS policy before the adapter projects a profile-scoped snapshot.
  delete config.dns['proxy-server-nameserver-policy']
  if (!config.dns['fallback-filter'] || typeof config.dns['fallback-filter'] !== 'object' || Array.isArray(config.dns['fallback-filter'])) {
    config.dns['fallback-filter'] = {}
  }
  config.dns['fallback-filter'].geoip = true
  config.dns['fallback-filter']['geoip-code'] = 'CN'
  config.dns['fallback-filter'].geosite = ['gfw', 'geolocation-!cn']
  config.dns['fallback-filter'].ipcidr = ['240.0.0.0/4', '0.0.0.0/32', '127.0.0.0/8', '10.0.0.0/8', '192.168.0.0/16']
  if (!Array.isArray(config.dns['fallback-filter'].domain)) config.dns['fallback-filter'].domain = []
  // FIX#182：本覆写使用传统 blacklist 域名列表。Clash Party / 订阅可能带入
  // fake-ip-filter-mode: rule 或 `rule-set:cn domain` 这类旧项；同时 cleanupSubscription()
  // 会重建 rule-providers，继续保留源 rule-set 会留下悬空引用并阻断新内核校验。
  // 先按源模式决定是否继承，避免 whitelist/rule 列表被解释为 blacklist。
  var currentFakeIpFilter = sanitizeFakeIpFilterEntries(config.dns['fake-ip-filter'], config.dns['fake-ip-filter-mode'])
  config.dns['fake-ip-filter-mode'] = 'blacklist'
  config.dns['fake-ip-filter'] = uniqList(currentFakeIpFilter.concat([
    '+.lan',
    '+.local',
    '+.localdomain',
    '+.home.arpa',
    '+.msftconnecttest.com',
    '+.msftncsi.com',
    // v6.0.26 FAKEIP-REALIP: carrier login/portal and Steam LAN cache need real DNS.
    '+.cmpassport.com',
    'id6.me',
    'open.e.189.cn',
    'mdn.open.wo.cn',
    'opencloud.wostore.cn',
    'auth.wosms.cn',
    '+.10099.com.cn',
    'lancache.steamcontent.com',
    'localhost.ptlogin2.qq.com',
    'localhost.sec.qq.com',
    'localhost.work.weixin.qq.com',
    '+.in-addr.arpa',
    '+.ip6.arpa',
    'time.*.com',
    'time.*.gov',
    'ntp.*.com',
    'pool.ntp.org',
    '+.ntp.org',
    '+.pool.ntp.org',
    '+.ntp.org.cn',
    '+.time.edu.cn',
    'time1.cloud.tencent.com',
    'captive.apple.com',
    '+.market.xiaomi.com',
    '+.stun.*.*',
    '+.stun.*.*.*',
    '+.turn.*.*',
    '+.turn.*.*.*',
    '+.n.n.srv.nintendo.net',
    '+.stun.playstation.net',
    '+.xboxlive.com',
    'stun.l.google.com',
    'stun1.l.google.com',
    'stun2.l.google.com',
    'stun3.l.google.com',
    'stun4.l.google.com',
    'global.turn.twilio.com',
    'auth.docker.io',
    'registry-1.docker.io',
    'index.docker.io',
    'hub.docker.com',
    'production.cloudflare.docker.com',
    '+.push.apple.com',
    '+.pub.3gppnetwork.org',
    '+.bing.com',
    // v5.4.12 FIX#RD-REALIP: RustDesk rendezvous/relay needs real IPs while still routing via work proxy.
    '+.rustdesk.com',
    // v5.4.19 #3 借鉴 Proxy-override：远控/游戏/P2P 需真实 IP 才能打洞/直连（同 RustDesk 语义）。
    '+.todesk.com', '+.oray.com', '+.sunlogin.com', '+.teamviewer.com', '+.anydesk.com',
    '+.battlenet.com.cn', '+.wotgame.cn', '+.wggames.cn', '+.wowsgame.cn',
    '+.mcdn.bilivideo.cn',
    '+.miwifi.com',
    '+.courier.push.apple.com',
    '+.miui.com',
    '+.xiaomi.com',
    '+.xiaomi.net',
    '+.mijia.tech',
    '+.gotui.com',
    // v6.0.35 FAKEIP-REALIP: Cloudflare Tunnel connectors and Tailscale control-plane
    // endpoints need real DNS before local direct-process routing.
    '+.argotunnel.com',
    '+.tailscale.com',
    '+.tailscale.io',
    // v6.0.35 FAKEIP-REALIP: NTP/Xbox/Nintendo/Teredo real-DNS entries reviewed
    // from SukkaW/Surge always-realip and ShellCrash/Lanlan fake-ip lists.
    'time-ios.apple.com',
    '+.srv.nintendo.net',
    'xbox.*.microsoft.com',
    'teredo.*.*',
    'teredo.*.*.*'
  ]))
  // v5.4.22 #1 借鉴 Proxy-override：QUIC SNI 嗅探（对齐 CMFA/OpenClash 的 sniffer）。
  //   force-dns-mapping 把真实 IP 连接（含 batch A 放进 fake-ip-filter 的域名，如 mcdn.bilivideo.cn）
  //   映射回域名，使 QUIC 精细化的 GEOSITE/RULE-SET 匹配对真 IP QUIC 同样生效；否则真 IP QUIC 会被
  //   NOT,((GEOSITE,cn)) 误判 REJECT。skip-dst-address 跳过 Telegram 网段（MTProto 会干扰嗅探）。
  config.sniffer = {
    enable: true,
    'parse-pure-ip': true,
    'force-dns-mapping': true,
    'override-destination': true,
    sniff: {
      HTTP: { ports: ['80', '8080-8880'], 'override-destination': true },
      TLS: { ports: ['443', '8443'] },
      QUIC: { ports: ['443', '8443', '4433'] }
    },
    'skip-domain': ['+.push.apple.com'],
    'skip-dst-address': ['91.105.192.0/23', '91.108.4.0/22', '91.108.8.0/21', '91.108.16.0/21', '91.108.56.0/22', '95.161.64.0/20', '149.154.160.0/20', '185.76.151.0/24', '2001:67c:4e8::/48', '2001:b28:f23c::/47', '2001:b28:f23f::/48', '2a0a:f280:203::/48']
  }
  // v5.4.1 P3: Mixed Listeners——按地区分配端口，SwitchyOmega 一键切地区
  if (!config.listeners) config.listeners = []
  var regionPorts = [
    { name: 'MIXED-HK', port: 50000, proxy: SMART.HK },
    { name: 'MIXED-SG', port: 50001, proxy: SMART.SG },
    { name: 'MIXED-TW', port: 50002, proxy: SMART.TW },
    { name: 'MIXED-JP', port: 50003, proxy: SMART.JPKR },
    { name: 'MIXED-US', port: 50004, proxy: SMART.US },
    { name: 'MIXED-EU', port: 50005, proxy: SMART.EU },
    { name: 'MIXED-DIRECT', port: 10086, proxy: 'DIRECT' }
  ]
  var existingPorts = new Set(config.listeners.map(function(l) { return l.port }))
  regionPorts.forEach(function(r) {
    if (!existingPorts.has(r.port)) config.listeners.push({ name: r.name, type: 'mixed', port: r.port, proxy: r.proxy })
  })
  if (!config.tun) config.tun = {}
  if (!config.tun['exclude-process']) config.tun['exclude-process'] = []
  // WorkPro processes must enter TUN and match the fused PROCESS-NAME DIRECT rules.
  var gcuExcludes = ['GCUService.exe', 'GCUBridge.exe', 'GSCService.exe', 'gsupservice.exe', 'gchsvc.exe']
  gcuExcludes.forEach(function(proc) {
    if (config.tun['exclude-process'].indexOf(proc) === -1) { config.tun['exclude-process'].push(proc) }
  })
  return SckiSubscriptionAdapter.applyNodeDns(config, nodeDnsHints, nodeDnsProfile || SCKI_SUBSCRIPTION_ADAPTER_PROFILE)
}

function uniqList(list) {
  var seen = {}
  return list.filter(function(item) {
    if (!item || seen[item]) return false
    seen[item] = true
    return true
  })
}

function sanitizeFakeIpFilterEntries(list, mode) {
  // 仅缺省或显式 blacklist 共享真实 IP 豁免语义；非法模式也不继承。
  if (mode !== undefined && (typeof mode !== 'string' || mode.trim().toLowerCase() !== 'blacklist')) return []
  if (!Array.isArray(list)) return []
  return list.map(function(item) {
    return typeof item === 'string' ? item.trim() : ''
  }).filter(function(item) {
    if (!item || /\s/.test(item)) return false
    // cleanupSubscription() replaces all source rule-providers with the fused set.
    if (/^rule-set:/i.test(item)) return false
    // Rule-mode entries are incompatible with the blacklist list we emit here.
    if (/^(?:RULE-SET|GEOSITE|DOMAIN(?:-SUFFIX|-KEYWORD|-REGEX)?|IP-CIDR6?|MATCH),/i.test(item)) return false
    return true
  })
}

// ================================================================
//  模块 J：清理订阅自带的旧组和旧规则
// ================================================================

function cleanupSubscription(config) {
  // v5.2.6 FIX#26-P0: 清空订阅自带的所有 proxy-groups
  //   原 4 关键词黑名单（负载均衡/自动选择/手动选择/节点选择）只能清除部分机场模板，
  //   机场若提供地区组（🇭🇰 香港 / 🇹🇼 台湾 / …）或流媒体组，会和本脚本 18 Smart + 31 业务组共存，
  //   用户端会看到 70+ 甚至 80+ 代理组（本脚本期望恰好 53 个）。
  //   本脚本 53 个组是唯一权威来源：业务组只引用 SMART.* / DIRECT / REJECT，Smart 组只引用
  //   config.proxies 里的节点名，不依赖任何订阅原生组，所以可以安全地整体清空。
  var removed = (config['proxy-groups'] || []).length
  config['proxy-groups'] = []
  if (removed > 0) console.log(`[${VERSION}] Removed ${removed} subscription proxy-groups`)
  config.rules = []
  config['rule-providers'] = {}
}

// ================================================================
//  模块 K：注入智能 TLS 指纹
// ================================================================

function _simpleHash(str) {
  var hash = 0
  for (var i = 0; i < str.length; i++) { hash = ((hash << 5) - hash) + str.charCodeAt(i); hash |= 0 }
  // >>> 0 converts to unsigned 32-bit; avoids Math.abs(-2147483648) === -2147483648 edge case
  return hash >>> 0
}

function injectSmartFingerprint(config) {
  if (!Array.isArray(config.proxies)) return
  const fpByPurpose = { STREAM: 'chrome', GAME: 'ios', SOCIAL: 'firefox', DEV: 'edge' }
  const fpFallbackCandidates = ['chrome','firefox','safari','ios','android','edge']
  config.proxies.forEach(p => {
    if (!p || typeof p !== 'object') return
    // v5.2.0 FIX#15: 先判断协议类型，再判断是否需要指纹（逻辑顺序优化）
    if (['vless','vmess','trojan'].indexOf(p.type) === -1) return
    const isReality = !!(p['reality-opts'] || p['reality_opts'])
    const flow = (p.flow || '').toLowerCase()
    const isXTLS = /xtls-rprx/.test(flow)
    // 仅对 TLS 或 Reality/XTLS 节点注入指纹（非加密连接无需指纹）
    if (!p.tls && !isReality && !isXTLS) return
    // v5.1.6 P0-FIX#4: 不覆盖节点已有 fingerprint（机场可能为 Reality 节点调优过）
    if (p['client-fingerprint']) return
    let chosenFP = null
    const name = String(p.name)
    if (/netflix|youtube|hulu|primevideo|disney|twitch|tiktok/i.test(name)) { chosenFP = fpByPurpose.STREAM }
    else if (/game|steam|playstation|nintendo|epic|valorant/i.test(name)) { chosenFP = fpByPurpose.GAME }
    else if (/twitter|facebook|instagram|snapchat|linkedin/i.test(name)) { chosenFP = fpByPurpose.SOCIAL }
    else if (/api|dev|github|gitlab|npm|pypi|docker/i.test(name)) { chosenFP = fpByPurpose.DEV }
    if (!chosenFP) { const idx = _simpleHash(name) % fpFallbackCandidates.length; chosenFP = fpFallbackCandidates[idx] }
    p['client-fingerprint'] = chosenFP
  })
}

// ================================================================
//  模块 L：proxy-groups 最终排序
// ================================================================

function sortProxyGroups(config) {
  const bizGroups = [], smartGroups = [], otherGroups = []
  const bizNames = new Set(Object.values(BIZ))
  const smartNames = new Set(Object.values(SMART).concat([GLOBAL_AUTO]))
  config['proxy-groups'].forEach(g => {
    if (!g || !g.name) return
    if (bizNames.has(g.name)) { bizGroups.push(g) }
    else if (smartNames.has(g.name) || g.type === 'smart') { smartGroups.push(g) }
    else { otherGroups.push(g) }
  })
  const bizOrder = Object.values(BIZ)
  bizGroups.sort((a, b) => bizOrder.indexOf(a.name) - bizOrder.indexOf(b.name))
  const smartOrder = [SMART.GLOBAL, GLOBAL_AUTO].concat(Object.values(SMART))
  smartGroups.sort((a, b) => { const ia = smartOrder.indexOf(a.name); const ib = smartOrder.indexOf(b.name); return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib) })
  // v5.4.5: 🌍 全球节点置顶，方便查看全部节点状态和测速
  var globalGroup = smartGroups.find(function(g) { return g.name === SMART.GLOBAL })
  var globalAutoGroup = smartGroups.filter(function(g) { return g.name === GLOBAL_AUTO })
  var restSmartGroups = smartGroups.filter(function(g) { return g.name !== SMART.GLOBAL && g.name !== GLOBAL_AUTO })
  config['proxy-groups'] = globalGroup ? [globalGroup, ...globalAutoGroup, ...bizGroups, ...restSmartGroups, ...otherGroups] : [...bizGroups, ...smartGroups, ...otherGroups]
}

// ================================================================
//  主函数
// ================================================================

function main(config) {
  try {
    if (!config || typeof config !== 'object') return config
    var localDefaults = {}
    localDefaults.healthCheckProfile = 'standard'; try { localDefaults.healthCheckProfile = SCKI_HEALTH_CHECK_PROFILE } catch (_) {}
    localDefaults.quicPolicy = 'block-foreign'; try { localDefaults.quicPolicy = SCKI_QUIC_POLICY } catch (_) {}
    localDefaults.zeroTierPlanetProxy = false; try { localDefaults.zeroTierPlanetProxy = SCKI_ZEROTIER_PLANET_PROXY } catch (_) {}
    localDefaults.browserUdpPolicy = 'off'; try { localDefaults.browserUdpPolicy = SCKI_BROWSER_UDP_POLICY } catch (_) {}
    localDefaults.aiHongKongPolicy = 'allow'; try { localDefaults.aiHongKongPolicy = SCKI_AI_HONG_KONG_POLICY } catch (_) {}
    localDefaults.subscriptionAdapterProfile = 'adaptive'; try { localDefaults.subscriptionAdapterProfile = SCKI_SUBSCRIPTION_ADAPTER_PROFILE } catch (_) {}
    localDefaults.nodeIpVersionPolicy = 'off'; try { localDefaults.nodeIpVersionPolicy = SCKI_NODE_IP_VERSION_POLICY } catch (_) {}
    localDefaults.chainProxy = false; try { localDefaults.chainProxy = SCKI_CHAIN_PROXY } catch (_) {}
    SckiTrafficOptions.validate(localDefaults)

    var runtimeOptions = SckiTrafficOptions.resolveCompatibleOptions(ruleOptionsEnable, localDefaults)
    SckiTrafficOptions.validate(runtimeOptions)
    var rawCustomProxies = typeof SCKI_CUSTOM_PROXIES !== 'undefined' ? SCKI_CUSTOM_PROXIES : []
    try { SckiTrafficOptions.prepareCustomProxies(rawCustomProxies, [], false, '') } catch (customError) { console.log(`[${VERSION}] Custom proxy rejected: ${customError.message}`); return config }
    var nodePlan = SckiSubscriptionNodeFilter.preflight(config, Object.values(SMART).concat([GLOBAL_AUTO], Object.values(BIZ), [SckiClashPartyZeroTier.groupName]), SCKI_MAX_NODE_MULTIPLIER)
    if (!nodePlan.ok) {
      console.log(`[${VERSION}] Node preflight rejected: ${nodePlan.reason}${nodePlan.reason === 'provider-input' ? '; flatten in SubStore for provider subscriptions' : ''}`)
      return config
    }
    if (runtimeOptions.zeroTierPlanetProxy) {
      SckiTrafficOptions.requireZeroTierPlanetProxyTarget(true, classifyAllNodes(nodePlan.proxies).US.length ? [SMART.US] : [])
    }
    if (nodePlan.sourceCount === 0 && nodePlan.flattenedProviders === 0) return config
    // These source structures are used by overwriteGeneral; reject malformed shapes before any write.
    if (config.listeners && (!Array.isArray(config.listeners) || config.listeners.some(function(item) { return !item || Object.prototype.toString.call(item) !== '[object Object]' }))) {
      console.log(`[${VERSION}] Node preflight rejected: invalid-listeners-shape`)
      return config
    }
    if (config.tun && (Object.prototype.toString.call(config.tun) !== '[object Object]' ||
        (config.tun['exclude-process'] && (!Array.isArray(config.tun['exclude-process']) || config.tun['exclude-process'].some(function(item) { return typeof item !== 'string' }))))) {
      console.log(`[${VERSION}] Node preflight rejected: invalid-tun-shape`)
      return config
    }
    // Preflight is side-effect free; commit its plan before DNS capture and subscription cleanup.
    if (!Array.isArray(config.proxies)) config.proxies = []
    else config.proxies.splice(0, config.proxies.length)
    for (var np = 0; np < nodePlan.proxies.length; np++) config.proxies.push(nodePlan.proxies[np])
    SckiTrafficOptions.applyNodeIpVersionPolicy(config.proxies, runtimeOptions.nodeIpVersionPolicy)
    if (nodePlan.flattenedProviders > 0) delete config['proxy-providers']
    console.log(`[${VERSION}] Node filter kept=${nodePlan.proxies.length} inline=${nodePlan.flattenedNodes} providers=${nodePlan.flattenedProviders} info=${nodePlan.removedInfo} multiplier=${nodePlan.removedRate} duplicate=${nodePlan.duplicates}`)
    console.log(`[${VERSION}] Start processing, ${config.proxies.length} proxies`)
    if (!Array.isArray(config['proxy-groups'])) config['proxy-groups'] = []
    if (!Array.isArray(config.rules)) config.rules = []
    logClashPartyDnsGuardBoundary(config)
    var activeNodeServers = collectActiveSubscriptionNodeServers(config.proxies)
    var nodeDnsHints = SckiSubscriptionAdapter.captureNodeDns(config, activeNodeServers, runtimeOptions.subscriptionAdapterProfile)
    var nodeDnsReport = overwriteGeneral(config, nodeDnsHints, runtimeOptions.subscriptionAdapterProfile)
    logSubscriptionAdapterReport(nodeDnsReport)
    cleanupSubscription(config)
    injectSmartFingerprint(config)
    var c = classifyAllNodes(config.proxies)
    console.log(`[${VERSION}] Classification: ALL=${c.ALL.length} HOME_ALL=${c.HOME_ALL.length} HK=${c.HK.length}/${c.HOME_HK.length} TW=${c.TW.length}/${c.HOME_TW.length} CN=${c.CN.length}/${c.HOME_CN.length} JP=${c.JP.length}/${c.HOME_JP.length} KR=${c.KR.length}/${c.HOME_KR.length} SG=${c.SG.length}/${c.HOME_SG.length} US=${c.US.length}/${c.HOME_US.length} EU=${c.EU.length}/${c.HOME_EU.length} AM=${c.AM.length}/${c.HOME_AM.length} AF=${c.AF.length}/${c.HOME_AF.length} APAC_OTHER=${c.APAC_OTHER.length}/${c.HOME_APAC_OTHER.length} OTHER=${c.OTHER.length}/${c.HOME_OTHER.length}`)
    var jpkrNodes = c.JP.concat(c.KR)
    // v5.4.1 FIX: SG 同时存在于狮城组（独立）和亚太组（对标 US 在 美洲组）
    var apacNodes = c.HK.concat(c.TW, c.CN, c.JP, c.KR, c.SG, c.APAC_OTHER)
    var americasNodes = c.US.concat(c.AM)
    var homeJpkrNodes = c.HOME_JP.concat(c.HOME_KR)
    var homeApacNodes = c.HOME_HK.concat(c.HOME_TW, c.HOME_CN, c.HOME_JP, c.HOME_KR, c.HOME_SG, c.HOME_APAC_OTHER)
    var homeAmericasNodes = c.HOME_US.concat(c.HOME_AM)
    if (c.ALL.length) upsertSmartGroup(config, GLOBAL_AUTO, c.ALL)
    else config['proxy-groups'].push({ name: SMART.GLOBAL, type: 'select', proxies: ['REJECT'] })
    if (c.HOME_ALL.length > 0) upsertSmartGroup(config, SMART.GLOBAL_HOME, c.HOME_ALL)
    // v5.2.6 FIX#25-P0: 统一空区域不建组（原 HK/TW/JPKR/APAC/US fallback 到 apacNodes/c.ALL
    //   会把 HK/全节点 silently 塞入 🇹🇼 台湾节点 / 🇯🇵 日韩节点 —— 区域污染）
    //   SMART.GLOBAL 始终存在作为兜底；业务组对 STANDARD_PROXIES 的 filterProxies 会自动剔除未创建的组引用
    if (c.HK.length > 0) upsertSmartGroup(config, SMART.HK, c.HK)
    if (c.HOME_HK.length > 0) upsertSmartGroup(config, SMART.HK_HOME, c.HOME_HK)
    if (c.TW.length > 0) upsertSmartGroup(config, SMART.TW, c.TW)
    if (c.HOME_TW.length > 0) upsertSmartGroup(config, SMART.TW_HOME, c.HOME_TW)
    if (c.SG.length > 0) upsertSmartGroup(config, SMART.SG, c.SG)
    if (c.HOME_SG.length > 0) upsertSmartGroup(config, SMART.SG_HOME, c.HOME_SG)
    if (jpkrNodes.length > 0) upsertSmartGroup(config, SMART.JPKR, jpkrNodes)
    if (homeJpkrNodes.length > 0) upsertSmartGroup(config, SMART.JPKR_HOME, homeJpkrNodes)
    if (apacNodes.length > 0) upsertSmartGroup(config, SMART.APAC, apacNodes)
    if (homeApacNodes.length > 0) upsertSmartGroup(config, SMART.APAC_HOME, homeApacNodes)
    if (c.US.length > 0) upsertSmartGroup(config, SMART.US, c.US)
    if (c.HOME_US.length > 0) upsertSmartGroup(config, SMART.US_HOME, c.HOME_US)
    if (c.EU.length > 0) upsertSmartGroup(config, SMART.EU, c.EU)
    if (c.HOME_EU.length > 0) upsertSmartGroup(config, SMART.EU_HOME, c.HOME_EU)
    if (americasNodes.length > 0) upsertSmartGroup(config, SMART.AMERICAS, americasNodes)
    if (homeAmericasNodes.length > 0) upsertSmartGroup(config, SMART.AMERICAS_HOME, homeAmericasNodes)
    if (c.AF.length > 0) upsertSmartGroup(config, SMART.AFRICA, c.AF)
    if (c.HOME_AF.length > 0) upsertSmartGroup(config, SMART.AFRICA_HOME, c.HOME_AF)
    if (c.OTHER.length > 0) upsertSmartGroup(config, SMART.OTHER, c.OTHER)
    if (c.HOME_OTHER.length > 0) upsertSmartGroup(config, SMART.OTHER_HOME, c.HOME_OTHER)

    var customInfo = SckiTrafficOptions.installCustomProxies(config, rawCustomProxies, {
      chainEnabled: runtimeOptions.chainProxy,
      reservedGroupNames: Object.values(SMART).concat([GLOBAL_AUTO], Object.values(BIZ), ['🛰️ ZeroTier 根节点']),
      customGroupName: '🧩 自建节点',
      chainGroupName: '🔗 链式中转',
      customIcon: sckiGroupIcon('🧩 自建节点'),
      chainIcon: sckiGroupIcon('🔗 链式中转')
    })
    if (customInfo.installed) console.log()
    if (c.ALL.length) {
      var ordinaryRegions = [SMART.HK, SMART.TW, SMART.SG, SMART.JPKR, SMART.APAC, SMART.US, SMART.EU, SMART.AMERICAS, SMART.AFRICA, SMART.OTHER]
      var residentialRegions = [SMART.GLOBAL_HOME, SMART.HK_HOME, SMART.TW_HOME, SMART.SG_HOME, SMART.JPKR_HOME, SMART.APAC_HOME, SMART.US_HOME, SMART.EU_HOME, SMART.AMERICAS_HOME, SMART.AFRICA_HOME, SMART.OTHER_HOME]
      var createdGroups = new Set(config['proxy-groups'].map(function(group) { return group.name }))
      config['proxy-groups'].push({
        name: SMART.GLOBAL,
        type: 'select',
        proxies: [GLOBAL_AUTO].concat(customInfo && customInfo.installed ? [customInfo.customGroupName].concat(customInfo.chainGroupName ? [customInfo.chainGroupName] : []) : []).concat(ordinaryRegions.concat(residentialRegions).filter(function(name) { return createdGroups.has(name) })),
      })
    }

    // 收集实际创建的 Smart 组名，过滤业务组的 proxy 引用
    var activeSmartNames = new Set(config['proxy-groups'].filter(function(g) { return g && g.type === 'smart' }).map(function(g) { return g.name }))
    activeSmartNames.add('DIRECT'); activeSmartNames.add('REJECT')
    activeSmartNames.add(SMART.GLOBAL)
    console.log(`[${VERSION}] Active Smart groups: ${[...activeSmartNames].filter(function(n) { return n !== 'DIRECT' && n !== 'REJECT' }).join(', ')}`)

    injectBusinessGroups(config, activeSmartNames)
    applyMihomoFusedRuleSets(config)
    SckiTrafficOptions.applyAiHongKongPolicy(config, runtimeOptions.aiHongKongPolicy, c.HK, BIZ.AI)
    SckiTrafficOptions.applyHealthCheckProfile(config, runtimeOptions.healthCheckProfile, 'smart')
    SckiTrafficOptions.applyQuicPolicy(config.rules, runtimeOptions.quicPolicy)
    SckiClashPartyZeroTier.apply(config, runtimeOptions.zeroTierPlanetProxy)
    SckiTrafficOptions.applyBrowserUdpPolicy(config.rules, runtimeOptions.browserUdpPolicy)
    SckiTrafficOptions.applyBusinessGroupToggles(config, ruleOptionsEnable, SCKI_SERVICE_TOGGLES)
    applySckiGroupIcons(config)
    sortProxyGroups(config)
    console.log(`[${VERSION}] Done! Groups: ${config['proxy-groups'].length}, Rules: ${config.rules.length}, Providers: ${Object.keys(config['rule-providers']).length}`)
    return config
  } catch (e) {
    console.error(`[${VERSION}] Error:`, e)
    return config
  }
}
