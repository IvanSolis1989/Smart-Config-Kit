<picture>
  <source media="(max-width: 600px)" srcset="../../docs/assets/readme/page-changelog-mobile.svg">
  <img src="../../docs/assets/readme/page-changelog.svg" alt="Stash changelog" width="100%">
</picture>

<a id="stash--变更日志"></a>

# Stash — Changelog

> This file records Stash-specific YAML changes. See `REFERENCE-Stash-wiki.md` for detailed platform-field evidence.

---

[![Documentation](../../docs/assets/readme/nav-docs.svg)](../../docs/README.md) [Project home](../../README.en.md) · [Repository documentation](../../docs/README.md)

## v6.0.36-stash.33 (2026-12-30)

- 同步 CMFA v6.0.36-cmfa.33 来源版本。Stash 已使用组名中的 emoji，生成的配置正文无变化。

## v6.0.36-stash.32 (2026-12-16)
- ★ WECHAT-PROCESS：从 `rulesets/supplemental/clash/local-process-direct.list` 移除 Windows `Weixin.exe` / `WeChatAppEx.exe` / `WeChat.exe` 的三条强制 DIRECT 进程规则；微信流量现在按普通规则匹配（保留早期精确 DIRECT 例外、广告守卫，然后进入 `🏠 国内网站`、`📺 国内流媒体`、`📥 下载更新`、`🌐 国外网站` 等业务组），可由分组选择或本地覆写控制出口。
- ★ TESTS/DOCS：更新 Issue #187 微信下载回归与 Clash Party Q9 / DNS 验证指南，记录微信进程不再强制直连；其余进程规则、55 组契约、分段 ID 与融合 provider/规则数不变。
- 研究依据见 [分流复审](../../docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.35-stash.31 (2026-12-15)
- ★ COMFORT：Mihomo JS 覆写脚本（Clash Party Smart/Normal、FlClash）新增仓库自有的 59 个策略组 SVG 图标元数据；为 55 个固定组及自定义/链式组写入 `icon`，CMFA / Concord / OpenClash 同步图标元数据，Stash 保持无 `icon` 以符合其文档边界。
- ★ BETTBOX：三份桌面 JS 暴露 Bettbox 兼容声明（`Compatible_With_Bettbox` / `ruleOptionsEnable` / `serviceConfigs`），首 2000 字符可识别；支持本地选项开关与 24 个可选业务组开关，业务组关闭时按既有 business profile 规则移除组并将规则重定向到国内/国外基础组，固定 55 组与 MATCH 契约保持默认不变。
- ★ CUSTOM+IP：新增 `SCKI_CUSTOM_PROXIES` 自定义节点与 `SCKI_CHAIN_PROXY` 链式代理（重名自动 `自建-` 前缀，链式中转组与自建节点组按需生成）；新增 `nodeIpVersionPolicy` / `SCKI_NODE_IP_VERSION_POLICY` IPv4/IPv6 优先选项，仅作用于订阅节点。
- ★ DNS：`tools/runtime/subscription-adapter-profiles.json` 新增受控 `enhanced` 订阅 Node-DNS profile（默认仍为 `adaptive`）；显式启用时在既有上限内增加活动节点 hosts 投影与源 `nameserver` 私有 DNS 回退，JS/Ruby 运行时与 OpenClash shell 同步支持。
- ★ TESTS：新增 `tools/tests/mihomo-compat-features.test.js`、增强 `node-dns-hosts-only` JS/Ruby parity、配置表单/离线选项与 CLI 测试；更新 artifact contracts 的 JS 运行时字段检查。
- 研究依据见 [路由复审](../../docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.34-stash.30 (2026-12-15)
- CORPUS-AUDIT: `advertising` drops the whole-domain `wixsite.com` keyword so the Wix provider owns free Wix subdomains; CN-site guard adds Baidu Qianfan `qianfan.baidubce.com` and EZVIZ/Hikvision cloud (`ezviz7.com`, `hicloudcam.com`, `ezvizlife.com`); local-direct adds Volcengine Ark/Kimi hosts (HyperADRules #24), HTTPDNS `dnsapi12.com`/`okx-httpdns.com` and `market.xiaomi.com`; intl-site guard fixes `gandi.net`.
- COMPILER-REVIEW: `entryWitnesses` now generates valid positive/negative hosts for trailing-dot and hyphenated `DOMAIN-KEYWORD` values; sing-box generator uses `splitTopLevel` for rule parsing; Stash generator scopes `Subscribe` field extraction to the named provider; typed DOMAIN/DOMAIN-SUFFIX entries strip trailing dots before suffix-drop comparisons; non-empty ipcidr MRS providers are asserted in tests.
- DOCS: synced latest client records found by the official sweep: meow-rs v0.31.3, Loon 3.5.4, Quantumult X 1.9.1 (`reflected_routes` removed), OpenClash dev 0.48.022, Stash 5.1.0 stable/5.2.0 beta, sing-box MT 1.14.12; research and REFERENCE notes updated.
- RESEARCH: added uncovered-repository and community sweeps (HyperADRules, SukkaW/Surge, Perfect-Rules, powerfullz, AI/Apple lists, etc.) and code-review/corpus-audit evidence to the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.33-stash.29 (2026-12-15)
- AI/APPLE-GUARD: reviewed SukkaW/Surge AI and Apple lists plus ma-wenqian/ai-proxy-rules; AI supplement adds `g.ai`, `openart.ai`, `groq.com`, `jasper.ai` and `livekit.cloud`, adfp-ai pins `geller-pa.googleapis.com` (registered as `v6033-geller-pa`), and the Tools `developer` provider drops Apple CloudKit/MapKit/push duplicate hosts so Apple policy wins.
- CARRIER-PORTAL-DIRECT: `id6.me`, `cmpassport.com`, `open.e.189.cn`, `mdn.open.wo.cn`, `opencloud.wostore.cn`, `wosms.cn`, `10099.com.cn` and `wo.com.cn` are now DIRECT before ad feeds (they were already in fake-ip-filter for real DNS).
- FAKEIP-REALIP: added `time-ios.apple.com`, `+.srv.nintendo.net`, `xbox.*.microsoft.com`, `teredo.*.*` and `teredo.*.*.*` to fake-ip-filter for NTP/Xbox/Nintendo/Teredo real DNS (SukkaW/Surge always-realip, ShellCrash/Lanlan lists).
- RESEARCH: checked new high-star repositories (SukkaW/Surge, n0de-sudo/Perfect-Rules, powerfullz/override-rules, Lanlan13-14/Rules, ma-wenqian/ai-proxy-rules, Repcz/EgernRules, luestr/ShuntRules, REIJI007 adblock, surgio, SagerNet sing-geosite/geoip, Loyalsoldier/surge-rules and others) and refreshed client/REFERENCE notes for the 2026-12-15 stable set; evidence is recorded in the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.32-stash.28 (2026-12-15)
- TLD-GUARD: remove `DOMAIN-SUFFIX,uk`/`co.uk` from `mirrors/UK.list` and route generic `.uk`/`.ms` hosts to the international fallback; UK sites no longer fall into `🇪🇺 欧洲流媒体` and Montserrat `.ms` no longer falls into `🏠 国内网站`, while BBC/ITV/Sky Go and Microsoft/Google shortlinks still match earlier providers.
- KEYWORD-ROOT-FIX: `canonicalizeEntry` and the ordered-semantics analyzer now preserve trailing dots in `DOMAIN-KEYWORD` (`analytics.` no longer widens to `analytics`); `szkane-ai`/`vpsdance-ai-coding` drop `datadoghq`/`datadog`/`gmail`/`antigravity` and keep Claude asset suffixes, `szkane-developer` drops `registry`, `advertising` drops `pancakeswap`, `skygo` replaces its keyword with `skygo.com`/`sky.de`/`sky.it`, and Tools guard pins Datadog/Helm.
- FAKEIP-REALIP: add `+.argotunnel.com`, `+.tailscale.com` and `+.tailscale.io` to fake-ip-filter so Cloudflare Tunnel connectors and Tailscale control-plane endpoints resolve real DNS before local direct-process routing.
- AISOULER-MERGE: merged reviewed AIsouler/MyClash merits (MIT): missing download-client process names from Rules/DownloadApps.txt into download-guard and domestic ctaiot.com into cnsite-guard.
- RESEARCH: refreshed client versions/REFERENCE notes (mihomo 1.19.35/Alpha, Clash Party 2.0.5, CMFA 2.11.38, sing-box 1.14.9/1.15.0-beta.1, Xray 26.11.9, v2rayN 8.0.5 pre, Passwall 26.12.13-1) and recorded GitHub/Reddit/linux.do/Google evidence in the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.31-stash.27 (2026-12-15)
- Root-cause keyword fixes: replace broad Accademia/Stripe keywords with official suffixes (revolut, monzo, wise/transferwise, zelle/zellepay, colab, stripe); drop bare grok/openai/colab/sift keywords from szkane-ai and vpsdance-ai-coding.
- Tranco top-100k audit guards: add headspace.com, koodomobile.com, portalinmobiliario.com, adverts.ie/newspapers, Le Télégramme/Telegram HR/Press-Telegram, Stars and Stripes, 3stripes.net, stripe-club.com and groklaw.net to the international-site guard; ngrok/AnnounceKit to Tools; Grokipedia to AI; vkontakte.ru to Social; kwai.com to domestic media; youtube-3rd-party.com to YouTube.
- Add FAQ notes for macOS 27 process-rule behavior and sing-box TUN action:resolve; regenerate the fused v6.0.31 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.30-stash.26 (2026-12-15)
- Add deterministic fused-rule optimizer passes: exact sibling CIDR supernet aggregation (same family/type/modifier only) and pure literal DOMAIN-KEYWORD containment pruning (skips wildcard tokens); manifest optimization stats now include cidrMerged and keywordSubsumed.
- Add Intl-site keyword guards for star-telegram.com, staradvertiser.com, revolutiongolf.com, guzelleselim.com, fastcolabs.com and apnewsregistry.com (bare telegram/advert/revolut/zelle/colab/registry keywords).
- Pin GitHub release/asset S3 buckets to the Tools guard before the earlier amazonaws.com intl-site suffix; add domestic NTP fake-ip-filter entries (+.ntp.org.cn, +.time.edu.cn, time1.cloud.tencent.com and captive.apple.com) across Mihomo-family profiles.
- Regenerate the fused v6.0.30 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
- Fix Xray fallback flattening of the NOT GEOSITE,cn QUIC guard to geosite:geolocation-!cn and make bare provider domain entries obey dropDomainSuffixes.
## v6.0.29-stash.25 (2026-12-15)
- Move Accademia PreRepairEasyPrivacy Step 1 DIRECT corrections (msftncsi.com, msftconnecttest.com, i4.cn, byteimg.com, ByteGecko, taobao/360/baidu/qchannel/sc.com/17track/dmallcdn/todesk/aqara hosts) out of the ad provider into local-direct; click.redditmail.com joins the social guard.
- Drop Bing suffixes from szkane-ai so Bing search reaches the Tools bing provider while Copilot hosts stay AI; add an inline DOMAIN-KEYWORD,google rule for Google country domains.
- Drop the bare sentry and okx keywords (AI-coding/Web3) and pin qualtrics.com to Tools; regenerate the fused v6.0.29 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.28-stash.24 (2026-12-15)
- Provider normalization drops the 8 whole-country ccTLD suffixes and Steam/Roblox apexes from GFW feeds, converts Accademia MicrosoftAPPs/PreRepairEasyPrivacy domain-like keywords to suffixes, and removes the bare bing/thunder keywords.
- Guards restore Microsoft suffixes, shared social/CDN and creator platforms, domestic sites, shared SaaS and local proxy dashboards (DIRECT).
- New AI services (HeyGen, Synthesia, Udio, Kling, Black Forest Labs, Perplexity subdomains, Lovart and more) join the AI policy; Genspark is an adfp-ai exception with a registry record.
- Missing finance/crypto/streaming/game domains are pinned in their business blocks; regenerate the fused v6.0.28 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.27-stash.23 (2026-12-14)
- Pin the YouTube InnerTube and thumbnail hosts in  so they no longer leave through the earlier Google provider; the emptied fused YouTube provider segment is pruned.
- Route  to payments, and move shared Auth0/Algolia/Intercom/LaunchDarkly/IdenTrust hosts out of the AI block.
- Add current AI services (ElevenLabs, Luma, Pika, Ideogram, Leonardo) to the AI guard, and pin MUBI, HIDIVE, Shudder, Criterion, KKBOX and Valorant to their business groups.
- Regenerate the fused rule-set revision v6.0.27 and this client artifact. See the [deep routing research](../../docs/research/2026-12-14-deep-routing-research.md).
## v6.0.26-stash.22 (2026-12-11)

- 继承 CMFA 的新规则顺序：私有网段直连位于首位，内网与 mDNS 流量不再进入广告规则集。
- 继承 `scki-httpdns-guard` 以及 fake-ip 白名单新增的运营商认证域名与 `lancache.steamcontent.com`。
- Stash 生成器按 Wiki 白名单剔除 `size-limit` 等未确认字段，其余结构与 CMFA 保持一致。

## v6.0.25-stash.21 (2026-12-10)

- Regenerate from CMFA v6.0.25-cmfa.21 with the Flight Simulator Microsoft anchors and the pinned domestic IP guard.
- Renew the fused rule-provider revision for v6.0.25.

## v6.0.24-stash.20 (2026-11-28)

- Use the exact Copilot public-code detection hostname before the advertising rule. Limit Dola and ByteDance AI routing to service-specific matches.

## v6.0.23-stash.19 (2026-11-28)

- Use the narrowed Copilot AI rule asset and a new asset cache revision.
- Document Stash 5.0 native rule explanations, pre-matching, DNS and subscription conversion, and keep 5.1 beta features version-scoped.

## v6.0.22-stash.18 (2026-11-27)

- Include global and regional residential choices after the ordinary regions in the global selector, preserving global automatic as the first candidate and existing regional selection behavior.

## v6.0.22-stash.17 (2026-11-27)

- Issue #206 adds a global selection entry with global automatic routing and regional choices. Existing test parameters and independent service exits are preserved. Generated from the CMFA group topology.

## v6.0.22-stash.16 (2026-11-22)

- Route `static.dingtalk.com` and `mcs.doubao.com` through the exact DIRECT guard before ad blocking. Existing adjacent-host rules are preserved (#203).

## v6.0.21-stash.15 (2026-10-28)

- Moved Google FCM from download updates to Google services. The 15 domain and 26 IPv4 predicates, rule order and 55 policy groups were unchanged, as were other push services, DNS and fake-IP.

## v6.0.20-stash.14 (2026-10-24)

- Grouped client directories by core family, retaining configuration/documentation in client subdirectories without changing rule semantics or fields. Raw configuration URLs changed with the move, requiring existing users to reimport matching files; shared `rulesets/` asset URLs were unchanged.

## v6.0.20-stash.13 (2026-10-20)

- Generated from updated CMFA, inheriting service DNS policy. Native Stash DNS-policy semantics were retained without changing group structure, node selection or rule payloads. See [Stash DNS documentation](https://stash.wiki/en/features/dns-server).

<a id="2026-10-19--官方文档与版本核对"></a>

## 2026-10-19 — Official documentation and version review

- Cached official release records, configuration documentation and relevant source, updating REFERENCE currency/capability boundaries. See the [review report](../../docs/upstream/2026-10-19/apple/report.md). This documentation review changed no rules, policy groups or generated payloads.

## v6.0.20-stash.12 (2026-10-16)

- Issue #187: added exact DIRECT exceptions for `szlong.weixin.qq.com`, `hklong.weixin.qq.com` and `hkshort.weixin.qq.com` in existing `scki-adfp-direct`, preventing WeChat connection endpoints from matching ad sets first.
- Did not expand to parent/child domains. `ad.weixin.qq.com` and `log.weixin.qq.com` remained blocked; other policies/rule order were unchanged.
- Continued consuming fused assets through the existing generator with native platform syntax; generated files were not hand-edited.
- See [WeChat connection review](../../docs/research/2026-10-16-wechat-issue-187.md) for evidence/limited static acceptance. Recovery on the reporter’s device still required real retesting.

## v6.0.19-stash.11 (2026-10-15)

- FIX#186: standardized repository-owned remote assets on GitHub raw HTTPS, avoiding jsDelivr repository-size limits while preserving version query parameters/native formats.
- Reused verified fused payloads without changing rule contents/order/policies. Added raw/CDN reference-detection regressions. See [rule asset delivery](../../docs/rule-asset-delivery.md) for causes, download prerequisites and official field evidence.

## v6.0.18-stash.10 (2026-10-14)

- Fixed cross-service first-match misclassification. Normalized overbroad Apple/Microsoft keywords/shared AWS/Azure/CDN suffixes, adding eight guards: game-cn, microsoft-live, microsoft-ai, intl-site, stream-jpkr, tools, social and bytedance-app. Added six ADFP records for exact CA revocation/status hosts routed directly and exact Microsoft mail international policy, totaling 35. `api.byteoversea.com` became an exact TikTok rule without broadening shared suffixes. Retained Claude Desktop `a-api`/`a-cdn` exact exceptions, QUIC/latency options and default-off ZeroTier proxy. Crisp relay was a static ASN-coverage risk inference, not an observed incident.
- Source graph v6.0.18: 525 providers / 984 source rules; generated 149 Mihomo providers / 168 main rules / 19 inline rules / 107 MRS / 78 non-empty SRS across 81 segments.

## v6.0.17-stash.9 (2026-10-13)

- Added exact `a-api.anthropic.com` and `a-cdn.anthropic.com` to existing `scki-adfp-ai`, routing hosts needed for Claude Desktop code/user-content loading through AI policy. Based on [official Desktop network requirements](https://code.claude.com/docs/en/desktop#network-access-requirements), without inferring specific `a-api` paths.
- Retained existing rule sets/native syntax. Integrated source-semantic gates, 29 ADFP exception checks, Claude service-stage inventory and file-level release-batch checks into the same release chain. See [Claude dependencies](../../docs/claude-service-dependencies.md) and [release-batch checks](../../docs/release-batch.md). No real-device failure reproduction or measurement was performed.

## v6.0.16-stash.9 (2026-10-12)

- Alongside v6.0.16, recorded source/version receipts, ordered domain-projection diffs and bidirectional existing-ADFP checks. Client conversion formats, rule order and targets retained existing implementation, with no new runtime rules. See [rule-quality ledger](../../docs/rule-quality.md).
- Reused current fused payloads, recording observable bytes/conversion receipts only. Original remote-input SHA for old assets cannot be recovered from outputs; complete historical provenance was not claimed, nor was real-device traffic measured.

## v6.0.15-stash.9 (2026-10-07)

- CMFA-generated testable groups retain 300 seconds in default `standard`, enabling officially supported `lazy: true`. `power-save` retains 900 seconds plus `lazy: true`. Default QUIC policy was unchanged.

## v6.0.15-stash.8 (2026-10-07)

- CMFA-derived YAML added support for 900-second intervals, lazy testing and international-category UDP/443 policy selection.
- See [latency-test and QUIC options](../../docs/traffic-options.md) for switching commands, platform capabilities and verification.

## v6.0.14-stash.7 (2026-09-30)

- SYNC: regenerated from CMFA v6.0.14-cmfa.7, continuing to use confirmed Stash fields only. Removed `exclude-type` / `empty-fallback` without public support evidence; Mihomo type-filtering/empty-pool REJECT semantics were not claimed.
- META: fixed counting of unindented CMFA rule lists; the header correctly shows 151 main rules.
- DOCS: separate named-direct support outbounds from latency-test providers and check chains at the aggregation layer. See README and [platform tradeoffs](../../docs/research/2026-09-30-routing-runtime-followup.md). Rule contents were unchanged.

## v6.0.14-stash.6 (2026-09-29)

- Controlled rebuild from CMFA v6.0.14-cmfa.6. Two exact WeChat HTTPDNS domains in the first fused DIRECT asset precede BlockHttpDNS.

## v6.0.13-stash.5 (2026-09-03)

- Controlled rebuild from CMFA v6.0.13-cmfa.5. `linuxdo.org` and subdomains route to `🏠 国内网站` through fused asset 013; `linux.do` retains restricted-sites routing.

## v6.0.12-stash.4 (2026-09-01)

- Controlled rebuild from CMFA v6.0.12-cmfa.4. Exact `login.nvidia.cn` routes directly through the first fused asset; other NVIDIA domains remain in the download group.

## v6.0.11-stash.3 (2026-08-22)

- Regenerated from CMFA v6.0.11-cmfa.3. Gemini/Accademia Gemini first match `🔍 Google 服务`; broad szkane AI rules were unchanged.

## v6.0.10-stash.3 (2026-08-08)

- FIX#179-NETEASE-GAME-DIRECT: regenerated from CMFA v6.0.10-cmfa.3. Two NetEase game hosts in the first fused direct asset precede anti-AD/China-game rules.

## v6.0.9-stash.2 (2026-08-08)

- FIX-APAC-HOME-REGEX: regenerated from CMFA v6.0.9-cmfa.2; the filter regex for `🏡 亚太家宽` now compiles.
- GUARD: all CMFA/Stash policy-group `filter` expressions now undergo syntax compilation in contract validation.

## v6.0.9-stash.1 (2026-07-19)

- Regenerated from CMFA v6.0.9-cmfa.1. Generic `api.github.com` requests reach tools before broad AI rules; process exceptions depend on runtime platform capabilities.

## v6.0.8-stash.1 (2026-07-15)

- Regenerated from v6.0.8 CMFA, inheriting China-category authoritative precedence and versioned Mihomo rule-cache paths.

## v6.0.7-stash.1 (2026-07-14)

- FIX#176: regenerated from CMFA v6.0.7-cmfa.1. Stash inherits fused order placing China-domain rules before shared CDN / international GeoIP fallback.

## v6.0.6-stash.1 (2026-07-14)

- DIRECT-WORKPRO-WEB: regenerated from CMFA v6.0.6-cmfa.1. Fused direct residual retains WorkPro parent and Web child processes; actual matches depend on underlying core process support.

## v6.0.5-stash.1 (2026-07-14)

- DIRECT-WORKPRO: regenerated from CMFA v6.0.5-cmfa.1. The same fused direct residual retains WorkPro.exe; actual process matching depends on the underlying desktop core.

## v6.0.4-stash.1 (2026-07-13)

- DIRECT-ITWDB: regenerated from CMFA v6.0.4-cmfa.1. Stash consumes the same default DIRECT fused MRS covering `itwdb.com` and subdomains.

## v6.0.3-stash.1 (2026-07-12)

- SYNC: regenerated from CMFA v6.0.3-cmfa.1, retaining 124 fused rule-providers and 141 rules.
- FIX#FUSED-DOMAIN-PAYLOAD: consumed fused MRS uses native domain payloads. Keywords/regex that cannot safely convert remain residual YAML.
- BUILD: header provider/rule/source counts are read dynamically from CMFA/fused manifests, avoiding stale generator numbers.

## v6.0.2-stash.1 (2026-07-10)

- SYNC: regenerated from CMFA v6.0.2-cmfa.1, retaining 113 fused rule-providers and 130 rules.
- PERF: `.mrs` / residual assets total about 6.65 MiB. GEOIP remains a residual native query instead of expanding to large CIDR lists.
- CONTRACT: retained trimming to officially compatible Stash fields and included the client in the 32-MiB aggregate budget.

## v6.0.1-stash.1 (2026-07-10)

- SYNC: regenerated from CMFA v6.0.1-cmfa.1, retaining 113 fused rule-providers and 130 rules.
- DELIVERY: Stash still consumes Mihomo `.mrs` / residual YAML. Issue #174 large-text CDN sharding does not change its semantics/platform-field trimming.

## v6.0.0-stash.1 (2026-07-09)

- SYNC: regenerated from CMFA v6.0.0-cmfa.1, retaining `113` fused rule-providers and `130` rules.
- COMPAT: continued trimming Mihomo extensions according to Stash Wiki. Stash does not directly determine the baseline.

## v5.4.39-stash.1 (2026-07-09)

- SYNC: regenerated from CMFA v5.4.39-cmfa.1, retaining 474 rule-providers and 929 rules.
- MIHOMO-MRS: inherited CMFA partial `.mrs` architecture: 424 providers use `.mrs`, 30 residual YAML and 20 original formats.
- COMPAT: continued removing Mihomo-only fields not confirmed by Stash Wiki. Static YAML uses final `.mrs` / residual YAML URLs directly, without a JS compatibility map.

## v5.4.38-stash.1 (2026-07-09)

- SCKI-SUPPLEMENTAL: regenerated from CMFA v5.4.38-cmfa.1, retaining 429 rule-providers and 884 rules.
- MIHOMO-MRS: inherited CMFA migration, with 366 providers using `.mrs`, while continuing to trim unconfirmed Mihomo-only fields.
- COMPAT: Stash continues trimming Mihomo-only fields; supplemental sets use recognizable native rule-provider structures.

## v5.4.37-stash.1 (2026-07-07)

- FEAT#173-STASH: added `独立内核系/Stash/Stash.yaml`, automatically trimmed from CMFA by `tools/generate-stash-from-cmfa.js`.
- SYNC: retained Clash Party v5.4.37 / CMFA v5.4.37-cmfa.1 totals: 22 regional groups, 33 service groups, 376 rule-providers and 1000 rules.
- COMPAT: removed Mihomo extensions unconfirmed by Stash Wiki: GeoX auto-update, sniffer, provider `health-check` / `exclude-filter`, rule-provider download `proxy`, and Mihomo DNS fallback/direct/proxy-server nameserver fields.
- DNS: changed `default-nameserver` to plaintext IPs compatible with official Stash examples. Retained China/international-category `nameserver-policy` and complete `fake-ip-filter`.
- VERIFY: added Stash contracts to `tools/validate-artifact-contracts.js`; CI path triggers include `独立内核系/Stash/**/*.yaml` and `tools/generate-stash-from-cmfa.js`.
