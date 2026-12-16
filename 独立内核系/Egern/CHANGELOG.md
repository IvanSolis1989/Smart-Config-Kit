<picture>
  <source media="(max-width: 600px)" srcset="../../docs/assets/readme/page-changelog-mobile.svg">
  <img src="../../docs/assets/readme/page-changelog.svg" alt="Egern changelog" width="100%">
</picture>

<a id="egern--变更日志"></a>

# Egern — Changelog

[![Documentation](../../docs/assets/readme/nav-docs.svg)](../../docs/README.md) [Project home](../../README.en.md) · [Repository documentation](../../docs/README.md)

## v6.0.36-egern.30 (2026-12-16)
- ★ WECHAT-PROCESS：从 `rulesets/supplemental/clash/local-process-direct.list` 移除 Windows `Weixin.exe` / `WeChatAppEx.exe` / `WeChat.exe` 的三条强制 DIRECT 进程规则；微信流量现在按普通规则匹配（保留早期精确 DIRECT 例外、广告守卫，然后进入 `🏠 国内网站`、`📺 国内流媒体`、`📥 下载更新`、`🌐 国外网站` 等业务组），可由分组选择或本地覆写控制出口。
- ★ TESTS/DOCS：更新 Issue #187 微信下载回归与 Clash Party Q9 / DNS 验证指南，记录微信进程不再强制直连；其余进程规则、55 组契约、分段 ID 与融合 provider/规则数不变。
- 研究依据见 [分流复审](../../docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.35-egern.29 (2026-12-15)
- ★ COMFORT：Mihomo JS 覆写脚本（Clash Party Smart/Normal、FlClash）新增仓库自有的 59 个策略组 SVG 图标元数据；为 55 个固定组及自定义/链式组写入 `icon`，CMFA / Concord / OpenClash 同步图标元数据，Stash 保持无 `icon` 以符合其文档边界。
- ★ BETTBOX：三份桌面 JS 暴露 Bettbox 兼容声明（`Compatible_With_Bettbox` / `ruleOptionsEnable` / `serviceConfigs`），首 2000 字符可识别；支持本地选项开关与 24 个可选业务组开关，业务组关闭时按既有 business profile 规则移除组并将规则重定向到国内/国外基础组，固定 55 组与 MATCH 契约保持默认不变。
- ★ CUSTOM+IP：新增 `SCKI_CUSTOM_PROXIES` 自定义节点与 `SCKI_CHAIN_PROXY` 链式代理（重名自动 `自建-` 前缀，链式中转组与自建节点组按需生成）；新增 `nodeIpVersionPolicy` / `SCKI_NODE_IP_VERSION_POLICY` IPv4/IPv6 优先选项，仅作用于订阅节点。
- ★ DNS：`tools/runtime/subscription-adapter-profiles.json` 新增受控 `enhanced` 订阅 Node-DNS profile（默认仍为 `adaptive`）；显式启用时在既有上限内增加活动节点 hosts 投影与源 `nameserver` 私有 DNS 回退，JS/Ruby 运行时与 OpenClash shell 同步支持。
- ★ TESTS：新增 `tools/tests/mihomo-compat-features.test.js`、增强 `node-dns-hosts-only` JS/Ruby parity、配置表单/离线选项与 CLI 测试；更新 artifact contracts 的 JS 运行时字段检查。
- 研究依据见 [路由复审](../../docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.34-egern.28 (2026-12-15)
- CORPUS-AUDIT: `advertising` drops the whole-domain `wixsite.com` keyword so the Wix provider owns free Wix subdomains; CN-site guard adds Baidu Qianfan `qianfan.baidubce.com` and EZVIZ/Hikvision cloud (`ezviz7.com`, `hicloudcam.com`, `ezvizlife.com`); local-direct adds Volcengine Ark/Kimi hosts (HyperADRules #24), HTTPDNS `dnsapi12.com`/`okx-httpdns.com` and `market.xiaomi.com`; intl-site guard fixes `gandi.net`.
- COMPILER-REVIEW: `entryWitnesses` now generates valid positive/negative hosts for trailing-dot and hyphenated `DOMAIN-KEYWORD` values; sing-box generator uses `splitTopLevel` for rule parsing; Stash generator scopes `Subscribe` field extraction to the named provider; typed DOMAIN/DOMAIN-SUFFIX entries strip trailing dots before suffix-drop comparisons; non-empty ipcidr MRS providers are asserted in tests.
- DOCS: synced latest client records found by the official sweep: meow-rs v0.31.3, Loon 3.5.4, Quantumult X 1.9.1 (`reflected_routes` removed), OpenClash dev 0.48.022, Stash 5.1.0 stable/5.2.0 beta, sing-box MT 1.14.12; research and REFERENCE notes updated.
- RESEARCH: added uncovered-repository and community sweeps (HyperADRules, SukkaW/Surge, Perfect-Rules, powerfullz, AI/Apple lists, etc.) and code-review/corpus-audit evidence to the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.33-egern.27 (2026-12-15)
- AI/APPLE-GUARD: reviewed SukkaW/Surge AI and Apple lists plus ma-wenqian/ai-proxy-rules; AI supplement adds `g.ai`, `openart.ai`, `groq.com`, `jasper.ai` and `livekit.cloud`, adfp-ai pins `geller-pa.googleapis.com` (registered as `v6033-geller-pa`), and the Tools `developer` provider drops Apple CloudKit/MapKit/push duplicate hosts so Apple policy wins.
- CARRIER-PORTAL-DIRECT: `id6.me`, `cmpassport.com`, `open.e.189.cn`, `mdn.open.wo.cn`, `opencloud.wostore.cn`, `wosms.cn`, `10099.com.cn` and `wo.com.cn` are now DIRECT before ad feeds (they were already in fake-ip-filter for real DNS).
- FAKEIP-REALIP: added `time-ios.apple.com`, `+.srv.nintendo.net`, `xbox.*.microsoft.com`, `teredo.*.*` and `teredo.*.*.*` to fake-ip-filter for NTP/Xbox/Nintendo/Teredo real DNS (SukkaW/Surge always-realip, ShellCrash/Lanlan lists).
- RESEARCH: checked new high-star repositories (SukkaW/Surge, n0de-sudo/Perfect-Rules, powerfullz/override-rules, Lanlan13-14/Rules, ma-wenqian/ai-proxy-rules, Repcz/EgernRules, luestr/ShuntRules, REIJI007 adblock, surgio, SagerNet sing-geosite/geoip, Loyalsoldier/surge-rules and others) and refreshed client/REFERENCE notes for the 2026-12-15 stable set; evidence is recorded in the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.32-egern.26 (2026-12-15)
- TLD-GUARD: remove `DOMAIN-SUFFIX,uk`/`co.uk` from `mirrors/UK.list` and route generic `.uk`/`.ms` hosts to the international fallback; UK sites no longer fall into `🇪🇺 欧洲流媒体` and Montserrat `.ms` no longer falls into `🏠 国内网站`, while BBC/ITV/Sky Go and Microsoft/Google shortlinks still match earlier providers.
- KEYWORD-ROOT-FIX: `canonicalizeEntry` and the ordered-semantics analyzer now preserve trailing dots in `DOMAIN-KEYWORD` (`analytics.` no longer widens to `analytics`); `szkane-ai`/`vpsdance-ai-coding` drop `datadoghq`/`datadog`/`gmail`/`antigravity` and keep Claude asset suffixes, `szkane-developer` drops `registry`, `advertising` drops `pancakeswap`, `skygo` replaces its keyword with `skygo.com`/`sky.de`/`sky.it`, and Tools guard pins Datadog/Helm.
- FAKEIP-REALIP: add `+.argotunnel.com`, `+.tailscale.com` and `+.tailscale.io` to fake-ip-filter so Cloudflare Tunnel connectors and Tailscale control-plane endpoints resolve real DNS before local direct-process routing.
- AISOULER-MERGE: merged reviewed AIsouler/MyClash merits (MIT): missing download-client process names from Rules/DownloadApps.txt into download-guard and domestic ctaiot.com into cnsite-guard.
- RESEARCH: refreshed client versions/REFERENCE notes (mihomo 1.19.35/Alpha, Clash Party 2.0.5, CMFA 2.11.38, sing-box 1.14.9/1.15.0-beta.1, Xray 26.11.9, v2rayN 8.0.5 pre, Passwall 26.12.13-1) and recorded GitHub/Reddit/linux.do/Google evidence in the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.31-egern.25 (2026-12-15)
- Root-cause keyword fixes: replace broad Accademia/Stripe keywords with official suffixes (revolut, monzo, wise/transferwise, zelle/zellepay, colab, stripe); drop bare grok/openai/colab/sift keywords from szkane-ai and vpsdance-ai-coding.
- Tranco top-100k audit guards: add headspace.com, koodomobile.com, portalinmobiliario.com, adverts.ie/newspapers, Le Télégramme/Telegram HR/Press-Telegram, Stars and Stripes, 3stripes.net, stripe-club.com and groklaw.net to the international-site guard; ngrok/AnnounceKit to Tools; Grokipedia to AI; vkontakte.ru to Social; kwai.com to domestic media; youtube-3rd-party.com to YouTube.
- Add FAQ notes for macOS 27 process-rule behavior and sing-box TUN action:resolve; regenerate the fused v6.0.31 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.30-egern.24 (2026-12-15)
- Add deterministic fused-rule optimizer passes: exact sibling CIDR supernet aggregation (same family/type/modifier only) and pure literal DOMAIN-KEYWORD containment pruning (skips wildcard tokens); manifest optimization stats now include cidrMerged and keywordSubsumed.
- Add Intl-site keyword guards for star-telegram.com, staradvertiser.com, revolutiongolf.com, guzelleselim.com, fastcolabs.com and apnewsregistry.com (bare telegram/advert/revolut/zelle/colab/registry keywords).
- Pin GitHub release/asset S3 buckets to the Tools guard before the earlier amazonaws.com intl-site suffix; add domestic NTP fake-ip-filter entries (+.ntp.org.cn, +.time.edu.cn, time1.cloud.tencent.com and captive.apple.com) across Mihomo-family profiles.
- Regenerate the fused v6.0.30 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
- Fix Xray fallback flattening of the NOT GEOSITE,cn QUIC guard to geosite:geolocation-!cn and make bare provider domain entries obey dropDomainSuffixes.
## v6.0.29-egern.23 (2026-12-15)
- Move Accademia PreRepairEasyPrivacy Step 1 DIRECT corrections (msftncsi.com, msftconnecttest.com, i4.cn, byteimg.com, ByteGecko, taobao/360/baidu/qchannel/sc.com/17track/dmallcdn/todesk/aqara hosts) out of the ad provider into local-direct; click.redditmail.com joins the social guard.
- Drop Bing suffixes from szkane-ai so Bing search reaches the Tools bing provider while Copilot hosts stay AI; add an inline DOMAIN-KEYWORD,google rule for Google country domains.
- Drop the bare sentry and okx keywords (AI-coding/Web3) and pin qualtrics.com to Tools; regenerate the fused v6.0.29 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.28-egern.22 (2026-12-15)
- Provider normalization drops the 8 whole-country ccTLD suffixes and Steam/Roblox apexes from GFW feeds, converts Accademia MicrosoftAPPs/PreRepairEasyPrivacy domain-like keywords to suffixes, and removes the bare bing/thunder keywords.
- Guards restore Microsoft suffixes, shared social/CDN and creator platforms, domestic sites, shared SaaS and local proxy dashboards (DIRECT).
- New AI services (HeyGen, Synthesia, Udio, Kling, Black Forest Labs, Perplexity subdomains, Lovart and more) join the AI policy; Genspark is an adfp-ai exception with a registry record.
- Missing finance/crypto/streaming/game domains are pinned in their business blocks; regenerate the fused v6.0.28 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.27-egern.21 (2026-12-14)
- Pin the YouTube InnerTube and thumbnail hosts in  so they no longer leave through the earlier Google provider; the emptied fused YouTube provider segment is pruned.
- Route  to payments, and move shared Auth0/Algolia/Intercom/LaunchDarkly/IdenTrust hosts out of the AI block.
- Add current AI services (ElevenLabs, Luma, Pika, Ideogram, Leonardo) to the AI guard, and pin MUBI, HIDIVE, Shudder, Criterion, KKBOX and Valorant to their business groups.
- Regenerate the fused rule-set revision v6.0.27 and this client artifact. See the [deep routing research](../../docs/research/2026-12-14-deep-routing-research.md).
## v6.0.26-egern.20 (2026-12-11)

- ★ FIX#LAN-FIRST：本地直连规则集前移；`local-direct` 新增 RFC1918/回环/CGNAT/组播/IPv6 ULA 网段并生成 `no_resolve: true`。
- ★ FIX#HTTPDNS-GUARD：新增 `scki-httpdns-guard` 原生规则集（`domain_set` + `domain_keyword_set`）。
- 规则优化器允许单标签域名（`localhost`），不再把合法域名误判为缺失取值的规则类型。
- 全量原生规则集按 v6.0.26 重新生成（142 个原生规则集，154 条 rules）。

## v6.0.25-egern.19 (2026-12-10)

- Regenerate from CMFA v6.0.25-cmfa.21 with the Flight Simulator Microsoft anchors and the pinned domestic IP guard.
- Renew the native rule-set revision for v6.0.25.

## v6.0.24-egern.18 (2026-11-28)

- Use the exact Copilot public-code detection hostname before the advertising rule. Limit Dola and ByteDance AI routing to service-specific matches.

## v6.0.23-egern.17 (2026-11-28)

- Regenerate the Copilot residual rule set with the broad keyword removed.
- Update Egern 2.21 reference material and distinguish the documented DNS settings from source-IP and Tailscale features awaiting YAML verification.

## v6.0.22-egern.16 (2026-11-27)

- Append the existing global and regional residential groups to the global selector after ordinary regions, preserving the automatic default and existing policy choices (#206).

## v6.0.22-egern.15 (2026-11-27)

- Add a manual `🌍 全球节点` entry containing `♻️ 全球自动` and regional groups. Preserve the automatic group's existing subscription selection and independent service-group choices (#206).

## v6.0.22-egern.14 (2026-11-22)

- Route `static.dingtalk.com` and `mcs.doubao.com` through the exact DIRECT guard before ad blocking. Existing adjacent-host rules are preserved (#203).

## v6.0.21-egern.13 (2026-10-29)

- Updated graph provenance receipts. The generator recognizes core-family paths to avoid duplicate generated provenance comments. DNS, policy groups and routing were unchanged.
- See the [configuration guide](../../docs/configuration.md) for optional service projections/unified entry. No unsupported process or runtime Node-DNS fields were added to Egern.

## v6.0.21-egern.12 (2026-10-28)

- Moved Google FCM from download updates to Google services. The 15 domain and 26 IPv4 predicates, rule order and 55 policy groups were unchanged, as were other push services, DNS and fake-IP.

## v6.0.20-egern.11 (2026-10-24)

- Grouped client directories by core family, retaining configuration/documentation in client subdirectories without changing rule semantics or fields. Raw configuration URLs changed with the move, requiring existing users to reimport matching files; shared `rulesets/` asset URLs were unchanged.

<a id="2026-10-19--官方文档与版本核对"></a>

## 2026-10-19 — Official documentation and version review

- Cached official release records, configuration documentation and relevant source, updating REFERENCE currency/capability boundaries. See the [review report](../../docs/upstream/2026-10-19/apple/report.md). This documentation review changed no rules, policy groups or generated payloads.

## v6.0.20-egern.10 (2026-10-16)

- Issue #187: added exact DIRECT exceptions for `szlong.weixin.qq.com`, `hklong.weixin.qq.com` and `hkshort.weixin.qq.com` in existing `scki-adfp-direct`, preventing WeChat connection endpoints from matching ad sets first.
- Did not expand to parent/child domains. `ad.weixin.qq.com` and `log.weixin.qq.com` remained blocked; other policies/rule order were unchanged.
- Continued consuming fused assets through the existing generator with native platform syntax; generated files were not hand-edited.
- See [WeChat connection review](../../docs/research/2026-10-16-wechat-issue-187.md) for evidence/limited static acceptance. Recovery on the reporter’s device still required real retesting.

## v6.0.19-egern.9 (2026-10-15)

- FIX#186: standardized repository-owned remote assets on GitHub raw HTTPS, avoiding jsDelivr repository-size limits while preserving version query parameters/native formats.
- Reused verified fused payloads without changing rule contents/order/policies. Added raw/CDN reference-detection regressions. See [rule asset delivery](../../docs/rule-asset-delivery.md) for causes, download prerequisites and official field evidence.

## v6.0.18-egern.8 (2026-10-14)

- Fixed cross-service first-match misclassification. Normalized overbroad Apple/Microsoft keywords/shared AWS/Azure/CDN suffixes, adding eight guards: game-cn, microsoft-live, microsoft-ai, intl-site, stream-jpkr, tools, social and bytedance-app. Added six ADFP records for exact CA revocation/status hosts routed directly and exact Microsoft mail international policy, totaling 35. `api.byteoversea.com` became an exact TikTok rule without broadening shared suffixes. Retained Claude Desktop `a-api`/`a-cdn` exact exceptions, QUIC/latency options and default-off ZeroTier proxy. Crisp relay was a static ASN-coverage risk inference, not an observed incident.
- Source graph v6.0.18: 525 providers / 984 source rules; generated 149 Mihomo providers / 168 main rules / 19 inline rules / 107 MRS / 78 non-empty SRS across 81 segments.

## v6.0.17-egern.7 (2026-10-13)

- Added exact `a-api.anthropic.com` and `a-cdn.anthropic.com` to existing `scki-adfp-ai`, routing hosts needed for Claude Desktop code/user-content loading through AI policy. Based on [official Desktop network requirements](https://code.claude.com/docs/en/desktop#network-access-requirements), without inferring specific `a-api` paths.
- Retained existing rule sets/native syntax. Integrated source-semantic gates, 29 ADFP exception checks, Claude service-stage inventory and file-level release-batch checks into the same release chain. See [Claude dependencies](../../docs/claude-service-dependencies.md) and [release-batch checks](../../docs/release-batch.md). No real-device failure reproduction or measurement was performed.

## v6.0.16-egern.7 (2026-10-12)

- Alongside v6.0.16, recorded source/version receipts, ordered domain-projection diffs and bidirectional existing-ADFP checks. Client conversion formats, rule order and targets retained existing implementation, with no new runtime rules. See [rule-quality ledger](../../docs/rule-quality.md).
- Reused current fused payloads, recording observable bytes/conversion receipts only. Original remote-input SHA for old assets cannot be recovered from outputs; complete historical provenance was not claimed, nor was real-device traffic measured.

<a id="来源清单核对-2026-10-12"></a>

## Source manifest review (2026-10-12)

- After the graph added default-off JS local ZeroTier rule exports, only `source.routing_graph_sha256` changed in the generation manifest. The default graph was identical; Egern profile/native assets/frozen snapshots retained original bytes. Client version remained v6.0.15-egern.7, with no new Egern options or rules.

## v6.0.15-egern.7 (2026-10-07)

- The CMFA default-`lazy` update refreshed only source-metadata hashes in the manifest. Egern `smart` latency behavior and client suffix were unchanged.
- Managed configuration synchronized the international-category UDP/443 option. Native smart adaptive probing was retained rather than applying auto_test intervals. Switching reused published native assets from portable compressed snapshots verified by SHA; follow-rules recalculated only affected domain portions, retaining non-domain data. Full generation refreshed neutral snapshots before outputting selected options.
- See [latency-test and QUIC options](../../docs/traffic-options.md) for switching commands, platform capabilities and verification.

## v6.0.14-egern.6 (2026-09-30)

- SYNC: rebuilt offline from CMFA v6.0.14-cmfa.7, refreshing source/profile hashes and generation manifest.
- SCOPE: official Egern proxy types do not include Mihomo named direct/reject, so Mihomo type-exclusion fields were not applied. The 125 native assets, 137 rules and 120 references were unchanged. See [follow-up research](../../docs/research/2026-09-30-routing-runtime-followup.md) for client applicability.

## v6.0.14-egern.5 (2026-09-29)

- SYNC: rebuilt native Egern rule sets, adding two exact WeChat HTTPDNS domains to provider 001 DIRECT before BlockHttpDNS.
- VERIFY: retained 125 native assets, 137 rules and 120 rule_set references.

## v6.0.13-egern.4 (2026-09-03)

- FIX-LINUXDO-CN-ROUTE: replayed native rule_set with payloads pinned to `39b9a1e`, adding only `linuxdo.org` to China-websites provider 013.
- SYNC: retained 125 native assets, 137 rules and 120 rule_set references. Restricted-sites semantics for `linux.do` in segment 059 were unchanged.

## v6.0.12-egern.3 (2026-09-01)

- FIX#181-PC: replayed native rule_set from `HEAD`-pinned payloads, adding only `login.nvidia.cn` to the first DIRECT provider. Retained 125 native assets, 137 rules and 120 rule_set references.

## v6.0.11-egern.2 (2026-08-22)

- Regenerated profile/native rule_set from CMFA v6.0.11-cmfa.3. Gemini/Accademia Gemini first-match targets became `🔍 Google 服务`; szkane AI rules were unchanged.

## v6.0.10-egern.2 (2026-08-08)

- FIX#179-NETEASE-GAME-DIRECT: regenerated the first native YAML rule_set from CMFA v6.0.10-cmfa.3. Two NetEase game hosts precede anti-AD and broad China-game rules.

## v6.0.9-egern.1 (2026-07-19)

- Regenerated the production profile from CMFA v6.0.9-cmfa.1. Generic `api.github.com` native rules moved forward to tools; two Windows process-logical rules were explicitly skipped rather than falsely claimed compatible.

## v6.0.8-egern.1 (2026-07-15)

- Native YAML rule_set synchronized China-category authoritative precedence and supported release-cache-keyed Mihomo fused-source parsing/Egern asset references.

## v6.0.7-egern.1 (2026-07-14)

- FIX#176: regenerated production profile from CMFA v6.0.7-cmfa.1. Native rule_set order puts China-domain guards before generic international CDN / `geoip_set` fallback.

## v6.0.6-egern.1 (2026-07-14)

- PLATFORM: regenerated production profile from CMFA v6.0.6-cmfa.1. Native rules explicitly skip Windows `PROCESS-NAME`; `WorkPro.exe` / `WorkProWebProcess.exe` are not emitted as incompatible rules.

## v6.0.5-egern.1 (2026-07-14)

- PLATFORM: regenerated production profile from CMFA v6.0.5-cmfa.1. Official Egern rules lack Clash-style PROCESS-NAME; WorkPro.exe remains explicitly omitted, not falsely synchronized.

## v6.0.4-egern.1 (2026-07-13)

- DIRECT-ITWDB: rebuilt production profile/native YAML sets from CMFA v6.0.4. The default direct domain set includes `itwdb.com`, covering WorkPro subdomains.

## v6.0.3-egern.1 (2026-07-12)

- SYNC: rebuilt production profile/native assets from CMFA v6.0.3-cmfa.1. Source totals were 124 fused providers / 141 rules; target deduplication/empty-asset pruning followed platform capabilities.
- AI-PRECEDENCE: inherited early AI routing for ChatGPT/OpenAI/required telemetry from CMFA fused order, before later ad/international-website segments.
- CONTRACT: generation manifests retain deterministic checks of CMFA, source graph, profile, every native YAML content hash and reference order.

## v6.0.2-egern.2 (2026-07-11)

- FIX: removed fixed `111 / 94 / 99` count snapshots from artifact contracts. Upstream changes affect global target deduplication/empty-asset pruning; fixed counts falsely rejected valid refreshes.
- VERIFY: added `rulesets/generated/egern/manifest.json`, deterministically binding CMFA, `routing-graph.js`, complete profile, native YAML assets and reference order by content hashes. Validator rejects stale profiles, missing/duplicate references and asset drift.
- BUILD: fixed generated-description cleanup so repeated generation does not accumulate comments. Profile header advanced to `v6.0.2-egern.2`.

## v6.0.2-egern.1 (2026-07-10)

- FIX: stopped silently skipping service-type `GEOIP`. ISO country codes emit native `geoip_set`, service tags expand to CIDR, and `IP-ASN` emits `asn_set`.
- NO-RESOLVE: project resolution semantics from CMFA `RULE-SET,...,no-resolve` or residual rules into top-level Egern `no_resolve: true`.
- PERF: generated from CMFA’s 113 fused providers / 130 rules. Cross-asset first-match deduplication omitted 19 empty-target references, yielding 111 main rules, 94 `rule_set` references and 99 nonempty native YAML assets, totaling about 12.94 MiB / 575,957 entries.
- PLATFORM: only `PROCESS-NAME` / `PROCESS-PATH` are explicitly skipped for missing official fields; other unknown types no longer masquerade as successful synchronization.

## v6.0.1-egern.1 (2026-07-10)

- FIX#174-related: native `provider-scki-fused-005-ad-domain.yaml` exceeded the CDN per-file budget. The generator now splits it into three ordered YAML rule_sets under an 18-MiB limit.
- SEMANTICS: all three rule_sets target `🛑 广告拦截`, evaluated consecutively at the original position. Main configuration totals become 132 rules / 115 rule_set references; the two additions only reference same-policy shards.
- VERIFY: jointly check the Egern generator, fused manifest and client remote-asset size contracts to prevent importable configurations whose remote files cannot download.

## v6.0.0-egern.1 (2026-07-09)

- FUSED-RULESETS: regenerated from fused CMFA rule order; Egern does not reference Mihomo `.mrs` directly.
- EGERN-NATIVE: emitted 118 native YAML rule sets, 130 main rules and 113 rule_set references.
- PLATFORM: official capability limits such as GEOIP / PROCESS-NAME remain explicit platform exceptions, not synchronization omissions.

## v5.4.39-egern.1 (2026-07-09)

- SYNC: regenerated from CMFA v6.0.0-cmfa.1, following mainline order of 113 fused rule-providers / 130 rules.
- EGERN-NATIVE: no direct Mihomo `.mrs` references. The generator traces upstream sources through the `.mrs` manifest, emitting 487 native YAML rule sets.
- PARITY: `独立内核系/Egern/Egern.yaml` rendered 927 main rules and 484 top-level `rule_set` entries. Two desktop `PROCESS-NAME` supplemental rules remain skipped as official capability limitations.
- VERIFY: contracts now check generated Egern `scki-*` sets rather than old supplemental-preview paths.

## v5.4.38-egern.2 (2026-07-09)

- EGERN-FORMAL: promoted `独立内核系/Egern/Egern.yaml` from Preview to a formal synchronized artifact generated in CMFA rule order.
- SYNC: synchronized 429 CMFA rule-providers / 884 rules; Egern rendered 882 main rules / 439 top-level `rule_set` entries, excluding only two officially unsupported desktop `PROCESS-NAME` supplemental rules.
- POLICY: changed regions from `auto_test` to official Egern `smart`, retaining 22 regional and 33 service groups.
- TOOLING: added `tools/generate-egern-from-cmfa.js` to map Mihomo `.mrs` sources to generated native Egern YAML. Clash Party / CMFA / OpenClash / FlClash / Stash retain `.mrs`.
- VERIFY: `tools/validate-artifact-contracts.js` now validates formal Egern artifacts rather than Preview scope.

## v5.4.38-egern.1 (2026-07-09)

- FEAT#174-EGERN: added Egern directory and `Egern.yaml` Preview.
- SCKI-SUPPLEMENTAL: added native supplemental YAML via `rulesets/supplemental/egern/*.yaml`, instead of scattered inline false-positive, Douyin, RustDesk and Google Workspace domains.
- TOOLING: added `tools/generate-egern-supplemental.js`, converting Clash classical supplemental sets into Egern `domain_suffix_set` / `domain_set` / `ip_cidr_set`.
- SCOPE: did not claim full equivalence with Mihomo’s 391 rule-providers. Complete Egern migration required a future dedicated upstream-source conversion pipeline.
