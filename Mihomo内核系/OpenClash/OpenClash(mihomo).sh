#!/bin/bash
. /usr/share/openclash/log.sh

# ============================================================================
# Clash Smart v6.0.35-oc-normal.34 — OpenClash 覆写脚本（非 Smart 内核 / url-test 区域组）
# Build: 2026-12-15
# ============================================================================
# 定位：与同目录 OpenClash(mihomo-smart).sh 规则 100% 等价的「非 Smart 内核」版本。
#       两者唯一区别：22 个区域组（11 全部 + 11 家宽）从 type: smart（uselightgbm）换成 type: url-test。
#       对齐 Clash Party v6.0.35 JS 基线。
#       适用场景：
#         - OpenClash 内核选的是 Meta(mihomo 稳定版) 而非 Meta Alpha，不支持 smart + LightGBM
#         - 或者明确想关闭 LightGBM ML 评估、只靠经典 url-test 延迟选路
#       需要 LightGBM 智能评估请改用 OpenClash(mihomo-smart).sh（Smart 版）。
# 架构：
#   • 22 url-test 区域组（11 全部 + 11 家宽；测速预设由本地 SCKI_HEALTH_CHECK_PROFILE 选择）
#   • 33 业务策略组（流媒体按平台拆分：TikTok / Netflix / Disney+ / HBO/Max / Hulu / Prime Video / YouTube / 音乐流媒体 / 其他国外流媒体）
#   • 148 融合 rule-providers（源 527 providers，全部 proxy: "🚫 受限网站"）
#   • 167 条 rules（源 986 rules；仅保留 19 条必要内联规则）
#   • DNS fake-ip + 嗅探（HTTP/TLS/QUIC）+ nameserver-policy 救援
#   • Ruby 阶段做：节点过滤 / 区域分类 / url-test 组生成 / TLS 指纹注入
# 规则源：rulesets/source/routing-graph.js v6.0.35。任何规则/组/DNS 改动必须先改源规则图，
#       再按生成链同步到此文件。参见仓库根目录 AGENTS.md。
# 变更历史：见 `Mihomo内核系/OpenClash/CHANGELOG.md`（Normal 部分）。
# ============================================================================



VERSION_TAG="v6.0.35-oc-normal.34"
CONFIG_FILE="$1"
LOG_FILE="/tmp/openclash.log"
SCKI_DEFAULT_HEALTH_CHECK_PROFILE="standard"
SCKI_DEFAULT_QUIC_POLICY="block-foreign"
SCKI_HEALTH_CHECK_PROFILE="${SCKI_HEALTH_CHECK_PROFILE:-$SCKI_DEFAULT_HEALTH_CHECK_PROFILE}"
SCKI_QUIC_POLICY="${SCKI_QUIC_POLICY:-$SCKI_DEFAULT_QUIC_POLICY}"
SCKI_SUBSCRIPTION_ADAPTER_PROFILE="${SCKI_SUBSCRIPTION_ADAPTER_PROFILE:-adaptive}"
SCKI_MAX_NODE_MULTIPLIER="${SCKI_MAX_NODE_MULTIPLIER:-}"
case "$SCKI_SUBSCRIPTION_ADAPTER_PROFILE" in
  off|policy|adaptive|enhanced|hosts-only) ;;
  *) SCKI_SUBSCRIPTION_ADAPTER_PROFILE="adaptive" ;;
esac
case "$SCKI_HEALTH_CHECK_PROFILE" in standard|power-save) ;; *) LOG_OUT "Error" "[Clash-Normal] Invalid SCKI_HEALTH_CHECK_PROFILE"; exit 1 ;; esac
case "$SCKI_QUIC_POLICY" in block-foreign|follow-rules) ;; *) LOG_OUT "Error" "[Clash-Normal] Invalid SCKI_QUIC_POLICY"; exit 1 ;; esac

umask 077
TMP_DIR="${TMPDIR:-/tmp}"
make_temp_file() {
  local prefix="$1"
  local temp_file=""
  temp_file="$(mktemp "$TMP_DIR/${prefix}.XXXXXX" 2>/dev/null)" && {
    printf '%s\n' "$temp_file"
    return 0
  }
  temp_file="$TMP_DIR/${prefix}.$$"
  ( set -C; : > "$temp_file" ) || exit 1
  printf '%s\n' "$temp_file"
}

OVERRIDE_YAML="$(make_temp_file clash_normal_override)"
RUBY_SCRIPT="$(make_temp_file clash_normal_ruby)"
STATUS_LOG="$(make_temp_file clash_normal_status)"
cleanup_temp_files() {
  rm -f "$OVERRIDE_YAML" "$RUBY_SCRIPT" "$STATUS_LOG"
}
trap cleanup_temp_files EXIT INT TERM

LOG_OUT "Info" "[Clash-Normal] $VERSION_TAG overwrite starting..."
LOG_OUT "Info" "[Clash-Normal] Processing: $CONFIG_FILE"
LOG_OUT "Info" "[Clash-Normal] Fused-rule build (v6.0.9, 33 business groups, non-Smart kernel)"

# ============================================================================
# OVERRIDE YAML
# ============================================================================
cat > "$OVERRIDE_YAML" << 'OVERRIDE_EOF'
hosts:
  one.one.one.one:
  - 1.1.1.1
  - 1.0.0.1
  cloudflare-dns.com:
  - 1.1.1.1
  - 1.0.0.1
  dns.google:
  - 8.8.8.8
  - 8.8.4.4
  dns.quad9.net: 9.9.9.9
  dns.alidns.com:
  - 223.5.5.5
  - 223.6.6.6
  doh.pub:
  - 119.29.29.29
dns:
  enable: true
  listen: 0.0.0.0:7874
  ipv6: false
  prefer-h3: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
  - +.lan
  - +.local
  - +.localdomain
  - +.home.arpa
  - +.msftconnecttest.com
  - +.msftncsi.com
  # v6.0.26 FAKEIP-REALIP: carrier login/portal and Steam LAN cache need real DNS.
  - +.cmpassport.com
  - id6.me
  - open.e.189.cn
  - mdn.open.wo.cn
  - opencloud.wostore.cn
  - auth.wosms.cn
  - +.10099.com.cn
  - lancache.steamcontent.com
  - localhost.ptlogin2.qq.com
  - localhost.sec.qq.com
  - localhost.work.weixin.qq.com
  - +.in-addr.arpa
  - +.ip6.arpa
  - time.*.com
  - time.*.gov
  - ntp.*.com
  - pool.ntp.org
  - +.ntp.org
  - +.pool.ntp.org
  - +.ntp.org.cn
  - +.time.edu.cn
  - time1.cloud.tencent.com
  - captive.apple.com
  - +.market.xiaomi.com
  - +.stun.*.*
  - +.stun.*.*.*
  - +.turn.*.*
  - +.turn.*.*.*
  - +.n.n.srv.nintendo.net
  - +.stun.playstation.net
  - +.xboxlive.com
  - stun.l.google.com
  - stun1.l.google.com
  - stun2.l.google.com
  - stun3.l.google.com
  - stun4.l.google.com
  - global.turn.twilio.com
  - +.rustdesk.com
  # v5.4.19 #3 借鉴 Proxy-override：远控/游戏/P2P 需真实 IP 才能打洞/直连（同 RustDesk 语义）
  - +.todesk.com
  - +.oray.com
  - +.sunlogin.com
  - +.teamviewer.com
  - +.anydesk.com
  - +.battlenet.com.cn
  - +.wotgame.cn
  - +.wggames.cn
  - +.wowsgame.cn
  - +.mcdn.bilivideo.cn
  - +.pub.3gppnetwork.org
  - +.bing.com
  - +.miwifi.com
  - +.courier.push.apple.com
  - +.miui.com
  - +.xiaomi.com
  - +.xiaomi.net
  - +.mijia.tech
  - +.gotui.com
  # v6.0.35 FAKEIP-REALIP: Cloudflare Tunnel connectors and Tailscale control-plane need real DNS.
  - +.argotunnel.com
  - +.tailscale.com
  - +.tailscale.io
  # v6.0.35 FAKEIP-REALIP: NTP/Xbox/Nintendo/Teredo real-DNS entries.
  - time-ios.apple.com
  - +.srv.nintendo.net
  - xbox.*.microsoft.com
  - teredo.*.*
  - teredo.*.*.*
  cache-algorithm: arc
  # 对齐 Clash Party v5.4.17 基线：default-nameserver 纯 IP，其它 resolver 固定 DoH
  # FIX#HOSTS-ALIGN: use-hosts 改 true（对齐主线启用 hosts 预解析，消除 fake-ip 冷启动循环依赖）
  use-hosts: true
  use-system-hosts: false
  respect-rules: true
  # v5.4.21 #4 借鉴 Proxy-override：default-nameserver DoH-over-IP + 1 明文兜底
  default-nameserver:
  - 'https://223.5.5.5/dns-query'
  - 'https://223.6.6.6/dns-query'
  - 'https://8.8.8.8/dns-query'
  - 'https://1.1.1.1/dns-query'
  - '223.5.5.5'
  nameserver-policy:
    # >>> SCKI BUSINESS DNS POLICY: BEGIN — generated from rulesets/source/business-dns-policy.json via routing-graph.js; run tools/sync-business-dns-policy.js.
    geosite:cn:
    - "https://dns.alidns.com/dns-query"
    - "https://doh.pub/dns-query"
    geosite:geolocation-!cn:
    - "https://cloudflare-dns.com/dns-query"
    - "https://dns.google/dns-query"
    "+.jsdelivr.net":
    - "https://cloudflare-dns.com/dns-query"
    - "https://dns.google/dns-query"
    "+.github.com":
    - "https://cloudflare-dns.com/dns-query"
    - "https://dns.google/dns-query"
    "+.githubusercontent.com":
    - "https://cloudflare-dns.com/dns-query"
    - "https://dns.google/dns-query"
    "+.githubassets.com":
    - "https://cloudflare-dns.com/dns-query"
    - "https://dns.google/dns-query"
    "+.fastly.net":
    - "https://cloudflare-dns.com/dns-query"
    - "https://dns.google/dns-query"
    # <<< SCKI BUSINESS DNS POLICY: END
  nameserver:
  - https://dns.alidns.com/dns-query
  - https://doh.pub/dns-query
  proxy-server-nameserver:
  - https://cloudflare-dns.com/dns-query
  - https://dns.google/dns-query
  - https://dns.alidns.com/dns-query
  - https://doh.pub/dns-query
  direct-nameserver:
  - https://dns.alidns.com/dns-query
  - https://doh.pub/dns-query
  # v5.4.19 #5 借鉴 Proxy-override：让 direct-nameserver 也遵循 nameserver-policy（默认 false）。policy 覆盖境外 CDN 与 geosite 级分流。
  direct-nameserver-follow-policy: true
  fallback:
  - https://cloudflare-dns.com/dns-query
  - https://dns.google/dns-query
  fallback-filter:
    geoip: true
    geoip-code: CN
    geosite:
    - gfw
    - geolocation-!cn
    ipcidr:
    - 240.0.0.0/4
    - 0.0.0.0/32
    - 127.0.0.0/8
    - 10.0.0.0/8
    - 192.168.0.0/16
    domain: []
find-process-mode: 'off'
sniffer:
  enable: true
  parse-pure-ip: true
  force-dns-mapping: true
  override-destination: true
  sniff:
    HTTP:
      ports:
      - '80'
      - 8080-8880
      override-destination: true
    TLS:
      ports:
      - '443'
      - '8443'
    QUIC:
      ports:
      - '443'
      - '8443'
      - '4433'
  skip-domain:
  - +.push.apple.com
  skip-dst-address:
  - 91.105.192.0/23
  - 91.108.4.0/22
  - 91.108.8.0/21
  - 91.108.16.0/21
  - 91.108.56.0/22
  - 95.161.64.0/20
  - 149.154.160.0/20
  - 185.76.151.0/24
  - 2001:67c:4e8::/48
  - 2001:b28:f23c::/47
  - 2001:b28:f23f::/48
  - 2a0a:f280:203::/48
  force-domain: []
  skip-src-address: []
unified-delay: true
tcp-concurrent: true
keep-alive-idle: 30
keep-alive-interval: 15
geodata-mode: true
# ★★ 优化 #1 ★★ standard → memconservative，节省 400-600MB
# memconservative 用 mmap 按需读 geosite/geoip 文件，代替 standard
# 一次性解压全部数据到内存构建 trie 的旧做法
geodata-loader: memconservative
geo-auto-update: true
geox-url:
  geoip: https://fastly.jsdelivr.net/gh/Loyalsoldier/geoip@release/geoip.dat
  mmdb: https://fastly.jsdelivr.net/gh/Loyalsoldier/geoip@release/Country.mmdb
  asn: https://fastly.jsdelivr.net/gh/Loyalsoldier/geoip@release/GeoLite2-ASN.mmdb
  geosite: https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat
profile:
  store-selected: true
  store-fake-ip: true
proxy-groups:
- name: 🤖 AI 服务
  type: select
  proxies: &id001
    - 🏡 全球家宽
    - 🏡 香港家宽
    - 🏡 台湾家宽
    - 🏡 狮城家宽
    - 🏡 日韩家宽
    - 🏡 亚太家宽
    - 🏡 美国家宽
    - 🏡 欧洲家宽
    - 🏡 美洲家宽
    - 🏡 非洲家宽
    - 🌍 全球节点
    - 🇭🇰 香港节点
    - 🇹🇼 台湾节点
    - 🇸🇬 狮城节点
    - 🇯🇵 日韩节点
    - 🌏 亚太节点
    - 🇺🇸 美国节点
    - 🇪🇺 欧洲节点
    - 🌎 美洲节点
    - 🌍 非洲节点
    - DIRECT
- name: 💰 加密货币
  type: select
  proxies: &id002
    - 🌍 全球节点
    - 🏡 全球家宽
    - 🇭🇰 香港节点
    - 🏡 香港家宽
    - 🇹🇼 台湾节点
    - 🏡 台湾家宽
    - 🇸🇬 狮城节点
    - 🏡 狮城家宽
    - 🇯🇵 日韩节点
    - 🏡 日韩家宽
    - 🌏 亚太节点
    - 🏡 亚太家宽
    - 🇺🇸 美国节点
    - 🏡 美国家宽
    - 🇪🇺 欧洲节点
    - 🏡 欧洲家宽
    - 🌎 美洲节点
    - 🏡 美洲家宽
    - 🌍 非洲节点
    - 🏡 非洲家宽
    - DIRECT
- name: 🏦 金融支付
  type: select
  proxies: *id002
- name: 💬 即时通讯
  type: select
  proxies: *id002
- name: 📱 社交媒体
  type: select
  proxies: *id002
- name: 🧑‍💼 会议协作
  type: select
  proxies: *id002
- name: 📺 国内流媒体
  type: select
  proxies: &id003
  - DIRECT
  - 🌍 全球节点
  - 🏡 全球家宽
  - 🇭🇰 香港节点
  - 🏡 香港家宽
  - 🇹🇼 台湾节点
  - 🏡 台湾家宽
  - 🇸🇬 狮城节点
  - 🏡 狮城家宽
  - 🇯🇵 日韩节点
  - 🏡 日韩家宽
  - 🌏 亚太节点
  - 🏡 亚太家宽
  - 🇺🇸 美国节点
  - 🏡 美国家宽
  - 🇪🇺 欧洲节点
  - 🏡 欧洲家宽
  - 🌎 美洲节点
  - 🏡 美洲家宽
  - 🌍 非洲节点
  - 🏡 非洲家宽
- name: 🎵 TikTok
  type: select
  proxies: *id002
- name: 🎥 Netflix
  type: select
  proxies: *id002
- name: 🎬 Disney+
  type: select
  proxies: *id002
- name: 📡 HBO/Max
  type: select
  proxies: *id002
- name: 📺 Hulu
  type: select
  proxies: *id002
- name: 🎬 Prime Video
  type: select
  proxies: *id002
- name: 📹 YouTube
  type: select
  proxies: *id002
- name: 🎵 音乐流媒体
  type: select
  proxies: *id002
- name: 🇭🇰 香港流媒体
  type: select
  proxies:
    - 🇭🇰 香港节点
    - 🏡 香港家宽
    - 🌍 全球节点
    - 🏡 全球家宽
    - 🇹🇼 台湾节点
    - 🏡 台湾家宽
    - 🇯🇵 日韩节点
    - 🏡 日韩家宽
    - 🌏 亚太节点
    - 🏡 亚太家宽
    - 🇺🇸 美国节点
    - 🏡 美国家宽
    - 🇪🇺 欧洲节点
    - 🏡 欧洲家宽
    - 🌎 美洲节点
    - 🏡 美洲家宽
    - 🌍 非洲节点
    - 🏡 非洲家宽
    - DIRECT
- name: 🇹🇼 台湾流媒体
  type: select
  proxies:
    - 🇹🇼 台湾节点
    - 🏡 台湾家宽
    - 🌍 全球节点
    - 🏡 全球家宽
    - 🇭🇰 香港节点
    - 🏡 香港家宽
    - 🇯🇵 日韩节点
    - 🏡 日韩家宽
    - 🌏 亚太节点
    - 🏡 亚太家宽
    - 🇺🇸 美国节点
    - 🏡 美国家宽
    - 🇪🇺 欧洲节点
    - 🏡 欧洲家宽
    - 🌎 美洲节点
    - 🏡 美洲家宽
    - 🌍 非洲节点
    - 🏡 非洲家宽
    - DIRECT
- name: 🇯🇵 日韩流媒体
  type: select
  proxies:
    - 🇯🇵 日韩节点
    - 🏡 日韩家宽
    - 🌍 全球节点
    - 🏡 全球家宽
    - 🇭🇰 香港节点
    - 🏡 香港家宽
    - 🇹🇼 台湾节点
    - 🏡 台湾家宽
    - 🌏 亚太节点
    - 🏡 亚太家宽
    - 🇺🇸 美国节点
    - 🏡 美国家宽
    - 🇪🇺 欧洲节点
    - 🏡 欧洲家宽
    - 🌎 美洲节点
    - 🏡 美洲家宽
    - 🌍 非洲节点
    - 🏡 非洲家宽
    - DIRECT
- name: 🇪🇺 欧洲流媒体
  type: select
  proxies:
    - 🇪🇺 欧洲节点
    - 🏡 欧洲家宽
    - 🌍 全球节点
    - 🏡 全球家宽
    - 🇭🇰 香港节点
    - 🏡 香港家宽
    - 🇹🇼 台湾节点
    - 🏡 台湾家宽
    - 🇯🇵 日韩节点
    - 🏡 日韩家宽
    - 🌏 亚太节点
    - 🏡 亚太家宽
    - 🇺🇸 美国节点
    - 🏡 美国家宽
    - 🌎 美洲节点
    - 🏡 美洲家宽
    - 🌍 非洲节点
    - 🏡 非洲家宽
    - DIRECT
- name: 🌐 其他国外流媒体
  type: select
  proxies: *id002
- name: 🕹️ 国内游戏
  type: select
  proxies: *id003
- name: 🎮 国外游戏
  type: select
  proxies: *id002
- name: 🔍 Google 服务
  type: select
  proxies: *id002
- name: 🔧 工具与服务
  type: select
  proxies: *id002
- name: Ⓜ️ 微软服务
  type: select
  proxies: *id002
- name: 🍎 苹果服务
  type: select
  proxies: *id003
- name: 📥 下载更新
  type: select
  proxies: *id002
- name: 🛰️ BT/PT Tracker
  type: select
  proxies:
  - REJECT
  - DIRECT
  - 🌍 全球节点
  - 🏡 全球家宽
  - 🇭🇰 香港节点
  - 🏡 香港家宽
  - 🌏 亚太节点
  - 🏡 亚太家宽
- name: 🏠 国内网站
  type: select
  proxies: *id003
- name: 🚫 受限网站
  type: select
  proxies: *id002
- name: 🌐 国外网站
  type: select
  proxies: *id002
- name: 🐟 漏网之鱼
  type: select
  proxies: *id002
- name: 🛑 广告拦截
  type: select
  proxies:
  - REJECT
  - DIRECT
OVERRIDE_EOF

# ============================================================================
# OVERRIDE YAML (续) — Fused Rule-Providers：127 项，对齐 Clash Party v6.0.9 主线
# 策略：
#   ✓ 与 Clash Party 主线（BIZ.GFW = '🚫 受限网站'）一致：所有 provider 都走 GFW 组
#     下载，在中国走代理、在印尼走 DIRECT，规避 jsdelivr/GitHub 冷启动死锁。
#   ✓ 22 url-test 区域组 + 33 业务组 + 132 融合 rule-providers + 151 条规则
#   ✓ 区域组统一 type: url-test + include-all-proxies / explicit proxies 分流
#   ✓ TLS 指纹注入（Ruby 阶段 _simple_hash 分配）
# ============================================================================
cat >> "$OVERRIDE_YAML" << 'OVERRIDE_EOF'
rule-providers:
  scki-fused-001-direct-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-001-direct-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-001-direct-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-001-direct-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-001-direct-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-001-direct-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-002-intl-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-002-intl-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-002-intl-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-003-payments-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-003-payments-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-003-payments-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-004-ai-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-004-ai-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-004-ai-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-005-cnmedia-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-005-cnmedia-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-005-cnmedia-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-006-cn-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-006-cn-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-006-cn-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-007-stream-jpkr-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-007-stream-jpkr-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-007-stream-jpkr-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-008-social-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-008-social-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-008-social-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-008-social-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-008-social-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-008-social-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-009-tiktok-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-009-tiktok-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-009-tiktok-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-009-tiktok-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-009-tiktok-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-009-tiktok-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-010-ad-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-010-ad-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-010-ad-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-010-ad-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-010-ad-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-010-ad-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-010-ad-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-010-ad-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-010-ad-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-011-tools-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-011-tools-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-011-tools-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-012-intl-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-012-intl-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-012-intl-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-013-ai-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-013-ai-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-013-ai-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-014-game-cn-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-014-game-cn-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-014-game-cn-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-015-microsoft-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-015-microsoft-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-015-microsoft-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-015-microsoft-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-015-microsoft-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-015-microsoft-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-016-ad-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-016-ad-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-016-ad-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-016-ad-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-016-ad-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-016-ad-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-016-ad-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-016-ad-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-016-ad-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-017-cn-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-017-cn-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-017-cn-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-018-direct-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-018-direct-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-018-direct-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-018-direct-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-018-direct-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-018-direct-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-019-work-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-019-work-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-019-work-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-020-crypto-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-020-crypto-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-020-crypto-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-021-gfw-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-021-gfw-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-021-gfw-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-022-youtube-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-022-youtube-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-022-youtube-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-023-ai-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-023-ai-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-023-ai-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-024-google-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-024-google-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-024-google-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-024-google-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-024-google-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-024-google-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-025-work-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-025-work-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-025-work-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-026-ai-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-026-ai-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-026-ai-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-026-ai-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-026-ai-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-026-ai-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-026-ai-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-026-ai-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-026-ai-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-027-intl-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-027-intl-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-027-intl-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-028-im-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-028-im-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-028-im-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-029-work-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-029-work-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-029-work-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-030-download-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-030-download-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-030-download-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-030-download-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-030-download-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-030-download-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-031-google-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-031-google-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-031-google-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-031-google-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-031-google-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-031-google-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-031-google-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-031-google-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-031-google-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-032-tools-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-032-tools-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-032-tools-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-033-ai-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-033-ai-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-033-ai-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-033-ai-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-033-ai-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-033-ai-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-033-ai-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-033-ai-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-033-ai-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-034-google-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-034-google-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-034-google-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-034-google-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-034-google-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-034-google-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-035-ai-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-035-ai-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-035-ai-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-035-ai-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-035-ai-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-035-ai-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-035-ai-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-035-ai-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-035-ai-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-036-crypto-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-036-crypto-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-036-crypto-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-036-crypto-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-036-crypto-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-036-crypto-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-037-payments-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-037-payments-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-037-payments-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-037-payments-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-037-payments-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-037-payments-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-038-microsoft-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-038-microsoft-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-038-microsoft-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-039-intl-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-039-intl-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-039-intl-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-040-direct-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-040-direct-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-040-direct-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-041-im-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-041-im-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-041-im-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-041-im-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-041-im-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-041-im-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-041-im-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-041-im-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-041-im-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-041-im-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-041-im-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-041-im-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-042-social-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-042-social-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-042-social-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-042-social-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-042-social-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-042-social-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-042-social-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-042-social-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-042-social-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-042-social-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-042-social-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-042-social-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-043-cn-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-043-cn-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-043-cn-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-044-social-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-044-social-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-044-social-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-045-work-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-045-work-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-045-work-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-045-work-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-045-work-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-045-work-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-045-work-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-045-work-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-045-work-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-046-direct-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-046-direct-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-046-direct-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-047-cnmedia-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-047-cnmedia-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-047-cnmedia-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-048-tiktok-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-048-tiktok-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-048-tiktok-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-050-netflix-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-050-netflix-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-050-netflix-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-050-netflix-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-050-netflix-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-050-netflix-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-051-disney-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-051-disney-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-051-disney-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-051-disney-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-051-disney-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-051-disney-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-052-hbo-max-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-052-hbo-max-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-052-hbo-max-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-052-hbo-max-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-052-hbo-max-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-052-hbo-max-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-053-hulu-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-053-hulu-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-053-hulu-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-053-hulu-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-053-hulu-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-053-hulu-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-054-prime-video-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-054-prime-video-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-054-prime-video-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-054-prime-video-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-054-prime-video-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-054-prime-video-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-055-intl-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-055-intl-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-055-intl-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-055-intl-site-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-055-intl-site-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-055-intl-site-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-055-intl-site-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-055-intl-site-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-055-intl-site-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-056-music-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-056-music-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-056-music-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-056-music-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-056-music-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-056-music-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-057-stream-hk-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-057-stream-hk-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-057-stream-hk-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-057-stream-hk-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-057-stream-hk-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-057-stream-hk-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-057-stream-hk-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-057-stream-hk-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-057-stream-hk-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-058-stream-tw-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-058-stream-tw-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-058-stream-tw-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-058-stream-tw-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-058-stream-tw-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-058-stream-tw-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-059-stream-jpkr-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-059-stream-jpkr-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-059-stream-jpkr-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-059-stream-jpkr-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-059-stream-jpkr-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-059-stream-jpkr-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-059-stream-jpkr-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-059-stream-jpkr-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-059-stream-jpkr-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-060-stream-eu-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-060-stream-eu-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-060-stream-eu-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-060-stream-eu-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-060-stream-eu-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-060-stream-eu-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-061-stream-other-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-061-stream-other-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-061-stream-other-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-061-stream-other-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-061-stream-other-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-061-stream-other-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-061-stream-other-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-061-stream-other-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-061-stream-other-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-062-tools-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-062-tools-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-062-tools-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-063-google-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-063-google-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-063-google-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-064-tools-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-064-tools-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-064-tools-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-064-tools-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-064-tools-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-064-tools-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-064-tools-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-064-tools-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-064-tools-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-065-microsoft-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-065-microsoft-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-065-microsoft-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-066-apple-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-066-apple-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-066-apple-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-066-apple-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-066-apple-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-066-apple-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-066-apple-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-066-apple-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-066-apple-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-067-download-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-067-download-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-067-download-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-067-download-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-067-download-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-067-download-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-067-download-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-067-download-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-067-download-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-068-tracker-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-068-tracker-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-068-tracker-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-068-tracker-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-068-tracker-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-068-tracker-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-068-tracker-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-068-tracker-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-068-tracker-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-069-gfw-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-069-gfw-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-069-gfw-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-069-gfw-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-069-gfw-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-069-gfw-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-069-gfw-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-069-gfw-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-069-gfw-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-070-game-cn-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-070-game-cn-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-070-game-cn-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-071-game-intl-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-071-game-intl-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-071-game-intl-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-071-game-intl-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-071-game-intl-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-071-game-intl-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-071-game-intl-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-071-game-intl-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-071-game-intl-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-072-intl-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-072-intl-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-072-intl-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-072-intl-site-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-072-intl-site-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-072-intl-site-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-072-intl-site-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-072-intl-site-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-072-intl-site-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-073-payments-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-073-payments-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-073-payments-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-074-cnmedia-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-074-cnmedia-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-074-cnmedia-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-074-cnmedia-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-074-cnmedia-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-074-cnmedia-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-074-cnmedia-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-074-cnmedia-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-074-cnmedia-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-075-cn-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-075-cn-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-075-cn-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-075-cn-site-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-075-cn-site-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-075-cn-site-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-076-direct-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-076-direct-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-076-direct-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-077-cn-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-077-cn-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-077-cn-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-077-cn-site-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-077-cn-site-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-077-cn-site-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-078-intl-site-domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-078-intl-site-domain.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-078-intl-site-domain.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-078-intl-site-ipcidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-078-intl-site-ipcidr.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-078-intl-site-ipcidr.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-078-intl-site-ipcidr-no-resolve:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-078-intl-site-ipcidr-no-resolve.mrs?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-078-intl-site-ipcidr-no-resolve.mrs"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-078-intl-site-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-078-intl-site-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-078-intl-site-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-079-im-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-079-im-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-079-im-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-080-netflix-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-080-netflix-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-080-netflix-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-081-social-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-081-social-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-081-social-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
  scki-fused-082-google-residual:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/rulesets/generated/fused/mihomo/scki-fused-082-google-residual.yaml?scki=v6.0.35"
    path: "./ruleset/v6.0.35/scki-fused-082-google-residual.yaml"
    interval: 86400
    size-limit: 12582912
    proxy: "🚫 受限网站"
rules:
- "RULE-SET,scki-fused-001-direct-domain,DIRECT"
- "RULE-SET,scki-fused-001-direct-ipcidr-no-resolve,DIRECT,no-resolve"
- "RULE-SET,scki-fused-002-intl-site-domain,🌐 国外网站"
- "RULE-SET,scki-fused-003-payments-domain,🏦 金融支付"
- "RULE-SET,scki-fused-004-ai-domain,🤖 AI 服务"
- "RULE-SET,scki-fused-005-cnmedia-domain,📺 国内流媒体"
- "RULE-SET,scki-fused-006-cn-site-domain,🏠 国内网站"
- "RULE-SET,scki-fused-007-stream-jpkr-domain,🇯🇵 日韩流媒体"
- "RULE-SET,scki-fused-008-social-domain,📱 社交媒体"
- "RULE-SET,scki-fused-008-social-residual,📱 社交媒体"
- "RULE-SET,scki-fused-009-tiktok-domain,🎵 TikTok"
- "RULE-SET,scki-fused-009-tiktok-residual,🎵 TikTok"
- "RULE-SET,scki-fused-010-ad-domain,🛑 广告拦截"
- "RULE-SET,scki-fused-010-ad-ipcidr,🛑 广告拦截"
- "RULE-SET,scki-fused-010-ad-residual,🛑 广告拦截"
- "RULE-SET,scki-fused-011-tools-domain,🔧 工具与服务"
- "RULE-SET,scki-fused-012-intl-site-domain,🌐 国外网站"
- "RULE-SET,scki-fused-013-ai-domain,🤖 AI 服务"
- "RULE-SET,scki-fused-014-game-cn-domain,🕹️ 国内游戏"
- "RULE-SET,scki-fused-015-microsoft-domain,Ⓜ️ 微软服务"
- "RULE-SET,scki-fused-015-microsoft-residual,Ⓜ️ 微软服务"
- "RULE-SET,scki-fused-016-ad-domain,🛑 广告拦截"
- "RULE-SET,scki-fused-016-ad-ipcidr,🛑 广告拦截"
- "RULE-SET,scki-fused-016-ad-residual,🛑 广告拦截"
- "RULE-SET,scki-fused-017-cn-site-domain,🏠 国内网站"
- "AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,youtube)),📹 YouTube"
- "AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,google)),🔍 Google 服务"
- "AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,microsoft)),Ⓜ️ 微软服务"
- "AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,apple)),🍎 苹果服务"
- "AND,((DST-PORT,443),(NETWORK,UDP),(NOT,((GEOSITE,cn)))),REJECT"
- "DST-PORT,7680,REJECT"
- "RULE-SET,scki-fused-018-direct-domain,DIRECT"
- "RULE-SET,scki-fused-018-direct-residual,DIRECT"
- "RULE-SET,scki-fused-019-work-residual,🧑‍💼 会议协作"
- "DST-PORT,26880,DIRECT"
- "DST-PORT,6540,DIRECT"
- "DST-PORT,33068,DIRECT"
- "DST-PORT,123,DIRECT"
- "DST-PORT,3478,DIRECT"
- "DST-PORT,3479,DIRECT"
- "DST-PORT,5349,DIRECT"
- "DST-PORT,19302,DIRECT"
- "DST-PORT,19305,DIRECT"
- "DST-PORT,19307,DIRECT"
- "RULE-SET,scki-fused-020-crypto-domain,💰 加密货币"
- "RULE-SET,scki-fused-021-gfw-domain,🚫 受限网站"
- "RULE-SET,scki-fused-022-youtube-domain,📹 YouTube"
- "RULE-SET,scki-fused-023-ai-domain,🤖 AI 服务"
- "RULE-SET,scki-fused-024-google-domain,🔍 Google 服务"
- "RULE-SET,scki-fused-024-google-residual,🔍 Google 服务"
- "RULE-SET,scki-fused-025-work-domain,🧑‍💼 会议协作"
- "RULE-SET,scki-fused-026-ai-domain,🤖 AI 服务"
- "RULE-SET,scki-fused-026-ai-ipcidr,🤖 AI 服务"
- "RULE-SET,scki-fused-026-ai-residual,🤖 AI 服务"
- "RULE-SET,scki-fused-027-intl-site-domain,🌐 国外网站"
- "RULE-SET,scki-fused-028-im-domain,💬 即时通讯"
- "RULE-SET,scki-fused-029-work-domain,🧑‍💼 会议协作"
- "RULE-SET,scki-fused-030-download-domain,📥 下载更新"
- "RULE-SET,scki-fused-030-download-residual,📥 下载更新"
- "RULE-SET,scki-fused-031-google-domain,🔍 Google 服务"
- "RULE-SET,scki-fused-031-google-ipcidr,🔍 Google 服务"
- "RULE-SET,scki-fused-031-google-ipcidr-no-resolve,🔍 Google 服务,no-resolve"
- "AND,((PROCESS-NAME,Code Helper),(DOMAIN,api.github.com)),🤖 AI 服务"
- "AND,((PROCESS-NAME,Code Helper (Plugin)),(DOMAIN,api.github.com)),🤖 AI 服务"
- "RULE-SET,scki-fused-032-tools-domain,🔧 工具与服务"
- "RULE-SET,scki-fused-033-ai-domain,🤖 AI 服务"
- "RULE-SET,scki-fused-033-ai-ipcidr-no-resolve,🤖 AI 服务,no-resolve"
- "RULE-SET,scki-fused-033-ai-residual,🤖 AI 服务"
- "RULE-SET,scki-fused-034-google-domain,🔍 Google 服务"
- "RULE-SET,scki-fused-034-google-residual,🔍 Google 服务"
- "RULE-SET,scki-fused-035-ai-domain,🤖 AI 服务"
- "RULE-SET,scki-fused-035-ai-ipcidr-no-resolve,🤖 AI 服务,no-resolve"
- "RULE-SET,scki-fused-035-ai-residual,🤖 AI 服务"
- "RULE-SET,scki-fused-036-crypto-domain,💰 加密货币"
- "RULE-SET,scki-fused-036-crypto-residual,💰 加密货币"
- "RULE-SET,scki-fused-037-payments-domain,🏦 金融支付"
- "RULE-SET,scki-fused-037-payments-residual,🏦 金融支付"
- "RULE-SET,scki-fused-038-microsoft-domain,Ⓜ️ 微软服务"
- "RULE-SET,scki-fused-039-intl-site-domain,🌐 国外网站"
- "RULE-SET,scki-fused-040-direct-domain,DIRECT"
- "RULE-SET,scki-fused-041-im-domain,💬 即时通讯"
- "RULE-SET,scki-fused-041-im-ipcidr,💬 即时通讯"
- "RULE-SET,scki-fused-041-im-ipcidr-no-resolve,💬 即时通讯,no-resolve"
- "RULE-SET,scki-fused-041-im-residual,💬 即时通讯"
- "RULE-SET,scki-fused-042-social-domain,📱 社交媒体"
- "RULE-SET,scki-fused-042-social-ipcidr,📱 社交媒体"
- "RULE-SET,scki-fused-042-social-ipcidr-no-resolve,📱 社交媒体,no-resolve"
- "RULE-SET,scki-fused-042-social-residual,📱 社交媒体"
- "RULE-SET,scki-fused-043-cn-site-domain,🏠 国内网站"
- "RULE-SET,scki-fused-044-social-domain,📱 社交媒体"
- "RULE-SET,scki-fused-045-work-domain,🧑‍💼 会议协作"
- "RULE-SET,scki-fused-045-work-ipcidr,🧑‍💼 会议协作"
- "RULE-SET,scki-fused-045-work-residual,🧑‍💼 会议协作"
- "RULE-SET,scki-fused-046-direct-domain,DIRECT"
- "RULE-SET,scki-fused-047-cnmedia-domain,📺 国内流媒体"
- "RULE-SET,scki-fused-048-tiktok-domain,🎵 TikTok"
- "RULE-SET,scki-fused-050-netflix-domain,🎥 Netflix"
- "RULE-SET,scki-fused-050-netflix-ipcidr-no-resolve,🎥 Netflix,no-resolve"
- "RULE-SET,scki-fused-051-disney-domain,🎬 Disney+"
- "RULE-SET,scki-fused-051-disney-residual,🎬 Disney+"
- "RULE-SET,scki-fused-052-hbo-max-domain,📡 HBO/Max"
- "RULE-SET,scki-fused-052-hbo-max-residual,📡 HBO/Max"
- "RULE-SET,scki-fused-053-hulu-domain,📺 Hulu"
- "RULE-SET,scki-fused-053-hulu-residual,📺 Hulu"
- "RULE-SET,scki-fused-054-prime-video-domain,🎬 Prime Video"
- "RULE-SET,scki-fused-054-prime-video-residual,🎬 Prime Video"
- "RULE-SET,scki-fused-055-intl-site-domain,🌐 国外网站"
- "RULE-SET,scki-fused-055-intl-site-ipcidr,🌐 国外网站"
- "RULE-SET,scki-fused-055-intl-site-residual,🌐 国外网站"
- "RULE-SET,scki-fused-056-music-domain,🎵 音乐流媒体"
- "RULE-SET,scki-fused-056-music-ipcidr,🎵 音乐流媒体"
- "RULE-SET,scki-fused-057-stream-hk-domain,🇭🇰 香港流媒体"
- "RULE-SET,scki-fused-057-stream-hk-ipcidr-no-resolve,🇭🇰 香港流媒体,no-resolve"
- "RULE-SET,scki-fused-057-stream-hk-residual,🇭🇰 香港流媒体"
- "RULE-SET,scki-fused-058-stream-tw-domain,🇹🇼 台湾流媒体"
- "RULE-SET,scki-fused-058-stream-tw-residual,🇹🇼 台湾流媒体"
- "RULE-SET,scki-fused-059-stream-jpkr-domain,🇯🇵 日韩流媒体"
- "RULE-SET,scki-fused-059-stream-jpkr-ipcidr,🇯🇵 日韩流媒体"
- "RULE-SET,scki-fused-059-stream-jpkr-residual,🇯🇵 日韩流媒体"
- "RULE-SET,scki-fused-060-stream-eu-domain,🇪🇺 欧洲流媒体"
- "RULE-SET,scki-fused-060-stream-eu-residual,🇪🇺 欧洲流媒体"
- "RULE-SET,scki-fused-061-stream-other-domain,🌐 其他国外流媒体"
- "RULE-SET,scki-fused-061-stream-other-ipcidr,🌐 其他国外流媒体"
- "RULE-SET,scki-fused-061-stream-other-residual,🌐 其他国外流媒体"
- "RULE-SET,scki-fused-062-tools-domain,🔧 工具与服务"
- "RULE-SET,scki-fused-063-google-domain,🔍 Google 服务"
- "RULE-SET,scki-fused-064-tools-domain,🔧 工具与服务"
- "RULE-SET,scki-fused-064-tools-ipcidr,🔧 工具与服务"
- "RULE-SET,scki-fused-064-tools-residual,🔧 工具与服务"
- "RULE-SET,scki-fused-065-microsoft-domain,Ⓜ️ 微软服务"
- "RULE-SET,scki-fused-066-apple-domain,🍎 苹果服务"
- "RULE-SET,scki-fused-066-apple-ipcidr,🍎 苹果服务"
- "RULE-SET,scki-fused-066-apple-residual,🍎 苹果服务"
- "RULE-SET,scki-fused-067-download-domain,📥 下载更新"
- "RULE-SET,scki-fused-067-download-ipcidr,📥 下载更新"
- "RULE-SET,scki-fused-067-download-residual,📥 下载更新"
- "RULE-SET,scki-fused-068-tracker-domain,🛰️ BT/PT Tracker"
- "RULE-SET,scki-fused-068-tracker-ipcidr,🛰️ BT/PT Tracker"
- "RULE-SET,scki-fused-068-tracker-residual,🛰️ BT/PT Tracker"
- "RULE-SET,scki-fused-069-gfw-domain,🚫 受限网站"
- "RULE-SET,scki-fused-069-gfw-ipcidr-no-resolve,🚫 受限网站,no-resolve"
- "RULE-SET,scki-fused-069-gfw-residual,🚫 受限网站"
- "RULE-SET,scki-fused-070-game-cn-domain,🕹️ 国内游戏"
- "RULE-SET,scki-fused-071-game-intl-domain,🎮 国外游戏"
- "RULE-SET,scki-fused-071-game-intl-ipcidr,🎮 国外游戏"
- "RULE-SET,scki-fused-071-game-intl-residual,🎮 国外游戏"
- "RULE-SET,scki-fused-072-intl-site-domain,🌐 国外网站"
- "RULE-SET,scki-fused-072-intl-site-ipcidr,🌐 国外网站"
- "RULE-SET,scki-fused-072-intl-site-residual,🌐 国外网站"
- "RULE-SET,scki-fused-073-payments-domain,🏦 金融支付"
- "RULE-SET,scki-fused-074-cnmedia-domain,📺 国内流媒体"
- "RULE-SET,scki-fused-074-cnmedia-ipcidr,📺 国内流媒体"
- "RULE-SET,scki-fused-074-cnmedia-residual,📺 国内流媒体"
- "RULE-SET,scki-fused-075-cn-site-domain,🏠 国内网站"
- "RULE-SET,scki-fused-075-cn-site-ipcidr-no-resolve,🏠 国内网站,no-resolve"
- "RULE-SET,scki-fused-076-direct-domain,DIRECT"
- "RULE-SET,scki-fused-077-cn-site-domain,🏠 国内网站"
- "RULE-SET,scki-fused-077-cn-site-residual,🏠 国内网站"
- "RULE-SET,scki-fused-078-intl-site-domain,🌐 国外网站"
- "RULE-SET,scki-fused-078-intl-site-ipcidr,🌐 国外网站"
- "RULE-SET,scki-fused-078-intl-site-ipcidr-no-resolve,🌐 国外网站,no-resolve"
- "RULE-SET,scki-fused-078-intl-site-residual,🌐 国外网站"
- "RULE-SET,scki-fused-079-im-residual,💬 即时通讯"
- "RULE-SET,scki-fused-080-netflix-residual,🎥 Netflix"
- "RULE-SET,scki-fused-081-social-residual,📱 社交媒体"
- "RULE-SET,scki-fused-082-google-residual,🔍 Google 服务"
- "MATCH,🐟 漏网之鱼"

OVERRIDE_EOF


# ============================================================================
# Ruby Script — 节点过滤、区域分类、url-test 组生成、TLS 指纹注入
# ★ 核心架构：22 个区域组（11 全部 + 11 家宽）type: url-test + include-all-proxies/explicit proxies ★
# ============================================================================
cat > "$RUBY_SCRIPT" << 'RUBY_EOF'
#!/usr/bin/env ruby
# encoding: utf-8
require 'yaml'
require 'digest'

VERSION = "v6.0.35-oc-normal.34"

STATUS_LOG = ARGV[2]
def status(msg); File.open(STATUS_LOG, 'a') { |f| f.puts(msg) }; end

config_path   = ARGV[0]
override_path = ARGV[1]
health_profile = ARGV[5]
quic_policy = ARGV[6]
raise ArgumentError, 'invalid health check profile' unless %w[standard power-save].include?(health_profile)
raise ArgumentError, 'invalid QUIC policy' unless %w[block-foreign follow-rules].include?(quic_policy)
SCKI_SOURCE_QUIC_RULES = ["AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,youtube)),📹 YouTube","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,google)),🔍 Google 服务","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,microsoft)),Ⓜ️ 微软服务","AND,((DST-PORT,443),(NETWORK,UDP),(GEOSITE,apple)),🍎 苹果服务","AND,((DST-PORT,443),(NETWORK,UDP),(NOT,((GEOSITE,cn)))),REJECT"].freeze

config   = YAML.load_file(config_path, permitted_classes: [Symbol], aliases: true)
override = YAML.load_file(override_path, permitted_classes: [Symbol], aliases: true)

# >>> SCKI NODE DNS HINTS: BEGIN — generated from tools/runtime/subscription-adapter-profiles.json + tools/runtime/node-dns-hints.rb; edit the runtime Module, then run this synchronizer.
# Generated from tools/runtime/subscription-adapter-profiles.json; do not edit in adapters.
module SckiSubscriptionAdapterProfiles
  DEFAULT = "adaptive".freeze
  MODES = {
    "off" => { "id" => "off".freeze, "node_dns_projection" => "off".freeze }.freeze,
    "policy" => { "id" => "policy".freeze, "node_dns_projection" => "policy".freeze }.freeze,
    "adaptive" => { "id" => "adaptive".freeze, "node_dns_projection" => "adaptive".freeze }.freeze,
    "enhanced" => { "id" => "enhanced".freeze, "node_dns_projection" => "enhanced".freeze }.freeze,
    "hosts-only" => { "id" => "hosts-only".freeze, "node_dns_projection" => "hosts-only".freeze }.freeze
  }.freeze

  module_function

  def resolve(requested_profile)
    requested = requested_profile.is_a?(String) ? requested_profile : ""
    selected = MODES.fetch(requested, MODES.fetch(DEFAULT))
    { "id" => selected.fetch("id"), "node_dns_projection" => selected.fetch("node_dns_projection") }.freeze
  end
end

# Subscription Adapter Module — embedded verbatim into OpenClash Ruby adapters.
#
# Interface:
#   SckiSubscriptionAdapter.capture_node_dns(source, active_servers, profile)
#   SckiSubscriptionAdapter.apply_node_dns(repository, snapshot, profile)
#
# The generated profile fragment supplies SckiSubscriptionAdapterProfiles.

module SckiSubscriptionAdapter
  module_function

  NODE_DNS_HINT_LIMITS = {
    active_node_servers: 512,
    domains: 128,
    resolvers: 64,
    policies: 64,
    hosts: 64,
    values: 8,
    source_entries: 256,
    source_exact_entries: 4096,
    string_length: 512,
  }.freeze

  def plain_hash?(value)
    value.is_a?(Hash)
  end

  def record_reject(snapshot, count = 1)
    snapshot.fetch("stats")["rejected"] += count
  end

  def push_unique(list, value)
    return false if list.any? { |entry| yield(entry) == yield(value) }

    list << value
    true
  end

  def ipv4?(value)
    parts = value.to_s.split(".")
    return false unless parts.length == 4

    parts.all? { |part| part.match?(/\A\d{1,3}\z/) && part.to_i.between?(0, 255) }
  end

  def ipv6?(value)
    text = value.to_s
    match = text.match(/\A\[([0-9a-fA-F:.]+)\]\z/)
    text = match[1] if match
    return false if text.empty? || !text.match?(/\A[0-9a-fA-F:.]+\z/) || !text.include?(":") || text.include?(":::")

    last_colon = text.rindex(":")
    ipv4_tail = last_colon ? text[(last_colon + 1)..] : ""
    if ipv4_tail.include?(".")
      return false unless ipv4?(ipv4_tail)

      text = "#{text[0..last_colon]}0:0"
    end

    compressed_at = text.index("::")
    return false if compressed_at && text.index("::", compressed_at + 2)

    groups = text.split(":").reject(&:empty?)
    return false unless groups.all? { |group| group.match?(/\A[0-9a-fA-F]{1,4}\z/) }

    compressed_at ? groups.length < 8 : groups.length == 8
  end

  def unbracket_ipv6(value)
    text = value.to_s
    text.start_with?("[") && text.end_with?("]") ? text[1..-2] : text
  end

  def normalize_domain(value)
    return "" unless value.is_a?(String)
    return "" if value.length > NODE_DNS_HINT_LIMITS[:string_length]

    domain = value.strip.downcase.sub(/\.+\z/, "")
    return "" if domain.empty? || domain.length > NODE_DNS_HINT_LIMITS[:string_length] || domain.length > 253 || domain.match?(/[\x00-\x20\\\/@:?#\[\]]/)
    return "" if domain == "localhost" || domain.match?(/\A\d+(?:\.\d+){3}\z/)

    labels = domain.split(".")
    return "" unless labels.all? { |label| label.match?(/\A[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\z/) }

    domain
  end

  def normalize_resolver(value)
    return "" unless value.is_a?(String)
    return "" if value.length > NODE_DNS_HINT_LIMITS[:string_length]

    resolver = value.strip
    return "" if resolver.empty? || resolver.length > NODE_DNS_HINT_LIMITS[:string_length] || resolver.match?(/[\x00-\x20]/)
    return "" if resolver.include?("#") || resolver.match?(/\A(?:system|dhcp)\z/i) || resolver.match?(/\Arcode:/i)
    return "" if resolver.match?(/[?&](?:skip-cert-verify|ecs|h3)=/i)
    return resolver.downcase if ipv4?(resolver)
    return unbracket_ipv6(resolver).downcase if ipv6?(resolver)

    raw_domain = normalize_domain(resolver)
    return raw_domain unless raw_domain.empty?

    match = resolver.match(/\A(udp|tcp|tls|https|quic):\/\/(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)(?::(\d{1,5}))?(\/[^\s]*)?\z/i)
    return "" unless match

    port = match[3]&.to_i
    return "" if port && !port.between?(1, 65_535)

    host = match[2]
    host = unbracket_ipv6(host).downcase if ipv6?(host)
    unless ipv6?(host) || ipv4?(host)
      host = normalize_domain(host)
      return "" if host.empty?
    end
    "#{match[1].downcase}://#{host}#{match[3] ? ":#{match[3]}" : ""}#{match[4] || ""}"
  end

  def resolver_host(value)
    resolver = value.to_s
    return "" if ipv4?(resolver) || ipv6?(resolver)

    raw_domain = normalize_domain(resolver)
    return raw_domain unless raw_domain.empty?

    match = resolver.match(/\A(?:udp|tcp|tls|https|quic):\/\/(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)(?::\d{1,5})?(?:\/[^\s]*)?\z/i)
    return "" unless match
    return "" if ipv4?(match[1]) || ipv6?(match[1])

    normalize_domain(match[1])
  end

  SHARED_PUBLIC_DNS_IPS = %w[
    223.5.5.5 223.6.6.6 119.29.29.29 119.28.28.28 182.254.116.116 182.254.118.118
    1.12.12.12 120.53.53.53 114.114.114.114 114.114.115.115 180.76.76.76
    8.8.8.8 8.8.4.4 1.1.1.1 1.0.0.1 9.9.9.9 149.112.112.112 208.67.222.222
    208.67.220.220 94.140.14.14 94.140.15.15 101.101.101.101
    2001:4860:4860::8888 2001:4860:4860::8844 2606:4700:4700::1111 2606:4700:4700::1001
    2620:fe::fe 2620:fe::9 2a10:50c0::ad1:ff 2a10:50c0::ad2:ff
  ].to_h { |value| [value, true] }.freeze
  SHARED_PUBLIC_DNS_HOSTS = %w[
    alidns doh.pub dot.pub dns.pub dnspod dns.google dns.google.com cloudflare-dns
    one.one.one.one dns.quad9 quad9 opendns adguard dns.tuna
  ].freeze

  def resolver_lookup_host(value)
    resolver = value.to_s
    return resolver.downcase if ipv4?(resolver)
    return unbracket_ipv6(resolver).downcase if ipv6?(resolver)

    raw_domain = normalize_domain(resolver)
    return raw_domain unless raw_domain.empty?

    match = resolver.match(/\A(?:udp|tcp|tls|https|quic):\/\/(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)/i)
    return "" unless match

    host = match[1]
    return host if ipv4?(host)
    return unbracket_ipv6(host).downcase if ipv6?(host)

    normalize_domain(host)
  end

  def shared_public_resolver?(resolver)
    host = resolver_lookup_host(resolver)
    return true if host.empty? || SHARED_PUBLIC_DNS_IPS.key?(host)
    return true if host.match?(/\A127\./) || %w[::1 0.0.0.0 :: localhost].include?(host)

    SHARED_PUBLIC_DNS_HOSTS.any? { |name| host == name || host.include?("#{name}.") || host.include?(".#{name}") }
  end

  def normalize_resolver_list(value, snapshot)
    raw_values = value.is_a?(Array) ? value : (value.is_a?(String) ? [value] : [])
    unless value.is_a?(Array) || value.is_a?(String)
      record_reject(snapshot)
      return []
    end

    output = []
    raw_values.take(NODE_DNS_HINT_LIMITS[:values]).each do |entry|
      resolver = normalize_resolver(entry)
      if resolver.empty?
        record_reject(snapshot)
        next
      end
      # normalize_resolver lower-cases only scheme and hostname. Keep URL
      # path/query exact because they can be case-sensitive.
      push_unique(output, resolver) { |item| item }
    end
    record_reject(snapshot, raw_values.length - NODE_DNS_HINT_LIMITS[:values]) if raw_values.length > NODE_DNS_HINT_LIMITS[:values]
    output
  end

  def normalize_host_values(value, snapshot)
    raw_values = value.is_a?(Array) ? value : (value.is_a?(String) ? [value] : [])
    unless value.is_a?(Array) || value.is_a?(String)
      record_reject(snapshot)
      return nil
    end

    ip_values = []
    redirects = []
    raw_values.take(NODE_DNS_HINT_LIMITS[:values]).each do |entry|
      unless entry.is_a?(String)
        record_reject(snapshot)
        next
      end
      if entry.length > NODE_DNS_HINT_LIMITS[:string_length]
        record_reject(snapshot)
        next
      end
      host = entry.strip
      ipv6_literal = ipv6?(host)
      # IPv6 literals may be bracketed. Other URL/control syntax is rejected.
      if host.empty? || host.length > NODE_DNS_HINT_LIMITS[:string_length] || (!ipv6_literal && host.match?(/[\x00-\x20\\\/@?#\[\]]/))
        record_reject(snapshot)
        next
      end
      if ipv6_literal
        host = unbracket_ipv6(host).downcase
        push_unique(ip_values, host) { |item| item.downcase }
      elsif ipv4?(host)
        push_unique(ip_values, host) { |item| item.downcase }
      else
        host = normalize_domain(host)
        if host.empty?
          record_reject(snapshot)
          next
        end
        push_unique(redirects, host) { |item| item.downcase }
      end
    end
    record_reject(snapshot, raw_values.length - NODE_DNS_HINT_LIMITS[:values]) if raw_values.length > NODE_DNS_HINT_LIMITS[:values]
    if redirects.any?
      return redirects.first if redirects.length == 1 && ip_values.empty?

      record_reject(snapshot)
      return nil
    end
    ip_values.any? ? ip_values : nil
  end

  def normalize_pattern(value)
    return "" unless value.is_a?(String)
    return "" if value.length > NODE_DNS_HINT_LIMITS[:string_length]

    pattern = value.strip.downcase.sub(/\.+\z/, "")
    return "" if pattern.empty? || pattern.length > 253 || pattern.match?(/[\x00-\x20\\\/@:?#\[\]]/) || pattern == "*"
    return normalize_domain(pattern[2..]).empty? ? "" : pattern if pattern.start_with?("+.")
    return normalize_domain(pattern[1..]).empty? ? "" : pattern if pattern.start_with?(".")

    if pattern.include?("*")
      labels = pattern.split(".")
      return "" if labels.length < 2
      return "" unless labels.all? { |label| label == "*" || label.match?(/\A[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\z/) }

      return pattern
    end
    normalize_domain(pattern)
  end

  def pattern_matches?(pattern, domain)
    if pattern.start_with?("+.")
      base = pattern[2..]
      return domain == base || domain.end_with?(".#{base}")
    end
    if pattern.start_with?(".")
      base = pattern[1..]
      return domain != base && domain.end_with?(".#{base}")
    end
    if pattern.include?("*")
      pattern_labels = pattern.split(".")
      domain_labels = domain.split(".")
      return false unless pattern_labels.length == domain_labels.length

      return pattern_labels.zip(domain_labels).all? { |expected, actual| expected == "*" || expected == actual }
    end
    pattern == domain
  end

  def pattern_score(pattern)
    return 3_000 + (pattern.split(".").length * 10) + pattern.delete("*").length if pattern.include?("*")
    return 2_000 + pattern.length if pattern.start_with?("+.") || pattern.start_with?(".")

    10_000 + pattern.length
  end

  def same_values?(left, right)
    if left.is_a?(Array) || right.is_a?(Array)
      return false unless left.is_a?(Array) && right.is_a?(Array) && left.length == right.length

      return left.zip(right).all? { |a, b| a.to_s == b.to_s }
    end
    left.is_a?(String) && right.is_a?(String) && left == right
  end

  def has_values?(value)
    value.is_a?(Array) ? value.any? : (value.is_a?(String) && !value.empty?)
  end

  def copy_value(value)
    value.is_a?(Array) ? value.dup : value
  end

  def exact_pattern?(pattern)
    !pattern.include?("*") && !pattern.start_with?("+.") && !pattern.start_with?(".")
  end

  def build_source_view(source, active_domains, snapshot)
    return {} unless plain_hash?(source)

    view = {}
    active = {}
    active_domains.each do |domain|
      active[domain] = true
      view[domain] = source[domain] if source.key?(domain)
      dotted = "#{domain}."
      view[dotted] = source[dotted] if source.key?(dotted) && !view.key?(dotted)
    end
    # Avoid source.keys: it allocates the whole untrusted map before a cap can
    # take effect. The wider bounded pass preserves case-insensitive exact
    # active-node keys; wildcard matching remains on the tighter cap.
    scanned_entries = 0
    wildcard_entries = 0
    source.each_pair do |raw_pattern, raw_value|
      scanned_entries += 1
      if scanned_entries > NODE_DNS_HINT_LIMITS[:source_exact_entries]
        record_reject(snapshot)
        break
      end
      pattern = normalize_pattern(raw_pattern)
      if pattern.empty?
        record_reject(snapshot)
        next
      end
      if exact_pattern?(pattern)
        view[raw_pattern] = raw_value if active[pattern]
        next
      end
      if wildcard_entries >= NODE_DNS_HINT_LIMITS[:source_entries]
        record_reject(snapshot)
        next
      end
      wildcard_entries += 1

      view[raw_pattern] = raw_value
    end
    view
  end

  def select_for_domain(source, domain, snapshot)
    return { "matched" => false, "value" => nil } unless plain_hash?(source)

    best = nil
    best_score = -1
    conflict = false
    matched = false
    source.each do |raw_pattern, raw_value|
      pattern = normalize_pattern(raw_pattern)
      next if pattern.empty? || !pattern_matches?(pattern, domain)

      matched = true
      values = yield(raw_value, snapshot)
      next unless has_values?(values)

      score = pattern_score(pattern)
      if score > best_score
        best = copy_value(values)
        best_score = score
        conflict = false
      elsif score == best_score && !same_values?(best, values)
        conflict = true
      end
    end
    if conflict
      record_reject(snapshot)
      return { "matched" => true, "value" => nil }
    end
    { "matched" => matched, "value" => best }
  end

  def resolve_profile(runtime_profile)
    requested = if runtime_profile.is_a?(String)
                  runtime_profile
                elsif plain_hash?(runtime_profile) && runtime_profile["id"].is_a?(String)
                  runtime_profile["id"]
                else
                  ""
                end
    SckiSubscriptionAdapterProfiles.resolve(requested)
  end

  def create_snapshot(profile)
    {
      "profile" => profile.fetch("id"),
      "domains" => [],
      "resolvers" => [],
      "policy" => {},
      "hosts" => {},
      "stats" => { "domains" => 0, "resolvers" => 0, "policies" => 0, "hosts" => 0, "rejected" => 0 },
    }
  end

  def add_policy(snapshot, domain, values)
    new_resolvers = []
    values.each do |resolver|
      known = snapshot.fetch("resolvers").any? { |entry| entry == resolver } || new_resolvers.any? { |entry| entry == resolver }
      new_resolvers << resolver unless known
    end
    if snapshot.fetch("resolvers").length + new_resolvers.length > NODE_DNS_HINT_LIMITS[:resolvers]
      record_reject(snapshot, values.length)
      return false
    end
    snapshot.fetch("policy")[domain] = values.dup
    snapshot.fetch("resolvers").concat(new_resolvers)
    true
  end

  # Object identity plus a bounded content receipt keeps this local capability
  # out of serialized subscription data and prevents closure expansion.
  def strict_host_ips(value, snapshot)
    values = value.is_a?(Array) ? value : (value.is_a?(String) ? [value] : [])
    if values.empty? || values.length > NODE_DNS_HINT_LIMITS[:values]
      record_reject(snapshot)
      return nil
    end
    output = []
    values.each do |entry|
      unless entry.is_a?(String) && entry.length <= NODE_DNS_HINT_LIMITS[:string_length]
        record_reject(snapshot)
        return nil
      end
      raw_ip = entry.strip
      if (raw_ip.include?('[') || raw_ip.include?(']')) && !ipv6?(raw_ip)
        record_reject(snapshot)
        return nil
      end
      ip = unbracket_ipv6(raw_ip).downcase
      ipv4 = ipv4?(ip) && ip.split('.').all? { |part| part == part.to_i.to_s }
      ipv6 = ipv6?(ip) && !ip.match?(/\A:[^:]/) && !ip.match?(/[^:]:\z/)
      if ipv6 && ip.include?('.')
        tail = ip[(ip.rindex(':') + 1)..]
        ipv6 = tail.include?('.') && tail.split('.').all? { |part| part == part.to_i.to_s }
      end
      unless ipv4 || ipv6
        record_reject(snapshot)
        return nil
      end
      push_unique(output, ip) { |item| item }
    end
    output
  end

  def capture_hosts_only(source_config, active_node_servers, profile)
    snapshot = create_snapshot(profile)
    snapshot['hosts_only_version'] = 1
    blocked = false
    if plain_hash?(source_config) && active_node_servers.is_a?(Array)
      blocked = true if active_node_servers.length > NODE_DNS_HINT_LIMITS[:active_node_servers]
      active_node_servers.take(NODE_DNS_HINT_LIMITS[:active_node_servers]).each do |server|
        domain = normalize_domain(server)
        next if domain.empty? || !domain.include?('.') || snapshot['domains'].include?(domain)
        if snapshot['domains'].length >= NODE_DNS_HINT_LIMITS[:domains]
          blocked = true
          next
        end
        snapshot['domains'] << domain
      end
      source_hosts = plain_hash?(source_config['hosts']) ? source_config['hosts'] : {}
      scanned = 0
      source_hosts.each_pair do |raw_domain, raw_value|
        scanned += 1
        if scanned > NODE_DNS_HINT_LIMITS[:source_exact_entries]
          blocked = true
          break
        end
        domain = normalize_domain(raw_domain)
        next if domain.empty? || !snapshot['domains'].include?(domain)
        values = strict_host_ips(raw_value, snapshot)
        next unless values
        if snapshot['hosts'].key?(domain) && !same_values?(snapshot['hosts'][domain], values)
          blocked = true
          next
        end
        if !snapshot['hosts'].key?(domain) && snapshot['hosts'].length >= NODE_DNS_HINT_LIMITS[:hosts]
          blocked = true
          next
        end
        snapshot['hosts'][domain] = values
      end
    end
    if blocked
      snapshot['hosts'] = {}
      record_reject(snapshot)
    end
    snapshot['stats']['domains'] = snapshot['domains'].length
    snapshot['stats']['hosts'] = snapshot['hosts'].length
    @hosts_only_receipts ||= []
    @hosts_only_receipts << { snapshot: snapshot, content: Marshal.dump(snapshot), blocked: blocked }
    @hosts_only_receipts.shift if @hosts_only_receipts.length > NODE_DNS_HINT_LIMITS[:hosts]
    snapshot
  end

  def validate_hosts_only_snapshot(snapshot)
    receipt = (@hosts_only_receipts || []).find { |entry| entry[:snapshot].equal?(snapshot) }
    return { 'ok' => false, 'reason' => 'invalid-snapshot' } unless receipt && !receipt[:blocked]
    fields = %w[profile domains resolvers policy hosts stats hosts_only_version]
    return { 'ok' => false, 'reason' => 'invalid-snapshot' } unless snapshot.each_key.all? { |key| fields.include?(key) }
    return { 'ok' => false, 'reason' => 'invalid-snapshot' } unless snapshot['domains'].is_a?(Array) && snapshot['domains'].length <= NODE_DNS_HINT_LIMITS[:domains] && snapshot['domains'].all? { |domain| domain.is_a?(String) && normalize_domain(domain) == domain && domain.include?('.') }
    return { 'ok' => false, 'reason' => 'invalid-snapshot' } unless snapshot['hosts_only_version'] == 1 && snapshot['resolvers'].is_a?(Array) && snapshot['resolvers'].empty? && snapshot['policy'].empty? && plain_hash?(snapshot['stats'])
    return { 'ok' => false, 'reason' => 'invalid-snapshot' } unless snapshot['stats'].all? { |key, value| %w[domains resolvers policies hosts rejected].include?(key) && value.is_a?(Numeric) }
    return { 'ok' => false, 'reason' => 'invalid-snapshot' } if snapshot['hosts'].length > NODE_DNS_HINT_LIMITS[:hosts]
    host_keys = snapshot['hosts'].keys
    host_keys.each do |domain|
      scratch = { 'stats' => { 'rejected' => 0 } }
      values = strict_host_ips(snapshot['hosts'][domain], scratch)
      return { 'ok' => false, 'reason' => 'invalid-snapshot' } unless snapshot['domains'].include?(domain) && normalize_domain(domain) == domain && domain.include?('.') && values && same_values?(values, snapshot['hosts'][domain])
    end
    begin
      return { 'ok' => false, 'reason' => 'invalid-snapshot' } unless Marshal.dump(snapshot) == receipt[:content]
    rescue StandardError
      return { 'ok' => false, 'reason' => 'invalid-snapshot' }
    end
    { 'ok' => true, 'policy_keys' => [], 'host_keys' => host_keys }
  end

  def capture_node_dns(source_config, active_node_servers, runtime_profile)
    profile = resolve_profile(runtime_profile)
    return capture_hosts_only(source_config, active_node_servers, profile) if profile.fetch('node_dns_projection') == 'hosts-only'
    snapshot = create_snapshot(profile)
    return snapshot if profile.fetch("node_dns_projection") == "off"
    return snapshot unless source_config.is_a?(Hash) && active_node_servers.is_a?(Array)

    servers = active_node_servers.take(NODE_DNS_HINT_LIMITS[:active_node_servers])
    record_reject(snapshot, active_node_servers.length - NODE_DNS_HINT_LIMITS[:active_node_servers]) if active_node_servers.length > NODE_DNS_HINT_LIMITS[:active_node_servers]
    servers.each do |server|
      domain = normalize_domain(server)
      next if domain.empty?
      if snapshot.fetch("domains").length >= NODE_DNS_HINT_LIMITS[:domains]
        record_reject(snapshot)
        next
      end
      push_unique(snapshot.fetch("domains"), domain) { |item| item }
    end
    snapshot.fetch("stats")["domains"] = snapshot.fetch("domains").length
    return snapshot if snapshot.fetch("domains").empty?

    source_dns = plain_hash?(source_config["dns"]) ? source_config["dns"] : {}
    enhanced = profile.fetch("node_dns_projection") == "enhanced"
    source_proxy_resolvers = (profile.fetch("node_dns_projection") == "adaptive" || enhanced) && source_dns.key?("proxy-server-nameserver") ? normalize_resolver_list(source_dns["proxy-server-nameserver"], snapshot) : []
    fallback_resolvers = source_proxy_resolvers.dup
    if enhanced && source_dns.key?("nameserver")
      normalize_resolver_list(source_dns["nameserver"], snapshot).each do |resolver|
        push_unique(fallback_resolvers, resolver) { |item| item } unless shared_public_resolver?(resolver)
      end
    end
    source_node_policy = build_source_view(source_dns["proxy-server-nameserver-policy"], snapshot.fetch("domains"), snapshot)
    source_global_policy = build_source_view(source_dns["nameserver-policy"], snapshot.fetch("domains"), snapshot)

    snapshot.fetch("domains").each do |domain|
      if snapshot.fetch("policy").length >= NODE_DNS_HINT_LIMITS[:policies]
        record_reject(snapshot)
        next
      end
      selection = select_for_domain(source_node_policy, domain, snapshot) { |value, state| normalize_resolver_list(value, state) }
      selection = select_for_domain(source_global_policy, domain, snapshot) { |value, state| normalize_resolver_list(value, state) } unless selection.fetch("matched")
      if !selection.fetch("matched") && (profile.fetch("node_dns_projection") == "adaptive" || enhanced) && fallback_resolvers.any?
        selection = { "matched" => true, "value" => fallback_resolvers.dup }
      end
      next unless has_values?(selection.fetch("value"))

      add_policy(snapshot, domain, selection.fetch("value"))
    end

    host_targets = []
    snapshot.fetch("resolvers").each do |resolver|
      host = resolver_host(resolver)
      push_unique(host_targets, host) { |item| item } unless host.empty?
    end
    snapshot.fetch("policy").keys.each { |domain| push_unique(host_targets, domain) { |item| item } }
    snapshot.fetch("domains").each { |domain| push_unique(host_targets, domain) { |item| item } } if enhanced
    source_hosts = build_source_view(source_config["hosts"], host_targets, snapshot)
    host_targets.each do |domain|
      if snapshot.fetch("hosts").length >= NODE_DNS_HINT_LIMITS[:hosts]
        record_reject(snapshot)
        next
      end
      selection = select_for_domain(source_hosts, domain, snapshot) { |value, state| normalize_host_values(value, state) }
      snapshot.fetch("hosts")[domain] = copy_value(selection.fetch("value")) if has_values?(selection.fetch("value"))
    end

    snapshot.fetch("stats")["resolvers"] = snapshot.fetch("resolvers").length
    snapshot.fetch("stats")["policies"] = snapshot.fetch("policy").length
    snapshot.fetch("stats")["hosts"] = snapshot.fetch("hosts").length
    snapshot
  end

  def repository_pss_baseline?(dns)
    values = dns && dns["proxy-server-nameserver"]
    return values.strip.length.positive? if values.is_a?(String)

    values.is_a?(Array) && values.any? { |value| value.is_a?(String) && value.strip.length.positive? }
  end

  def build_report(profile, snapshot, applied, reason)
    stats = snapshot.is_a?(Hash) && plain_hash?(snapshot["stats"]) ? snapshot["stats"] : {}
    {
      "profile" => profile.fetch("id"),
      "mode" => profile.fetch("node_dns_projection"),
      "applied" => !!applied,
      "reason" => reason,
      "domains" => stats.fetch("domains", 0).to_i,
      "resolvers" => stats.fetch("resolvers", 0).to_i,
      "policies" => stats.fetch("policies", 0).to_i,
      "hosts" => stats.fetch("hosts", 0).to_i,
      "rejected" => stats.fetch("rejected", 0).to_i,
    }
  end

  # capture_node_dns produces an opaque snapshot, but apply_node_dns validates
  # its declared active-node domain closure before mutating repository-owned
  # DNS. This keeps the public seam fail-closed if a future Adapter passes a
  # stale or hand-built Hash.
  def canonical_resolver_values?(values)
    return false unless values.is_a?(Array) && values.any? && values.length <= NODE_DNS_HINT_LIMITS[:values]

    seen = {}
    values.each do |value|
      return false unless value.is_a?(String) && normalize_resolver(value) == value
      return false if seen[value]

      seen[value] = true
    end
    true
  end

  def canonical_host_value?(value)
    scratch = { "stats" => { "rejected" => 0 } }
    normalized = normalize_host_values(value, scratch)
    scratch.fetch("stats").fetch("rejected").zero? && has_values?(normalized) && same_values?(normalized, value)
  end

  def validate_snapshot(snapshot, profile)
    return { "ok" => false, "reason" => "invalid-snapshot" } unless plain_hash?(snapshot) && plain_hash?(snapshot["policy"]) && plain_hash?(snapshot["hosts"])
    return { "ok" => false, "reason" => "profile-mismatch" } unless snapshot["profile"] == profile.fetch("id")
    return validate_hosts_only_snapshot(snapshot) if profile.fetch('node_dns_projection') == 'hosts-only'
    return { 'ok' => false, 'reason' => 'invalid-snapshot' } if snapshot.key?('hosts_only_version') || (@hosts_only_receipts || []).any? { |receipt| receipt[:snapshot].equal?(snapshot) }
    return { "ok" => false, "reason" => "invalid-snapshot" } unless snapshot["domains"].is_a?(Array) && snapshot.fetch("domains").length <= NODE_DNS_HINT_LIMITS[:domains]

    active_domains = {}
    snapshot.fetch("domains").each do |active_domain|
      return { "ok" => false, "reason" => "invalid-snapshot" } unless active_domain.is_a?(String) && normalize_domain(active_domain) == active_domain && !active_domains[active_domain]

      active_domains[active_domain] = true
    end

    policy_keys = []
    allowed_host_domains = {}
    active_domains.each_key { |domain| allowed_host_domains[domain] = true } if profile.fetch("node_dns_projection") == "enhanced"
    snapshot.fetch("policy").each_pair do |domain, values|
      return { "ok" => false, "reason" => "invalid-snapshot" } if policy_keys.length >= NODE_DNS_HINT_LIMITS[:policies] || !active_domains[domain] || normalize_domain(domain) != domain || !canonical_resolver_values?(values)

      policy_keys << domain
      allowed_host_domains[domain] = true
      values.each do |resolver|
        resolver_domain = resolver_host(resolver)
        allowed_host_domains[resolver_domain] = true unless resolver_domain.empty?
      end
    end
    host_keys = []
    snapshot.fetch("hosts").each_pair do |domain, value|
      return { "ok" => false, "reason" => "invalid-snapshot" } if host_keys.length >= NODE_DNS_HINT_LIMITS[:hosts] || !allowed_host_domains[domain] || normalize_domain(domain) != domain || !canonical_host_value?(value)

      host_keys << domain
    end
    { "ok" => true, "policy_keys" => policy_keys, "host_keys" => host_keys }
  end

  def apply_node_dns(repository_config, snapshot, runtime_profile)
    profile = resolve_profile(runtime_profile)
    return build_report(profile, snapshot, false, "profile-off") if profile.fetch("node_dns_projection") == "off"
    return build_report(profile, snapshot, false, "invalid-repository-config") unless plain_hash?(repository_config) && plain_hash?(repository_config["dns"])
    return build_report(profile, snapshot, false, "missing-pss-baseline") unless repository_pss_baseline?(repository_config["dns"])
    validation = validate_snapshot(snapshot, profile)
    return build_report(profile, snapshot, false, validation.fetch("reason")) unless validation.fetch("ok")

    policy_keys = validation.fetch("policy_keys")
    host_keys = validation.fetch("host_keys")
    return build_report(profile, snapshot, false, "no-hints") if policy_keys.empty? && host_keys.empty?

    if policy_keys.any?
      repository_config.fetch("dns")["proxy-server-nameserver-policy"] = {}
      policy_keys.each { |domain| repository_config.fetch("dns")["proxy-server-nameserver-policy"][domain] = snapshot.fetch("policy").fetch(domain).dup }
    elsif profile.fetch('node_dns_projection') != 'hosts-only'
      repository_config.fetch("dns").delete("proxy-server-nameserver-policy")
    end
    repository_config["hosts"] = {} unless plain_hash?(repository_config["hosts"])
    host_keys.each do |domain|
      next if profile.fetch('node_dns_projection') == 'hosts-only' && repository_config.fetch('hosts').keys.any? { |key| pattern = normalize_pattern(key); !pattern.empty? && pattern_matches?(pattern, domain) }
      repository_config.fetch("hosts")[domain] = copy_value(snapshot.fetch("hosts").fetch(domain)) unless repository_config.fetch("hosts").key?(domain)
    end
    build_report(profile, snapshot, true, "applied")
  end

  private_class_method :plain_hash?, :record_reject, :push_unique, :ipv4?, :ipv6?, :unbracket_ipv6,
                       :normalize_domain, :normalize_resolver, :resolver_host, :resolver_lookup_host,
                       :shared_public_resolver?, :normalize_resolver_list,
                       :normalize_host_values, :normalize_pattern, :pattern_matches?, :pattern_score,
                       :same_values?, :has_values?, :copy_value, :exact_pattern?, :build_source_view,
                       :select_for_domain, :create_snapshot, :add_policy, :repository_pss_baseline?, :build_report,
                       :canonical_resolver_values?, :canonical_host_value?, :validate_snapshot,
                       :strict_host_ips, :capture_hosts_only, :validate_hosts_only_snapshot
end
# <<< SCKI NODE DNS HINTS: END

# ---------------------------------------------------------------
# Phase 1a: 过滤节点（仅去信息节点；保留倍率节点）+ 家宽识别
# ---------------------------------------------------------------
# >>> SCKI SUBSCRIPTION NODE FILTER: BEGIN
# Subscription node validation and conservative filtering for OpenClash.
# Embedded verbatim in both shell adapters by sync-openclash-node-filter.js.
module SckiSubscriptionNodeFilter
  INFO_CN = %w[导航网址 距离下次重置 剩余流量 套餐到期 网址导航 官网 订阅 到期 剩余 重置 免费 试用 应急 已用流量 到期时间 下次重置].freeze
  INFO_EN = /(?<![A-Za-z0-9_])(?:USE|USED|TOTAL|EXPIRE|EMAIL|Panel|Channel|Author|Sign|Login|Register|Help|FAQ)(?![A-Za-z0-9_])/i
  TOKEN_EDGE = '[[:space:]|/()\[\]{}【】（）,，;；:_·｜]'.freeze
  NUMBER = '(?:[0-9]+(?:\.[0-9]+)?)'.freeze
  EXPLICIT_MULTIPLIER = [
    Regexp.new("(?:\\A|#{TOKEN_EDGE})[xX×]\\s*(#{NUMBER})(?=\\z|#{TOKEN_EDGE})"),
    Regexp.new("(?:\\A|#{TOKEN_EDGE})(#{NUMBER})\\s*[xX×倍](?=\\z|#{TOKEN_EDGE})"),
    Regexp.new("(?:\\A|#{TOKEN_EDGE})倍率\\s*(#{NUMBER})(?=\\z|#{TOKEN_EDGE})")
  ].freeze
  UNCERTAIN_MULTIPLIER = Regexp.new("(?:\\A|#{TOKEN_EDGE})(?:[xX×]\\s*(?:\\?|未知|unknown|nan|∞)|\\?\\s*[xX×倍]|倍率\\s*(?:\\?|未知|unknown|nan|∞))(?=\\z|#{TOKEN_EDGE})", Regexp::IGNORECASE)
  BUILTIN_NAMES = %w[DIRECT REJECT REJECT-DROP PASS COMPATIBLE].freeze
  RESERVED_NAMES = (BUILTIN_NAMES + %w[GLOBAL PASS-RULE]).freeze

  module_function

  def max_multiplier(value)
    return nil if value.nil? || value == ''
    raise ArgumentError, 'invalid SCKI_MAX_NODE_MULTIPLIER' unless value.is_a?(String) && value.match?(/\A(?:\d+(?:\.\d+)?|\.\d+)\z/)
    number = Float(value)
    raise ArgumentError, 'invalid SCKI_MAX_NODE_MULTIPLIER' unless number.finite? && number.positive?
    number
  end

  def info_node?(name)
    INFO_CN.any? { |keyword| name.include?(keyword) } || name.match?(INFO_EN)
  end

  def selectable_proxy?(proxy)
    !%w[direct reject].include?(proxy.fetch('type').downcase)
  end

  def multiplier(name)
    return nil if name.match?(UNCERTAIN_MULTIPLIER)
    numbers = EXPLICIT_MULTIPLIER.flat_map do |pattern|
      name.scan(pattern).flatten.map { |text| Float(text) }
    end
    return nil if numbers.empty? || numbers.any? { |number| !number.finite? || !number.positive? }
    unique = numbers.uniq
    unique.length == 1 ? unique.first : nil
  end

  def fingerprint(value, parents = [], depth = 0)
    raise ArgumentError, 'invalid proxy structure' if depth > 32
    case value
    when Hash
      raise ArgumentError, 'invalid proxy structure' if parents.include?(value.object_id) || !value.keys.all? { |key| key.is_a?(String) }
      next_parents = parents + [value.object_id]
      ['hash', value.keys.sort.map { |key| [key, fingerprint(value.fetch(key), next_parents, depth + 1)] }]
    when Array
      raise ArgumentError, 'invalid proxy structure' if parents.include?(value.object_id)
      next_parents = parents + [value.object_id]
      ['array', value.map { |item| fingerprint(item, next_parents, depth + 1) }]
    when String, Integer, TrueClass, FalseClass, NilClass
      [value.class.name, value]
    when Float
      raise ArgumentError, 'invalid proxy structure' unless value.finite?
      ['Float', value]
    else
      raise ArgumentError, 'invalid proxy structure'
    end
  end

  def copy_node(value)
    case value
    when Hash then value.to_h { |key, item| [key.dup, copy_node(item)] }
    when Array then value.map { |item| copy_node(item) }
    when String then value.dup
    else value
    end
  end

  def validate_and_filter(config, override, requested_limit, region_names)
    raise ArgumentError, 'invalid config' unless config.is_a?(Hash)
    raise ArgumentError, 'invalid override' unless override.is_a?(Hash)
    limit = max_multiplier(requested_limit)
    providers = config['proxy-providers']
    raise ArgumentError, 'invalid proxy-providers' unless providers.nil? || providers.is_a?(Hash)
    flattened = []
    flattened_providers = 0
    (providers || {}).each_value do |provider|
      raise ArgumentError, 'unsupported proxy-provider' unless provider.is_a?(Hash) &&
        provider.keys.length == 2 && provider.key?('type') && provider.key?('payload') &&
        provider['type'] == 'inline' && provider['payload'].is_a?(Array)
      flattened_providers += 1
      flattened.concat(provider['payload'])
    end
    proxies = if config.key?('proxies')
      config['proxies']
    elsif flattened_providers.positive?
      []
    end
    raise ArgumentError, 'invalid proxies list' unless proxies.is_a?(Array)
    source = proxies + flattened
    groups = override['proxy-groups']
    raise ArgumentError, 'invalid override groups' unless groups.is_a?(Array) && groups.all? { |group| group.is_a?(Hash) && group['name'].is_a?(String) && !group['name'].empty? }
    reserved = (groups.map { |group| group['name'] } + region_names + RESERVED_NAMES).uniq
    by_name = {}
    distinct = []
    source.each_with_index do |proxy, index|
      raise ArgumentError, 'invalid proxy entry' unless proxy.is_a?(Hash)
      name = proxy['name']
      type = proxy['type']
      raise ArgumentError, 'invalid proxy name or type' unless name.is_a?(String) && !name.strip.empty? && type.is_a?(String) && !type.strip.empty?
      raise ArgumentError, 'invalid proxy flow' if proxy.key?('flow') && !proxy['flow'].is_a?(String)
      raise ArgumentError, 'proxy name conflicts with group or builtin' if reserved.include?(name)
      signature = fingerprint(proxy)
      if by_name.key?(name)
        raise ArgumentError, 'ambiguous duplicate proxy name' unless by_name[name] == signature
      else
        by_name[name] = signature
        distinct << (index < proxies.length ? proxy : copy_node(proxy))
      end
    end
    kept = distinct.reject do |proxy|
      name = proxy.fetch('name')
      info_node?(name) || (limit && (factor = multiplier(name)) && factor > limit)
    end
    kept_by_name = kept.to_h { |proxy| [proxy.fetch('name'), proxy] }
    kept.each do |proxy|
      dependency = proxy['dialer-proxy']
      next unless proxy.key?('dialer-proxy')
      raise ArgumentError, 'invalid dialer-proxy' unless dependency.is_a?(String) && !dependency.empty?
      raise ArgumentError, 'dangling dialer-proxy after filtering' unless kept_by_name.key?(dependency) || BUILTIN_NAMES.include?(dependency)
    end
    # A valid reference can still create a cycle; walk each chain once without recursion.
    state = {}
    kept.each do |proxy|
      current = proxy.fetch('name')
      trail = []
      while kept_by_name.key?(current) && state[current] != :done
        raise ArgumentError, 'cyclic dialer-proxy dependency' if state[current] == :active
        state[current] = :active
        trail << current
        current = kept_by_name.fetch(current)['dialer-proxy']
      end
      trail.each { |name| state[name] = :done }
    end
    [kept, { 'source' => source.length, 'distinct' => distinct.length, 'removed' => distinct.length - kept.length,
             'limit' => limit, 'flattened_providers' => flattened_providers, 'flattened_nodes' => flattened.length }]
  end
end
# <<< SCKI SUBSCRIPTION NODE FILTER: END
RESIDENTIAL_PATTERNS = [
  /家宽|家庭宽带|家庭住宅|住宅宽带|住宅|宽带|专线/,
  /\bresi(?:dential)?\b/i,
  /\bhome(?:\s|-|_)?ip\b/i,
  /\bhome(?:\s|-|_)?broadband\b/i,
  /\bhome\b/i,
  /\bbroadband\b/i,
  /\bisp\b/i,
  /\biplc\b/i,
  /\biepl\b/i,
]

is_residential = ->(name) { RESIDENTIAL_PATTERNS.any? { |pat| name.match?(pat) } }

# ---------------------------------------------------------------
# Phase 1b: 区域分类
# ---------------------------------------------------------------
REGIONS = {
  "HK"  => /香港|港|\bHK\b|HKG|Hong\s?Kong|🇭🇰/i,
  "TW"  => /台湾|台灣|\bTW\b|TWN|Taiwan|🇹🇼/i,
  # v5.4.26 FIX#CN-APAC: 加入 CN 区域（对齐 Clash Party JS 基线 c.CN → apacNodes）
  "CN"  => /中国|大陸|大陆|国内|回国|\bCN\b|CHN|China|mainland/i,
  "JP"  => /日本|\bJP\b|JPN|Japan|🇯🇵|Tokyo|Osaka/i,
  # v5.2.6-oc-normal.1 FIX#24-P0: 补 KOR（KOR 不是 KR 的子串，原始 /KR/ 无法匹配 "KOR 01"）
  #   HK/TW/JP/KR/SG 使用 \b 防误匹配，显式补充 alpha-3 码 HKG/TWN/JPN/KOR/SGP
  #   FIX#KR-WB: KR 补 \bKR\b（裸 /KR/ 在 /i 下误匹配 Ukraine/Krakow/Kraken 等含 kr 串）
  "KR"  => /韩国|韓國|\bKR\b|KOR|Korea|Korean|🇰🇷|Seoul/i,
  "SG"  => /新加坡|\bSG\b|SGP|Singapore|🇸🇬/i,
  "US"  => /美国|美國|\bUS\b|USA|United\s?States|America|🇺🇸|Los\s?Angeles|New\s?York|Seattle|Silicon|San\s?Jose/i,
  "UK"  => /英国|英國|UK\b|GB\b|Britain|London|🇬🇧/i,
  "DE"  => /德国|德國|DE\b|Germany|Frankfurt|🇩🇪/i,
  "FR"  => /法国|法國|FR\b|France|Paris|🇫🇷/i,
  "NL"  => /荷兰|荷蘭|NL\b|Netherlands|Amsterdam|🇳🇱/i,
  "CH"  => /瑞士|CH\b|Switzerland|🇨🇭/i,
  "IT"  => /意大利|義大利|IT\b|Italy|Milan|Rome|🇮🇹|FCO|MXP/i,
  "ES"  => /西班牙|ES\b|Spain|Madrid|Barcelona|🇪🇸|MAD|BCN/i,
  "PT"  => /葡萄牙|PT\b|Portugal|Lisbon|🇵🇹/i,
  "GR"  => /希腊|希臘|GR\b|Greece|Athens|🇬🇷/i,
  "AT"  => /奥地利|奧地利|AT\b|Austria|Vienna|🇦🇹|VIE/i,
  "BE"  => /比利时|比利時|BE\b|Belgium|Brussels|🇧🇪/i,
  "IE"  => /爱尔兰|愛爾蘭|IE\b|Ireland|Dublin|🇮🇪/i,
  "DK"  => /丹麦|丹麥|DK\b|Denmark|Copenhagen|🇩🇰/i,
  "SE"  => /瑞典|SE\b|Sweden|Stockholm|🇸🇪/i,
  "FI"  => /芬兰|芬蘭|FI\b|Finland|Helsinki|🇫🇮/i,
  "NO"  => /挪威|NO\b|Norway|Oslo|🇳🇴/i,
  "PL"  => /波兰|波蘭|PL\b|Poland|Warsaw|🇵🇱|WAW/i,
  "CZ"  => /捷克|CZ\b|Czech|Prague|🇨🇿/i,
  "RO"  => /罗马尼亚|羅馬尼亞|RO\b|Romania|Bucharest|🇷🇴/i,
  "HU"  => /匈牙利|HU\b|Hungary|Budapest|🇭🇺/i,
  "RU"  => /俄罗斯|俄羅斯|RU\b|Russia|Moscow|🇷🇺/i,
  "CA"  => /加拿大|CA\b|Canada|🇨🇦|Toronto|Vancouver/i,
  "MX"  => /墨西哥|MX\b|Mexico|🇲🇽/i,
  "BR"  => /巴西|BR\b|Brazil|🇧🇷|Sao\s?Paulo/i,
  "AR"  => /阿根廷|AR\b|Argentina|🇦🇷/i,
  "ZA"  => /南非|ZA\b|South\s?Africa|🇿🇦/i,
  "EG"  => /埃及|EG\b|Egypt|🇪🇬/i,
  "NG"  => /尼日利亚|NG\b|Nigeria|🇳🇬/i,
  "IN"  => /印度|IN\b|India|Mumbai|🇮🇳/i,
  "TH"  => /泰国|泰國|TH\b|Thailand|Bangkok|🇹🇭/i,
  "VN"  => /越南|VN\b|Vietnam|🇻🇳/i,
  "MY"  => /马来|馬來|MY\b|Malaysia|🇲🇾|Kuala/i,
  "ID"  => /印尼|印度尼西亚|ID\b|Indonesia|Jakarta|🇮🇩/i,
  "PH"  => /菲律宾|菲律賓|PH\b|Philippines|🇵🇭/i,
  "AU"  => /澳大利亚|澳洲|AU\b|Australia|Sydney|🇦🇺/i,
  "NZ"  => /新西兰|新西蘭|NZ\b|New\s?Zealand|🇳🇿/i,
  "TR"  => /土耳其|TR\b|Turkey|Istanbul|🇹🇷/i,
  "AE"  => /阿联酋|AE\b|UAE|Dubai|🇦🇪/i,
}

# v5.2.8-oc-normal.3 FIX#28-P0: GROUP_MAP 展平同源 bug
#   原实现每个 code 只落入 GROUP_MAP 的首个命中条目（下方 each/break），导致：
#     • HK/TW/JP/KR 只进香港/台湾/日韩子组，永远进不了 🌏 亚太节点
#     • US 只进美国子组，永远进不了 🌎 美洲节点
#   Clash Party JS 主线语义：区域大组 = 子区域并集（apacNodes = HK+TW+CN+JP+KR+SG+APAC_OTHER）；
#   americasNodes = US+AM）。修复：APAC 扩充至涵盖 HK+TW+CN+JP+KR+SG + 原 APAC_OTHER 集；AM 扩充至
#   包含 US；分类循环移除 break，同一节点可同时进入子区域组与所属大洲组。
#   v5.4.26 FIX#CN-APAC: APAC 加入 "CN"（对齐 Clash Party JS 基线 apacNodes 包含 c.CN）
GROUP_MAP = {
  "HK"     => ["HK"],
  "TW"     => ["TW"],
  "SG"     => ["SG"],
  "JP_KR"  => ["JP", "KR"],
  "US"     => ["US"],
  "EU"     => ["UK", "DE", "FR", "NL", "CH", "IT", "ES", "PT", "GR", "AT", "BE", "IE", "DK", "SE", "FI", "NO", "PL", "CZ", "RO", "HU", "RU"],
  "AM"     => ["US", "CA", "MX", "BR", "AR"],
  "AF"     => ["ZA", "EG", "NG"],
  "APAC"   => ["HK", "TW", "CN", "JP", "KR", "SG", "IN", "TH", "VN", "MY", "ID", "PH", "AU", "NZ", "TR", "AE"],
  "OTHER"  => ["OTHER"],
}
GROUP_NAMES = {
  "HK"    => "🇭🇰 香港节点",
  "TW"    => "🇹🇼 台湾节点",
  "SG"    => "🇸🇬 狮城节点",
  "JP_KR" => "🇯🇵 日韩节点",
  "US"    => "🇺🇸 美国节点",
  "EU"    => "🇪🇺 欧洲节点",
  "AM"    => "🌎 美洲节点",
  "AF"    => "🌍 非洲节点",
  "APAC"  => "🌏 亚太节点",
  "OTHER" => "🌏 其他节点",
}
HOME_GROUP_NAMES = {
  "HK"    => "🏡 香港家宽",
  "TW"    => "🏡 台湾家宽",
  "SG"    => "🏡 狮城家宽",
  "JP_KR" => "🏡 日韩家宽",
  "US"    => "🏡 美国家宽",
  "EU"    => "🏡 欧洲家宽",
  "AM"    => "🏡 美洲家宽",
  "AF"    => "🏡 非洲家宽",
  "APAC"  => "🏡 亚太家宽",
  "OTHER" => "🏡 其他家宽",
}

filtered_proxies, filter_report = SckiSubscriptionNodeFilter.validate_and_filter(
  config, override, ARGV[4], GROUP_NAMES.values + HOME_GROUP_NAMES.values + ["🌍 全球节点", "♻️ 全球自动", "🏡 全球家宽"]
)
selectable_proxies = filtered_proxies.select { |proxy| SckiSubscriptionNodeFilter.selectable_proxy?(proxy) }
File.open(STATUS_LOG, 'w') { |f| f.puts "[#{VERSION}] start" }
status "[filter] raw=#{filter_report['source']} filtered=#{filtered_proxies.size} selectable=#{selectable_proxies.size} home=#{selectable_proxies.count { |p| is_residential.call(p['name']) }} removed=#{filter_report['removed']} flattened_providers=#{filter_report['flattened_providers']} flattened_nodes=#{filter_report['flattened_nodes']}"
runtime_profile = SckiSubscriptionAdapterProfiles.resolve(ARGV[3])
active_node_servers = selectable_proxies.map { |proxy| proxy["server"] }
node_dns_hints = SckiSubscriptionAdapter.capture_node_dns(config, active_node_servers, runtime_profile)

# Ruby 的 \b 把数字视为单词字符，故 hk01 不会命中 \bHK\b。只在
# 字母与数字的交界插入分类边界，使小写 ISO 两位码 + 编号与 HK 01
# 等传统写法等价，同时保持原有国家正则和抗误匹配规则。
normalize_region_name = ->(name) {
  name.to_s.gsub(/(?<=[A-Za-z])(?=\d)/, " ")
}

classify = ->(name) {
  normalized_name = normalize_region_name.call(name)
  REGIONS.each { |code, re| return code if normalized_name.match?(re) }
  "OTHER"
}

buckets = Hash.new { |h, k| h[k] = [] }
home_buckets = Hash.new { |h, k| h[k] = [] }
home_all_members = []
selectable_proxies.each do |p|
  name = p["name"].to_s
  is_home = is_residential.call(name)
  home_all_members << name if is_home

  code = classify.call(name)
  next if code.nil?

  # v5.2.8-oc-normal.3 FIX#28-P0: 去掉 break，单节点可并入多个区域组（子区域 + 所属大洲）
  GROUP_MAP.each do |gkey, codes|
    if codes.include?(code)
      buckets[gkey] << name
      home_buckets[gkey] << name if is_home
    end
  end
end

buckets.each do |k, v|
  status "[region] #{GROUP_NAMES[k]}: #{v.uniq.size} nodes / home=#{home_buckets[k].uniq.size}"
end
status "[region] 🏡 全球家宽: #{home_all_members.uniq.size} nodes"

# ---------------------------------------------------------------
# Phase 1c: 构建 18 个区域组（非 Smart 内核，使用 type: url-test）
# 与 full 版唯一区别：type/uselightgbm/strategy/collectdata 替换为经典 url-test 字段集
# 其余字段（url/interval/tolerance/lazy）完全保持一致，确保行为可比
# ---------------------------------------------------------------
# >>> SCKI GROUP ICONS: BEGIN — generated from tools/lib/group-icons.js; do not edit in adapters.
SCKI_GROUP_ICONS = {
  "🌍 全球节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/global.svg?scki=v6.0.35",
  "🏡 全球家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/global-home.svg?scki=v6.0.35",
  "🇭🇰 香港节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/hk.svg?scki=v6.0.35",
  "🏡 香港家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/hk-home.svg?scki=v6.0.35",
  "🇹🇼 台湾节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tw.svg?scki=v6.0.35",
  "🏡 台湾家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tw-home.svg?scki=v6.0.35",
  "🇸🇬 狮城节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/sg.svg?scki=v6.0.35",
  "🏡 狮城家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/sg-home.svg?scki=v6.0.35",
  "🇯🇵 日韩节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/jpkr.svg?scki=v6.0.35",
  "🏡 日韩家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/jpkr-home.svg?scki=v6.0.35",
  "🌏 亚太节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/apac.svg?scki=v6.0.35",
  "🏡 亚太家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/apac-home.svg?scki=v6.0.35",
  "🇺🇸 美国节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/us.svg?scki=v6.0.35",
  "🏡 美国家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/us-home.svg?scki=v6.0.35",
  "🇪🇺 欧洲节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/eu.svg?scki=v6.0.35",
  "🏡 欧洲家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/eu-home.svg?scki=v6.0.35",
  "🌎 美洲节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/americas.svg?scki=v6.0.35",
  "🏡 美洲家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/americas-home.svg?scki=v6.0.35",
  "🌍 非洲节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/africa.svg?scki=v6.0.35",
  "🏡 非洲家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/africa-home.svg?scki=v6.0.35",
  "🌏 其他节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/other.svg?scki=v6.0.35",
  "🏡 其他家宽" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/other-home.svg?scki=v6.0.35",
  "♻️ 全球自动" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/auto.svg?scki=v6.0.35",
  "🤖 AI 服务" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/ai.svg?scki=v6.0.35",
  "💰 加密货币" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/crypto.svg?scki=v6.0.35",
  "🏦 金融支付" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/payments.svg?scki=v6.0.35",
  "💬 即时通讯" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/im.svg?scki=v6.0.35",
  "📱 社交媒体" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/social.svg?scki=v6.0.35",
  "🧑‍💼 会议协作" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/work.svg?scki=v6.0.35",
  "📺 国内流媒体" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/cnmedia.svg?scki=v6.0.35",
  "🎵 TikTok" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tiktok.svg?scki=v6.0.35",
  "🎥 Netflix" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/netflix.svg?scki=v6.0.35",
  "🎬 Disney+" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/disney.svg?scki=v6.0.35",
  "📡 HBO/Max" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/hbo.svg?scki=v6.0.35",
  "📺 Hulu" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/hulu.svg?scki=v6.0.35",
  "🎬 Prime Video" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/primevideo.svg?scki=v6.0.35",
  "📹 YouTube" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/youtube.svg?scki=v6.0.35",
  "🎵 音乐流媒体" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/music.svg?scki=v6.0.35",
  "🇭🇰 香港流媒体" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-hk.svg?scki=v6.0.35",
  "🇹🇼 台湾流媒体" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-tw.svg?scki=v6.0.35",
  "🇯🇵 日韩流媒体" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-jpkr.svg?scki=v6.0.35",
  "🇪🇺 欧洲流媒体" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-eu.svg?scki=v6.0.35",
  "🌐 其他国外流媒体" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/stream-other.svg?scki=v6.0.35",
  "🕹️ 国内游戏" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/game-cn.svg?scki=v6.0.35",
  "🎮 国外游戏" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/game-intl.svg?scki=v6.0.35",
  "🔍 Google 服务" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/google.svg?scki=v6.0.35",
  "🔧 工具与服务" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tools.svg?scki=v6.0.35",
  "Ⓜ️ 微软服务" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/microsoft.svg?scki=v6.0.35",
  "🍎 苹果服务" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/apple.svg?scki=v6.0.35",
  "📥 下载更新" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/download.svg?scki=v6.0.35",
  "🛰️ BT/PT Tracker" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/tracker.svg?scki=v6.0.35",
  "🏠 国内网站" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/cn-site.svg?scki=v6.0.35",
  "🚫 受限网站" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/gfw.svg?scki=v6.0.35",
  "🌐 国外网站" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/intl-site.svg?scki=v6.0.35",
  "🐟 漏网之鱼" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/final.svg?scki=v6.0.35",
  "🛑 广告拦截" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/ads.svg?scki=v6.0.35",
  "🛰️ ZeroTier 根节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/zerotier.svg?scki=v6.0.35",
  "🧩 自建节点" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/custom.svg?scki=v6.0.35",
  "🔗 链式中转" => "https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/docs/assets/group-icons/chain.svg?scki=v6.0.35"
}.freeze
# <<< SCKI GROUP ICONS: END
def make_smart_group(name, health_profile:, proxies_filter_mode:, explicit_proxies: nil)
  g = {
    "name"               => name,
    "type"               => "url-test",
    "url"                => "https://cp.cloudflare.com/generate_204",
    "interval"           => health_profile == 'power-save' ? 900 : 300,
    "tolerance"          => 10,
    "lazy"               => true,
  }
  if proxies_filter_mode == :include_all
    g["include-all-proxies"] = true
  elsif proxies_filter_mode == :explicit && explicit_proxies && !explicit_proxies.empty?
    g["proxies"] = explicit_proxies
  end
  g
end

smart_groups = []
# ♻️ 全球自动：保留全部合格节点的既有测速行为
smart_groups << if selectable_proxies.length == filtered_proxies.length
  make_smart_group("♻️ 全球自动", health_profile: health_profile, proxies_filter_mode: :include_all)
else
  make_smart_group("♻️ 全球自动", health_profile: health_profile, proxies_filter_mode: :explicit, explicit_proxies: selectable_proxies.map { |proxy| proxy['name'] })
end unless selectable_proxies.empty?
smart_groups << make_smart_group("🏡 全球家宽", health_profile: health_profile, proxies_filter_mode: :explicit, explicit_proxies: home_all_members.uniq) if home_all_members.any?

# 8 个区域组：仅该区域节点参与 url-test；家宽子组只在匹配到家宽节点时创建
%w[HK TW SG JP_KR US EU AM AF APAC OTHER].each do |gkey|
  gname = GROUP_NAMES[gkey]
  members = buckets[gkey].uniq
  smart_groups << make_smart_group(gname, health_profile: health_profile, proxies_filter_mode: :explicit, explicit_proxies: members) unless members.empty?

  home_name = HOME_GROUP_NAMES[gkey]
  home_members = home_buckets[gkey].uniq
  smart_groups << make_smart_group(home_name, health_profile: health_profile, proxies_filter_mode: :explicit, explicit_proxies: home_members) unless home_members.empty?
end

global_candidates = ["♻️ 全球自动"] + ["🇭🇰 香港节点","🇹🇼 台湾节点","🇸🇬 狮城节点","🇯🇵 日韩节点","🌏 亚太节点","🇺🇸 美国节点","🇪🇺 欧洲节点","🌎 美洲节点","🌍 非洲节点","🌏 其他节点"] + ["🏡 全球家宽","🏡 香港家宽","🏡 台湾家宽","🏡 狮城家宽","🏡 日韩家宽","🏡 亚太家宽","🏡 美国家宽","🏡 欧洲家宽","🏡 美洲家宽","🏡 非洲家宽","🏡 其他家宽"]
active_groups = smart_groups.map { |group| group["name"] }
global_candidates.select! { |name| active_groups.include?(name) }
global_candidates = ["REJECT"] if global_candidates.empty?
smart_groups.unshift({ "name" => "🌍 全球节点", "type" => "select", "proxies" => global_candidates })

# ---------------------------------------------------------------
# Phase 2: TLS 指纹注入
# ---------------------------------------------------------------
FP_CANDIDATES = %w[chrome firefox safari edge ios android random]
filtered_proxies.each do |p|
  t = p["type"].to_s
  if %w[vless vmess trojan].include?(t)
    next if p["client-fingerprint"] && !p["client-fingerprint"].to_s.empty?
    digest = Digest::MD5.hexdigest(p["name"].to_s)
    idx = digest.to_i(16) % FP_CANDIDATES.size
    p["client-fingerprint"] = FP_CANDIDATES[idx]
  end
end

# ---------------------------------------------------------------
# Phase 3: 合并 override 到 config
# ---------------------------------------------------------------
# 替换节点数组（过滤后）
config["proxies"] = filtered_proxies

# 注入 hosts / DNS / sniffer / find-process-mode / 基础设置 / geodata-loader / geox-url / profile
%w[hosts dns sniffer find-process-mode unified-delay tcp-concurrent keep-alive-idle
   keep-alive-interval geodata-mode geodata-loader geo-auto-update
   geox-url profile].each do |key|
  config[key] = override[key] if override.key?(key)
end
node_dns_report = SckiSubscriptionAdapter.apply_node_dns(config, node_dns_hints, runtime_profile)
status "[node-dns] profile=#{node_dns_report['profile']} applied=#{node_dns_report['applied']} reason=#{node_dns_report['reason']} domains=#{node_dns_report['domains']} resolvers=#{node_dns_report['resolvers']} policies=#{node_dns_report['policies']} hosts=#{node_dns_report['hosts']} rejected=#{node_dns_report['rejected']}"

# 清空并重建 proxy-groups：🌍 全球节点 → 业务组 → 其余区域组
active_region_names = smart_groups.map { |g| g["name"] } + ["DIRECT", "REJECT"]
override_biz_groups = (override["proxy-groups"] || []).map do |group|
  next group unless group.is_a?(Hash) && group["proxies"].is_a?(Array)

  patched = group.dup
  patched["proxies"] = group["proxies"].select { |proxy| active_region_names.include?(proxy) }
  patched
end
# 🌍 全球节点移至最前，业务组居中，其余区域组兜底（smart_groups 首个元素即 🌍 全球节点）
global_groups, region_groups = smart_groups.partition { |group| ["🌍 全球节点", "♻️ 全球自动"].include?(group["name"]) }
config["proxy-groups"] = global_groups + override_biz_groups + region_groups
config["proxy-groups"].each do |group|
  icon = SCKI_GROUP_ICONS[group["name"]]
  group["icon"] = icon if icon && !group.key?("icon")
end

# 清空并重建 rule-providers 和 rules
config["rule-providers"] = override["rule-providers"] if override["rule-providers"]
config["rules"]          = override["rules"] if override["rules"]
config["rules"].reject! { |rule| SCKI_SOURCE_QUIC_RULES.include?(rule) }
if quic_policy == 'block-foreign'
  quic_anchor = config["rules"].index('DST-PORT,7680,REJECT')
  raise 'QUIC rule insertion anchor missing' unless quic_anchor
  config["rules"].insert(quic_anchor, *SCKI_SOURCE_QUIC_RULES)
end

# The preflight flattened every accepted inline proxy-provider into config["proxies"].
config.delete("proxy-providers")

# ---------------------------------------------------------------
# 写回
# ---------------------------------------------------------------
File.open(config_path, 'w') { |f| f.write(config.to_yaml) }
status "[write] smart=#{smart_groups.size} biz=#{override_biz_groups.size} proxies=#{filtered_proxies.size} rules=#{config['rules'].size} providers=#{(config['rule-providers'] || {}).size}"
status "[#{VERSION}] done"
RUBY_EOF

# ============================================================================
# 执行 Ruby 脚本，读取状态日志，输出到 openclash 日志
# ============================================================================
LOG_OUT "Info" "[Clash-Normal] Executing Ruby processor..."

# 清理状态日志，准备接收 Ruby 输出
: > "$STATUS_LOG"

# 执行 Ruby 处理脚本
ruby "$RUBY_SCRIPT" "$CONFIG_FILE" "$OVERRIDE_YAML" "$STATUS_LOG" "$SCKI_SUBSCRIPTION_ADAPTER_PROFILE" "$SCKI_MAX_NODE_MULTIPLIER" "$SCKI_HEALTH_CHECK_PROFILE" "$SCKI_QUIC_POLICY" 2>> "$LOG_FILE"
RC=$?

# 将 Ruby 的状态日志逐行回显到 OpenClash 日志
if [ -f "$STATUS_LOG" ]; then
  while IFS= read -r line; do
    LOG_OUT "Info" "[Clash-Normal] $line"
  done < "$STATUS_LOG"
fi

if [ $RC -eq 0 ]; then
  LOG_OUT "Info" "[Clash-Normal] $VERSION_TAG overwrite completed successfully."
else
  LOG_OUT "Error" "[Clash-Normal] $VERSION_TAG overwrite FAILED with exit code $RC."
  LOG_OUT "Error" "[Clash-Normal] Check $LOG_FILE for Ruby traceback."
fi

exit $RC
