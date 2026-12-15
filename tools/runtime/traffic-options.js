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
