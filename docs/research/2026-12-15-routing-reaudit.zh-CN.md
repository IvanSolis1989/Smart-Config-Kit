[English](2026-12-15-routing-reaudit.md) | **简体中文**
# 分流复审与 v6.0.28 变更（2026-12-15）
本页是 v6.0.28 的证据更新。v6.0.27 发布后的次日重新回扫 GitHub 规则仓库并核对客户端最新版本；规则权威源仍是 `rulesets/source/routing-graph.js`。
## 上游变化（2026-12-01 至 2026-12-15）
- **VPSDance/ai-proxy-rules**：新增有道 AI（12-02）、讯飞星火/Astron（12-14）、Google AI 与 OpenAI 域名。绝大多数已覆盖，仅 `qanything.ai` 未覆盖，归入国内策略。
- **v2fly/domain-list-community**：新增 `category-cn-expat`、`category-dev` 收入 SourceForge、OpenAI/bybit/NTP 记录以及 `qwen.ai` 等。大部分已覆盖；`bybit.eu`、`bybit.kz` 缺失，锚定到加密货币策略。
- **KaringX/karing-ruleset**：12-14 发布基于 `category-ai-chat-!cn` 的集合，独立列出 `pplx.ai`、`deepwiki.com`、`clipdrop.co`、`gateway.ai.cloudflare.com` 为 AI。
- **DustinWin/ruleset_geodata**：把本地代理面板（`yacd.metacubex.one`、`metacubexd.pages.dev`、`dash.sing-box.app`、`sing-box-dashboard.sagernet.org`、`metacubex.github.io`）归入私有直连。
- MetaCubeX/meta-rules-dat、Loyalsoldier/clash-rules、MiHomoer/MiHomo-Hagezi、szkane/ClashRuleSet、Accademia 无规则相关提交；blackmatrix7 仍归档；ACL4SSR 新增两条 GFW 条目已在库。
## 客户端版本核对（2026-12-15）
mihomo 1.19.35、Clash Party 2.0.5、CMFA 2.11.38、OpenClash 0.48.002、FlClash 0.9.5、sing-box 1.14.9、Karing 1.2.28.3100、Egern 2.22.0、Surge iOS 6.1、Loon 3.5.3、Quantumult X 1.8.1、Shadowrocket 2.2.93、Xray-core 26.11.9、Passwall 26.12.13-1、Passwall2 26.12.1-1 均无新的稳定规则/DNS 字段变更。
以下新版本仅写入 REFERENCE 记录，不改变产物基线：
| 产品 | 变化 | 处理 |
| --- | --- | --- |
| meow-rs v0.31.2 | v0.31.0 新增 `dns.respect-rules` 并默认启用严格路由校验；v0.31.2 新增 `nameserver-policy-exclusive` | 仅更新文档；Meow/AEROVE 基线不变 |
| Stash 5.1.0 稳定 / 5.2.0 beta | 原生 `smart` 组进入稳定版；规则列表 UI 与传输层变化 | Stash 继续使用 `url-test`，不启用新规则类型 |
| FlClash v0.9.6-pre.3+1 / pre.4 | Concord 预发布；provider 可省略 behavior/format；单规则集可混合域名与 IP | 维持 v0.9.5 稳定基线与显式写法 |
| sing-box 1.15.0-beta.1 | 新增 IKEv2 endpoint/DNS server；1.15 迁移页弃用 TUN `stack`（1.17 移除）与 DNS 地址过滤字段 | 1.14.9 产物不变，仅观察 |
| v2rayN 8.0.5 预发布 | 路由规则条件改为 AND 语义 | 稳定版 7.25.6 产物不变 |
## v6.0.28 修复的缺陷
| 缺陷 | 证据 | 修复 |
| --- | --- | --- |
| `szkane-proxygfw` 含整国 ccTLD 后缀 `eu hk jp kr sg tw us ca` | 所有未匹配的 `.jp/.hk/.tw/...` 主机都落入 `🚫 受限网站`；国际网站、国内网站、游戏与国内流媒体的 357 条已列条目被遮蔽 | 从 provider 归一化中剔除这 8 个后缀 |
| Steam/Roblox 顶级域被 GFW 集合吞掉 | `steampowered.com`、`steamcommunity.com`、`roblox.com` 在 `geosite:gfw`/`loyalsoldier-gfw`/`szkane-proxygfw` 中，而 game-intl 更靠后 | 从三个 GFW provider 剔除并写入 game-intl 区块（`.jp` 剔除后 `nintendo.co.jp` 也回到国外游戏） |
| `acc-microsoftapps` 用 56 个类域名关键词做子串匹配 | `live.com` 误吞 `pplive.com`、`chinalive.com`、`huoshanlive.com`；`office.com` 误吞 `yiqioffice.com` | 全部转为后缀（并兼容带策略列的行） |
| `acc-prerepaireasyprivacy` 的 `todesk.com`/`aqara.com` 关键词 | `autodesk.com` 命中 `DOMAIN-KEYWORD,todesk.com` 被当广告拦截 | 类域名关键词转后缀；`autodesk.com` 现归工具与服务 |
| Download provider 裸关键词 `thunder` | Thunderbird、Thunderstore、War Thunder、Aces of Thunder 全进 `📥 下载更新` | 移除 `thunder`；迅雷保留 `xunlei` 关键词与进程规则；Thunderbird 归工具，游戏主机归游戏 |
| `szkane-ai` 裸关键词 `bing` | `akbing.com`、`bing400.com` 走 AI | 移除关键词；保留显式 Bing/Copilot 端点 |
| `cbsnews.com` 走 AI | szkane AI 清单含 `cbsnews.com` | 锚定到 `scki-intl-site-guard` |
| szkane AI 清单含微软共享后缀 | `live.com`、`windows.net`、`msn.com`、`virtualearth.net`、`azurewebsites.net`、`msftoffers.com` 先命中 AI | 锚定到 `scki-microsoft-live-guard` |
| 共享社交/CDN 与创作者平台被捕获 | `facebook.net`、`platform.twitter.com`、`guilded.gg`、`patreon.com`、`substack.com`、`fantia.jp`、`ko-fi.com` | 锚定到 `scki-social-guard` |
| 国内站点进入 AI 区块 | `hexun.com`、`variflight.com` | 锚定到 `scki-cnsite-guard`（连同 `qanything.ai`） |
| 共享基础设施进入 AI 区块 | `uservoice.com`、`intercomcdn.com` | 锚定到 `scki-tools-guard` |
| 长尾 AI 未覆盖或被 GFW 捕获 | HeyGen、Synthesia、Udio、Kling（`kling.ai`）、Black Forest Labs、fal.ai、Anyscale、SambaNova、Voyage AI、Phind、Aider、Descript、Otter、Gamma、Tome、Copy.ai、Writesonic、QuillBot、Hailuo 视频、Perplexity 子域、Clipdrop、Lovart | 写入 `scki-ai-supplement`；被广告拦截的 `genspark.ai` 写入 `scki-adfp-ai` 并登记证据 |
| 金融/加密/流媒体/游戏缺失域名 | 美国券商与银行、Web3 基础设施、长尾流媒体与游戏发行商 | 分别锚定到支付、加密、其他国外流媒体与国外游戏区块 |
| 代理面板在节点失效时无法打开 | 面板域名命中 GFW/国际/工具组 | 精确主机写入 `scki-local-direct` 直连 |
## 明确未采纳
- 整包引入 `category-cn-expat` / `category-ai-chat-!cn` / `category-ai-cn`：重叠高、徒增体积。
- 把 GFW 区块整体移到全部业务段之后：段 ID 是位置式，旧快照工具硬编码了 ID；provider 剔除加定向守卫已达成同等可测收益。
- 滚动更新 anti-AD/hagezi 日更：冻结 feed 策略是刻意设计。
- DustinWin 的 NTP/STUN fake-IP realip 方法：无真机证据前不改 DNS 映射语义（与 v6.0.27 决定一致）。
- 为 Meow v0.31.x 变更产物字段：仅文档跟踪，不改生成基线。
## 验证
- `node tools/validate-js-overwrites.js`：Smart/Normal/FlClash 全通过。
- `node tools/validate-artifact-contracts.js --strict-ruby`：2315 项检查、22 个产物通过（仅遗留一条 OpenClash `.conf` 版本提示）。
- `node tools/generate-karing.js --check`：96 条规则、19 个来源资产。
- `node tools/validate-adfp-exceptions.js`：49 条记录。
- `node tools/validate-process-name-direct.js`、`validate-generated-remote-asset-size.js`、`validate-readme-locales.js` 通过。
- 有序规则语义差分已在 `rulesets/source/semantic-approval.json` 中记录有界审批，并显式确认不可判定与截断限制。
- 重建后探针验证：`autodesk.com → 工具与服务`、`pplive.com/yiqioffice.com → 国内流媒体`、`steampowered.com/roblox.com/nintendo.co.jp/thunderstore.io/warthunder.com → 国外游戏`、`thunderbird.net/w3schools.com/dropbox.com → 工具与服务`、`live.com/windows.net → 微软服务`、`cbsnews.com → 国外网站`、`genspark.ai/heygen.com/pplx.ai → AI 服务`、面板主机 → DIRECT。

## v6.0.29 补充（Top 域名审计，2026-12-15）

对 OpenDNS 前 10,000 域名探测 v6.0.28 语料后，发现一处系统性缺陷与若干单域错分：

- **PreRepairEasyPrivacy 的直连修正被当作广告拦截。** 该 provider 绑定广告策略，但其 Step 1 块包含 `DIRECT` 修正（以及一条无策略行）：`msftncsi.com`、`msftconnecttest.com`、腾讯广告平台开发者主机、`i4.cn`、`byteimg.com`、ByteGecko CDN、淘宝 `click.simba`、`p.s.360.cn`、`ufosdk.baidu.com`、`qchannel0*.cn`、`svc2.sc.com`、`17track`、`dmallcdn`、`todesk.com`、`aqara.com`、`mairuan.com`、`piaohua.com`。28 条全部移入 `scki-local-direct`（广告前 DIRECT）并从广告 provider 剔除；`click.redditmail.com` 移入社交守卫。归一化器现按 type/value 对匹配，可过滤带内嵌策略列的条目。
- **Bing 搜索被 AI 吞掉。** `szkane-ai` 含整套 Bing 域名；现从该 provider 剔除 Bing 后缀，Copilot 专属主机仍由更早的 copilot provider 命中，`bing.com` 归入工具组的 `bing` provider（本变更后融合 148 providers / 167 rules）。
- **Google 国家域名被 AI 吞掉。** `googlehosted.com`、`googlepages.com`、`google.co.hu` 命中 szkane-ai 的裸 `google` 关键词。现移除该关键词并在 Google 区块加入内联 `DOMAIN-KEYWORD,google` 规则，未覆盖的 Google 域名仍归 Google 组。
- **关键词过宽：** `sentry`（vpsdance-ai-coding）误吞 `certsentry.com`；`okx`（szkane-web3）误吞 `gimokxo.org`。两者均已移除；`okx.com` 仍由显式后缀覆盖。
- **Qualtrics**（`qualtrics.com`）被 Intel provider 误送下载更新，现锚定到工具守卫。

v6.0.29 已重新生成全部产物并刷新 REFERENCE 与 README；17 组客户端 README 现均标注当前产物版本 `v6.0.29-*`、Build `2026-12-15` 及 2026-12-15 客户端版本说明。

## v6.0.30 深度优化器、Xray QUIC 修复与社区调研（2026-12-15）
- **融合优化器**：新增同族、同类型、同修饰符的 CIDR 兄弟网精确合并（只有单边半网时不合并，不扩大覆盖）与纯字面量  包含去重（跳过通配符）。重建后的 manifest 统计为 、、。
- **provider 归一化**：裸写法  /  /  /  现同样遵循 ， 中残留的裸 Bing 条目也被剔除。
- **关键词误捕守卫**：、、、、、（裸关键词  /  /  /  /  / ）锚定到国外网站守卫。
- **GitHub 下载资产**： 与 5 个 GitHub production S3 桶锚定到工具守卫，优先于更早的  国外网站后缀；探针确认已归工具组。
- **DNS 基线**：Mihomo 系 fake-ip-filter 补入 、、 与 ；Stash 与 Meow 从 CMFA 继承。
- **代码复核修复**：v2rayN Xray JSON 中  此前被错误展平为 ，导致 QUIC 阻断语义反转；现改为 ，并补充回归测试与合同检查。
- **社区调研**：除 GitHub 规则仓库外，复核了 Reddit、linux.do、V2EX 与技术博客，并再次核对 2026-12-15 客户端版本；未发现更新的稳定版客户端或独特规则类别。系统级 Private DNS、浏览器 DoH、IPv6 与 SVCB 的 DNS 验证说明已补入 [DNS 指南](../guide/dns-and-verification.zh-CN.md)。
- 全部客户端产物、README 与 CHANGELOG 已刷新为 v6.0.30。
## v6.0.31 关键词过宽根因修复、Tranco 审计与 FlClash Concord（2026-12-15）
- **上游裸关键词根因修复**：`routing-graph.js` 归一化新增 `replaceDomainKeywords`，不再只靠散写守卫兜底。`acc-vf-revolut` 删除 `revolut`；`acc-vf-monzo` 将 `monzo` 换成 `monzo.com`/`monzo.me`；`acc-vf-wise` 将 `transferwise` 换成 `transferwise.com`/`wise.com`；`acc-bank-us` 将 `zelle`/`zellepay` 换成 `zelle.com`/`zellepay.com`；`gemini` 将 `colab` 换成 `colab.google`/`colab.research.google.com`（Google 组仍由 `DOMAIN-KEYWORD,google` 覆盖）；`stripe` 将 `stripe` 换成官方 Stripe 后缀。`szkane-ai` 删除 `grok`/`openai`/`colab`，`vpsdance-ai-coding` 追加删除 `sift`/`openai`（沿用上轮 `sentry`）。
- **Tranco 前十万域名审计守卫**：`adverts.ie`、5 个报纸 advert 域名、`headspace.com`、`koodomobile.com`、`portalinmobiliario.com`、`letelegramme.fr`、`telegram.hr`、`presstelegram.com`、`stripes.com`、`stripe-club.com`、`3stripes.net`、`groklaw.net` 锚定到国外网站守卫；`ngrok` 系列域与 `announcekit.app`/`announcekit.co` 归工具守卫；`grokipedia.com` 归 AI；`vkontakte.ru` 归社交并从广告段移除；`kwai.com` 归国内流媒体（原被广告段误捕）。
- **上游更新**：纳入 v2fly #4445 的 `youtube-3rd-party.com`（YouTube 守卫）。其余 2026-12-15 无新客户端正式版；FlClash 预发布版 v0.9.6-pre.4 改用 Rust Concord 内核，另立静态配置条目。
- **防御性代码加固**：裸域尾点（`example.com.`）归一化时剔除；Sing-box 生成器的冗余 `domain_suffix` 过滤改为仅校验纯 `domain_suffix` 规则的 `rule_set` 目标 outbound/action，避免误删带策略边的规则。
- **FlClash Concord 独立入口**：新增 `Concord内核系/FlClash/FlClash(concord).yaml`（`v6.0.31-concord.1`），由 CMFA 同源段派生，保留 22 区域 `url-test` + 33 业务组 + `♻️ 全球自动`、148 融合 provider 与 167 条规则；显式声明 `format: mrs`/`format: yaml`，仅保留 Concord 可用的 `geox-url`（`mmdb`/`asn`/`geosite`）与 `profile`（`store-selected`/`store-fake-ip`），移除 `geodata-mode`、`geox-url.geoip` 与 `profile.tracing`。配套中英文 README、REFERENCE、CHANGELOG、构建/业务 DNS 同步/校验链路与 `tools/tests/flclash-concord-profile.test.js`；已记录尚未做 FlClash v0.9.6-pre.4 真机导入与连接验收。
- **文档**：补充 Sing-box `action: resolve` FAQ 与 macOS 27 进程规则说明；全部客户端产物、能力矩阵（16 产品）、README 与 CHANGELOG 刷新至 v6.0.31。
## v6.0.32 深度规则复审、TLD/关键词根因修复与社区调研（2026-12-15）
### 本轮研究与官方版本复核
- **GitHub 规则仓库**：复核 MetaCubeX/meta-rules-dat、Loyalsoldier/clash-rules、Loyalsoldier/v2ray-rules-dat、v2fly/domain-list-community、blackmatrix7/ios_rule_script、ACL4SSR/ACL4SSR、dler-io/Rules、Cats-Team/AdRules、privacy-protection-tools/anti-AD，以及高星社区仓库 Aethersailor/Custom_OpenClash_Rules（6933★，Rule-Bot 收集 MATCH 候选再人工审核）、QuixoticHeart/rule-set（797★，强调 mihomo/stash 用 MRS、sing-box 用 SRS，避免 classical）和 **AIsouler/MyClash**（1472★，MIT，2026-12-14 更新，覆盖 mihomo 与 Concord 两套覆写脚本/静态配置及 QuickJS 测试）。本仓库现有融合链已是 106 MRS + 78 SRS + 仅关键词/正则/进程等不可转条目用 residual classical，不引入 Rule-Bot 自动上传或未审规则。`blackmatrix7/ios_rule_script` 仍为归档（最后提交 2026-10-27），继续按既有冻结源台账处理。
- **AIsouler/MyClash 借鉴与并入**：其 README、DNS 与 hosts 处理流程、FlClash Concord 说明、mihomo/concord 覆写脚本、静态配置及测试均已阅读。已并入 `Rules/DownloadApps.txt` 中被归档 blackmatrix7 Download 漏掉的进程名（`aria2`/`aria2.exe`、`DownloadSDKServer.exe`、`nvcontainer.exe`、`qbittorrent-nox`、`ThunderVIP.exe`、`transmission-daemon`、`transmission-daemon.exe`、`transmission-qt.exe`）到 `download-guard.list`，以及其 `prefixRules` 中的国内 IoT 域 `ctaiot.com` 到 `cnsite-guard.list`；其 Concord 文档独立印证了本仓库移除 `external-ui`、`path-in-bundle`、`tun.stack`/`auto-redirect` 并避免 `bbr3`（Concord 无 BBR v3）的裁剪依据。评估后未直接并入：整包动态重写机场私有 DNS/hosts 与代理 server（本仓库 Node-DNS adapter 明确只接受活动节点精确 IP hosts，避免信任未验证订阅域改写）；按倍率/家宽拆分策略组及图标体系（本仓库固定 55 组契约）；`blockForeignQuic` 在逻辑规则内嵌套 `RULE-SET,cn_ip,no-resolve`（Stash 等客户端对嵌套 RULE-SET 支持未经真机验证，当前已用 `GEOIP,private`/本地上游规则前置覆盖私有与 CN 域）；`MATCH` 后追加 `NETWORK,UDP,REJECT`（JavaScript 校验合同要求 MATCH 必须为最后一条，且跨 Stash/Egern/Sing-box 的终态规则语义不一致）。
- **12-15 上游差异**：`v2fly/domain-list-community` #4445（2026-12-15）仅新增 `doubleclick.ne.jp @ads`（已由广告关键词覆盖）与 `youtube-3rd-party.com`（v6.0.31 已加入 YouTube 守卫）；`dler-io/Rules` 12-12 提交为自有 DNS `dot.dler.io`/`doh.dler.io` 与 IP 直连，属于个人基础设施未纳入公共基线；MetaCubeX/Loyalsoldier/anti-AD 当日自动刷新未出现新的规则类别。
- **Reddit / linux.do / Google 社区**：linux.do 2026-11-19 主题（topic 3206018）报告 Clash Verge TUN + Fake-IP 把 cloudflared 连接解析到 `198.18.0.x:7844` 导致 QUIC/TLS 握手失败，处理方式是把直连与 fake-IP 白名单补齐；社区 Tailscale 指南同样给出 fake-ip-filter `+.tailscale.com`、`+.tailscale.io`，并保留 `100.64.0.0/10` 排除。mihomo/Clash Meta 规则指南反复强调 `DOMAIN-KEYWORD` 是子串匹配、容易越界，应优先后缀或显式主机。
- **客户端与官方文档**：mihomo v1.19.35（2026-12-12）稳定版不变，2026-12-15 Alpha 构建新增 Tailscale 出站 `advertise-tags`（#3632）、REST 组延迟测试保留固定选择（#3626）、macOS `KERN_PROCARGS2` 进程路径回退（#3630），并修复 DIRECT UDP 源端口冲突自环（#3616）；Clash Party v2.0.5（2026-11-20）后 HEAD 补齐进程名校验、macOS TUN 系统 DNS 与订阅编辑校验。CMFA v2.11.38（2026-12-12）修复 VPN 热点私有网段旁路。sing-box 1.14.9（2026-12-11）稳定版不变，1.15.0-beta.1（2026-12-12）新增 IKEv2 endpoint/DNS server，main 于 12-14 将 Windows 构建切到 `sing-box-for-windows`；1.15 迁移页继续标记 TUN stack/DNS 地址过滤字段弃用。Karing v1.2.28.3100（2026-12-13）为 Naive/TLS/xhttp h3/udp_over_tcp 修复。v2rayN 8.0.5 预发布（2026-12-13）新增 WebUI/无头 WebAPI、订阅域名预解析、MASQUE/WARP、XDRIVE 传输与多 CustomOutbound，且 12-14 修复 SRS rule-set 名称路径穿越校验（#10839）；稳定版 7.25.6 与 Xray-core v26.11.9 路由 JSON 不变。Passwall 26.12.13-1（2026-12-13）的 dev 提交新增插件侧 sing-box QUIC sniff 回退规则与 Xray mux 兼容，不改变本仓库的 fused SRS 分流文件。均无导致现有产物失效的稳定规则/DNS 字段变更；已刷新对应 REFERENCE 英文/中文补记。
### 深度 review 发现的根因缺陷与优化
| 缺陷 | 证据 | 修复 |
| --- | --- | --- |
| 融合规范化把 `DOMAIN-KEYWORD` 当 FQDN 处理，剥掉尾点 | `analytics.`、`aqara-camera-*.`、`missav.`、`adjust.`、`plausible.` 等 53 条源关键词在融合后被放宽；`analytics.` 变成 `analytics`，Tranco 前十万中有 11 个域名命中该裸词，`analyticsinsight.net`、`analyticsindiamag.com`、`analyticsvidhya.com`、`analytics-shop.com` 被误拦 | `canonicalizeEntry` 仅对 DOMAIN/DOMAIN-SUFFIX/DOMAIN-WILDCARD 规范化 FQDN，`DOMAIN-KEYWORD` 只小写并保留尾点；有序语义分析器 `matchEntry` 同步保留关键词尾点，新增回归断言 |
| `mirrors/UK.list` 属于欧洲流媒体段，却含裸 `DOMAIN-SUFFIX,uk`/`co.uk` | Tranco 前两万中欧洲流媒体 308 条有 285 条由 `uk` 后缀命中（gov.uk、ac.uk、银行、媒体、大学）；前十万中共有 1,393 个 `.uk` 域名受该泛后缀影响 | 从镜像移除 `uk`/`co.uk`，并在 `GENERIC_INTL_EDGE_FALLBACK_RULES` 增加 `DOMAIN-SUFFIX,uk,🌐 国外网站`（位于流媒体段之后），BBC/ITV/Sky Go 的显式域名仍留在欧洲流媒体 |
| `geosite:cn` 的裸 `+.ms`/`+.full` 把蒙塞拉特 `.ms` 域名吞进国内网站 | 前两万中 `mcas.ms`、`whiteboard.ms`、`1u.ms`、`rbl.ms` 命中 `DOMAIN-SUFFIX,ms` 走 `🏠 国内网站`；前百万共 99 个 `.ms/.full` 域名 | `cn` 归一化剔除 `ms`/`full`，国际兜底增加 `DOMAIN-SUFFIX,ms,🌐 国外网站`；`aka.ms`/`1drv.ms`/`sfx.ms`/`svc.ms`/`gfx.ms`/`wbd.ms` 仍由微软段显式规则命中，`google.ms` 仍由 Google 命中 |
| 裸关键词把非目标服务送入 AI/工具/广告/欧洲流媒体 | `datadoghq.com`（#283）走 AI，与其“仅精确 ChatGPT telemetry 主机”例外记录冲突；`gmail.org`/`gmail.co` 走 AI；`christojeanneclaude.net` 走 AI；`antigravity.tech` 走 AI；21 个前十万 `registry` 命中（`myregistry.com`、`dupontregistry.com`、`registry.in` 等）走工具；`pancakeswap.finance` 被广告拦截；`skygolf.com`/`seatoskygondola.com` 走欧洲流媒体 | `szkane-ai` 删除 `datadoghq`/`gmail`/`antigravity`，并把裸 `claude` 换成 `claudeassets.com`/`claudecdn.com`（`claude.app/dev/site`、`claudeusercontent` 等由既有精确提供者覆盖）；`vpsdance-ai-coding` 删除 `datadog`；`tools-guard` 固定 `datadoghq.com`、`helm.sh`；`szkane-developer` 删除 `registry`；`advertising` 删除 `pancakeswap`（官方域名已由加密货币提供者覆盖）；`skygo` 将关键词替换为 `skygo.com`/`sky.de`/`sky.it` |
| TUN + Fake-IP 下本地隧道/控制面拿不到真实 IP | 社区报告 cloudflared 连接 `198.18.0.x:7844` 超时；Tailscale 控制面登录超时 | 7 个 owned 投影（3 个 JS、CMFA、Concord YAML、2 个 OpenClash）fake-ip-filter 新增 `+.argotunnel.com`、`+.tailscale.com`、`+.tailscale.io`；Stash/Egern/Meow/Aerove 从权威源重新生成；验证器同步断言 |
### 探针与边界
- 探针确认：`analyticsinsight.net`/`analyticsindiamag.com`/`analyticsvidhya.com` 不再被误拦；`datadoghq.com`、`www.datadoghq.com`、`registry.helm.sh` 走工具；`browser-intake-datadoghq.com` 仍精确走 AI；`datadoghq.eu` 与 `datadog.com` 仍由 anti-AD 显式条目拦截（未越权覆盖上游广告策略）；`pancakeswap.finance`/`pancakeswap.com` 走加密货币；`claude.app`/`claude.ai`/`claude.com`/`claudeassets.com`/`claudecdn.com` 走 AI；`christojeanneclaude.net`、`gmail.org`、`antigravity.tech`、`skygolf.com`、`seatoskygondola.com`、`myregistry.com`、`dupontregistry.com` 不再落入错误分组；`landregistry.gov.uk`/`gov.uk`/`ac.uk`/`voip.ms`/`whiteboard.ms` 走国外网站；`bbc.co.uk`/`skygo.sky.de`/`skygo.sky.it`/`skygo.co.nz` 保留欧洲流媒体；`aka.ms`/`google.ms` 保留原业务路由。
- 未采纳：Aethersailor Rule-Bot 自动收集 MATCH 域名并回传；QuixoticHeart 式整包多客户端快照替换（本仓库已是单向编译链）；dler 自有 DNS/IP 直连；继续滚动引入未审上游 feed。
- 本轮同步重建：`source_providers=525 source_rules=1028 segments=81 fused_providers=148 fused_rules=167 inline=19 mrs=106 srs=78 unresolved=0`；语义审批、质量收据、README/本地化清单与全部生成物刷新至 v6.0.32。
## v6.0.33 未覆盖规则仓库补查、AI/Apple/运营商门户修复（2026-12-15）
### 新补查的规则仓库与结论
- **SukkaW/Surge（4807★，AGPL-3.0，2026-12-14 更新）**：`ruleset.skk.moe` 构建链把 Surge/Mihomo/sing-box 规则按 `domainset`/`non_ip`/`ip`（是否触发 DNS）分层；`always-realip` 模块给出 `time-ios.apple.com`、`*.srv.nintendo.net`、`xbox.*.microsoft.com`、`teredo.*.*`、`teredo.*.*.*`、`stun.*`、`lancache.steamcontent.com` 等真实 DNS 集合；AI 源列出 `geller-pa.googleapis.com`、`g.ai`、`openart.ai`、`groq.com`、`jasper.ai`、`livekit.cloud` 等端点。已吸收其 AI/Apple 缺口与 fake-ip 条目；未整包引入其 AGPL 语料（本仓库已有融合语料，且需保持 55 组与单源编译链）。
- **powerfullz/override-rules（659★，MIT，2026-12-14）**：提交 `6c1befc` 修复 Fake-IP 下 Tailscale control plane 无法登录（`tailscale.com`/`*.tailscale.com`），`ea15fd1` 同步 ShellCrash fake-ip 列表（含 `time-ios.apple.com`、`+.srv.nintendo.net`、`xbox.*.microsoft.com`、`teredo.*.*` 等）；与本轮 v6.0.32 的 Tailscale 修复互相印证。未采用其 `geosite:cn`/国内音乐/银行整段 fake-ip-filter（会改变 fake-IP 映射语义且无真机证据）。
- **ma-wenqian/ai-proxy-rules（14★，MIT，2026-10-22）**：OpenAI/Claude/Apple Intelligence 规则核对显示 `clau.de`、`claude.dev`、Apple relay/Siri/Private Relay 端点已由现有 AI/Apple 提供者覆盖；暴露出 `apple-cloudkit.com` 等 Apple 运行时域被更早的 Tools `developer` 提供者抢占，以及 `livekit.cloud`（ChatGPT 高级语音动态主机）缺失。`segment.io`/`segment.com` 共享分析服务保持广告拦截；`cdn.auth0.com` 共享身份继续归 Tools（沿用 v6.0.27 共享 SaaS 判定）。
- **n0de-sudo/Perfect-Rules（3893★，2026-10-07）**：规则以 `GEOSITE,category-ai-!cn`/`category-ads-all` 概括，服务器/网络测试列表与 Surge/Shadowrocket `udp-policy-not-supported-behaviour=REJECT`、`block-quic=all-proxy` 等设置已在 v5.4.22 进入本仓库，未纳入重复语料。
- **Lanlan13-14/Rules（578★，GPL-3.0，2026-12-14）**：`pcdn.list` 仅 `mcdn.bilivideo.com`/`mcdn.bilivideo.cn`/`szbdyd.com`（前者已归国内流媒体，后者已在广告源），游戏规则按游戏拆分且规模大，未并入；其 fake-ip 列表再次印证 Nintendo/Xbox/Teredo/time-ios 条目。
- **其他新查仓库**：Repcz/EgernRules（129★，blackmatrix7 的 Egern 转换分支，印证本仓库 Egern 生成器使用原生 rule_set 而非 MRS）；REIJI007/AdBlock_Rule_For_Clash（384★）与 Sing-box 版（157★）每 20 分钟自动更新且无独立白名单，未引入滚动 feed；其 `rcode://success` DNS 建议会改变 DNS 语义，不采纳。luestr/ShuntRules（1890★，2026-11-06）仅 README 说明；surgioproject/surgio（1823★，MIT）为规则生成框架无新规则数据；SagerNet/sing-geosite（1038★）/sing-geoip（340★）为官方 sing-box 数据集；PaPerseller/chn-iplist（1193★，MIT，2026-12-03）为本仓库已有中国 IP 兜底的镜像；Loyalsoldier/surge-rules（3249★，GPL-3.0）为 Surge 镜像；h2y/Shadowrocket-ADBlock-Rules（16736★，2021 停更）、sve1r/Rules-For-Quantumult-X（3779★，2026-02 更新）、Z-Siqi/Clash-for-Windows_Rule（661★，2025-12 停更）过旧不作为新来源；21stware/bowel（1464★）为 Mihomo 原生客户端而非规则库，StashDock（1105★）为同名误命中，均不涉及规则。
- **客户端官方文档**：截至 2026-12-15 无新增稳定版或客户端字段变更；mihomo v1.19.35/Alpha 12-15、Clash Party v2.0.5、CMFA v2.11.38、sing-box 1.14.9/1.15.0-beta.1、Karing v1.2.28.3100、Xray v26.11.9、v2rayN 8.0.5 预发布、Passwall 26.12.13-1 等已记录在 REFERENCE 与 v6.0.32 章节。
### v6.0.33 修复
| 缺陷 | 证据 | 修复 |
| --- | --- | --- |
| 运营商登录/门户仅进 fake-ip-filter，路由却仍被广告拦截或兜底 | `id6.me`、`mdn.open.wo.cn`、`opencloud.wostore.cn`、`auth.wosms.cn` 被 `scki-fused-010-ad-domain` 拦截；`cmpassport.com` 无匹配；`wo.com.cn` 在 Sukka 国内列表核对中被广告拦截 | `clash/local-direct.list` 将 `id6.me`、`cmpassport.com`、`open.e.189.cn`、`mdn.open.wo.cn`、`opencloud.wostore.cn`、`wosms.cn`、`10099.com.cn`、`wo.com.cn` 固定到 DIRECT（在广告前）；探针确认全部 DIRECT |
| AI 端点分类缺口 | `geller-pa.googleapis.com` 被广告源拦截；`g.ai`/`openart.ai` 被 GFW 捕获；`groq.com`/`jasper.ai` 落国外网站；`livekit.cloud` 无匹配 | `clash/adfp-ai.list` 精确钉住 `geller-pa.googleapis.com`（注册 ADFP `v6033-geller-pa`）；`clash/ai-supplement.list` 增补 `g.ai`、`openart.ai`、`groq.com`、`jasper.ai`、`livekit.cloud` |
| Apple 运行时域被 Tools 提前占用 | `apple-cloudkit.com`、`apple-mapkit.com`、`push-apple.com.akadns.net` 等被 `developer` 提供者送到 `🔧 工具与服务`，后续 Apple 提供者无法命中 | `routing-graph.js` 为 `developer` 增加 `dropDomainSuffixes`，移除 Apple 运行时的重复条目，由 Apple 提供者命中 🍎 苹果服务 |
| NTP/Xbox/Nintendo/Teredo 真实 DNS 缺口 | SukkaW/Surge `always-realip`、powerfullz/ShellCrash、Lanlan fake-ip 列表 | 7 个 owned 投影 fake-ip-filter 增补 `time-ios.apple.com`、`+.srv.nintendo.net`、`xbox.*.microsoft.com`、`teredo.*.*`、`teredo.*.*.*`；派生 Stash/Egern/Meow/Aerove 重新生成 |
- 本轮重建统计与全部产物刷新见下；v6.0.33 仍保持 `fused_providers=148 fused_rules=167`、81 段、106 MRS + 78 SRS，未改变 55 组契约。
## v6.0.34 并行子 Agent 复核、未覆盖仓库增量与编译器加固（2026-12-15）
### 并行子 Agent 的官方版本与文档核对
- 2026-12-14 至 2026-12-15 无新增稳定版规则/DNS 字段变更；唯一新 release 为 `meow-rs v0.31.3`（2026-12-15，仅配置保存三方合并与 lwIP TUN listener 清理修复）。但发现并同步了此前 REFERENCE/README 的过期版本记录：meow-rs v0.31.3、Loon 3.5.4（2026-12-10 转正，新增 DNS/Host Map 多地址与按域名/别名/SSID 多 DNS 服务器能力）、Quantumult X 1.9.1（2026-12-11，移除 `[general]` `reflected_routes`；本仓库未使用）、OpenClash dev 0.48.022（12-13；12-14 Gemini 修复仅在流媒体解锁脚本）、Stash 5.1.0 稳定 build 621 / 5.2.0 beta build 622、sing-box MT App Store 1.14.12（12-10）。全部为文档同步，产物基线不变；`reflected_routes` 已记为 1.9.x 禁止复加字段。
### 新补查仓库（GitHub 等）
- **Lynricsy/HyperADRules**：发现 2 个火山引擎业务域 `ark.cn-beijing.volces.com`、`prod-chat-kimi.tos-cn-beijing.volces.com` 未显式覆盖且上游 `||volces.com^` 整域拦截风险（issue #24 / 2026-07-28 提交）；已前置到 `local-direct`。其“空 ipcidr MRS 需真实 provider 初始化校验（空集写 `100::/128` 占位）”提醒促使本仓库新增非空 ipcidr MRS 静态断言（当前 106 个 MRS 无空 icidr 集）；其“跳过带路径/端口/无法表达的 modifier，不降级成整域拦截”的转换原则用作后续引入新 feed 的准则。
- 其余新查仓库：`xiaolai/anthropic-claude-surge-rules-set`、`jinxinkai/clash-ai-rules` 的 AI 域名已全部在当前 fused/AI 清单或服务台账命中；`bgpeer/rules`、`Dushnilin/tachyon-lists`、`Master-Yoba/shadowrocket-rules`、REIJI007 Sing-box 版均为已覆盖来源/格式变体；`razaxq/dns-blocklists-sing-box`（orphan rule-set 分支 URL）、`Potterli20/hosts`（不维护上游）、`runetfreedom/russia-v2ray-rules-dat` 等地区专属规则、`RzMY/IOS-AntiRevoke-DNS-Rules`（系统级 DNS profile）、`tangnahuaite/sing-box_Route-rules`（1.11 `network_*` 条件）、自动生成/个人配置仓库等不兼容 55 组契约、位置式段 ID/URL 契约或缺少真机证据，明确不纳入。Codeberg 因 API 429 未完成覆盖，记为研究缺口。
### 独立代码审查发现与修复
- **语义见证生成器尾点关键词失效（中）**：`entryWitnesses('DOMAIN-KEYWORD,analytics.')` 生成 `analytics.` 与 `boundary-analytics..invalid` 均不能命中；修复 `keywordWitnesses` 生成合法且实际包含关键词的正向 host 与不含关键词的负向 host，覆盖尾点与 `-` 结尾关键词，新增回归断言并验证当前全库全部 `DOMAIN-KEYWORD` 都有可判定正/负见证。
- **sing-box 生成器规则逗号解析**：`toSingRule` 与主循环从朴素 `split(',')` 改为与 `toSingAndRule` 一致的 `splitTopLevel`，避免未来含逗号载荷静默错位。
- **Stash 生成器 Subscribe 字段作用域**：`extractSubscribeField` 现在先定位 `proxy-providers.Subscribe` 再读取四个空格缩进字段，避免第二个 provider 或字段顺序变化时取错 URL/interval/path。
- **带类型后缀尾点归一化**：`normalizeMihomoMrsProviderEntries` 对 `DOMAIN,`/`DOMAIN-SUFFIX,` 值同样剥离尾点后再应用 `dropDomainSuffixes`，并补 `DOMAIN-SUFFIX,ms.` 回归。
- 非功能优化：`optimizeEntries` 在无关键词时跳过 `keywordSubsumedIndexes`；`providerMatch` 注明同 provider 共享策略下 unknown 不阻断后续同策略 match 的语义。
### 独立规则语料审计（Tranco top-1m + 冲突/遮蔽）
| 候选 | 当前行为 | 处理 |
| --- | --- | --- |
| `wixsite.com` / `foo.wixsite.com`（#277） | `advertising` 裸 `DOMAIN-KEYWORD,wixsite.com` 整域广告拦截，遮蔽工具段 `wixsite.com` | `advertising` 移除该裸关键词；保留其具体广告子域，Wix 服务归工具 |
| `qianfan.baidubce.com`（百度千帆） | 被广告精确规则误拦 | 加入 `cnsite-guard`，归 `🏠 国内网站` |
| `ezviz7.com`、`hicloudcam.com`、`ezvizlife.com`（Tranco #3/#13/#553） | 无匹配，落兜底；同族 `ezviz.com`/`hikvision.com`/`ys7.com` 已归国内网站 | 加入 `cnsite-guard`，归 `🏠 国内网站` |
| `dnsapi12.com`、`okx-httpdns.com` | 被 `dnsapi`/`httpdns` 裸关键词广告拦截，其中 `dnsapi12.com` 与后续国内网站精确规则冲突 | 加入 `local-direct` 前置 DIRECT |
| `market.xiaomi.com` | 已在 fake-ip-filter 获取真实 DNS，但被广告段拦截，语义矛盾 | 加入 `local-direct` 前置 DIRECT |
| `gandi.net`（法国域名注册商，#67） | 被 CN-site feed 误归国内网站 | 加入 `intl-site-guard`，归 `🌐 国外网站` |
| `sentry.io` 等 | 源图工具段有 `DOMAIN-SUFFIX,sentry.io,TOOLS`，但被 anti-ad/多 AI feed 遮蔽；`ipify.org` 等功能型 SaaS 被冻结广告源精确拦截 | 保留冻结 anti-AD 遥测策略并在本报告记录冲突；不绕过 adfp 机制或新增早期工具段（会破坏位置式段 ID），后续按需单独审批 |
| `DOMAIN-KEYWORD,google`、`l3` 等分类差异 | 少数第三方站（如 `9to5google.com`）归 Google 而非国外网站，但均走代理 | 暂不收敛关键词（避免漏掉 Google 国家域名）；记录为低影响分类差异 |
| `akamai.com`、`nba.com`、`garmin.com`、`amd.com` 等归国内网站 | 来自上游 CN-site feed；可能有中国本地站点/CDN，功能影响不确定 | 不作未经验证的翻转，保留待核验 |
- 本轮新增规则全部在早期 guard 或 provider override 中落地；未改变 55 组、81 段、148 融合 provider、167 rules 契约。
### 社区平台复查（V2EX、mihomo、Clash Verge、AWAvenue、博客）
- Google AI 位置：Gemini、AI Studio、NotebookLM、Antigravity、Jules 等域名会先命中 Google 段，后续 AI 清单中的对应条目因此被遮蔽；Google 账号与 AI 流量统一走 `🔍 Google 服务` 以避免地区漂移。不拆回 AI 组；分流指南已补充说明，使用这些产品时应将该组固定到支持地区。
- QUIC 兜底顺序：`block-foreign` 拒绝位于早期守卫段之后（因此 `a-api.anthropic.com`、`a-cdn.anthropic.com` 等早期 AI/CDN 主机不会命中该拒绝）。前移会让所有早期业务段强制退回 TCP，在缺少真机证据前不调整顺序；流量选项指南已记录该边界及节点 `udp: true` / `DIRECT` 回落检查。
- 内容 CDN 误杀：`p3-tt.byteimg.com` 已被前置的 `byteimg.com` 直连后缀中和；其余四个精确广告条目（`s2.hdslb.com`、`skynet.bilivideo.com`、`sf1-scmcdn-tos.pstatp.com`、`dm.video.weibocdn.com`）缺少可复现的内容使用证据，暂不修改。
- DNS/TUN 记录：现有 `ipv6: false`、`fake-ip-filter-mode: blacklist` 及未使用 `SRC-IP-CIDR` 已避开相关报告；DNS 排障文档补充“重载配置后旧 fake-IP 映射可能残留，先重启 TUN/内核”。这些社区讨论未导致客户端字段或规则改动。
## v6.0.35 兼容性与易用性增强（2026-12-15）
本轮不改变规则载荷、55 组默认契约、81 段、148 融合 provider 与 167 条规则。基于 AIsouler/MyClash 对比结论，仅补充需要显式开启的体验能力，规则权威源不变：
- **策略组图标元数据**：`docs/assets/group-icons/` 下 59 个仓库自有确定性 SVG 图标通过 `icon` 写入 Mihomo JS、CMFA、Concord、OpenClash 策略组，包括按需生成的自定义/链式组；Stash 按其文档字段集保持不输出 `icon`。
- **Bettbox 兼容开关**：三份桌面 JS 在前 2000 字符声明 `Compatible_With_Bettbox`，并暴露 `ruleOptionsEnable`、`serviceConfigs[].icon` 与 `policyGroupOptions`。默认保持开启；关闭 24 个可选业务组之一时沿用 business profile 语义移除该组及专属规则，并将目标重定向到受保护的国内/国外基础组。
- **自定义节点与链式代理**：顶部 `SCKI_CUSTOM_PROXIES` 接受标准 Mihomo proxy 对象。重名自动加 `自建-` 前缀，数组内重名在写入前失败关闭；`🧩 自建节点` 加入 `🌍 全球节点`，可选 `SCKI_CHAIN_PROXY` 让自定义节点经 `🔗 链式中转` 从订阅节点选路（无订阅节点时优雅跳过）。
- **IPv4/IPv6 优先**：`nodeIpVersionPolicy` / `--ip-version` 仅向订阅节点写入 `ip-version: ipv4-prefer` 或 `ipv6-prefer`，不影响自定义节点及内置出站；同时开启两个偏好按 `off` 处理。
- **显式增强 Node-DNS**：`subscriptionAdapterProfile: enhanced` 在 `adaptive` 基础上允许活动节点 hosts 投影及源 `nameserver` 中非公共/非回环 resolver 回退，仍受 512/128/64 上限与闭包校验约束。默认仍为 `adaptive`，订阅不能自行选择 profile。
## v6.0.36 微信进程路由调整（2026-12-16）
Clash Party 实测显示，该用户网络直连微信视频号使用的腾讯端点失败（`channels.weixin.qq.com`、`res.wx.qq.com`、`finder.video.qq.com` 出现超时/拒绝），而所选香港代理路径正常。原规则源通过 `rulesets/supplemental/clash/local-process-direct.list` 将 `Weixin.exe`、`WeChatAppEx.exe`、`WeChat.exe` 在业务域名组之前强制 `DIRECT`，导致分组选择无法生效。现从该补充 DIRECT 清单移除这三条进程规则，使微信进程改按普通规则匹配：早期精确 DIRECT 例外（`scki-adfp-direct` 中的 HTTPDNS/连接端点）、广告守卫，再到 `🏠 国内网站`、`📺 国内流媒体`、`📥 下载更新`、`🌐 国外网站` 等业务域名策略。55 组契约、规则顺序、段 ID 与其余进程规则（QQ.exe、远程桌面工具、VPN 工具等）不变；全部生成端由同一规则源重新生成。需要微信直连的用户可在相关分组选择 `DIRECT` 或保留本地客户端覆写。
