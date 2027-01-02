<picture>
  <source media="(max-width: 600px)" srcset="docs/assets/readme/page-changelog-mobile.svg">
  <img src="docs/assets/readme/page-changelog.svg" alt="Smart-Config-Kit repository changelog" width="100%">
</picture>

<a id="smart-config-kit--变更日志"></a>

# Smart-Config-Kit — Changelog

> Repository-wide change summary. See each product directory's `CHANGELOG.md` for detailed changes.
> Major versions are maintained jointly by `SOURCE_GRAPH_VERSION` in `rulesets/source/routing-graph.js` and client artifact versions; `rulesets/source/routing-graph.js` is the authoritative routing source.
> Covers 14 established client configuration products and a Karing sing-box routing adapter, organized by core family.

---

[![Documentation](docs/assets/readme/nav-docs.svg)](docs/README.md) [Back to README](README.en.md) · [Documentation center](docs/README.md)

## Cloudflare Sub-Store publishing and browser helper v1.9.0 (2027-01-02)

The cloud collection now drives Fusion source checks, Gist publishing and the existing download endpoint. See [SubStore changes](SubStore/CHANGELOG.md).

## FlClash Concord JS v6.0.36-concord-js.4 (2026-12-31)

- FlClash 0.9.7 在同一订阅重新应用时恢复本机保存的 ZeroTier 策略组选择。详见 [Concord 变更日志](Concord内核系/FlClash/CHANGELOG.md)。

## v6.0.36 · 策略组与节点组图标 (2026-12-30)

- 恢复使用组名开头的 emoji，移除脚本和静态配置附加的远程 SVG，离线配置页同步更新。详见 [Clash Party 变更日志](Mihomo内核系/Clash%20Party/CHANGELOG.md)。

## FlClash Concord JS v6.0.36-concord-js.2 (2026-12-28)

- Publish separate Smart and Normal scripts for FlClash 0.9.7. The existing JS download now defaults to Smart. See the [Concord changelog](Concord内核系/FlClash/CHANGELOG.md).


### FlClash Concord JS extension (2026-12-17)

- Add the Concord JS entry for regular subscriptions and retain complete YAML as an alternative. See [Concord changelog](Concord内核系/FlClash/CHANGELOG.md). On-device execution remains unverified.

## SubStore Fusion membership sync v1.0.0 (2026-12-27)

The local Fusion collection now controls source coverage checks for published subscriptions and the Cloudflare replica. See [SubStore changes](SubStore/CHANGELOG.md).

## Local Codex Issue bridge v1.0.8 (2026-12-15)

- Record where an unpublished attempt failed in the local task state and worker log. Explicit retry archives the prior failure, checkout and session metadata before starting a fresh attempt.

## v6.0.36 (2026-12-16)
- ★ WECHAT-PROCESS：从补充 DIRECT 进程清单移除 `Weixin.exe` / `WeChatAppEx.exe` / `WeChat.exe` 强制直连规则；微信流量改按普通业务域名规则匹配，可由 `国内网站`、`国内流媒体`、`下载更新` 等分组或本地覆写控制出口。
- 详见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.35 (2026-12-15)
- ★ COMFORT：Clash Party Smart/Normal、FlClash JS 新增 59 个仓库自有策略组图标元数据；CMFA、Concord、OpenClash 同步图标，Stash 保持兼容裁剪。
- ★ BETTBOX：三份桌面 JS 增加 Bettbox 兼容声明与 `ruleOptionsEnable` / `serviceConfigs` 开关目录，支持本地选项与 24 个可选业务组开关；业务组关闭沿用基础组重定向。
- ★ CUSTOM+IP：新增自定义节点 `SCKI_CUSTOM_PROXIES`、链式代理 `SCKI_CHAIN_PROXY` 与 `nodeIpVersionPolicy` IPv4/IPv6 优先选项，默认均不改动配置。
- ★ DNS：新增显式 `enhanced` 订阅 Node-DNS profile（活动节点 hosts + 私有 nameserver 回退，默认仍 `adaptive`），JS/Ruby/OpenClash 同步支持。
- 详见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.34 (2026-12-15)
- ★ CORPUS-AUDIT：`advertising` 移除整域 `wixsite.com` 关键词（保留具体广告子域，Wix 归工具）；`cnsite-guard` 增补百度千帆 `qianfan.baidubce.com` 与萤石云 `ezviz7.com`/`hicloudcam.com`/`ezvizlife.com`；`local-direct` 增补火山引擎 Ark/Kimi 后端（HyperADRules #24）、`dnsapi12.com`/`okx-httpdns.com` 与 `market.xiaomi.com`；`intl-site-guard` 修正 `gandi.net`。
- ★ COMPILER-REVIEW：修复尾点/连字符关键词见证生成、sing-box 规则逗号解析、Stash Subscribe 字段作用域、带类型后缀尾点归一化；新增非空 ipcidr MRS 断言。
- ★ DOCS/CLIENTS：同步官方核对到的 meow-rs v0.31.3、Loon 3.5.4、Quantumult X 1.9.1、OpenClash dev 0.48.022、Stash 5.1.0/5.2.0 beta、sing-box MT 1.14.12 记录；补充未覆盖仓库与社区调研。
- 详见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.33 (2026-12-15)
- ★ AI/APPLE-GUARD：调研 SukkaW/Surge AI 与 Apple 列表及 ma-wenqian/ai-proxy-rules；AI supplement 补入 `g.ai`、`openart.ai`、`groq.com`、`jasper.ai`、`livekit.cloud`；`adfp-ai` 锁定被广告拦截的 `geller-pa.googleapis.com`（注册 `v6033-geller-pa`）；`developer` 提供者剔除 Apple CloudKit/MapKit/push 重复项，恢复 Apple 策略。
- ★ CARRIER-PORTAL-DIRECT：运营商登录/门户域 `id6.me`、`cmpassport.com`、`open.e.189.cn`、`mdn.open.wo.cn`、`opencloud.wostore.cn`、`wosms.cn`、`10099.com.cn`、`wo.com.cn` 在广告/兜底前直连（此前仅加入 fake-ip-filter）。
- ★ FAKEIP-REALIP：fake-ip-filter 增补 `time-ios.apple.com`、`+.srv.nintendo.net`、`xbox.*.microsoft.com`、`teredo.*.*`、`teredo.*.*.*`。
- ★ RESEARCH：补查 SukkaW/Surge、n0de-sudo/Perfect-Rules、powerfullz/override-rules、Lanlan13-14/Rules、ma-wenqian/ai-proxy-rules、Repcz/EgernRules、luestr/ShuntRules、REIJI007 去广告规则、surgio、SagerNet sing-geosite/geoip、Loyalsoldier/surge-rules 等未覆盖仓库并更新 REFERENCE 补记。
- 详见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.32 (2026-12-15)
- ★ TLD-GUARD：修复 `mirrors/UK.list` 的裸 `DOMAIN-SUFFIX,uk`/`co.uk` 误将全部英国站点（gov.uk、ac.uk、银行、媒体等）送入 `🇪🇺 欧洲流媒体`；移除后由 `routing-graph.js` 的国际兜底线在流媒体规则之后接管。`geosite:cn` 的裸 `+.ms`/`+.full` 同样会吞掉 `.ms` 站点，已剔除并让通用 `.ms` 回到国外网站；BBC/ITV/Sky Go 与 Microsoft/Google 短链仍由更早规则命中。
- ★ KEYWORD-ROOT-FIX：融合去重与语义分析器统一保留 `DOMAIN-KEYWORD` 尾点（`analytics.` 不再放宽成 `analytics`）；`szkane-ai`/`vpsdance-ai-coding` 清除 `datadoghq`/`datadog`/`gmail`/`antigravity` 裸关键词并保留 Claude 静态资源后缀；`szkane-developer` 移除 `registry`，`advertising` 移除 `pancakeswap`，`skygo` 改为官方后缀，工具守卫固定 Datadog/Helm。
- ★ FAKEIP-REALIP：fake-ip-filter 新增 `+.argotunnel.com`、`+.tailscale.com`、`+.tailscale.io`，修复 TUN+Fake-IP 下 cloudflared/Tailscale 控制面被假 IP 劫持的问题。
- ★ RESEARCH/CLIENTS：复核 mihomo 1.19.35/Alpha、Clash Party 2.0.5、CMFA 2.11.38、sing-box 1.14.9/1.15.0-beta.1、Xray 26.11.9、v2rayN 8.0.5 预发布、Passwall 26.12.13-1 等官方版本与文档；整理 GitHub/Reddit/linux.do/Google 规则仓库与社区调研。
- 详见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
- ★ AISOULER-MERGE：查阅 AIsouler/MyClash（MIT，1472★）脚本/配置/DNS 与 Concord 文档，并入归档 Download 提供者缺失的下载进程名与国内 `ctaiot.com`；其余动态私有 DNS/hosts 重写与后置 UDP 拒绝规则因跨端契约/安全边界未直接并入。
## v6.0.31 (2026-12-15)
- ★ KEYWORD-ROOT-FIX：修复上游裸关键词误捕：`acc-vf-revolut` 移除 `revolut`、`acc-vf-monzo`/`acc-vf-wise`/`acc-bank-us`/`gemini`/`stripe` 将 `monzo`/`transferwise`/`zelle`/`colab`/`stripe` 换为官方后缀；`szkane-ai`、`vpsdance-ai-coding` 移除 `grok`/`openai`/`colab`/`sift` 裸关键词。
- ★ TRANCO-TOP100K：按 Tranco 前十万域名审计补齐误捕守卫：`headspace.com`、`koodomobile.com`、`portalinmobiliario.com`、`adverts.ie` 与报纸域、`stripes.com`、`3stripes.net`、`stripe-club.com`、`groklaw.net` 归国外网站；`ngrok`、`announcekit` 归工具；`grokipedia.com` 归 AI；`vkontakte.ru` 归社交；`kwai.com` 归国内流媒体；`youtube-3rd-party.com` 归 YouTube。
- ★ DOCS/UPSTREAM：同步 v2fly #4445 YouTube 域名与 README FAQ（macOS 27 进程规则、sing-box TUN `action: resolve`）；全端重新生成 v6.0.31。
- ★ FLCLASH-CONCORD：新增 `Concord内核系/FlClash/FlClash(concord).yaml`（`v6.0.31-concord.1`），面向 FlClash v0.9.6-pre.4 的 Rust Concord 内核，配套中英文 README、REFERENCE 与 CHANGELOG；与正式版 Mihomo 入口分离并接入构建、DNS 同步、能力矩阵与校验链。
- 详见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.30 (2026-12-15)
- ★ OPTIMIZER：融合规则优化器新增同族同修饰符 CIDR 兄弟网精确合并（supernet aggregation）与纯字面量 DOMAIN-KEYWORD 包含去重（跳过通配），manifest 新增 `cidrMerged`/`keywordSubsumed` 统计；全量重建 provider 更瘦且确定性更强；sing-box intl-site 目标规则集由 950,152 条压缩至 149,843 条（801,736 次精确兄弟合并）。
- ★ KEYWORD-GUARD：`star-telegram.com`、`staradvertiser.com`、`revolutiongolf.com`、`guzelleselim.com`、`fastcolabs.com`、`apnewsregistry.com` 被裸关键词 `telegram`/`advert`/`revolut`/`zelle`/`colab`/`registry` 误捕，已锚定到国外网站守卫。
- ★ GITHUB-S3 & NTP：GitHub release/asset S3 桶锚定到工具守卫（修复被更早 `amazonaws.com` 国外网站抢走）；Mihomo 系 fake-ip-filter 补入 `+.ntp.org.cn`、`+.time.edu.cn`、`time1.cloud.tencent.com`、`captive.apple.com`。
- ★ XRAY-QUIC：修复 v2rayN Xray JSON 对  QUIC 守卫的错误展平（原误映射为 ，语义反转），现映射  并补回归测试与合同检查；归一化同步处理裸域名写法的后缀剔除。
- 全客户端重新生成 v6.0.30 并刷新 README/CHANGELOG；详见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.29 (2026-12-15)
- ★ PREREPAIR-DIRECT：从广告 provider `acc-prerepaireasyprivacy` 移出 Step 1 直连修正 28 条（`msftncsi.com`、`msftconnecttest.com`、`i4.cn`、`byteimg.com`、ByteGecko、淘宝/360/百度/qchannel/sc.com/17track/dmallcdn/todesk/aqara 等）到 `scki-local-direct`；`click.redditmail.com` 归社交守卫。
- ★ BING-GOOGLE：从 `szkane-ai` 移除 Bing 后缀，Bing 搜索归工具组 `bing` provider（Copilot 主机仍走 AI）；新增内联 `DOMAIN-KEYWORD,google`，Google 国家域名归 Google 组。
- ★ KEYWORD-CLEANUP：移除 `sentry`/`okx` 裸关键词，修复 `certsentry.com`、`gimokxo.org` 误吞；`qualtrics.com` 归工具组。
- 同步刷新全部客户端 README 与 REFERENCE 的版本/特性说明（2026-12-15 复核），全端重生成 v6.0.29。
- 研究记录见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.28 (2026-12-15)
- ★ GFW-NORMALIZE：从 szkane/geosite/loyalsoldier GFW 清单剔除  整国后缀与 Steam/Roblox 顶级域；Nintendo 等 .jp 游戏回归国外游戏，Steam/Roblox 锚定到游戏组。
- ★ KEYWORD-FIX：Accademia MicrosoftAPPs/PreRepairEasyPrivacy 类域名关键词转后缀（ 不再吞 、 不再吞 ）；移除 / 裸关键词，修复 Thunderbird、Thunderstore、War Thunder 与 Bing 误吞。
- ★ SHARED-GUARD：微软共享后缀、共享社交/CDN 与创作者平台、国内站点、共享 SaaS、本地代理面板（直连）分别归位。
- ★ AI-2026-12：HeyGen、Synthesia、Udio、Kling、Black Forest Labs、Perplexity 子域、Lovart 等入 AI； 作为 adfp-ai 例外登记。
- ★ FINANCE-CRYPTO-GAME：美国券商/银行、Web3 基础设施、长尾流媒体与游戏发行商补全；全端同步再生 v6.0.28。
- 研究记录见[分流复审](docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.27 (2026-12-14)
- ★ YT-API-GUARD：`youtubei.googleapis.com`、`youtube.googleapis.com`、`youtubeembeddedplayer.googleapis.com`、`youtube-ui.l.google.com`、`wide-youtube.l.google.com`、`yt3.googleusercontent.com` 前置到 `scki-youtube-guard`，YouTube API 与缩略图不再被更早的 Google provider 吞掉；被清空的 YouTube 融合段已剪除。
- ★ AI-2026：`elevenlabs.io`、`lumalabs.ai`、`luma.ai`、`pika.art`、`ideogram.ai`、`leonardo.ai` 以首方站点依据写入 `scki-adfp-ai`，避免落入国际兜底或 `geosite gfw`。
- ★ SHARED-INFRA：`stripe.com` 归入金融支付；`auth0.com`、`algolia.net`、`intercom.io`、`launchdarkly.com` 改走工具与服务；`identrust.com` 归入国际站点 CA 守卫。上述共享后缀此前由 blackmatrix7 Copilot 清单带入 AI 区块。
- ★ LONG-TAIL：`mubi.com`、`hidive.com`、`shudder.com`、`criterionchannel.com` 归入其他国外流媒体；`kkbox.com` 归入音乐流媒体；`valorant.com`、`playvalorant.com` 归入国外游戏。
- 研究结论与未采纳项（宽泛 geosite 类别、Amazon/GFW 重排、Stash pre-matching、`fake-ip-disable-mapping`）见[深度分流研究](docs/research/2026-12-14-deep-routing-research.md)。
- 全端同步再生：CMFA / Clash Party / OpenClash / FlClash / Stash / Egern / Shadowrocket / Surge / Loon / Quantumult X / Sing-box / v2rayN / Passwall / Passwall2 / Karing / Meow。
## v6.0.26 (2026-12-11)

- ★ FIX#LAN-FIRST：本地/私有网段直连基线前移到全部业务规则之前，局域网、NAS、打印机与 mDNS 流量不再经过广告/威胁情报规则集，也不会触发无谓 DNS 解析。
- ★ FIX#HTTPDNS-GUARD：新增 `scki-httpdns-guard`，补齐 `dns2.q2cdn.com` 与 `httpsdns` 变体；微信 `dns.weixin.qq.com`/`aedns.weixin.qq.com` 仍由既有规则处理（v6.0.14 显式放行与 `blockhttpdnsplus` 拦截），不重复声明。
- ★ FAKEIP-REALIP：fake-ip 白名单补充运营商登录/短信认证域名与 Steam 局域网缓存。
- ★ PROVIDER-SIZE-LIMIT：Mihomo 系 `rule-providers` 增加 12 MiB `size-limit`，上游资产被替换为异常大文件时快速失败。
- 静态语义分析器按官方语义处理 `no-resolve`：仅有域名、未解析 IP 时判定不匹配，修正 ADFP 首命中探针与 Sing-box DNS 广告例外的分段约束。
- 全端同步再生：CMFA / Clash Party / OpenClash / FlClash / Stash / Egern / Shadowrocket / Surge / Loon / Quantumult X / Sing-box / v2rayN / Passwall / Passwall2 / Karing / Meow。

## v6.0.25 (2026-12-10)

- Anchor Flight Simulator service domains in the Microsoft live guard so the shared `azureedge.net` CDN fallback cannot reclassify them as international sites after upstream provider drift. See the [routing change](Mihomo内核系/Clash%20Party/CHANGELOG.md#v6025-dns32--v6025-normal32-2026-12-10).
- Pin China Telecom Fujian `1.0.1.0/24` and `1.0.2.0/23` in the domestic IP guard after upstream `geoip:cn` dropped these allocated CN blocks.
- Regenerate fused assets and every client revision for v6.0.25.

## Windows checkout and client documentation (2026-12-07)

- Accept Git's CRLF checkout in the artifact, capability matrix and [Karing generation checks](Sing-box内核系/Karing/CHANGELOG.md#v6024-karing7-2026-12-07).
- Clarify the [ZeroTier device cache](docs/zerotier-planet-proxy.md) and [AEROVE app verification](docs/support-queue.md), and record the [OpenClash reference snapshot](Mihomo内核系/OpenClash/CHANGELOG.md).

## v6.0.24 (2026-11-28)

- Restore the exact Copilot public-code detection API, narrow the Dola, ByteDance and Fathom AI matches, and fix the order of the primary sing-box DNS ad filter.
- Validate mobile fused policy bindings and downloaded rule payloads. Verify automatically fetched compiler archives against official release digests.
- Use the default Node-DNS adapter for unrecognized profile names.

## v6.0.23 (2026-11-28)

- Scope the Copilot routing exception to service domains across clients and renew their asset URLs. See the [routing change](Mihomo内核系/Clash%20Party/CHANGELOG.md#v6023-dns30--v6023-normal30-2026-11-28).
- Update official client compatibility, verify native rule and config behavior, and add local route evidence and source coverage checks. See the [maintenance tools](tools/README.md) and [source review](docs/research/2026-11-28-blackmatrix7-source-resilience.md).
- Preserve independent destination and process matches in 19 sing-box rule sets. Keep their policy order and use Passwall-compatible revisioned asset URLs.
- Route ChatGPT and Claude desktop traffic by destination so embedded browser pages can use their own policies.

## Global selector and Issue bridge follow-up (2026-11-27)

- Add existing residential groups to the global selector on supported clients. See the [routing guide](docs/guide/routing-policy.md).
- Local Codex Issue bridge v1.0.7 queues original-reporter follow-ups for read-only review. See the [bridge guide](docs/ai-issue-responder.md).

## Local Codex Issue bridge v1.0.6 (2026-11-27)

- Recover transient Git transport failures when materializing a new Issue worktree and support explicit retries with an approved local patch.
- Enable long paths in the bridge's own Windows Git repository so deep files can be checked out under the MSIX installation path.
- Keep new worktrees outside MSIX package storage and allow an existing installation to select a different worktree root.
- Preserve Git's stored line endings in the Windows bridge so byte-level checks match CI.
- Recognize JavaScript engine and policy names in Chinese issue replies.

## Global selector candidate (2026-11-27)

- Issue #206 adds global automatic and regional choices under the global selector across supported group-based clients. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md).

## Clash Party v6.0.22.27 (2026-11-25)

- Persist the device's ZeroTier root proxy selection across remote refreshes. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md#v6022-dns27--v6022-normal27-2026-11-25).

## v6.0.22 (2026-11-22)

- Fix DingTalk and Doubao host routing and add optional AI group filtering to the JS overrides. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md#v6022-dns26--v6022-normal26-2026-11-22).

## Configuration form 1.5.1 (2026-11-10)

- Keep long client paths and parameter text inside narrow layouts with wrapping and shrinkable grid tracks. OpenClash and all other clients retain the same export values and behavior.
- Extend responsive CI coverage to both tabs, custom service choices and advanced download controls in both languages. Regenerate the embedded catalog from the current verified artifacts.

## MiMo fallback diagnostics v1.0.1 (2026-11-09)

- Preserve safe failure categories in CI logs without exposing model replies or credentials; do not retry terminal claims or rewrite existing comments. See [details](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md#mimo-fallback-diagnostics-v101-2026-11-09).

## Configuration form 1.5.0 and English-first documentation (2026-11-09)

- The configuration interface starts in English; Chinese is an explicit choice. Language selection does not change exported configuration bytes or rule behavior.
- Build-time zlib compression reduces the self-contained configuration page size without changing the decoded catalog. Drift checks allow equivalent compression streams across Node versions but still require identical catalog bytes and surrounding interface code.
- Default documentation entry points and generated visuals use English. Chinese editions remain explicitly selectable; original upstream evidence stays unchanged. The [documentation migration inventory](docs/documentation-language-coverage.md) records English/Chinese coverage and preserved maintenance/source exceptions.
- Redacted local evidence directories, random run/session identifiers and real subscription-source identities in public historical records, retaining versions, test conclusions, technical limits and public CI links.
- Added accurate scope and licensing notices. No root license grant is inferred from previous MIT descriptions; third-party licenses and attribution remain applicable.
- Issue forms start in English with an explicit Chinese alternative. Automated replies continue to follow the author's question language.

## Domain MRS equivalence proof and issue-language consistency (2026-11-09)

- Domain MRS validation now checks insertion count, normalized exact/suffix predicates, encoded leaves and compact output against the pinned official Mihomo behavior. All resource budgets remain in force; this does not approve a new upstream policy batch or prove device compatibility.
- MiMo replies, fallback replies and local Codex receipts follow the question language. Ambiguous or mismatched language fails closed. Static notices cover 11 locales; arbitrary-language coverage is not promised.
- The anti-AD text input uses the verified official Git source while preserving provenance checks and component review requirements. No blanket redistribution permission is inferred from an upstream repository license.

<a id="资源校验工具domain-mrs-重叠输入证明-2026-11-09"></a>

## Resource validator: domain MRS overlapping-input proof (2026-11-09)

- Corrected the assumption that domain MRS insertion count equals compact traversal row count. Checked source insertion count, normalized exact/suffix predicate sets, encoded leaves and compact output counts against the pinned official Mihomo v1.19.32 behavior, retaining every resource budget rather than merely relaxing an inequality.
- Added genuinely compiled overlapping/duplicate positive fixtures and missing-predicate, forged-header/proof negative fixtures. Shared rule assets and default client routing were unchanged; generation manifests still required rebuilding. This did not approve new upstream semantics or establish application acceptance.

<a id="自动维护工具提问语言一致性-v100-2026-11-09"></a>

## Maintenance tools: question-language consistency v1.0.0 (2026-11-09)

- MiMo primary replies, failure fallback replies and local Codex replies followed the author's body language. Removed forced-Chinese instructions and localized public headings, fixed failure messages and receipts without mistranslating necessary technical originals.
- Static notices covered 11 languages. Unknown/ambiguous language or mismatched replies blocked incorrect public content and retained maintainer review records; this did not promise arbitrary-language or word-for-word translation guarantees. Chinese prose no longer included unnecessary App, Issue or registration wording; necessary code identifiers remained unchanged.
- New failure receipts used language-neutral status markers, retaining recognition of legacy Chinese receipts and completed-task deduplication. The local installer included the shared language module; existing installed runtime snapshots still required updating. Published comments were not rewritten automatically. Permissions, credentials, model retry policy and routing business rules were unchanged.

<a id="同步工具anti-ad-官方-git-输入恢复-2026-11-09"></a>

## Synchronization tools: restoring the official anti-AD Git input (2026-11-09)


- Switched the fusion-stage `anti-ad` text source from a website endpoint intermittently returning HTTP 403 to the official repository's same-format `anti-ad-clash.yaml`. Domain semantics, advertising policy and client defaults remained unchanged; empty lists or old caches did not conceal download failures.
- The [pinned official README](https://github.com/privacy-protection-tools/anti-AD/blob/2b83ce2de8e7d217385da1cee42dcaa2ea3f08f6/README.md#L19) listed both endpoints. Actual downloads on 2026-11-09 were each 2,793,901 bytes and 103,068 domain rules, with identical SHA256 `fbba61f1772422c1e83a8306e9cfafd10b8028e39dc84cfa18f173a7ced06942`. This was snapshot evidence, not a guarantee of future simultaneous updates or reachability on every network.
- Git downloads retained resolved-commit, pinned-commit fallback and byte-receipt verification. Added the official Git source's MIT declaration while retaining `component-review-required`; a repository license was not extended to all aggregated data. No upstream rule refresh occurred in this change; weekly synchronization results required separate verification.

<a id="配置工具-v144-与客户端导入排障-2026-11-09"></a>

## Configuration tool v1.4.4 and client import troubleshooting (2026-11-09)

- Regenerated the offline configuration wizard so downloads included the QX.14 fix. Scheduled synchronization rebuilt and checked the wizard before freezing a release batch, preventing Pages/client artifact drift.
- Karing adapter karing.3 documented SRS registration limitations after custom-rule import and supplied a read-only registration audit. Rule semantics were unchanged; this did not replace physical-device application acceptance. See the Karing directory changelog.
- Maintenance automation: MiMo's reply-only fallback after Codex failure ran independently, retaining identity verification, task deduplication and bounded recovery.

<a id="维护工具上游-mihomo-模板引入审计-2026-11-07"></a>

## Maintenance tools: upstream Mihomo template adoption audit (2026-11-07)

- Added a read-only offline audit and regression tests, completing assessment of a pinned PROXY_YAMLS snapshot. Client rules, DNS, versions and the online wizard were unchanged. See [assessment and audit usage](docs/2026-11-07-proxy-yamls-review.md).

<a id="quantumult-x-导入修复-qx14-2026-11-07"></a>

## Quantumult X import fix QX.14 (2026-11-07)

- Corrected QX mode-trigger syntax and reverse validation rules; shared routing rules and Clash Party artifacts were unchanged. See the [Quantumult X changelog](独立内核系/Quantumult%20X/CHANGELOG.md).

<a id="自动化本地-codex-issue-派单-v102-2026-11-01"></a>

## Automation: local Codex issue dispatch v1.0.2 (2026-11-01)

- Explicitly pinned dispatched sessions to GPT-6.1 Sol + ultra; resolved the real installation path after MSIX file redirection so login scheduled tasks could start outside the desktop application process.

<a id="自动化本地-codex-issue-派单-v101-2026-11-01"></a>

## Automation: local Codex issue dispatch v1.0.1 (2026-11-01)

- Tested actual GitHub dispatch into a new local session. Fixed the login-startup fallback after Windows scheduled-task launch failure, and verified Linux child-process cleanup through actual exit and stopped heartbeats.

<a id="自动化本地-codex-issue-派单-v100-2026-11-01"></a>

## Automation: local Codex issue dispatch v1.0.0 (2026-11-01)

- Delivered issue tasks through Actions artifacts to separate local Codex sessions, with event deduplication, serialized validation/publication, state recovery and Windows login startup. This was mutually exclusive with the MiMo backend; see [automation documentation](docs/ai-issue-responder.md). Only maintenance automation changed, not client rules, DNS or artifact versions.

<a id="配置工具-v143windows-浏览器-udp-保护-2026-10-31"></a>

## Configuration tool v1.4.3: Windows browser UDP protection (2026-10-31)

- Addressed [Issue #193](https://github.com/IvanSolis1989/Smart-Config-Kit/issues/193): added an off-by-default trusted local browser UDP rejection option through online configuration, offline downloads and CLI. See the [Clash Party changelog](Mihomo内核系/Clash%20Party/CHANGELOG.md) and [WebRTC guide](docs/guide/webrtc-privacy.md). Shared default rules, DNS and compatibility policies for other applications remained unchanged.
- Disabled panel backdrop blur on narrow screens to fix the blank download area after scrolling, preserving desktop layout and colors.

<a id="文档flclash-新旧界面导入指南-2026-10-31"></a>

## Documentation: FlClash old/new interface import guide (2026-10-31)

- Added the Extensions → Scripts entry point, per-profile association steps and new-interface screenshots while retaining the old illustrations. See the [FlClash changelog](Mihomo内核系/FlClash/CHANGELOG.md). Runtime and rule baselines were unchanged.

<a id="配置工具-v142-2026-10-29"></a>

## Configuration tool v1.4.2 (2026-10-29)

- At this version, business-profile selectors standardized the Chinese labels for Full, Lite and Custom, retaining original profile values, the Full default and generation behavior.

<a id="配置工具-v141-2026-10-29"></a>

## Configuration tool v1.4.1 (2026-10-29)

- At this version, parameter options and selection summaries in online/offline forms used Chinese labels followed by the original English values. Underlying enumerations, booleans, defaults and client capabilities were unchanged.

<a id="配置工具-v140-2026-10-29"></a>

## Configuration tool v1.4.0 (2026-10-29)

- Added GitHub Pages configuration. Generation/download remained local without reading/uploading subscriptions; offline HTML remained available. Default client configurations and routing source were unchanged.

<a id="配置工具-v130-2026-10-29"></a>

## Configuration tool v1.3.0 (2026-10-29)

- Offline form supported 20 maintained entry points, selecting profiles/parameters according to client capabilities and downloading configuration. Default client configuration and routing source were unchanged.

<a id="离线配置表单-v121-2026-10-29"></a>

## Offline configuration form v1.2.1 (2026-10-29)

- Rejected the browser number input's native invalid state, preventing an incomplete exponent from being mistaken for disabled multiplier filtering. Valid empty input and default routing were preserved. See the [FlClash changelog](Mihomo内核系/FlClash/CHANGELOG.md).

<a id="离线配置表单-v120-2026-10-29"></a>

## Offline configuration form v1.2.0 (2026-10-29)

- FlClash downloads combined the business profile with existing latency-test, QUIC, node-DNS, multiplier and ZeroTier parameters, sharing selection across two tabs. Default clients, rules and security boundaries were unchanged. See the [configuration guide](docs/configuration.md).

<a id="离线配置表单-v110-2026-10-29"></a>

## Offline configuration form v1.1.0 (2026-10-29)

- FlClash could download JS directly after selecting Full / Lite / Custom in the offline form, reusing the CLI's trusted business projection. Default clients, the source rule graph and shared assets were unchanged. See the [configuration guide](docs/configuration.md) and [FlClash changelog](Mihomo内核系/FlClash/CHANGELOG.md).

## v6.0.21 (2026-10-29)

- Added a real QuickJS gate, optional business projections across clients, a unified offline parameter entry point and explicit hosts-only compatibility. Default Full routing and shared assets were preserved. See the [Clash Party changelog](Mihomo内核系/Clash%20Party/CHANGELOG.md) and [configuration guide](docs/configuration.md).

## v6.0.21 (2026-10-28)

- Google FCM moved into Google services; other push services, DNS and fake-IP remained unchanged. See the [Clash Party changelog](Mihomo内核系/Clash%20Party/CHANGELOG.md).
- Updated semantic review, source ledger and dependency coverage records for this FCM change, and corrected the version binding in Karing test fixtures.

<a id="2026-10-27--aerove-lite-原生预算修正"></a>

## 2026-10-27 — AEROVE Lite native-budget correction

- v6.0.20-meow.5 re-derived Lite-specific resources from beta18's actual rejection and the pinned Rust reader's expanded counts. Shared fused assets and official Meow YAML were unchanged. Full application acceptance remained pending; see the [AEROVE Lite changelog](Meow内核系/Aerove%20Lite/CHANGELOG.md).

<a id="2026-10-27--aerove-lite-规则资源预算适配"></a>

## 2026-10-27 — AEROVE Lite rule-resource budget adaptation

- v6.0.20-meow.4 derived three lossless shards for the oversized advertising MRS rejected by the real APK, retaining Lite's per-resource budget, original precedence and complete rule set. Shared fused assets and official Meow YAML were unchanged. See [AEROVE sharding evidence](Meow内核系/Aerove%20Lite/RESOURCE-SPLITTING.md) for the manifest, pinned SHA, license facts and remaining application acceptance.
- Updated completed production-validator wiring, QuickJS atomicity and named HTTP proxy items against pinned beta16 source and actual Android execution, and completed the README/support queue. Full resources and real routing still required validation; see the [integration checks](Meow内核系/Aerove%20Lite/VALIDATION.md).

<a id="2026-10-24--meow-导航与-aerove-配置联调核查"></a>

## 2026-10-24 — Meow navigation and AEROVE configuration integration checks

- Completed the homepage Meow family card, client index and two separate download buttons. Updated candidate-check results and remaining blockers against pinned source and saved evidence without marking production wiring or real routing as passed. See [AEROVE integration checks](Meow内核系/Aerove%20Lite/VALIDATION.md).

<a id="2026-10-24--meow-与-aerove-lite-并列客户端目录"></a>

## 2026-10-24 — Parallel Meow and AEROVE Lite client directories

- v6.0.20-meow.3 organized official Meow native YAML and AEROVE Lite JS as parallel clients, each with its own README, reference and changelog while sharing the generator and manifest. Routing semantics were unchanged. See the [official Meow changelog](Meow内核系/Meow/CHANGELOG.md) and [AEROVE Lite changelog](Meow内核系/Aerove%20Lite/CHANGELOG.md).

<a id="2026-10-24--meow-通用原生与-js-入口"></a>

## 2026-10-24 — Generic Meow native and JS entry points

- Added v6.0.20-meow.2 native YAML and renamed the AEROVE-specific directory to generic Meow. Checked official Android/iOS inputs and versions and integrated actual official-core validation into CI. Application and connection validation remained pending; see the [Meow changelog](Meow内核系/Meow/CHANGELOG.md).

<a id="2026-10-24--aerove-lite--meow-rs-预适配"></a>

## 2026-10-24 — AEROVE Lite / meow-rs pre-adaptation

- Added the `v6.0.20-meow.1` routing-override candidate, generator and support queue. Application/core acceptance remained pending, and existing production artifact baselines were unchanged. See the [AEROVE Lite changelog](Meow内核系/Aerove%20Lite/CHANGELOG.md).

<a id="2026-10-24--readme-首页与专题导航"></a>

## 2026-10-24 — README homepage and topic navigation

- Unified client tutorials, download topics and current-document layouts, retaining historical sources with centralized navigation.

- Reorganized the root README into quick start, client-family entry points and one architecture overview. Moved downloads, protocol matrix, rule sources, DNS acceptance and acknowledgments into `docs/guide/`. Preserved existing download URLs, split long tables and established content layering, visual style and release-acceptance contracts in `AGENTS.md` §10.

<a id="2026-10-24--客户端目录按内核系列归档"></a>

## 2026-10-24 — Client directories organized by core family

- Organized 14 established client directories into five core families and added a Karing sing-box routing adapter. The source-rule major version remained v6.0.20. Old client Raw URLs changed with the paths and required reimport; shared `rulesets/` URLs remained unchanged. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md).
- Used short core-family names for top-level directories and retained the application list in the README. Restored original historical verification archives and extended official-cache validation to historical manifest hashes.
- Unified README download buttons and architecture, policy and DNS diagrams as rounded glass-style SVGs generated by `tools/generate-readme-visuals.js`; GitHub GFM rendering, light/dark themes and narrow-screen layouts were checked before publication.

<a id="2026-10-23--substore-v181-验证边界与失败保护"></a>

## 2026-10-23 — SubStore v1.8.1 verification boundaries and failure protection

- Added local-snapshot concurrency checks and cross-module regressions, distinguishing old real receipts, isolated CI and pending Cloudflare/publication/phone acceptance. See the [SubStore changelog](./SubStore/CHANGELOG.md). Rules and client artifacts were unchanged.

<a id="2026-10-23--issue-187-下载分流复核"></a>

## 2026-10-23 — Issue #187 download-routing recheck

- Confirmed that `dldir1.qq.com` was already included exactly; added cross-client payload, download-group egress and WeChat process-priority regressions and troubleshooting. Rule behavior was unchanged. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md).

## v6.0.20-dns.21 (2026-10-20)

- Unified business DNS-policy source data and synchronized Mihomo client projections. Group structures, node selection and rule/MRS/fused payloads were unchanged. Egern, both SingBox variants, Shadowrocket, Surge, Loon and Quantumult X retained native DNS; v2rayN and Passwall/Passwall2 delivered routing assets only, did not own DNS configuration and were outside this policy projection.


<a id="2026-10-20--surge-fake-ip-接管修复"></a>

## 2026-10-20 — Surge Fake IP interception fix

- FIX#190: Surge `v6.0.20-Surge.12` removed a TUN exclusion route covering its own Fake IP pool and added CIDR-intersection gates and regressions. The rule source and other clients retained their baselines. See the [Surge changelog](%E7%8B%AC%E7%AB%8B%E5%86%85%E6%A0%B8%E7%B3%BB/Surge/CHANGELOG.md).

<a id="2026-10-19--官方版本研究与必要兼容适配"></a>

## 2026-10-19 — Official-version research and necessary compatibility adaptations

- Cached relevant official releases, configuration documentation and pinned source across clients. Fixed ineffective Smart parameters, Surge/QX DNS syntax, the Passwall SRS backend gate and schemas for both sing-box variants. Preserved the source rule graph and business-rule payloads; see the [research overview](docs/upstream/2026-10-19/README.md) for versions, adoption decisions, original receipts and verification, and each client CHANGELOG for details.
- A second review corrected backend preflight incorrectly blocking valid Socks nodes, included the 1.13 artifact in automatic refresh, and integrated cache, real-core and backend regressions into CI. Shortened README prose while retaining diagrams, downloads and necessary operating boundaries.

<a id="2026-10-18--sub-store-自动订阅同步助手-v180"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.8.0

- Added source-policy-constrained persistent local-content snapshot synchronization and conditional recovery. One-time links were not saved as remote sources. See the [SubStore changelog](SubStore/CHANGELOG.md). Existing remote snapshots and publication remained independent; routing artifacts and client versions were unchanged.

<a id="2026-10-18--sub-store-自动订阅同步助手-v170"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.7.0

- Added strictly time-limited raw snapshots for blocked sources and independent cloud processing, retaining healthy sources' own downloads and the existing publication chain. Refreshing blocked sources still required local execution; see the [SubStore changelog](SubStore/CHANGELOG.md). Only subscription-management helpers changed, not routing or client artifact versions.

<a id="2026-10-18--sub-store-自动订阅同步助手-v160"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.6.0

- Changed local communication to a hidden iframe, removing the visible relay tab, and added background recovery and packaged-closure acceptance. See the [extension changelog](SubStore/edge-extension/CHANGELOG.md). Routing artifacts and client versions were unchanged.

<a id="2026-10-18--sub-store-独立网页管理别名模块-v100"></a>

## 2026-10-18 — Sub-Store standalone web-management alias module v1.0.0

- Added a separately authorized full-management prefix to the reviewed Worker, preserving old and extension-restricted entry points. See the [SubStore changelog](SubStore/CHANGELOG.md). Routing artifacts were unchanged.

<a id="2026-10-18--sub-store-下载网关-530-恢复模块-v100"></a>

## 2026-10-18 — Sub-Store download-gateway 530 recovery module v1.0.0

- Added one-time direct recovery for gateway 530 responses, limited to GET/HEAD, and a precise Worker patch. See the [SubStore changelog](SubStore/CHANGELOG.md). Routing artifacts and client versions were unchanged.

<a id="2026-10-18--sub-store-自动订阅同步助手-v151"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.5.1

- Fixed compatibility of Cloudflare Worker request parameters and empty GET JSON parsing. See the [SubStore changelog](SubStore/CHANGELOG.md). Routing artifacts and client versions were unchanged.

<a id="2026-10-18--sub-store-自动订阅同步助手-v150"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.5.0

- Supported separately verified updates for local and optional independent Cloudflare Sub-Store instances, per-target recovery and private connection-configuration import. See the [extension changelog](SubStore/edge-extension/CHANGELOG.md). Routing artifacts and client versions were unchanged.

<a id="2026-10-18--sub-store-fusion-发布完整性模块-v100"></a>

## 2026-10-18 — Sub-Store Fusion publication-integrity module v1.0.0

- Added subscription-count, source and error-placeholder validation plus a contract patch for the reviewed Worker, strict publication documentation and CI. See the [SubStore changelog](SubStore/CHANGELOG.md). This only protected auxiliary subscription publication; routing and client artifact versions were unchanged.

<a id="2026-10-18--sub-store-自动订阅同步助手-v141"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.4.1

- Fixed stale writes after DOM candidates were withdrawn and the prerender-activation handshake. Cache-encoding review items remained unchanged after verification against the actual backend. See the [extension changelog](SubStore/edge-extension/CHANGELOG.md).

<a id="2026-10-18--sub-store-自动订阅同步助手-v140"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.4.0

- Added explicit first-use permission for automatic site writes; fixed cross-response ambiguity, stale writes after leaving an unmonitored page and failed-relay-page leaks. See the [extension changelog](SubStore/edge-extension/CHANGELOG.md). The helper extension did not change routing artifacts.

<a id="2026-10-18--sub-store-自动订阅同步助手-v132"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.3.2

- Fixed candidate-concurrency invalidation, account-parameter identity, relative subscription URLs and loopback-node detection found by Codex Review. See the [extension changelog](SubStore/edge-extension/CHANGELOG.md) and [fix verification](docs/research/2026-10-18-substore-review-fixes.md). Routing artifacts were unchanged.

<a id="2026-10-18--sub-store-自动订阅同步助手-v131"></a>

## 2026-10-18 — Sub-Store automatic subscription synchronizer v1.3.1

- Added an Edge / Chrome extension to detect subscriptions and provider names automatically on authorized domains or IPs, match existing local Sub-Store entries, validate and write back only the URL. Fixed cross-world file deduplication in the real browser and added button-free browser regressions. See the [SubStore changelog](SubStore/CHANGELOG.md) and [extension documentation](SubStore/edge-extension/README.md) for acceptance scope. This helper did not change client routing artifact versions.
- Six real automatic workflows, 158 Node tests and 15 independent browser flows passed. See the [acceptance record](docs/research/2026-10-18-substore-auto-sync-acceptance.md) for evidence and the pending Chrome-validation boundary.

<a id="v6020--微信连接端点精确例外-2026-10-16"></a>

## v6.0.20 — Exact WeChat connection-endpoint exceptions (2026-10-16)

- Issue #187: three WeChat connection hosts confirmed by first-party sources became exact DIRECT exceptions, retaining rejection of neighboring advertising hosts and synchronizing native assets across clients. See the [research record](docs/research/2026-10-16-wechat-issue-187.md) for scope and pending verification and the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md) for implementation.
- Documentation: added [Windows 11 Microsoft Store troubleshooting](docs/microsoft-store-windows.md), distinguishing the local proxy loopback entry point from image-CDN egress and retaining machine/network applicability boundaries.

<a id="2026-10-16-issue-自动回复诊断与过滤处理"></a>

## 2026-10-16 Automated issue-reply diagnostics and filtering

- AUTOMATION: selected MiMo context by task, separating the complete maintenance contract and user report into developer/user messages. Without complete edit targets, performed analysis only; filtered or truncated output could not produce a patch. Actual #186 analysis and documentation-patch acceptance was recorded, with new offline regressions and separate CI. See [maintenance documentation](docs/ai-issue-responder.md) and [test receipts](docs/research/2026-10-16-mimo-issue-responder-acceptance.md). Client rules and versions retained their baselines.

<a id="v6019--js-fake-ip-继承与-crlf-同步修复-2026-10-16"></a>

## v6.0.19 — JS fake-ip inheritance and CRLF synchronization fixes (2026-10-16)

- Smart/Normal/FlClash inherited valid fake-ip exemptions only in absent or `blacklist` mode, preventing semantic reversal in `whitelist` / `rule` modes. Fixed the synchronizer dropping CR from CRLF and added mode and byte-exact line-ending regressions. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md) and [FlClash changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/CHANGELOG.md).

<a id="v6019--远程规则下载修复-2026-10-15"></a>

## v6.0.19 — Remote rule-download fix (2026-10-15)

- FIX#186: standardized repository-owned rule downloads on GitHub raw, eliminating the jsDelivr repository-size threshold. Reused rule payloads and synchronized all clients and download validation. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md) and [diagnostics/download documentation](docs/rule-asset-delivery.md).
- Online acceptance tooling supported explicit proxies, configurable request/connect timeouts and serial validation, and corrected bounded retries for empty-body transfer errors. All 77 actual Shadowrocket URLs obtained complete GET and matching-hash receipts, retaining failed batches and follow-up verification times.

<a id="v6018--首匹配规则质量整合-2026-10-14"></a>

## v6.0.18 — First-match rule-quality integration (2026-10-14)

- Integrated cross-service first-match fixes, supplemental rules for eight business categories and six false-positive exceptions, synchronizing all clients while preserving Claude, QUIC/latency-test and ZeroTier behavior. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md), [sources/integration notes](docs/research/2026-10-14-wip-main-integration.md) and [release-batch checks](docs/release-batch.md).

<a id="v6017--zerotier-设备选项持久化-2026-10-14"></a>

## v6.0.17 — Persistent ZeroTier device options (2026-10-14)

- Synchronization and local updates in [Clash Party](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md) / [FlClash](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/CHANGELOG.md) preserved explicit device switches and added read-only acceptance of actual UDP responses. The default graph and static clients had no corresponding JS entry point, so their assets needed no change. See [usage documentation](docs/zerotier-planet-proxy.md) for commands, pinned-selection cache conditions and platform scope.

<a id="v6017--claude-desktop-端点保护与发布门禁-2026-10-13"></a>

## v6.0.17 — Claude Desktop endpoint protection and release gates (2026-10-13)

- Added exact matches for two official hosts required by Desktop to existing `scki-adfp-ai`; client rule sets and native formats retained their implementation. Shared source semantic checks, 29 ADFP exception checks, the Claude dependency ledger and file-level release-batch gate were included.
- See the [Claude service-dependency ledger](docs/claude-service-dependencies.md), [file-level release checks](docs/release-batch.md) and [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md). No physical-device fault reproduction or measurement was performed, and nothing was pushed in this change.

<a id="v6016--规则质量台账-2026-10-12"></a>

## v6.0.16 — Rule-quality ledger (2026-10-12)

- Registered source/version and MRS→fused receipts for the shared source graph and generation chain. Added ordered three-state domain-projection diffs, bidirectional coverage of existing ADFP exceptions, and source-graph target/pre-advertising checks. Client formats and runtime rules retained their existing implementations. See the [rule-quality ledger](docs/rule-quality.md).
- Reused current fused payloads. Original remote-input SHA values cannot be recovered from old assets, so complete historical provenance was not claimed. Routing policies were unchanged and no real-device traffic measurements were taken.
<a id="v6015--可信本地-zerotier-根节点-udp-选项-2026-10-12"></a>

## v6.0.15 — Trusted local ZeroTier root-node UDP option (2026-10-12)

- [Clash Party](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md) and [FlClash](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/CHANGELOG.md) provided an off-by-default switch to proxy the four roots' UDP/9993 traffic. Default routing and static assets were unchanged. See [usage documentation](docs/zerotier-planet-proxy.md) for scope, official rule fields and activation. Egern's manifest refreshed only actual source hashes.
- The JS validation workflow included four-root rules, local-switch boundaries and pre-write validation regressions.

<a id="v6015--默认测速组按需检查-2026-10-07"></a>

## v6.0.15 — On-demand checks in default latency groups (2026-10-07)

- Following the recorded usage choice, default Mihomo and Stash profiles retained 300 seconds and enabled `lazy: true`; 900 seconds remained an optional power-saving profile. Other clients retained their native test scheduling; the default non-CN QUIC profile was unchanged. See [latency and QUIC policy options](docs/traffic-options.md).
- Updated client suffix versions for [Clash Party](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md), [CMFA](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Meta%20For%20Android/CHANGELOG.md), [OpenClash](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/OpenClash/CHANGELOG.md), [FlClash](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/CHANGELOG.md) and [Stash](%E7%8B%AC%E7%AB%8B%E5%86%85%E6%A0%B8%E7%B3%BB/Stash/CHANGELOG.md). Egern refreshed only CMFA generation-source metadata.

<a id="v6015--测速与海外-quic-策略可选-2026-10-07"></a>

## v6.0.15 — Optional latency and non-CN QUIC policies (2026-10-07)

- Added `standard` / `power-save` health-check profiles and `block-foreign` / `follow-rules` non-CN UDP/443 profiles, saved centrally and applied across client configurations. See [latency and QUIC policy options](docs/traffic-options.md) for usage and platform limits.
- Option generation reused published fused assets and improved atomic-write reliability for generated files on Windows. Rule-source changes still used the complete build chain.
- See the changelogs for [Clash Party](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md), [CMFA](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Meta%20For%20Android/CHANGELOG.md), [OpenClash](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/OpenClash/CHANGELOG.md), [FlClash](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/CHANGELOG.md) and the other corresponding directories for implementation/version records.

<a id="v6014--inline-订阅兼容与测速候选隔离-2026-09-30"></a>

## v6.0.14 — Inline subscription compatibility and latency-candidate isolation (2026-09-30)

- After comparing HotKids, Repcz and other highly starred scripts, five subscription processors supported controlled inline-payload flattening. Named direct/reject outbounds retained dependencies but did not enter latency groups. CMFA synchronized native-type filtering, Stash documented platform limits and Egern refreshed its derived manifest.
- Completed pre-write structural checks, FlClash rule-set-container repair and built-in-name checks. See [follow-up optimization and per-client acceptance](docs/research/2026-09-30-routing-runtime-followup.md) and each directory's CHANGELOG. The authoritative routing source and fused assets remained v6.0.14.

<a id="v6014--订阅节点预检与可选倍率筛选-2026-09-30"></a>

## v6.0.14 — Subscription-node preflight and optional multiplier filtering (2026-09-30)

- After studying MyClash and other routing repositories, unified preflight, off-by-default multiplier limits and empty-node handling across three JS scripts and two OpenClash scripts; fixed OpenClash filtering out valid nodes. The authoritative rule source and fused assets remained v6.0.14. See the [research report](docs/research/2026-09-30-routing-script-research.md) for client applicability and source-adoption decisions.
- Details: [Clash Party](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md), [FlClash](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/CHANGELOG.md), [OpenClash](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/OpenClash/CHANGELOG.md); see the [node-filtering guide](docs/subscription-node-filter.md) for usage.

<a id="v6014--微信-httpdns-精确直连例外-2026-09-29"></a>

## v6.0.14 — Exact WeChat HTTPDNS direct exceptions (2026-09-29)

- FIX: placed `dns.weixin.qq.com` and `dns.weixin.qq.com.cn` in the leading DIRECT supplemental rules to avoid BlockHttpDNS rejection. Other HTTPDNS entries retained the existing blocking policy.
- SYNC: rebuilt 14 client artifact types and fused assets from the authoritative rule source; source statistics remained 514 providers / 973 rules, and fused statistics remained 132 providers / 151 rules.
- VERIFY: added first-match regressions showing both domains matched `scki-fused-001-direct`.

## v6.0.13-dns.8 / v6.0.13-normal.9 (2026-09-21)

- FIX#183: adapted to Clash Party v2.0.3+ subscription DNS-override protection, distinguishing the client's built-in automatic disabling of `controlDns` from this repository's JS DNS writes as separate layers.
- SYNC: Smart / Normal JS emitted sanitized boundary diagnostics when the original subscription contained protected DNS fields, then continued applying the repository DNS baseline. FlClash did not acquire the Clash Party-specific guard.
- VERIFY: added a protected source-DNS fixture confirming that final fields including `nameserver`, `proxy-server-nameserver` and `nameserver-policy` remained controlled by the repository script.
- DOCS: updated the Clash Party tutorial, root DNS guide, private-node DNS guide and `AGENTS.md` pitfall/self-check entries. See the [Clash Party changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/Clash%20Party/CHANGELOG.md).

## v6.0.13-dns.7 / v6.0.13-normal.8 / v6.0.13-flclash.10 (2026-09-21)

- FIX#182: fixed override loading failure after Clash Party v2.0.3 caused by the dangling/invalid `rule-set:cn domain` reference in `dns.fake-ip-filter[3]`.
- SYNC: Clash Party Smart, Normal and FlClash consistently emitted `fake-ip-filter-mode: blacklist` and removed inherited provider references eliminated by override rebuilding. Static CMFA / Stash / OpenClash artifacts had no equivalent subscription-inheritance path and remained unchanged.
- VERIFY: regressions passed for all three implementations; policy-group/rule/provider counts remained `55 / 151 / 132`.
- CONTRACT: documented this runtime syntax pitfall in `AGENTS.md` §3.5.1 / §8.4. Official Mihomo DNS syntax used `fake-ip-filter-mode` and single-token `rule-set:xxx` / `geosite:xxx` references.

<a id="v6013-linux-do-大陆备用域名国内路由-2026-09-03"></a>

## v6.0.13 LINUX DO alternate-domain CN policy routing (2026-09-03)

- FIX-LINUXDO-CN-ROUTE: added `linuxdo.org` and all subdomains to the earlier `🏠 国内网站` fused segment to avoid generic international site/IP fallback.
- GUARD: the main `linux.do` site retained `🚫 受限网站`; new regressions fixed first-match behavior for apex, `connect` and `invite`, and separation of the two domain families.
- SYNC: replayed all clients against payload pinned to `39b9a1e`. Only segment 013 gained one domain; unrelated upstream drift from fresh cache was not published.

<a id="v6012-nvidia-中国账号登录精确直连-2026-09-01"></a>

## v6.0.12 Exact direct routing for NVIDIA China account login (2026-09-01)

- FIX#181-PC: added `login.nvidia.cn` to the leading exact `DIRECT` fused asset to avoid destination TLS failures undetected by Smart's generic health check.
- SCOPE: handled only the NVIDIA China account-login host; `download.nvidia.com`, `developer.nvidia.com` and other NVIDIA domains retained download-group routing.
- SYNC: performed controlled replay of 132 fused providers / 151 main rules against payload pinned to `HEAD`, synchronizing all clients without publishing unrelated cached upstream drift.

<a id="v6011-flclash7-应用层配置修正-2026-08-31"></a>

## v6.0.11-flclash.7 Application-layer configuration corrections (2026-08-31)

- FIX#181: corrected instructions for FlClash's second DNS override, Android VPN HTTP proxy and application exclusions, retaining rule and DNS runtime baselines. See the [FlClash changelog](Mihomo%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/CHANGELOG.md).

<a id="v6011-gemini--accademia-gemini-google-路由-2026-08-22"></a>

## v6.0.11 Gemini / Accademia Gemini Google routing (2026-08-22)

- ROUTING: changed only the targets of `RULE-SET,gemini` and `RULE-SET,acc-gemini` from `🤖 AI 服务` to `🔍 Google 服务`; `szkane-ai` order and AI target remained unchanged.
- SYNC: performed controlled replay against payload pinned to `HEAD` and rebuilt 72 policy segments (69 nonempty native assets) and every derived client artifact, without an upstream rule refresh.

<a id="2026-08-22-仓库自动化修复"></a>

## 2026-08-22 Repository automation fix

- AUTOMATION: switched automated issue replies to Xiaomi MiMo, unifying first-reply/follow-up models and optional Token Plan endpoint settings. Rule sources and client artifact versions were unchanged.

<a id="v6010-网易游戏精确直连修复-2026-08-08"></a>

## v6.0.10 Exact direct-routing fix for NetEase games (2026-08-08)

- FIX#179-NETEASE-GAME-DIRECT: added `drpf-g10.proxima.nie.netease.com` and `sigma-performance-g10.proxima.nie.netease.com` to the repository-owned leading exact-direct rule set.
  - Previously both hosts matched the broad `DOMAIN-SUFFIX,netease.com` rule targeting the `国内游戏` group. They now matched `DIRECT` at the start of the rules and no longer inherited that group's manually selected proxy.
  - Exempted only the two exact reported hosts; advertising/privacy rules for the parent `proxima.nie.netease.com` were not broadly relaxed.
- VERIFY: rebuilt MRS, fused text/MRS/SRS, CMFA, Stash, Egern, SingBox, Xray and Passwall / Passwall2 derived artifacts and added first-match regressions.

<a id="v609-actions-与-cmfastash-正则修复-2026-08-08"></a>

## v6.0.9 Actions and CMFA/Stash regex fixes (2026-08-08)

- FIX-CMFA-APAC-HOME-REGEX: removed an extra trailing closing parenthesis from `🏡 亚太家宽`; it previously caused CMFA to fail loading the group filter and propagated through Stash generation.
- GUARD: artifact-contract validation compiled every CMFA/Stash policy-group `filter`, rejecting lookaround/backreferences unsupported by Go RE2 instead of relying only on regional sample matches to expose syntax errors indirectly.
- ACTIONS: re-registered synchronization cron for Monday 05:23 JST. Default historical-run retention changed from 1 to 30 days; the cleaner moved to Node 24, retained `0` as delete-all, rejected invalid input and reported deletion failures as failure status.
- AUTO-SYNC-GUARD: the Egern Issue #176 regression no longer froze upstream rule counts. It checked nonempty native assets, no-resolve semantics and authoritative CN-policy segments preceding final international fallback, allowing legitimate upstream refreshes to publish automatically.

<a id="v609-节点命名归类兼容-2026-08-02"></a>

## v6.0.9 Node-name classification compatibility (2026-08-02)

- FIX-NODE-ISO-LOWERCASE: fixed numbered lowercase two-letter ISO region codes missing regional groups. Names such as yun hk01, yun us01, yun jp01, yun sg01 and yun tw01 became equivalent to their existing uppercase forms.
- CROSS-CLIENT-AUDIT: aligned Clash Party Smart/Normal, FlClash, OpenClash Normal/Smart, Shadowrocket, Surge and Quantumult X. CMFA, Stash, Egern and Loon already had case-insensitive filters and needed no change after the same sample checks.
- GUARD: JS and Apple text artifacts enabled lowercase compatibility only for two-letter ISO codes immediately followed by numbers, avoiding misclassification of ordinary lowercase words such as us/in. OpenClash normalized only letter/digit boundaries, retaining its regional regexes.
- PLATFORM-BOUNDARY: sing-box Full, v2rayN Xray and Passwall / Passwall2 consumed static outbounds or routing rules and did not dynamically construct regional groups from subscription node names, so this runtime classification fix did not apply. The source rule graph, MRS/fused/SRS assets and routing semantics were unchanged.

<a id="v609-订阅适配层profile-与能力矩阵-2026-07-25"></a>

## v6.0.9 Subscription adapter layer, profiles and capability matrix (2026-07-25)

- RUNTIME-ADAPTER: unified private Node-DNS handling across five subscription overrides into the same `captureNodeDns → snapshot → applyNodeDns` Module/Adapter seam. Capture/apply profiles had to match; absence of the repository PSS baseline caused zero writes.
- PROFILE: added the sole trusted source `tools/runtime/subscription-adapter-profiles.json`, with `off / policy / adaptive` profiles and `adaptive` default. None changed `routing-graph.js`, the 55 groups, rules, rule-providers or global DNS; provider subscriptions could not select profiles.
- HARDENING: later, differently cased exact policies for active nodes could take priority within a bounded scan; wildcard scanning retained a separate limit. Resolver URL paths/queries preserved case, conflicts failed closed, and each accepted policy and its bootstrap resolver hosts were retained atomically.
- MATRIX: added a verifiable 14-product × 4-capability matrix (subscription input, dynamic grouping, Node-DNS and optional sidecar), generating Markdown from a single JSON source and checking evidence/document drift in CI and artifact contracts.
- DOCS/VERIFY: reviewed official Mihomo DNS, FlClash v0.8.94 and OpenClash v0.47.133 materials. Added JS/Ruby three-profile, case-exact key, profile-mismatch, bootstrap-capacity and matrix regressions. The source graph, MRS/fused/SRS assets and static-routing semantics were unchanged.

<a id="v609-私有节点-dns-适配-2026-07-25"></a>

## v6.0.9 Private-node DNS adaptation (2026-07-25)

- RUNTIME-NODE-DNS: Clash Party Smart/Normal, FlClash and OpenClash Normal/Smart gained the same constrained Node-DNS Adapter. It materialized only exact `proxy-server-nameserver-policy` entries and necessary bootstrap hosts for active-node FQDNs. Subscriptions could not replace global business DNS, fake-ip or the fixed PSS baseline.
- HARDENING: preserved scalar-domain redirection in Mihomo hosts, supporting IPv4 / IPv6 / IPv4-mapped IPv6 bootstrap. `*.` took precedence over broader `+.` / `.`, resolver hosts were collected before capacity limits, and input/output had deterministic bounds.
- CROSS-CLIENT-AUDIT: CMFA, Stash, Egern, Shadowrocket, Surge, Loon, Quantumult X, Sing-box, v2rayN Xray and Passwall / Passwall2 were static/routing products without a subscription runtime seam; no automatic private-node DNS takeover was claimed. See the [private-node DNS guide](docs/private-node-dns.md).
- VERIFY: added synchronization-drift checks, JS runtime regressions and two actual OpenClash Ruby heredoc contracts. The source graph, MRS/fused/SRS assets and static artifact versions were unchanged.

<a id="v609-平台修复-2026-07-24"></a>

## v6.0.9 Platform fix (2026-07-24)

- FlClash v6.0.9-flclash.2: fixed the gap where only `dns.ipv6` was disabled but top-level IPv6 remained enabled; added Android VPN/system-proxy instructions and regression checks. Rule sources and other client artifacts were unchanged.

## v6.0.9 (2026-07-19)

- FIX#176 follow-up full audit: upstream `szkane-ai` matched ordinary browser calls to `api.github.com`. Moved that generic domain into supplemental `scki-github-api-tools`, fused into `🔧 工具与服务` before broad AI rules.
- PRECISION: desktop Mihomo, sing-box and Xray fallback retained `🤖 AI 服务` only when `Code Helper` or `Code Helper (Plugin)` accessed `api.github.com`. Egern, iOS and router artifacts without process identification used generic tools-group fallback; `api.githubcopilot.com` stayed in AI.
- SYNC: compiled source `514 providers / 973 rules` into `69` segments, `127` Mihomo providers / `146` main rules, `66` text / SRS assets and `86` Xray RuleObjects; MRS `failed=0`, fused `unresolved=0`.

<a id="文档治理-2026-07-16"></a>

## Documentation governance (2026-07-16)

- GOVERNANCE-SINGLE-SOURCE: merged the complete former `CLAUDE.md` maintenance manual and former `AGENTS.md` multi-agent, protected-file and common-error conventions into the sole entry point `AGENTS.md`, eliminating dual-file precedence and synchronization overhead.
- AUTOMATION: issue templates, AI-reply workflows, OpenClash artifact comments, tests and design documents uniformly referenced `AGENTS.md`. `rulesets/source/routing-graph.js` remained authoritative; runtime rules and client versions were unchanged.
- REPO-HYGIENE: added local `.claude/` settings and internal `.full-review/` workspace to `.gitignore`, removing them from the public index while preserving local files.

## v6.0.8 (2026-07-15)

- FIX#176 full audit: placed all shared edge/CDN, `geolocation-!cn`, IP and regional fallback rules after authoritative CN policies instead of adding exceptions only for reported domains. `scki-fused-064-intl-site` became the unified generic international fallback segment.
- RELEASE-CACHE: self-hosted fused assets uniformly used `?scki=v6.0.8`; Mihomo also wrote versioned local `path` values to avoid reusing old `.mrs` / residual files after configuration updates.
- VERIFY: added complete generic-fallback ordering, Issue #176 domain-family and asset-cache-isolation regressions. Rebuilt all 14 derived product types through the production chain; MRS `failed=0`, fused `unresolved=0`.

## v6.0.7 (2026-07-14)

- FIX#176: corrected inverted first-match precedence. `RULE-SET,cn` and named CN-domain policies preceded shared Cloudflare / CloudFront / Fastly IPs, `GEOIP,ID` and 16 non-CN regional domain/IP fallbacks. CN domains resolving to non-CN CDN / GeoIP addresses were no longer sent early to `🌐 国外网站`.
- REGRESSION: established semantics for `www.mi.com`, `api-paas.yunxuetang.cn`, `apiws-phx-tc.yunxuetang.cn`, `images.yxt.com` and `stc.yxt.com`, and added CN-segment → generic international-fallback ordering to source-graph and 14-product contracts.
- SYNC: rebuilt through source graph → MRS → fused → native derivation; MRS `failed=0`, fused `unresolved=0`. Output: 126 Mihomo providers / 143 main rules, 65 mobile text assets, 65 sing-box SRS / Passwall shunt rules and 83 v2rayN Xray RuleObjects.

## v6.0.6 (2026-07-14)

- DIRECT-WORKPRO-WEB: added `WorkProWebProcess.exe` to supplemental `local-process-direct`. Both `WorkPro.exe` and its web child entered TUN and matched `DIRECT` through fused `PROCESS-NAME` rules instead of bypassing the rule engine through TUN/IP-route exclusions.
- SYNC: rebuilt 14 product types through source graph → MRS → fused → native derivation; Mihomo MRS `failed=0`, fused `unresolved=0`. Main rules remained 124 fused providers / 141 rules.

## v6.0.5 (2026-07-14)

- DIRECT-WORKPRO: added the existing WorkPro.exe local-direct entry to permanent regression coverage and rebuilt every product. Desktop Mihomo, sing-box and Xray fallback emitted DIRECT; unsupported process-matching paths retained explicit platform exemptions.

## v6.0.4 (2026-07-13)

- DIRECT-ITWDB: added `itwdb.com` to repository-maintained default-direct supplemental rules. `workpro.itwdb.com` and all subdomains followed `DOMAIN-SUFFIX` direct semantics; no main-routing inline rules were added.
- SYNC: rebuilt 14 products through source graph → MRS → fused → native derivation; Mihomo MRS `failed=0`, fused `unresolved=0`. Clients continued consuming direct segments in their native formats.

## v6.0.3 (2026-07-12)

- FIX#FUSED-DOMAIN-PAYLOAD: fixed the fusion compiler writing classical `DOMAIN` / `DOMAIN-SUFFIX` rows unchanged into Mihomo `behavior: domain` YAML. This payload required bare exact hosts or wildcards such as `+.chatgpt.com`; old artifacts compiled into `.mrs` but did not match and fell through to the later international-site segment.
- SEMANTIC-PRESERVATION: converted `DOMAIN` to exact hosts and `DOMAIN-SUFFIX` to `+.` wildcards. `DOMAIN-KEYWORD` / `DOMAIN-REGEX` remained classical residual YAML rather than being incorrectly broadened into wildcards. MRS synchronization and final fusion shared the same converter to prevent divergence.
- AI-PRECEDENCE: added narrowly scoped leading `scki-adfp-ai` guards for ChatGPT's DataDog / Sentry telemetry hosts, avoiding earlier generic advertising/privacy blocks. `chatgpt.com`, `chat.openai.com`, `oaistatic.com` and `a.nel.cloudflare.com` entered `🤖 AI 服务` before advertising and international-site segments.
- BUILD-CONSISTENCY: local builds read workspace files first for repository-owned rule URLs, with CI/publication using the same URL mapping. This prevented stale MRS generation when CDN had not received uncommitted supplemental rules. Stash header statistics also read dynamically from CMFA and the fused manifest.
- SYNC: source graph became 513 providers / 970 rules, producing 68 semantic segments, 124 Mihomo providers / 141 main rules, 64 nonempty mobile text assets, 65 sing-box SRS / Passwall shunt rules, 83 v2rayN Xray RuleObjects and 82 sing-box route rules; `unresolved=0`.
- VERIFY: added domain-payload/repository-URL regressions; contracts rejected classical prefixes in fused `*-domain.yaml` and required AI false-positive guards before advertising. Used Clash Party's bundled Mihomo Smart core to regress actual dial matches for OpenAI main/subdomains, oaistatic, Sentry, DataDog and Cloudflare NEL.

## v6.0.2-region.1 (2026-07-12)

- FIX#REGION-CARRIER-PRIORITY: fixed node-name regional classification in Clash Party Smart, Normal and FlClash. Carrier/line marketing tokens such as `中国电信`, `电信移动联通推荐` and `China Telecom` no longer overrode flags, country names or ISO codes to misclassify non-CN nodes as `CN`.
- EFFECT: the reported `🇯🇵AWS日本01 | 电信移动联通推荐` name classified as `JP` and appeared in both `🇯🇵 日韩节点` and Japan-inclusive `🌏 亚太节点`. Previously it appeared only in the latter due to incorrect `CN` classification.
- CROSS-CLIENT-AUDIT: CMFA, Stash, OpenClash, Shadowrocket, Surge, Loon and Quantumult X used independent regional filters and already matched the Japan/Korea sample. SingBox, v2rayN and Passwall/Passwall2 were static routing products without runtime subscription-node classification. `routing-graph.js`, fused sets, MRS/SRS, GeoIP/GeoSite/MMDB/ASN databases and their derivatives were unchanged.
- VERIFY: added three classification regressions and two target-group membership assertions covering all three dynamic JS overrides.

## v6.0.2-substore.2 (2026-07-11)

- SUBSTORE-REAL-MIRROR-FIX: reproduced from actual bundled Sub-Store snapshots in Clash Party. Same-account dual-domain mirrors shared total quota/expiry, while `upload` / `download` differed by tens of KB due to CDN caching. Automatic deduplication used host-independent resource identity + equal `total` / `expire`, retaining groupwise maximum counters instead of adding mirror quotas again.
- SUBSTORE-LOGGER-FIX: fixed losing the receiver when calling destructured `$substore.info` as a bare function. Runtime failure at final-status logging had rolled back persistence, leaving the old 13.16 TiB header visible. Preserved the receiver and isolated logging failure from aggregation.
- VERIFY: regressions used the real failure model (same mirror resource/plan metadata, different used traffic) and receiver-sensitive `$substore.info`, preventing a return to byte-identical four-field requirements or logging errors becoming aggregation failures. Only SubStore helper scripts changed, not fused rules or 14 production client types.

## v6.0.2-substore.1 (2026-07-11)

- SUBSTORE-MIRROR-FLOW: fixed `subscription-userinfo` doubling when a collection contained several mirrors of one account. Complete usage snapshots with matching host-independent URL identity merged automatically; differing paths or CDN delays could use explicit URL `flowDedup` grouping with per-field maximum counters.
- SUBSTORE-VERIFY: added 6 Node regressions and dedicated GitHub Actions checks for not merging independent subscriptions, `flowDedup=off`, CDN snapshot differences and final `$options._res` / collection persistence. Only SubStore helpers/docs changed, not `rulesets/source/routing-graph.js` or 14 production client types.

## v6.0.2-ci.1 (2026-07-11)

- CI-FUSED: fixed scheduled `Sync All Fused Rule Sets` to run source graph → MRS → fused → 14 client derivations in full. Commit scope included the graph, fused artifacts, MRS, Egern and every client directory; a mutual-exclusion concurrency group prevented two refresh jobs racing to write `main`.
- EGERN-CONTRACT: replaced Egern fixed-count snapshots, which drifted with upstream deduplication, with a deterministic generation manifest. Bidirectional checks covered CMFA, rule graph, Profile, native-YAML hashes and reference order, accepting legitimate upstream changes while rejecting stale/incomplete artifacts.
- VERIFY: added `tools/tests/egern-generation-manifest.test.js` covering the actual failing sample of `109` rules / `92` top-level `rule_set`s / `97` native YAML files; included it in scheduled workflows, full contracts, duplicate checks and remote-asset budgets.
- REPO-HYGIENE: removed the mistakenly committed `.claude/worktrees/strict-direct-rule-clean` gitlink without a `.gitmodules` mapping and ignored local `.claude/worktrees/`. This avoided submodule `git exit 128` during `actions/checkout` cleanup without deleting local user worktrees.
- ACTIONS-RUNTIME: upgraded `actions/checkout` and `actions/setup-node` to official v6, removing hosted-runner deprecation warnings for action-internal Node 20. Workflows still explicitly used project Node 22 for generators and validators.

## v6.0.2 (2026-07-10)

- FIX#175: fixed excessive rule volume preventing reliable Shadowrocket Network Extension startup. The cause was not 71 URLs themselves: the fusion compiler incorrectly replaced `HageziUltimate.mrs` with 1.91 million full-TIF rules and expanded 249 runtime country GEOIP rules into 760,000–1.11 million CIDRs, combining into about 75.44 MiB / 3.1 million rules.
- FUSED-DEDUP: added an independent optimizer normalizing case, trailing dots, CIDR network addresses and GEOIP/ASN syntax. Within segments it removed exact duplicates, DOMAIN-SUFFIX / DOMAIN-KEYWORD coverage and child CIDRs; first-match ordering removed later exact duplicates across segments. Of 784,480 normalized inputs, 575,652 remained and 208,828 were safely removed.
- SOURCE-IDENTITY: mapped opaque `.mrs` URLs exactly to same-source text. HaGeZi Ultimate used `wildcard/ultimate-onlydomains.txt`, prohibiting provider-name-based substitution with semantically different full TIF. Nested GEOSITE/GEOIP or upstream download failures failed the build rather than silently falling back.
- GEOIP-NATIVE: Mihomo and iOS text targets retained ISO-country GEOIP; service GEOIP expanded according to target capabilities. sing-box lacked headless GEOIP/ASN fields, so CIDRs materialized only for `.srs` compilation. Egern used native `geoip_set` / `asn_set` with `no_resolve`.
- IOS-BUDGET: Shadowrocket / Loon referenced only 63 nonempty remote assets, about 16.06 MiB / 575,499 rules at that version; Surge was 16.07 MiB / 575,673 and Quantumult X 15.56 MiB / 575,498. The production validator checked both 18 MiB per asset and 32 MiB / 1 million text rules per iOS-class client, prohibiting shards from bypassing aggregate limits.
- TARGET-NORMALIZE: `DIRECT` / `REJECT-DROP` embedded in provider payloads were no longer mistaken for rule modifiers; the outer fused target alone determined policy. Mihomo used separate `no-resolve` buckets. Before deduplication, Sing-box removed modifier distinctions absent from final headless fields and failed unsupported target conversions rather than silently dropping rules.
- TARGET-EMPTY: removed 1 empty segment after source-global exact deduplication. Target materialization no longer published empty text/YAML/SRS. Final counts: 67 source semantic segments, 63 mobile text sets and 64 sing-box SRS / Passwall shunt rules.
- SINGBOX-COALESCE: stopped mapping 113 Mihomo bucket tags repeatedly to the same SRS. Used 64 unique SRS and 64 fused route references; Full JSON had 71 remote rule_sets (including 7 runtime GEO helpers) and 81 route rules.
- MRS-IDEMPOTENCE: fixed `apply-mihomo-mrs-overrides.js` treating an up-to-date override block as a missing anchor, and eliminated 2-byte drift from accumulating blank lines in CRLF files. End-to-end tests required byte-identical source graphs after consecutive runs.
- SYNC: all 14 client types upgraded to v6.0.2; Mihomo had 113 fused providers / 130 main rules, v2rayN Xray had 82 RuleObjects, and Egern had 99 nonempty native YAML files / 111 main rules / 94 rule_set references.

## v6.0.1 (2026-07-10)

- FIX#174: fixed CDN `403/forbidden` and Shadowrocket “file too large” errors for `scki-fused-005-ad` (formerly 51.10 MiB) and `scki-fused-057-intl-site` (20.15 MiB). The compiler always emitted a policy segment as one text file without bounding distribution size.
- FUSED-REMOTE-SHARDS: `tools/build-fused-rule-sets.js` added an 18 MiB UTF-8 limit for Clash / Surge / Quantumult X text, splitting only at rule boundaries while preserving source order, targets and segment semantics. Advertising produced 3 shards and the international-site tail 2; Shadowrocket, Surge, Loon and Quantumult X automatically referenced all same-policy shards.
- EGERN-NATIVE: `tools/generate-egern-from-cmfa.js` applied the same ordered splitting to oversized native Egern YAML. Advertising-domain sets changed from 1 to 3, and main configuration from 130 rules / 113 `rule_set` references to 132 / 115. Only same-policy references increased; routing semantics were unchanged.
- VERIFY: added `tools/validate-generated-remote-asset-size.js` to scan repository `rulesets/generated/` URLs actually referenced by every client, failing for missing files or files above 18 MiB. `validate-artifact-contracts.js` read actual fused-manifest parts to check shard references/order, Egern mapping and size limits, preventing undistributable configurations.
- BUILD-IDEMPOTENCE: fixed the fusion compiler missing old `applyMihomoFusedRuleSets(config)` calls when cleaning CRLF JS files. Repeated builds retained one injection call per JS override, enforced by static regression assertions in `validate-js-overwrites.js`.
- SYNC: all 14 client artifacts aligned with Clash Party / source graph `v6.0.1`. Mihomo `.mrs`, sing-box `.srs`, v2rayN Xray and Passwall / Passwall2 native fallbacks retained their formats rather than forcing binary/native rules into text shards.

## Unreleased (2026-07-09)

- SOURCE-GRAPH: added `rulesets/source/routing-graph.js` as the authoritative input, centrally recording upstream providers, original order, MRS normalization maps and final routing targets.
- APP-SIMPLIFY: removed raw provider/rule injection and MRS maps from Clash Party Smart/Normal and FlClash JS overrides, retaining only node/group logic and the final fused-rule-set call.
- FALLBACK-FUSED: flattened nonempty fused sing-box JSON into 82 native v2rayN Xray RuleObjects. Passwall / Passwall2 used 64 native `rule-set:remote` fused shunt rules instead of maintaining 33 handwritten flattened domain/IP lists.
- TOOLING: `sync-mihomo-mrs-rule-providers.js` read source-graph raw input; `apply-mihomo-mrs-overrides.js` updated only the source graph; `build-fused-rule-sets.js` read normalized source-graph input and invoked `generate-fused-fallback-artifacts.js` for v2rayN / Passwall / Passwall2 fallbacks.
- VERIFY: all-product contracts checked source-graph authority, fallback fused mapping and native Passwall `.srs` references, forbidding client JS from reacquiring raw upstream rule frameworks. Final fused semantics were unchanged; Mihomo-family output was `113 providers / 130 rules`.

## v6.0.0 (2026-07-09)

- FUSED-RULESETS: added `tools/build-fused-rule-sets.js`, compiling `474 providers / 931 rules` into `68` ordered policy segments, `113` fused providers and `130` main rules, retaining `17` necessary inline rules with `unresolved=0`.
- MIHOMO-MRS: supporting Mihomo products preferred fused `*-domain.mrs` / `*-ipcidr.mrs` / `*-ipcidr-no-resolve.mrs`; unconvertible rules went to `*-residual.yaml`, avoiding static compatibility maps inflating the main configuration.
- NATIVE-FUSED: Shadowrocket / Surge / Loon / Quantumult X migrated to fused text sets; Egern generated 118 native YAML sets and SingBox generated 68 `.srs` sets.
- GOVERNANCE: `CLAUDE.md` / `AGENTS.md` established the one-way source graph → MRS → fused sets → client artifacts chain, prohibiting Clash Party / CMFA being treated as authoritative sources again.
- VERIFY: updated JS / PROCESS-NAME / all-product contracts and included fused/`.mrs` manifests in acceptance.

## v5.4.39 (2026-07-09)

- MRS-PARTIAL: fully rechecked remaining `YamlRule` / `TextRule` inputs and migrated every convertible part. The `.mrs` manifest recorded converted=267, split=39, partial=30, existing_mrs=35, retained=20, failed=0.
- MIHOMO-MRS: Mihomo artifacts aligned at 474 providers / 931 rules: 424 providers used `.mrs`, 30 used repository residual classical YAML and 20 confirmed wholly unconvertible providers retained their original formats.
- SCKI-SUPPLEMENTAL: domain/ipcidr-compatible `scki-*` supplemental rules migrated to `.mrs`; two `PROCESS-NAME` sets remained platform exceptions.
- DERIVED: regenerated Egern with 927 main rules and 484 rule_sets; the SingBox generator traced `scki-*` sources through the `.mrs` manifest and expanded them into native route rules.
- VERIFY: `.mrs` maps became a compact generated layer in JS, while static YAML wrote final set URLs directly. Contracts checked partial/residual file counts and references.

## v5.4.38 (2026-07-09)

- SCKI-SUPPLEMENTAL: added public `rulesets/supplemental/` sets, organizing scattered advertising false-positive, Douyin Web, RustDesk, Google Workspace and download/update domain/IP/process entries into set references.
- MIHOMO-MRS: supporting products (Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart, FlClash, Stash) migrated upstream sources: 35 reused upstream `.mrs`, 255 pure domain/ipcidr providers became repository `.mrs`, 38 mixed providers split into paired domain/ipcidr `.mrs`, and 48 containing unsupported GEOIP/port/process types retained original formats.
- EGERN: promoted `独立内核系/Egern/` from Preview to production synchronization. CMFA generated 22 `smart` regional groups, 33 business groups, 882 native main rules and 439 top-level `rule_set`s. Egern did not consume Mihomo `.mrs` directly; it mapped to generated native YAML sets.
- SYNC: aligned metadata/artifacts for Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart, FlClash, Stash, Egern, Shadowrocket, Surge, Loon, Quantumult X, SingBox, v2rayN, Passwall and Passwall2 at v5.4.38.
- VERIFY: contracts checked `scki-*` references, the `.mrs` manifest and production Egern YAML structure; JS artifacts had 55 groups, 884 rules and 429 providers.

## v5.4.37-stash.1 (2026-07-07)

- FEAT#173-STASH: added a Stash directory containing CMFA-derived `独立内核系/Stash/Stash.yaml`, usage instructions, CHANGELOG and Stash Wiki field references.
- TOOLING: added `tools/generate-stash-from-cmfa.js` and included Stash YAML in `validate-artifact-contracts.js` and CI path triggers.
- COMPAT: retained 22 regional groups, 33 business groups, 376 rule-providers and rule order; removed Mihomo extension fields and provider download-proxy fields unconfirmed by Stash Wiki.

## v5.4.37 (2026-06-29)

- DNS-POLICY#170: completed Mihomo `nameserver-policy` bindings for `geosite:cn` and `geosite:geolocation-!cn`, assigning CN domains to CN DoH and non-CN domains to Cloudflare/Google DoH to reduce exposure from first using CN recursion and then fallback.
- SYNC: synchronized Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart and FlClash; OpenClash reference-snapshot metadata moved to v5.4.37.
- DOCS: updated the root DNS diagram and Clash Party / FlClash manual DNS examples for DoH-over-IP bootstrap, hosts pre-resolution, geosite nameserver-policy and Sniffer skip lists; removed stale Clash Party business-group/rule counts.
- VERIFY: `validate-js-overwrites.js` and `validate-artifact-contracts.js` gained geosite DNS-policy assertions covering JS output, CMFA YAML and OpenClash heredocs.
- SCOPE: Shadowrocket / Surge / Loon / Quantumult X / SingBox / v2rayN / Passwall / Passwall2 lacked an equivalent Mihomo `nameserver-policy` surface and were unchanged; PR descriptions were required to list non-applicability reasons individually.

## v5.4.36 (2026-06-29)

- CLEAN#171-DIRECT: removed 22 individually confirmed redundant inline rules: 2 covered by earlier local entries (`video.unext.jp` / `dl.delivery.mp.microsoft.com`) + 20 covered by earlier same-policy remote providers.
- CONFIRM: the 20 removable candidates covered Stripe, Outlook mail, Notion/Atlassian collaboration, UK/EU streaming, Yandex/Python and Mozilla/Ubuntu; covering same-policy providers were `stripe`, `mail`, `notion` / `atlassian`, `all4` / `my5` / `skygo`, `yandex` / `python` / `developer`, `mozilla` / `ubuntu`.
- KEEP: retained 12 candidates (7 AI, 3 Binance, 2 Microsoft login) because different-policy `.mrs` sets preceded the same-target proof, preventing proof of strictly unchanged behavior.
- SYNC: synchronized Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart, Shadowrocket, Surge, Loon, Quantumult X, SingBox and FlClash; Passwall / Passwall2 removed flattened `channel4.com` / `sky.com`; v2rayN updated metadata only.

## v5.4.35 (2026-06-28)

- CLEAN#170-UPSTREAM: removed 8 redundant upstream sets still 100% covered by earlier same-target rules after live recheck: `marketing`, `acc-vf-paypal`, `encoretvb`, `findmy`, `wildrift`, `acfun`, `acc-fl-douyin`, `acc-fl-xiaohongshu`.
- CLEAN#170-DIRECT: removed three later inline rules already covered by the earlier same-target Douyin CN-streaming guard: `douyin.com`, `douyinpic.com`, `douyinvod.com`.
- SYNC: synchronized Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart, Shadowrocket, Surge, Loon, Quantumult X, SingBox, v2rayN, Passwall, Passwall2 and FlClash; regenerated SingBox Full through its generator.
- SCOPE: retained `privacy` because `IP-CIDR,0.0.0.1/32` lacked earlier coverage. Passwall/Passwall2 retained flattened static `domain:encoretvb.com`, updating baseline metadata only.
- VERIFY: total Mihomo providers 384 → 376; SR/Surge/Loon remote rules 288 → 283; QX `filter_remote` 285 → 280.

## v5.4.34 (2026-06-28)

- FIX#169-AMAP: added leading AMap-specific CN rules, routing core hosts such as `webapi.amap.com` to `🏠 国内网站` before `geolocation-!cn` / international fallback.
- SYNC: synchronized Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart, Shadowrocket, Surge, Loon, Quantumult X, SingBox, v2rayN, Passwall, Passwall2 and FlClash; regenerated SingBox Full through its generator.
- VERIFY: added AMap/GaoDe first-match assertions confirming advertising/threat rules stayed earlier and AMap CN rules preceded the foreign tail.

## v5.4.33 (2026-06-27)

- FEAT#169-AI-CODING: integrated `coding` from `VPSDance/ai-proxy-rules`, covering Codex / Claude Code / Cursor / Zed / Windsurf / Replit / Sourcegraph / Amazon Q / Augment and other AI coding tools.
- SYNC: synchronized Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart, Shadowrocket, Surge, Loon, Quantumult X, SingBox, v2rayN, Passwall, Passwall2 and FlClash; regenerated SingBox Full through its generator.
- SCOPE: no new business group; these remained `🤖 AI 服务`. Because VPSDance lacked `.srs`, Passwall / Passwall2 used manual domain fallbacks rather than `rule-set:remote`.

## v5.4.32 (2026-06-25)

- FIX#168-CN-GAME: placed CN-game direct rules before broad HoYoverse / Game / category-games international-game rules to prevent earlier proxy matches.
- SYNC: synchronized Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart, Shadowrocket, Surge, Loon, Quantumult X, SingBox, v2rayN, Passwall, Passwall2 and FlClash. Passwall/v2rayN completed CN-game domains for miHoYo/NetEase/WeGame and others.
- VERIFY: added CN-game precedence assertions covering `yuanshen.com` / `mihoyo.com` before broad HoYoverse, Game and category-games rules.

## v5.4.31 (2026-06-20)

- FIX#167-DOUYIN: moved Douyin Web / `zjcdn.com` video CDN into an earlier `📺 国内流媒体` guard to avoid TikTok, advertising or international fallback matching first.
- SYNC: synchronized Clash Party Smart/Normal, CMFA, OpenClash Normal/Smart, Shadowrocket, Surge, Loon, Quantumult X, SingBox, v2rayN, Passwall, Passwall2 and FlClash; regenerated SingBox Full through its generator.
- VERIFY: added Douyin Web guard regressions for first-match paths such as `www.douyin.com`, `v5-dy-o.zjcdn.com` and `v5-dy-ov-experiment.zjcdn.com`.

## v5.4.30 (2026-06-17)

- FEAT#166-GOOGLE: added `🔍 Google 服务` before `🔧 工具与服务`, separating Google base services, Scholar, Google IP and Google QUIC from tools.
- SYNC: business groups 32 → 33, total groups 54 → 55; SingBox selector/urltest count was 54; Passwall/Passwall2 flattened shunt rules became 33.
- SCOPE: existing dedicated assignments for YouTube, Gemini/NotebookLM, Gmail, Google Voice, Meet, FCM and downloads/updates remained unchanged.

## v5.4.29 (2026-06-10)

- PERF#165-LATENCY: standardized regional automatic testing at 300s across clients, reducing high-frequency probing load on subscription providers and low-end devices.
- SYNC: Clash Party Smart `120s -> 300s`; Mihomo/url-test family, four iOS clients and OpenClash `180s -> 300s`; SingBox urltest `3m -> 5m`; CMFA proxy-provider health-check retained/confirmed 300s.
- N/A: v2rayN Xray, Passwall and Passwall2 had no automatic regional-testing fields and only aligned metadata to v5.4.29.
- VERIFY: added 300s interval contracts to prevent regression to 120/180s.

## v5.4.28 (2026-06-07)

- ★ CLEAN#165 P2: removed inline domains already covered by upstream same-policy sets across products (baseline -38 lines, 6 segments):
  - **Hong Kong streaming** (4): mytvsuper.com/nowe.com/rthk.hk/cabletv.com.hk
  - **Taiwan streaming** (5): litv.tv/friday.tw/linetv.tw/hamivideo.hinet.net
  - **Japan/Korea streaming** (6): tver.jp/dmm.com/dmm.co.jp/nicovideo.jp/nicovideo.me/dmc.nico
  - **European streaming** (3): itv.com/itvstatic.com/britbox.com
  - **Other international streaming** (6): wetv.vip/wetvinfo.com/viki.com/viki.io/mewatch.sg/discoveryplus.com
  - **International games** (12): ubisoft.com/ubi.com/riotgames.com/leagueoflegends.com/valorant.com/rockstargames.com/gog.com/gogalaxy.com/supercell.com/garena.com/hoyoverse.com/hoyolab.com
- **Cross-product synchronization**: Clash Party / FlClash / CMFA / OpenClash Normal+Smart / Shadowrocket / Surge / Loon / Quantumult X removed these together. SingBox required generator changes and was exempt in this batch; v2rayN had no such redundancy; Passwall/Passwall2 used different syntax and were not applicable.
- See `Mihomo内核系/Clash Party/CHANGELOG.md`.

## v5.4.27 (2026-06-07)

- CLEAN#165: downloaded 348 text-parseable upstream sets (`.mrs` binaries counted only as coverage sources, not deletion evidence), parsed 244,417 upstream rules and found 365 inline domain/IP overlaps.
- Removed only entries whose first match after deletion remained a same-policy upstream set: 7 inline domains across Clash/Mihomo (Claude/PayPal/HBO/Hulu/Xbox coverage) + 2 HBO/Max local `geosite:hbo` fallbacks in Passwall/Passwall2.
- SYNC: Clash Party(Smart+Normal) / CMFA / OpenClash(Normal+Smart) / Shadowrocket / Surge / Loon / Quantumult X / FlClash removed them together. Regenerated SingBox Full; v2rayN Xray had no candidates in this batch and updated metadata only.

## v5.4.26 (2026-06-07)

- FIX#164: szkane `AiDomain.list`'s `DOMAIN-KEYWORD,copilot` incorrectly captured Tencent WorkBuddy `copilot.tencent.com` into `🤖 AI 服务`, whose proxy path caused conversation errors. Added `copilot.tencent.com → 🏠 国内网站` before all AI sets. See each client CHANGELOG.
- SYNC: Clash Party(Smart+Normal) / CMFA / OpenClash(Normal+Smart) / Shadowrocket / Surge / Loon / Quantumult X / FlClash gained the leading rule and bumped to `v5.4.26-*`. SingBox / v2rayN / Passwall / Passwall2 were verified unaffected (their geosite paths lacked the copilot keyword and reached direct `geosite:cn`), updating versions only.
- VERIFY: `tools/validate-js-overwrites.js` gained a FIX#164 regression guard.

## v5.4.25-review.1 (2026-06-05)

- REVIEW: repository-wide review fixed unreachable SingBox QUIC rules, business-group order drift, QX local rules misplaced in `[filter_remote]`, fixed-`/tmp` OpenClash temporary-file risks, PROCESS-NAME validation blind spots and CI gaps.
- SYNC: incremented platform suffixes and completed CHANGELOGs for CMFA / OpenClash / QX / SingBox / Passwall / Passwall2; regenerated SingBox Full.
- VERIFY: extended contracts for SingBox business-group order, unconditional FINAL, required fake-ip-filter entries, QX section syntax and PROCESS-NAME CI checks.

## v5.4.25 (2026-06-04)

- FIX: repaired CMFA's top-level `proxy-groups` YAML structure and added Ruby YAML parsing to prevent silent import/generation failures.
- SYNC: aligned SR / Surge / Loon / QX / SingBox / v2rayN / Passwall / Passwall2 metadata with Clash Party v5.4.25.
- FIX: replaced invalid `geosite:kakaotalk` with `geosite:kakao` + explicit Kakao-domain fallbacks in active Passwall rules, making the apply script default to `--replace` to prevent duplicate appends.
- HARDEN: restricted `/ai-help` write-triggering actors and validated `AI_PATCH` path boundaries; QX docs removed the nonexistent `srk_to_qx.py` generation claim.
- VERIFY: extended `tools/validate-artifact-contracts.js` to cover CMFA parsing, SingBox generator metadata and Passwall/Passwall2 rule-source consistency.

## v5.4.24 (2026-06-03)

- CLEAN: removed 21 redundant rules + 3 unreferenced rule-providers across products (deep review comparing each entry with original upstream files).
- Removed duplicate DOMAIN-SUFFIX + GEOIP entries for Binance/Google subdomains/ProtonMail/music/social/streaming.
- Shortened the root README and recorded CHANGELOG conventions in CLAUDE.md / AGENTS.md.
- Synchronized all 14 files, including FlClash.

## v5.4.23 (2026-06-02)

- FIX#161: Add zhimg.com / zhihu.co to the China Websites direct-routing group (Zhihu image CDN and short links were not covered by geosite:cn).
- FIX#162: Repair invalid remote rule URLs for SR/Independent-family/Surge/Loon/QX (HaGeZi TIF 403 / missing RemoteDesktop / renamed BiliIntl path).
- Synchronize all 12 artifacts.

## v5.4.22 (2026-05-31)

- Add GeTui push SDK domains getui.com / getui.net / gepush.com to the direct-routing allowlist to prevent advertising/privacy lists from breaking app notifications.
- Adopt Proxy-override #1 granular QUIC handling: AND-rule allowlist exemptions for YouTube/Google/MS/Apple; REJECT other non-CN QUIC traffic.
- Add QUIC AND rules to CMFA, OpenClash and FlClash for the first time; extend QUIC conversion in the SingBox generator.
- Change the fallback criterion from GEOIP,CN to GEOSITE,cn for more reliable matching with fake-ip.
- Add the accompanying sniffer configuration (QUIC/443 SNI sniffing + force-dns-mapping).
- Mark the four iOS clients N/A: block-quic/disable-udp-ports do not support AND/NOT allowlist exemptions.

## v5.4.21 (2026-05-31)

- Adopt Proxy-override #4 DoH-over-IP bootstrap: replace plaintext-only default-nameserver IPs with DoH-over-IP plus one plaintext fallback.
- The original record described this as eliminating bootstrap-stage DNS leaks using Alibaba, Google and Cloudflare DoH-over-IP; this historical claim is not a new verification or guarantee.

## v5.4.20 (2026-05-30)

- Adopt Proxy-override #6 information-node keywords: add the literal Chinese matches `免费/试用/应急` and English Sign/Login/Register/Help/FAQ to isInfoNode (use \b word boundaries to avoid matching Signal).
- Regression coverage: add tools/test-info-node-filter.js for consistency across 6 Mihomo artifacts and extend the validate-js-overwrites.js fixture.

## v5.4.19 (2026-05-30)

- Adopt three low-risk changes from Proxy-override batch A:
  - #2: Prioritize direct routing for China-region SDK/CDN domains: allowlist jpush/umeng and move baomitu/bootcss/staticfile/upaiyun ahead of the China Websites section.
  - #3: Add 10 fake-ip-filter entries for remote access (todesk/oray/sunlogin/teamviewer/anydesk), gaming (battlenet) and Bilibili P2P (mcdn.bilivideo.cn).
  - #5: Set direct-nameserver-follow-policy: true so direct-egress domain resolution follows nameserver-policy.
- Coordinate artifacts: #2 covers all 14 artifacts; #3/#5 apply only to the 6 Mihomo-family artifacts.
- Skip the unusable v5.4.18 version and align all artifacts at v5.4.19.

## v5.4.17 (2026-05-26)

- FIX#DNS-SPLIT-BOOTSTRAP: Fix default-nameserver to IP-only bootstrap and use DoH for all other resolvers.
- Fix nameserver/direct-nameserver to China-region DoH and proxy-server-nameserver/fallback to DoH outside that region.
- Add prefer-h3: false / respect-rules: true / cache-algorithm: arc to the mainline.
- OpenClash FIX#KR-WB: Add word boundaries around bare KR in Ruby REGIONS; FIX#HOSTS-ALIGN: Correct use-hosts to true.
- Fix redundant SingBox DNS configuration and deduplicate rule_set.

## v5.4.16 (2026-05-22 / 2026-05-20)

- FEAT#GAME-ACCEL: Add 16 PROCESS-NAME -> DIRECT allowlist rules for game accelerators (UU/Xiaohei/Xunyou/Leishen/NNer).
- FIX#149-P0: Place paddle.com ahead in Financial Payments to prevent anti-AD from incorrectly blocking analytics.paddle.com.
- Surge FIX#SURGE-PORT-RULE: Change DST-PORT to DEST-PORT, the official Surge syntax.

## v5.4.15 (2026-05-20)

- DOC#GEOSITE-LEDGER: Add the coverage ledger docs/GEOSITE_COVERAGE_LEDGER.md.
- REFACTOR#AD-FP-MODULE: Promote advertising false-positive exceptions to AD_FALSE_POSITIVE_ALLOWLIST and inject them consistently at the start of injectRules().

## v5.4.14 (2026-05-20)

- FIX#CF-R2-P0: Prioritize cloudflarestorage.com in Foreign Websites to prevent Sukka phishing rules from routing Cloudflare R2 storage domains to ad blocking.

## v5.4.13 (2026-05-19)

- FIX#STUN-REALIP: Use real IP responses and direct routing on standard ports for STUN/TURN NAT discovery.
- Extend fake-ip-filter with stun1-4.l.google.com, STUN/TURN wildcards and global.turn.twilio.com.
- Add DST-PORT entries for 5349 / 19302 / 19305 / 19307.

## v5.4.12 (2026-05-12)

- FIX#RD-REALIP: Add RustDesk domains to fake-ip-filter for real IP responses, avoiding rendezvous/relay hole-punch failures under TUN/fake-ip.
- Loon FIX#LOON-REMOTE-RULE: Restore 288 remote rule-set URLs to the [Remote Rule] section.

## v5.4.11 (2026-05-12)

- FIX#RD-PROC: Route RustDesk desktop processes consistently through Meetings and Collaboration rather than the local-tools direct-routing allowlist.
- FIX#DNS-BOOTSTRAP: Use IP-first DNS bootstrap to avoid deadlock when DoH domains cannot resolve under TUN/fake-ip.

## v5.4.9 (2026-05-11)

- FEAT#LOCAL-TOOLS: Add a PROCESS-NAME -> DIRECT allowlist for local desktop tools.
- Cover Oray/Sunlogin/AweSun/AnyDesk/ToDesk/RustDesk/TeamViewer/ZeroTier/Tailscale/frpc/frps/ngrok/natapp/cloudflared/Navicat.
- Add docs/process-name-compatibility.md and tools/validate-process-name-direct.js.

## v5.4.8 (2026-05-09)

- ORDER#RULE-TAIL: Reorder middle and late business-rule matching without changing the UI proxy-group order.
- Move China Media from before TikTok to before China Websites to avoid prematurely matching shared ByteDance domains.

## v5.4.7 (2026-05-09)

- FEAT#TikTok: Add a dedicated `🎵 TikTok` select group, separate from Social Media, bringing business groups to 32.
- FIX#HK: Extend Hong Kong classification by adding the literal keyword `港` to REGION_DB kw, covering IEPL/IPLC cross-border node names such as `广港` and `深港`.

## v5.4.6 (2026-05-08)

- FEAT#145: Route the WeChat CDN cdn.weixin.qq.com directly across all 14 artifacts.

## v5.4.5 (2026-05-07)

- Pin Global Nodes first and synchronize group order across products.

## v5.4.3 (2026-05-06)

- Add \bhome\b for residential-node detection: some names contain only Home, which the previous home[-_ ]?(ip|broadband) pattern did not match.

## v5.4.2 (2026-05-05)

- FIX#41-P0: Add a DIRECT allowlist for Xiaomi core services to correct miuiprivacy/advertisingmitv false positives on authentication/security domains (11 rules before ad blocking).

## v5.4.1-normal.2 (2026-05-05)

- FIX#FlClash-Review-P0: Fix classification-bucket initialization regression in the standard Mihomo JS runtime (HK/TW/CN/JP/KR/SG/US/EU/AM/AF/OTHER/ALL buckets).

## v5.4.0 (2026-05-05)

- FEAT#SG: Add separate Singapore node and residential groups, with configuration identifiers `🇸🇬 狮城节点` and `🏡 狮城家宽`.
- Split Singapore from Asia-Pacific into its own region (REGION_ORDER: GLOBAL/HK/TW/SG/JPKR/APAC/...).
- Increase regional groups from 18 to 20 (10 all-node + 10 residential groups), and total groups from 49 to 51.
- Synchronize all 12 artifacts.

## v5.3.2 (2026-04-28)

- Force all WeChat/QQ process variants to DIRECT (Weixin.exe / WeChatAppEx.exe / QQ.exe / WeChat.exe).

## v5.3.1 (2026-04-28)

- Force Weixin.exe to DIRECT, bypassing the proxy for that WeChat process.

## v5.3.0 (2026-04-26)

- ★ REFACTOR#2: Restructure streaming groups from region-based to platform-based grouping (7 -> 13 streaming groups).
- Split out 5 major platforms into separate groups: Netflix / Disney+ / HBO/Max / Hulu / Prime Video.
- Split out 2 global-platform groups: YouTube / Music Streaming.
- Retain 4 region-restricted streaming groups: Hong Kong / Taiwan / Japan and Korea / Europe.
- Remove US Streaming and Southeast Asia Streaming; add the Other Foreign Streaming fallback (`🌐 其他国外流媒体`).
- Increase streaming groups from 7 to 13, business groups from 25 to 31, and total groups from 43 to 49.
- Coordinate all versions: all 10 artifacts + 11 subdirectory READMEs + 14 CHANGELOG files.

## v5.2.11 (2026-04-26)

- ★ REFACTOR#1: Consolidate business groups from 28 to 25 to reduce configuration complexity.
- Merge Search Engines and Developer Services into Tools and Services; merge Email Services and Cloud/CDN into Foreign Websites.
- Change Download Updates from DIRECT-first to proxy-first; retain a separate BT/PT Tracker group.
- Coordinate all versions.

## v5.2.10 (2026-04-25)

- FIX#39: Move DoH endpoints dns.google / cloudflare-dns.com from Cloud/CDN to Restricted Websites to avoid DoH failures when the CDN group is set to direct routing.
- Apply equivalent changes across artifacts; mark v2rayN/Dual-core/Passwall/Passwall2 as platform exceptions.

## v5.2.9 (2026-04-25)

- Full code review: fix 3 P0/P1 baseline bugs and equivalent cross-artifact issues.
  - P0 FIX#30: Repair broken hard-coded constant references in PROCESS-NAME rules.
  - P1 FIX#31: Add missing IN/IND to the APAC_OTHER iso list, fixing classification of India nodes.
  - P1 FIX#32: Resolve contradictory jsdelivr rule comments and code.
  - iOS equivalents FIX#33~#36: Repair bare US/PL/SE substring cross-matches in SR/Independent-family/Surge/Loon/QX, the nowtv typo and the date.
  - CMFA FIX#37: Complete nameserver-policy.
  - Passwall2 FIX#38：geosite:kakaotalk -> geosite:kakao

## v5.2.8 (2026-04-23)

- FIX#28-P0: Add HK/TW/JP/KR substrings to CMFA/OpenClash Asia-Pacific node filters, fixing equivalent bugs.
- Expand OpenClash Ruby GROUP_MAP and remove the break from the classification loop.

## v5.2.7 (2026-04-23)

- FIX#27-P1: Eliminate parse warnings when Mihomo loads 3 classical rule-providers.
- Create mirrors/ with cleaned CiciAi.list / UK.list / Grok.yaml copies, removing only problematic lines.
- Switch URLs in 4 Mihomo-family artifacts to this repository's jsdelivr mirrors.

## v5.2.6 (2026-04-22)

- FIX#24-P0: Add ISO alpha-3 country codes TWN/JPN/KOR/SGP to fix node-name classification failures.
- FIX#25-P0: Consistently avoid creating Smart groups for empty regions, preventing HK/all-node entries from contaminating Taiwan and Japan/Korea groups.
- FIX#26-P0: Make cleanupSubscription completely clear subscription-native proxy-groups.
- Coordinated maintenance change: this historical PR also revised CLAUDE.md/AGENTS.md to require cross-artifact audits for equivalent bugs.

## v5.2.5 (2026-04-20)

- FIX#23-P1: Remove acc-geositecn and acc-china rule-providers as exact duplicates of geosite:cn, saving approximately 5 MB of memory.

## v5.2.4 (2026-04-20)

- FIX#22-P0: Fix the Snapchat rule-provider download 403: the upstream meta-rules-dat filename is snap.mrs, not snapchat.mrs.

## v5.2.3 (2026-04-20)

- FIX#21-P1: Replace bm7 BBC/Snap sources with MetaCubeX geosite providers to eliminate USER-AGENT parse warnings.
- Initial Loon / Surge / Quantumult X / v2rayN / Passwall2 artifacts.

## v5.2.2 (2026-04-13)

- FIX#20-P2: Move PI.ai (inflection.ai/pi.ai) from AI Services to Restricted Websites, recording GFW blocking as the reason.
- Initial Shadowrocket / FlClash artifacts and OpenClash Full artifact.

## v5.2.1 (2026-04-01 ~ 04-09)

- FIX#17-P0: Route jsdelivr CDN directly and move RP_PROXY from Cloud/CDN to Restricted Websites, fixing a DNS circular dependency associated with 4,931 failures in one day.
- FIX#18-P1: Remove the defunct ckrvxr source that persistently returned 404.
- FIX#19-P1: Move DST-PORT,7680,REJECT before GEOIP,private to correct rule order.
- FIX#20-P2: Add GSCService.exe to TUN exclude-process.

## v5.1.9 (2026-03)

- CLEAN#1-P1: Remove approximately 16 dead rules left by the broad-match shield from FIX#14.
- CFG#1-P2: Remove geo-update-interval and the geosite CDN URL from the override, leaving them under user UI control.

## v5.1.8 (2026-03)

- FIX#11-P0: Prevent the broad szkane-ai rule from absorbing dns.google into AI Services by placing a DOMAIN rule for CLOUD_CDN first.
- FIX#14-P0: Shield Google subservices from the broad szkane-ai rule absorbing them into AI Services: email, IM, meetings, downloads, search and streaming.
- PERF#2-P0: Mitigate fastly.jsdelivr.net EOF storms with a 10s -> 15s interval, random jitter and a mixed-CDN strategy.
- FIX#12-P1: Fix DNS resolution failure for GSCService.exe -> ip.cip.cc.
- FIX#13-P2: Correct acc-copilot falsely matching Microsoft Delivery Optimization telemetry domains.
- PERF#4-P2: Stagger geosite.dat CDN use and change geo-update-interval from 24h to 72h.

## v5.1.7 (2026-03)

- PERF#1-P1: Upgrade 3 domain-behavior providers to binary .mrs format: anti-ad / loyalsoldier-gfw / loyalsoldier-greatfire.
- FIX#10-P0: Correct both the CDN and filename in the hagezi-tif URL.

## v5.1.6 (2026-03)

- FEAT#2-P0: Add Hagezi Threat Intelligence Feeds for malware/cryptojacking/C2/scam/spam.

## v5.1.5 (2026-03)

- REFACTOR#1-P1: Remove the separate Indonesia Local proxy group (`🇮🇩 印尼本地`), reducing business policy groups from 29 to 28.
- Split Indonesian banking/e-commerce/transport domains between Financial Payments and Foreign Websites; route GEOIP,ID to Foreign Websites.

## v5.1.4 (2026-03)

- FEAT#1-P1: Add the Restricted Websites GFW proxy group (`🚫 受限网站`) with 4 sources: Loyalsoldier gfw/greatfire + GEOSITE,gfw + szkane ProxyGFWlist.

## v5.1.3 (2026-03)

- FIX#7-P1: Narrow broad Zoho domain matching to specific mail.zoho.* subdomains.
- FIX#8-P2: Move international Kwai from China Media to Southeast Asia Streaming; the historical rationale was that the international app needed proxy routing.
- FIX#9-P2: Move ehgallery from US Streaming to Foreign Websites because it is not a streaming service.

## v5.1.2 (2026-03)

- FIX#1-P0: Correct Asia_China GeoRouting from Foreign Websites to China Websites, fixing unintended proxy routing of .cn domains and China-region IP ranges.
- FIX#2-P1: Move BilibiliHMT from China Media to Hong Kong Streaming; the historical rationale was proxy routing for access to the Hong Kong/Macao/Taiwan service.
- FIX#3-P1: Add missing rule references for 5 orphan providers.
- FIX#4~#6: Correct HomeIP US/JP assignments and Aqara Global assignment; remove 3 DNS providers.

## v5.1 (2026-02 ~ 2026-03)

- Integrate Ckrvxr AntiPCDN, SukkaW reject_phishing and szkane crypto-exchanges.
- Integrate all 35 Accademia rule directories and the full szkane rule collection.
- Switch geox-url to the enhanced Loyalsoldier MMDB, including cloudflare/telegram/netflix IP ranges.
- Add precise GEOIP tag routing for geoip:cloudflare/telegram/netflix.
- Standardize all external rule URLs on the fastly.jsdelivr.net CDN.

## v5.0 (2026-01 ~ 2026-02)

- ★ Expand rule-providers from 72 to 326 (+254 blackmatrix7 rule sets).
- Record 100% blackmatrix7 service coverage, excluding deleted, China-region fallback, aggregate, duplicate, discontinued and test rules.
- Reduce the refresh interval from 25s to 10s, with a cold-start window of approximately 54 minutes.
- Add 13 ad-blocking/privacy-protection providers.
- Add providers for China Media (42), US Streaming (22), Foreign Websites (30), Download Updates (15), Cloud/CDN (15), Apple Services (13), Developer Services (13), Social Media (10), Foreign Games (10), Meetings and Collaboration (8), Regional Streaming (7), Search Engines (6) and Instant Messaging (6).

## v4.5.8 (2025-12)

- P0 fixes: Place AWS domains before RULE-SET,amazon and Google download domains before RULE-SET,google.
- P0 fix: Narrow live.com matching from DOMAIN-SUFFIX to DOMAIN,mail.live.com.
- P1 fixes: Split naver.com into streaming subdomains and remove approximately 10 redundant dead rules within the same sections.
- P2 fixes: Use a deterministic hash for TLS fingerprints and correct Taiwan node emoji.

---

> For earlier versions (v4.5.7 and before), see `Mihomo内核系/Clash Party/CHANGELOG.md`.
