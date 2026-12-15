'use strict';

// One trusted local schema for the existing writer, CLI and offline form.
const profiles = require('../runtime/subscription-adapter-profiles.json');
const definitions = {
  healthCheckProfile: { name:'SCKI_HEALTH_CHECK_PROFILE', values:['standard','power-save'], default:'standard', label:'节点测速', description:'标准 300 秒 / 省电 900 秒；保留按使用测速。' },
  quicPolicy: { name:'SCKI_QUIC_POLICY', values:['block-foreign','follow-rules'], default:'block-foreign', label:'海外 QUIC', description:'保留仓库默认拦截，或显式按后续规则处理。' },
  browserUdpPolicy: { name:'SCKI_BROWSER_UDP_POLICY', values:['off','reject'], default:'off', label:'Windows 浏览器 UDP', description:'默认关闭；拒绝仅匹配 Windows Chrome、Edge、Firefox 的全部 UDP，需 TUN 接管和进程识别。TCP 不变；HTTP/3 和 UDP 通话可能失败或回退，不保证覆盖全部 WebRTC。', optional:true, preserveOnUpdate:true },
  aiHongKongPolicy: { name:'SCKI_AI_HONG_KONG_POLICY', values:['allow','exclude'], default:'allow', label:'AI 服务香港节点', description:'默认允许；排除时仅从 AI 服务候选中移除已识别的香港节点。不会验证节点出口 IP 或服务可用性。', optional:true, preserveOnUpdate:true },
  zeroTierPlanetProxy: { name:'SCKI_ZEROTIER_PLANET_PROXY', type:'boolean', values:[true,false], default:false, label:'ZeroTier Planet 代理', description:'仅设备本地显式选择；默认关闭。', preserveOnUpdate:true },
  subscriptionAdapterProfile: { name:'SCKI_SUBSCRIPTION_ADAPTER_PROFILE', values:Object.keys(profiles.profiles), default:profiles.default, label:'订阅节点 DNS', description:'adaptive 为默认；enhanced 显式开启活动节点 hosts 与私有 DNS 回退；hosts-only 仅接收活动节点精确 IP 映射。', optional:true, preserveOnUpdate:true },
  maxNodeMultiplier: { name:'SCKI_MAX_NODE_MULTIPLIER', type:'nullable-positive-number', default:null, label:'节点倍率上限', description:'留空关闭筛选；只过滤明确高于上限的倍率。', optional:true, preserveOnUpdate:true },
  nodeIpVersionPolicy: { name:'SCKI_NODE_IP_VERSION_POLICY', values:['off','ipv4-prefer','ipv6-prefer'], default:'off', label:'节点 IP 版本', description:'默认关闭；仅对订阅节点写入 ip-version（IPv4 优先或 IPv6 优先），不影响自定义节点、直连和拒绝出站。', optional:true, preserveOnUpdate:true },
  chainProxy: { name:'SCKI_CHAIN_PROXY', type:'boolean', values:[true,false], default:false, label:'链式代理', description:'默认关闭；需在脚本顶部 SCKI_CUSTOM_PROXIES 中提供自定义节点后才会生成「自建节点」组；开启后自定义节点通过自动生成的「链式中转」组拨号。', optional:true, preserveOnUpdate:true },
};

function isValidValue(key, value) {
  if (!Object.hasOwn(definitions,key)) return false;
  const definition = definitions[key];
  if (definition.type === 'nullable-positive-number') return value === null || typeof value === 'number' && Number.isFinite(value) && value > 0;
  if (definition.type === 'boolean') return typeof value === 'boolean';
  return definition.values.includes(value);
}

function validateLocalOptions(options) {
  if (!options || Object.getPrototypeOf(options) !== Object.prototype || !Object.keys(options).length) throw new Error('localOptions must be a nonempty plain object');
  for (const [key,value] of Object.entries(options)) if (!isValidValue(key,value)) throw new Error(`Invalid trusted local option: ${key}`);
  return options;
}

module.exports = { definitions, isValidValue, validateLocalOptions };
