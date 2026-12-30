<picture>
  <source media="(max-width: 600px)" srcset="../../docs/assets/readme/page-changelog-mobile.svg">
  <img src="../../docs/assets/readme/page-changelog.svg" alt="AEROVE Lite changelog" width="100%">
</picture>

<a id="aerove-lite-变更日志"></a>

# AEROVE Lite — Changelog

[Usage](README.md) · [Documentation](../../docs/README.md)

[Core family](../README.md) · [Support queue](../../docs/support-queue.md#aerove-lite-meow)

## v6.0.36-meow.25 (2026-12-30)

- Lite 脚本沿用上游组名中的 emoji，取消附加的 SVG 图标。原生 Meow YAML、分片和规则顺序保持不变。

## v6.0.36-meow.24 (2026-12-16)
- ★ WECHAT-PROCESS：从 `rulesets/supplemental/clash/local-process-direct.list` 移除 Windows `Weixin.exe` / `WeChatAppEx.exe` / `WeChat.exe` 的三条强制 DIRECT 进程规则；微信流量现在按普通规则匹配（保留早期精确 DIRECT 例外、广告守卫，然后进入 `🏠 国内网站`、`📺 国内流媒体`、`📥 下载更新`、`🌐 国外网站` 等业务组），可由分组选择或本地覆写控制出口。
- ★ TESTS/DOCS：更新 Issue #187 微信下载回归与 Clash Party Q9 / DNS 验证指南，记录微信进程不再强制直连；其余进程规则、55 组契约、分段 ID 与融合 provider/规则数不变。
- 研究依据见 [分流复审](../../docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.35-meow.23 (2026-12-15)
- ★ COMFORT：Mihomo JS 覆写脚本（Clash Party Smart/Normal、FlClash）新增仓库自有的 59 个策略组 SVG 图标元数据；为 55 个固定组及自定义/链式组写入 `icon`，CMFA / Concord / OpenClash 同步图标元数据，Stash 保持无 `icon` 以符合其文档边界。
- ★ BETTBOX：三份桌面 JS 暴露 Bettbox 兼容声明（`Compatible_With_Bettbox` / `ruleOptionsEnable` / `serviceConfigs`），首 2000 字符可识别；支持本地选项开关与 24 个可选业务组开关，业务组关闭时按既有 business profile 规则移除组并将规则重定向到国内/国外基础组，固定 55 组与 MATCH 契约保持默认不变。
- ★ CUSTOM+IP：新增 `SCKI_CUSTOM_PROXIES` 自定义节点与 `SCKI_CHAIN_PROXY` 链式代理（重名自动 `自建-` 前缀，链式中转组与自建节点组按需生成）；新增 `nodeIpVersionPolicy` / `SCKI_NODE_IP_VERSION_POLICY` IPv4/IPv6 优先选项，仅作用于订阅节点。
- ★ DNS：`tools/runtime/subscription-adapter-profiles.json` 新增受控 `enhanced` 订阅 Node-DNS profile（默认仍为 `adaptive`）；显式启用时在既有上限内增加活动节点 hosts 投影与源 `nameserver` 私有 DNS 回退，JS/Ruby 运行时与 OpenClash shell 同步支持。
- ★ TESTS：新增 `tools/tests/mihomo-compat-features.test.js`、增强 `node-dns-hosts-only` JS/Ruby parity、配置表单/离线选项与 CLI 测试；更新 artifact contracts 的 JS 运行时字段检查。
- 研究依据见 [路由复审](../../docs/research/2026-12-15-routing-reaudit.md)。
## v6.0.34-meow.22 (2026-12-15)
- CORPUS-AUDIT: `advertising` drops the whole-domain `wixsite.com` keyword so the Wix provider owns free Wix subdomains; CN-site guard adds Baidu Qianfan `qianfan.baidubce.com` and EZVIZ/Hikvision cloud (`ezviz7.com`, `hicloudcam.com`, `ezvizlife.com`); local-direct adds Volcengine Ark/Kimi hosts (HyperADRules #24), HTTPDNS `dnsapi12.com`/`okx-httpdns.com` and `market.xiaomi.com`; intl-site guard fixes `gandi.net`.
- COMPILER-REVIEW: `entryWitnesses` now generates valid positive/negative hosts for trailing-dot and hyphenated `DOMAIN-KEYWORD` values; sing-box generator uses `splitTopLevel` for rule parsing; Stash generator scopes `Subscribe` field extraction to the named provider; typed DOMAIN/DOMAIN-SUFFIX entries strip trailing dots before suffix-drop comparisons; non-empty ipcidr MRS providers are asserted in tests.
- DOCS: synced latest client records found by the official sweep: meow-rs v0.31.3, Loon 3.5.4, Quantumult X 1.9.1 (`reflected_routes` removed), OpenClash dev 0.48.022, Stash 5.1.0 stable/5.2.0 beta, sing-box MT 1.14.12; research and REFERENCE notes updated.
- RESEARCH: added uncovered-repository and community sweeps (HyperADRules, SukkaW/Surge, Perfect-Rules, powerfullz, AI/Apple lists, etc.) and code-review/corpus-audit evidence to the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.33-meow.21 (2026-12-15)
- AI/APPLE-GUARD: reviewed SukkaW/Surge AI and Apple lists plus ma-wenqian/ai-proxy-rules; AI supplement adds `g.ai`, `openart.ai`, `groq.com`, `jasper.ai` and `livekit.cloud`, adfp-ai pins `geller-pa.googleapis.com` (registered as `v6033-geller-pa`), and the Tools `developer` provider drops Apple CloudKit/MapKit/push duplicate hosts so Apple policy wins.
- CARRIER-PORTAL-DIRECT: `id6.me`, `cmpassport.com`, `open.e.189.cn`, `mdn.open.wo.cn`, `opencloud.wostore.cn`, `wosms.cn`, `10099.com.cn` and `wo.com.cn` are now DIRECT before ad feeds (they were already in fake-ip-filter for real DNS).
- FAKEIP-REALIP: added `time-ios.apple.com`, `+.srv.nintendo.net`, `xbox.*.microsoft.com`, `teredo.*.*` and `teredo.*.*.*` to fake-ip-filter for NTP/Xbox/Nintendo/Teredo real DNS (SukkaW/Surge always-realip, ShellCrash/Lanlan lists).
- RESEARCH: checked new high-star repositories (SukkaW/Surge, n0de-sudo/Perfect-Rules, powerfullz/override-rules, Lanlan13-14/Rules, ma-wenqian/ai-proxy-rules, Repcz/EgernRules, luestr/ShuntRules, REIJI007 adblock, surgio, SagerNet sing-geosite/geoip, Loyalsoldier/surge-rules and others) and refreshed client/REFERENCE notes for the 2026-12-15 stable set; evidence is recorded in the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.32-meow.20 (2026-12-15)
- TLD-GUARD: remove `DOMAIN-SUFFIX,uk`/`co.uk` from `mirrors/UK.list` and route generic `.uk`/`.ms` hosts to the international fallback; UK sites no longer fall into `🇪🇺 欧洲流媒体` and Montserrat `.ms` no longer falls into `🏠 国内网站`, while BBC/ITV/Sky Go and Microsoft/Google shortlinks still match earlier providers.
- KEYWORD-ROOT-FIX: `canonicalizeEntry` and the ordered-semantics analyzer now preserve trailing dots in `DOMAIN-KEYWORD` (`analytics.` no longer widens to `analytics`); `szkane-ai`/`vpsdance-ai-coding` drop `datadoghq`/`datadog`/`gmail`/`antigravity` and keep Claude asset suffixes, `szkane-developer` drops `registry`, `advertising` drops `pancakeswap`, `skygo` replaces its keyword with `skygo.com`/`sky.de`/`sky.it`, and Tools guard pins Datadog/Helm.
- FAKEIP-REALIP: add `+.argotunnel.com`, `+.tailscale.com` and `+.tailscale.io` to fake-ip-filter so Cloudflare Tunnel connectors and Tailscale control-plane endpoints resolve real DNS before local direct-process routing.
- AISOULER-MERGE: merged reviewed AIsouler/MyClash merits (MIT): missing download-client process names from Rules/DownloadApps.txt into download-guard and domestic ctaiot.com into cnsite-guard.
- RESEARCH: refreshed client versions/REFERENCE notes (mihomo 1.19.35/Alpha, Clash Party 2.0.5, CMFA 2.11.38, sing-box 1.14.9/1.15.0-beta.1, Xray 26.11.9, v2rayN 8.0.5 pre, Passwall 26.12.13-1) and recorded GitHub/Reddit/linux.do/Google evidence in the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.31-meow.19 (2026-12-15)
- Root-cause keyword fixes: replace broad Accademia/Stripe keywords with official suffixes (revolut, monzo, wise/transferwise, zelle/zellepay, colab, stripe); drop bare grok/openai/colab/sift keywords from szkane-ai and vpsdance-ai-coding.
- Tranco top-100k audit guards: add headspace.com, koodomobile.com, portalinmobiliario.com, adverts.ie/newspapers, Le Télégramme/Telegram HR/Press-Telegram, Stars and Stripes, 3stripes.net, stripe-club.com and groklaw.net to the international-site guard; ngrok/AnnounceKit to Tools; Grokipedia to AI; vkontakte.ru to Social; kwai.com to domestic media; youtube-3rd-party.com to YouTube.
- Add FAQ notes for macOS 27 process-rule behavior and sing-box TUN action:resolve; regenerate the fused v6.0.31 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.30-meow.18 (2026-12-15)
- Add deterministic fused-rule optimizer passes: exact sibling CIDR supernet aggregation (same family/type/modifier only) and pure literal DOMAIN-KEYWORD containment pruning (skips wildcard tokens); manifest optimization stats now include cidrMerged and keywordSubsumed.
- Add Intl-site keyword guards for star-telegram.com, staradvertiser.com, revolutiongolf.com, guzelleselim.com, fastcolabs.com and apnewsregistry.com (bare telegram/advert/revolut/zelle/colab/registry keywords).
- Pin GitHub release/asset S3 buckets to the Tools guard before the earlier amazonaws.com intl-site suffix; add domestic NTP fake-ip-filter entries (+.ntp.org.cn, +.time.edu.cn, time1.cloud.tencent.com and captive.apple.com) across Mihomo-family profiles.
- Regenerate the fused v6.0.30 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
- Fix Xray fallback flattening of the NOT GEOSITE,cn QUIC guard to geosite:geolocation-!cn and make bare provider domain entries obey dropDomainSuffixes.
## v6.0.29-meow.17 (2026-12-15)
- Move Accademia PreRepairEasyPrivacy Step 1 DIRECT corrections (msftncsi.com, msftconnecttest.com, i4.cn, byteimg.com, ByteGecko, taobao/360/baidu/qchannel/sc.com/17track/dmallcdn/todesk/aqara hosts) out of the ad provider into local-direct; click.redditmail.com joins the social guard.
- Drop Bing suffixes from szkane-ai so Bing search reaches the Tools bing provider while Copilot hosts stay AI; add an inline DOMAIN-KEYWORD,google rule for Google country domains.
- Drop the bare sentry and okx keywords (AI-coding/Web3) and pin qualtrics.com to Tools; regenerate the fused v6.0.29 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.28-meow.16 (2026-12-15)
- Provider normalization drops the 8 whole-country ccTLD suffixes and Steam/Roblox apexes from GFW feeds, converts Accademia MicrosoftAPPs/PreRepairEasyPrivacy domain-like keywords to suffixes, and removes the bare bing/thunder keywords.
- Guards restore Microsoft suffixes, shared social/CDN and creator platforms, domestic sites, shared SaaS and local proxy dashboards (DIRECT).
- New AI services (HeyGen, Synthesia, Udio, Kling, Black Forest Labs, Perplexity subdomains, Lovart and more) join the AI policy; Genspark is an adfp-ai exception with a registry record.
- Missing finance/crypto/streaming/game domains are pinned in their business blocks; regenerate the fused v6.0.28 revision and this artifact. See the [routing re-audit](../../docs/research/2026-12-15-routing-reaudit.md).
## v6.0.27-meow.15 (2026-12-14)
- Pin the YouTube InnerTube and thumbnail hosts in  so they no longer leave through the earlier Google provider; the emptied fused YouTube provider segment is pruned.
- Route  to payments, and move shared Auth0/Algolia/Intercom/LaunchDarkly/IdenTrust hosts out of the AI block.
- Add current AI services (ElevenLabs, Luma, Pika, Ideogram, Leonardo) to the AI guard, and pin MUBI, HIDIVE, Shudder, Criterion, KKBOX and Valorant to their business groups.
- Regenerate the fused rule-set revision v6.0.27 and this client artifact. See the [deep routing research](../../docs/research/2026-12-14-deep-routing-research.md).
## v6.0.25-meow.14 (2026-12-10)

- Rebuild the partitioned AEROVE rule assets with the Flight Simulator Microsoft anchors and the pinned domestic IP guard.
- Renew the fused asset revision for v6.0.25.

## v6.0.24-meow.13 (2026-11-28)

- Use the exact Copilot public-code detection hostname before the advertising rule. Limit Dola and ByteDance AI routing to service-specific matches.

## v6.0.23-meow.12 (2026-11-28)

- Use the narrowed Copilot rule asset and regenerate the manifest for the matching rule revision.
- Record the public Lite diagnostic APK and its separate source revision. Document how to verify the exact script and resource batch for an App build.

## v6.0.22-meow.11 (2026-11-27)

- Include global and regional residential choices after the ordinary regions in the global selector, preserving global automatic as the first candidate and existing regional selection behavior.

## v6.0.22-meow.10 (2026-11-27)

- Issue #206 adds a global selection entry with global automatic routing and regional choices. Existing test parameters and independent service exits are preserved. Application acceptance remains tracked in the client guide.

## v6.0.22-meow.9 (2026-11-22)

- Route `static.dingtalk.com` and `mcs.doubao.com` through the exact DIRECT guard before ad blocking. Existing adjacent-host rules are preserved (#203).

<a id="资源校验工具domain-mrs-重叠输入证明-2026-11-09"></a>

## Resource validation: overlapping domain MRS input proof (2026-11-09)

- Corrected the assumption that domain MRS insertion count equals compact traversal-line count. Using pinned official Mihomo v1.19.32 behavior, checked source insertion count, normalized exact/suffix predicate sets, encoded leaves and compact output counts while retaining every resource budget. A merely relaxed inequality was not substituted for proof.
- Added genuinely compiled overlapping/duplicate positive cases and missing-predicate/forged-header/proof negatives. Shared rule assets and current client default routing were unchanged. Manifests still needed regeneration; this did not approve new upstream semantics or establish application acceptance.

## v6.0.21-meow.8 (2026-10-31)

- Explicitly removed newly added upstream Windows-browser UDP local constants and invocation. The candidate host lacked verified desktop process identification, so it did not expose protection parameters it could not implement.
- Retained default routing and application ownership boundaries, refreshing source bindings. Exact resource predicate unions and safety budgets were unchanged. Shared MRS/SRS and native Meow YAML rules were unchanged; application acceptance remained separate.

## v6.0.21-meow.7 (2026-10-29)

- Clarified application ownership of candidate JS DNS/hosts and fixed the source parameter placeholder to off. Desktop hosts-only runtime support was not claimed.
- Updated graph/resource source bindings without changing assets/default routing. Added optional service projections in separate directories, preserving application import/real-connection acceptance boundaries.

## v6.0.21-meow.6 / v6.0.21-meow.4 (2026-10-28)

- Moved Google FCM from download updates to Google services. The 15 domain and 26 IPv4 predicates, rule order and 55 policy groups remained unchanged. Other push services, DNS and fake-IP were unchanged. AEROVE Lite application acceptance remained independent.

## v6.0.20-meow.5 (2026-10-27)

- Pinned real beta18 Smart execution rejected old ad shards against the 500,000 native dot-separated-label budget. Resharded using actual pinned Rust-reader expansion into four ad and two China-site shards, preserving safety limits.
- All 111 projected MRS assets passed the pinned Rust reader and unchanged application header/entry budgets. New projection: 153 providers / 172 rules / 55 fixture groups. Native-leaf union verification, full application preflight, JNI, APK, HTTP and VPN were still pending at this entry; CI had not run. See [splitting evidence](RESOURCE-SPLITTING.md).
- Official Meow YAML v3, shared fused assets and routing source retained original bytes. This was a Lite-specific projection.

## v6.0.20-meow.4 (2026-10-27)

- In response to real beta16 per-resource MRS admission failure, losslessly derived three shards from 411,634 ad domains while retaining limits including 250,000 entries / 500,000 dot-separated labels. Full native round-trip sets matched the original asset.
- JS expanded same-target references consecutively at the original RULE-SET position, preserving no-resolve, proxy/header and other provider metadata; reused 148 other resources. Official Meow YAML/shared fused bytes were unchanged.
- Added dedicated asset generation/checking, pinned converter, release-batch closure and binary-identity constraints. Candidate totals: 151 resources, 170 main rules. Real application preflight, full prepared validation and VPN/real routing awaited AEROVE integration acceptance.
- Rechecked beta16 production validation wiring and actual individual Android executions; updated support queue/tutorial. Removed completed wiring from old pending items while tracking custom-header transmission, complete resource retesting and real routing.

<a id="2026-10-24--准入与联调证据同步"></a>

## 2026-10-24 — Admission and integration evidence synchronized

- Checked pinned application commit/external candidates, recording the actual scope of 74 JVM tests, AndroidTest compilation and 149 asset readbacks. Production factory, Geo context and named-proxy downloading still awaited integration.
- Added [VALIDATION](VALIDATION.md), distinguishing progress from early interface snapshots. Improved README, support queue and separate download buttons without changing scripts or rule semantics.

## v6.0.20-meow.3 (2026-10-24)

- Organized clients in parallel: AEROVE Lite JS, usage, interface evidence and history moved to a separate directory; official Meow native YAML stayed in its client directory.
- Entry point `AeroveLite(meow).js` continued using shared `tools/generate-meow.js`, unchanged routing/failure behavior. The shared adapter manifest resides in the core-family directory.
- Retained historical interface snapshots and pending status; AEROVE client wiring/APK integration proceeded independently.

## v6.0.20-meow.2 (2026-10-24)

- Included routing JS in shared Meow generation; AEROVE retained separate host-interface/consumer documentation.
- Added native YAML entry points for the official core/Android/iOS. Real official v0.26.1 configuration validation passed; application acceptance, HTTP downloads and real routing remained pending.

## v6.0.20-meow.1 (2026-10-24)

- Added pre-adapted routing JS, generator and input/output hash manifest, reusing node classification, grouping and ordered fused rules without changing routing authority.
- Preserved application DNS, hosts, sniffing, ports, mode, controller and TUN. No Mihomo global settings or TLS fingerprints; failures throw and preserve input.
- Added support-queue status `pre-adapted-awaiting-app`. Application admission, direct logical rules, Android QuickJS and real routing remained pending.
- Regenerated through the shared refresh chain and included in release batches. Independent CI verifies generation drift/local JS behavior while keeping application acceptance pending.
