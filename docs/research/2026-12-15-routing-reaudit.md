# Routing re-audit and v6.0.28 changes (2026-12-15)

Second-day evidence update for v6.0.28. The GitHub rule-repository sweep and
official client version check were repeated after the 2026-12-14 v6.0.27
publication. The routing authority remains
`rulesets/source/routing-graph.js`; this page records what changed, what was
rejected, and the remaining boundaries.

## What changed upstream (2026-12-01 .. 2026-12-15)

- **VPSDance/ai-proxy-rules** added Youdao AI (12-02), iFLYTEK Spark/Astron
  (12-14), Google AI and OpenAI domains. Nearly all were already fused; only
  `qanything.ai` was uncovered and is routed to the domestic policy.
- **v2fly/domain-list-community** added `category-cn-expat`, SourceForge to
  `category-dev`, new OpenAI/bybit/NTP records, and `qwen.ai`/`g`. Most are
  already covered; `bybit.eu` and `bybit.kz` were missing and are pinned to the
  crypto policy.
- **KaringX/karing-ruleset** published a `category-ai-chat-!cn`-derived set
  (12-14) that independently lists `pplx.ai`, `deepwiki.com`, `clipdrop.co`
  and `gateway.ai.cloudflare.com` as AI.
- **DustinWin/ruleset_geodata** classified local proxy dashboards
  (`yacd.metacubex.one`, `metacubexd.pages.dev`, `dash.sing-box.app`,
  `sing-box-dashboard.sagernet.org`, `metacubex.github.io`) as private/direct.
- No rule-relevant commits in MetaCubeX/meta-rules-dat, Loyalsoldier/clash-rules,
  MiHomoer/MiHomo-Hagezi, szkane/ClashRuleSet, Accademia. blackmatrix7 remains
  archived. ACL4SSR's two new GFW entries were already covered.

## Client versions checked (2026-12-15)

No new stable rule/DNS fields since v6.0.27 for mihomo 1.19.35, Clash Party
2.0.5, CMFA 2.11.38, OpenClash 0.48.002, FlClash 0.9.5, sing-box 1.14.9,
Karing 1.2.28.3100, Egern 2.22.0, Surge iOS 6.1, Loon 3.5.3, Quantumult X 1.8.1,
Shadowrocket 2.2.93, Xray-core 26.11.9, Passwall 26.12.13-1, Passwall2 26.12.1-1.

New releases recorded in REFERENCE notes without changing artifact baselines:

| Product | Change | Decision |
| --- | --- | --- |
| meow-rs v0.31.2 | v0.31.0 adds `dns.respect-rules`, default strict routing validation; v0.31.2 adds `nameserver-policy-exclusive` | Reference only; generated Meow/AEROVE baseline unchanged |
| Stash 5.1.0 stable / 5.2.0 beta | Native `smart` group reaches stable; rule-list UI and transport changes | Generated Stash profiles stay `url-test`; no new rule types enabled |
| FlClash v0.9.6-pre.3+1 / pre.4 | Concord prerelease; optional provider `behavior`/`format`; mixed domain+IP sets | Stable v0.9.5 baseline kept; generated profiles stay explicit |
| sing-box 1.15.0-beta.1 | IKEv2 endpoints/DNS server; 1.15 migration deprecates TUN `stack` (removal 1.17) and DNS address-filter fields | 1.14.9 artifacts unchanged; observation only |
| v2rayN 8.0.5 prerelease | Routing rule conditions become AND semantics | Stable 7.25.6 artifacts unchanged |

## Defects fixed in v6.0.28

| Defect | Evidence | Fix |
| --- | --- | --- |
| `szkane-proxygfw` carried ccTLD suffixes `eu hk jp kr sg tw us ca` | Every unmatched `.jp/.hk/.tw/...` host went to `🚫 受限网站`; 357 listed entries across intl-site, cn-site, games and cnmedia were shadowed | Drop those 8 suffixes from the provider normalization |
| Steam/Roblox apexes were swallowed by GFW sets | `steampowered.com`, `steamcommunity.com`, `roblox.com` in `geosite:gfw`/`loyalsoldier-gfw`/`szkane-proxygfw`; game-intl runs later | Drop from the three GFW providers and pin them in the game-intl section (`nintendo.co.jp` now reaches games after the `.jp` drop) |
| `acc-microsoftapps` used 56 domain-like keywords as substrings | `live.com` captured `pplive.com`, `chinalive.com`, `huoshanlive.com`; `office.com` captured `yiqioffice.com` | Convert all domain-like keywords to suffixes (padding-aware override) |
| `acc-prerepaireasyprivacy` used `todesk.com`/`aqara.com` keywords | `autodesk.com` matched `DOMAIN-KEYWORD,todesk.com` and was blocked as an ad | Convert domain-like keywords to suffixes; `autodesk.com` now routes to Tools |
| Download provider used bare keyword `thunder` | Thunderbird, Thunderstore, War Thunder and Aces of Thunder all went to `📥 下载更新` | Drop `thunder`; Xunlei keeps `xunlei` + process rules; Thunderbird goes to Tools, game hosts to Games |
| `szkane-ai` bare keyword `bing` | `akbing.com`, `bing400.com` routed to AI | Drop the keyword; explicit Bing/Copilot endpoints remain |
| `cbsnews.com` routed to AI | The szkane AI list contains `cbsnews.com` | Pin in `scki-intl-site-guard` |
| Microsoft shared suffixes in szkane AI | `live.com`, `windows.net`, `msn.com`, `virtualearth.net`, `azurewebsites.net`, `msftoffers.com` matched AI before Microsoft | Pin in `scki-microsoft-live-guard` |
| Shared social/CDN and creator platforms captured | `facebook.net`, `platform.twitter.com`, `guilded.gg`, `patreon.com`, `substack.com`, `fantia.jp`, `ko-fi.com` | Pin in `scki-social-guard` |
| Domestic sites in the AI block | `hexun.com`, `variflight.com` | Pin in `scki-cnsite-guard` (with `qanything.ai`) |
| Shared infrastructure in the AI block | `uservoice.com`, `intercomcdn.com` | Pin in `scki-tools-guard` |
| Long-tail AI/uncovered or GFW-captured | HeyGen, Synthesia, Udio, Kling (`kling.ai`), Black Forest Labs, fal.ai, Anyscale, SambaNova, Voyage AI, Phind, Aider, Descript, Otter, Gamma, Tome, Copy.ai, Writesonic, QuillBot, Hailuo video, Perplexity subdomains, Clipdrop, Lovart | Add to `scki-ai-supplement`; `genspark.ai` (ad-blocked) to `scki-adfp-ai` with a registry record |
| Missing finance/crypto/stream/game domains | US brokerages and banks, Web3 infrastructure, long-tail streaming and publishers | Pin in the payments, crypto, stream-other and game-intl sections |
| Local dashboards unreachable when proxy fails | Panel hosts matched GFW/intl/tools | Pin exact hosts to DIRECT in `scki-local-direct` |

## Deliberately not adopted

- Whole `category-cn-expat` / `category-ai-chat-!cn` / `category-ai-cn`
  providers: high overlap, would add bloat.
- Moving the GFW block after every business segment: segment IDs are
  positional and a legacy snapshot tool hardcodes them; the provider-level drop
  plus targeted guards achieves the same measurable routing fixes.
- Rolling anti-AD/hagezi daily feeds: the frozen-feed policy is intentional.
- DustinWin NTP/STUN fake-IP realip method: DNS mapping-semantics change without
  device evidence, matching the v6.0.27 decision.
- Meow native YAML / AEROVE field changes for v0.31.x: documentation tracking
  only; no generated baseline change.

## Verification

- `node tools/validate-js-overwrites.js` – Smart/Normal/FlClash pass.
- `node tools/validate-artifact-contracts.js --strict-ruby` – 2315 checks over
  22 artifacts pass (one pre-existing OpenClash `.conf` version warning).
- `node tools/generate-karing.js --check` – 96 rules, 19 source assets.
- `node tools/validate-adfp-exceptions.js` – 49 records.
- `node tools/validate-process-name-direct.js`,
  `validate-generated-remote-asset-size.js`, `validate-readme-locales.js` – pass.
- Ordered-rule semantics are approved in `rulesets/source/semantic-approval.json`
  with bounded witnesses and acknowledged undecidable/truncation limits.
- probe verification after rebuild: `autodesk.com → 工具与服务`,
  `pplive.com/yiqioffice.com → 国内流媒体`, `steampowered.com/roblox.com/
  nintendo.co.jp/thunderstore.io/warthunder.com → 国外游戏`,
  `thunderbird.net/w3schools.com/dropbox.com → 工具与服务`,
  `live.com/windows.net → 微软服务`, `cbsnews.com → 国外网站`,
  `genspark.ai/heygen.com/pplx.ai → AI 服务`, dashboard hosts → DIRECT.

## v6.0.29 follow-up (top-domain audit, 2026-12-15)

A probe of the OpenDNS top-10,000 domains against the v6.0.28 corpus exposed one
systemic bug and several single-domain misroutes:

- **PreRepairEasyPrivacy direct block was treated as ads.** The provider is bound
  to the ad policy, but its Step 1 block carries `DIRECT` corrections (and one
  policy-less entry) for `msftncsi.com`, `msftconnecttest.com`, Tencent
  ad-platform developer hosts, `i4.cn`, `byteimg.com`, ByteGecko CDNs, taobao
  `click.simba`, `p.s.360.cn`, `ufosdk.baidu.com`, `qchannel0*.cn`, `svc2.sc.com`,
  `17track`, `dmallcdn`, `todesk.com`, `aqara.com`, `mairuan.com` and
  `piaohua.com`. All 28 entries moved to `scki-local-direct` (DIRECT before ads)
  and were dropped from the ad provider; `click.redditmail.com` moved to the
  social guard. The provider normalizer now matches type/value pairs so entries
  with embedded policy columns can be filtered.
- **Bing search went to AI.** `szkane-ai` carried the whole Bing domain block;
  Bing suffixes are now dropped from that provider while Copilot-specific hosts
  remain in the earlier copilot provider, so `bing.com` reaches the `bing`
  provider in Tools (148 fused providers / 167 rules after this change).
- **Google country domains went to AI.** `googlehosted.com`, `googlepages.com`
  and `google.co.hu` matched szkane-ai's bare `google` keyword. The keyword was
  dropped there and replaced with an inline `DOMAIN-KEYWORD,google` rule in the
  Google section so previously uncovered Google domains stay on Google.
- **Keyword overreach** `sentry` (vpsdance-ai-coding) captured `certsentry.com`;
  `okx` (szkane-web3) captured `gimokxo.org`. Both bare keywords are dropped;
  `okx.com` remains covered by its explicit suffix.
- **Qualtrics** (`qualtrics.com`) was misrouted to Downloads by the Intel
  provider; pinned in the tools guard.

All artifacts, REFERENCE files and README files were regenerated or refreshed
for v6.0.29; all 17 client README pairs now show the current artifact version
`v6.0.29-*`, Build `2026-12-15` and the 2026-12-15 client version notes.

## v6.0.30 deep optimizer, Xray QUIC fix and community sweep (2026-12-15)
- **Fused optimizer**: exact sibling CIDR supernet aggregation (same family, type and modifier only; single half-prefixes are left untouched) and pure literal  containment pruning (wildcard tokens skipped). The rebuilt manifest reports , , ; no rule coverage is widened.
- **Provider normalization**: bare  /  /  /  entries now obey , so the bare Bing entries in  are dropped as well.
- **Keyword-overreach guards**: , , , ,  and  (bare  /  /  /  /  /  keywords) are pinned to the international-site guard.
- **GitHub release assets**:  and the five GitHub production S3 buckets are pinned to the Tools guard ahead of the earlier  international-site suffix;  now probes to Tools.
- **DNS baseline**: Mihomo-family fake-ip-filter adds , ,  and ; Stash and Meow inherit the CMFA list.
- **Code-review fix**: the  rule previously flattened to  in v2rayN Xray JSON, inverting the QUIC policy. It now maps to  with a regression test and contract check.
- **Community sweep**: GitHub rule repositories, Reddit, linux.do, V2EX and technical blogs were checked alongside the 2026-12-15 client releases; no newer stable client release or unique rule category was found. DNS verification notes for system-level Private DNS / browser DoH / IPv6 / SVCB were added to the [DNS guide](../guide/dns-and-verification.md).
- All client artifacts, README files and CHANGELOG entries were refreshed for v6.0.30.
## v6.0.31 keyword-root fixes, Tranco audit and FlClash Concord (2026-12-15)
- **Upstream bare-keyword root fixes**: `routing-graph.js` normalization adds `replaceDomainKeywords` instead of relying only on scattered guards. `acc-vf-revolut` drops `revolut`; `acc-vf-monzo` replaces `monzo` with `monzo.com`/`monzo.me`; `acc-vf-wise` replaces `transferwise` with `transferwise.com`/`wise.com`; `acc-bank-us` replaces `zelle`/`zellepay` with `zelle.com`/`zellepay.com`; `gemini` replaces `colab` with `colab.google`/`colab.research.google.com` (Google coverage stays in the Google group via `DOMAIN-KEYWORD,google`); `stripe` replaces `stripe` with official Stripe suffixes. `szkane-ai` drops `grok`/`openai`/`colab`, and `vpsdance-ai-coding` drops `sift`/`openai` alongside the earlier `sentry` removal.
- **Tranco top-100k audit guards**: `adverts.ie`, five newspaper advert domains, `headspace.com`, `koodomobile.com`, `portalinmobiliario.com`, `letelegramme.fr`, `telegram.hr`, `presstelegram.com`, `stripes.com`, `stripe-club.com`, `3stripes.net` and `groklaw.net` are pinned to the international-site guard; the `ngrok` domains and `announcekit.app`/`announcekit.co` to the Tools guard; `grokipedia.com` to AI; `vkontakte.ru` to social (removed from ads); `kwai.com` to Chinese streaming (previously caught by ads).
- **Upstream update**: v2fly #4445 adds `youtube-3rd-party.com` (YouTube guard). No new stable client release landed on 2026-12-15; the FlClash v0.9.6-pre.4 prerelease moves to the Rust Concord core and gets its own static-profile entry.
- **Defensive code hardening**: bare trailing dots (`example.com.`) are stripped during normalization; the Sing-box generator's redundant `domain_suffix` filter now checks only pure `domain_suffix` rules whose `rule_set` target outbound/action is safe, avoiding removal of rules with a policy outcome.
- **FlClash Concord standalone entry**: added `Concord内核系/FlClash/FlClash(concord).yaml` (`v6.0.31-concord.1`), derived from the same CMFA sections, keeping 22 regional `url-test` groups + 33 business groups + `♻️ 全球自动`, 148 fused providers and 167 rules. Providers declare `format: mrs`/`format: yaml` explicitly; `geox-url` keeps only Concord-supported `mmdb`/`asn`/`geosite` and `profile` keeps `store-selected`/`store-fake-ip`; `geodata-mode`, `geox-url.geoip` and `profile.tracing` are removed. Added bilingual README, REFERENCE and CHANGELOG files, fused-build/business-DNS/validation hooks and `tools/tests/flclash-concord-profile.test.js`; live FlClash v0.9.6-pre.4 import and connection acceptance remain pending.
- **Documentation**: added the Sing-box `action: resolve` FAQ and macOS 27 process-rule note; all client artifacts, the capability matrix (16 products), README files and CHANGELOG entries were refreshed for v6.0.31.
## v6.0.32 deep rule re-audit, TLD/keyword root fixes and community sweep (2026-12-15)
### Research and official client review
- **GitHub rule repositories**: reviewed MetaCubeX/meta-rules-dat, Loyalsoldier/clash-rules, Loyalsoldier/v2ray-rules-dat, v2fly/domain-list-community, blackmatrix7/ios_rule_script, ACL4SSR/ACL4SSR, dler-io/Rules, Cats-Team/AdRules, privacy-protection-tools/anti-AD, plus the high-star community repos Aethersailor/Custom_OpenClash_Rules (6933★; Rule-Bot collects MATCH candidates for manual review), QuixoticHeart/rule-set (797★; recommends MRS for mihomo/Stash and SRS for sing-box instead of classical) and **AIsouler/MyClash** (1472★, MIT, updated 2026-12-14, with mihomo and Concord override scripts, static configs and QuickJS tests). This repository's fused pipeline already emits 106 MRS + 78 SRS files and keeps classical only for keyword/regex/process rows; no automatic Rule-Bot upload or unreviewed rules were adopted. `blackmatrix7/ios_rule_script` remains archived (last commit 2026-10-27) and stays on the frozen-source ledger.
- **AIsouler/MyClash merits and merge**: read its README, DNS/hosts flow, FlClash Concord guide, mihomo/concord scripts, static configs and tests. Merged the missing download-client process names from `Rules/DownloadApps.txt` that the archived blackmatrix7 Download provider lacks (`aria2`/`aria2.exe`, `DownloadSDKServer.exe`, `nvcontainer.exe`, `qbittorrent-nox`, `ThunderVIP.exe`, `transmission-daemon`, `transmission-daemon.exe`, `transmission-qt.exe`) into `download-guard.list`, plus its `prefixRules` domestic IoT domain `ctaiot.com` into `cnsite-guard.list`. Its Concord guide independently supports omitting `external-ui`, `path-in-bundle`, `tun.stack`/`auto-redirect` and avoiding `bbr3` (Concord has no BBR v3). Evaluated but not merged: wholesale subscription private DNS/hosts/server rewriting (this repository's Node-DNS adapter intentionally accepts only active-node exact-IP hosts to avoid trusting unverified subscription rewrites), multiplier/residential group and icon systems (fixed 55-group contract), nested `RULE-SET,cn_ip,no-resolve` inside `blockForeignQuic` (Stash and other clients' nested RULE-SET support lacks device evidence; private and CN domain guards already precede it), and a post-`MATCH` `NETWORK,UDP,REJECT` rule (the JS validation contract requires MATCH to be final and terminal-rule semantics differ across Stash/Egern/sing-box).
- **Upstream deltas on 2026-12-15**: v2fly/domain-list-community #4445 only adds `doubleclick.ne.jp @ads` (already covered by the ad keyword) and `youtube-3rd-party.com` (already in the YouTube guard from v6.0.31). dler-io/Rules' 2026-12-12 commit routes its own `dot.dler.io`/`doh.dler.io` DNS and IPs directly; this is personal infrastructure and was not adopted. MetaCubeX/Loyalsoldier/anti-AD automatic refresh introduced no new rule category.
- **Reddit / linux.do / Google community**: linux.do topic 3206018 (2026-11-19) reports that Clash Verge TUN + Fake-IP sent cloudflared to `198.18.0.x:7844`, breaking QUIC/TLS until direct and fake-IP whitelist entries were added. Community Tailscale guides likewise add `+.tailscale.com`/`+.tailscale.io` to fake-ip-filter while retaining the `100.64.0.0/10` exclusion. Mihomo/Clash Meta routing guides repeatedly warn that `DOMAIN-KEYWORD` is substring matching and overreaches; suffix or exact hosts are preferred.
- **Client versions and official docs**: mihomo v1.19.35 (2026-12-12) remains current; the 2026-12-15 Alpha build adds Tailscale outbound `advertise-tags` (#3632), REST group-delay testing that preserves a fixed selection (#3626), macOS `KERN_PROCARGS2` process-path fallback (#3630), and a DIRECT UDP source-port collision self-loop fix (#3616). Clash Party v2.0.5 (2026-11-20) is current; post-release HEAD fixes process-name validation, macOS TUN system DNS and subscription-edit validation. CMFA v2.11.38 (2026-12-12) fixes VPN hotspot private-network bypass. sing-box 1.14.9 (2026-12-11) is stable; 1.15.0-beta.1 (2026-12-12) adds IKEv2 endpoints/DNS server and main switched Windows builds to `sing-box-for-windows` on 2026-12-14; the 1.15 migration still deprecates TUN stack/DNS address-filter fields. Karing v1.2.28.3100 (2026-12-13) fixes Naive/TLS/xhttp h3/udp_over_tcp. v2rayN 8.0.5 prerelease (2026-12-13) adds WebUI/headless WebAPI, subscription domain pre-resolution, MASQUE/WARP, XDRIVE and multiple CustomOutbound, and its 2026-12-14 fix validates SRS rule-set names against path traversal (#10839); stable 7.25.6 and Xray-core v26.11.9 routing JSON are unchanged. Passwall 26.12.13-1 (2026-12-13) dev commits add a plugin-side sing-box QUIC sniff fallback rule and Xray mux compatibility without changing the fused SRS shunt files. No stable rule/DNS schema change invalidates the generated artifacts; English/Chinese REFERENCE notes were updated.
### Root-cause defects found in deep review and optimizations
| Defect | Evidence | Fix |
| --- | --- | --- |
| Fused canonicalization treated `DOMAIN-KEYWORD` as an FQDN and stripped trailing dots | 53 source keywords such as `analytics.`, `aqara-camera-*.`, `missav.`, `adjust.`, `plausible.` were widened; `analytics.` became `analytics` and top-100k audit showed 11 keyword hits, with `analyticsinsight.net`, `analyticsindiamag.com`, `analyticsvidhya.com` and `analytics-shop.com` blocked as ads | `canonicalizeEntry` now normalizes only DOMAIN/DOMAIN-SUFFIX/DOMAIN-WILDCARD as FQDNs; `DOMAIN-KEYWORD` is lowercased with trailing dots retained, and the ordered-semantics analyzer `matchEntry` matches that literal substring behavior with regression assertions |
| `mirrors/UK.list` sits in the EU streaming segment but contained bare `DOMAIN-SUFFIX,uk`/`co.uk` | 285 of 308 top-20k EU-streaming routes matched the generic `uk` suffix (gov.uk, ac.uk, banks, press, universities); 1,393 `.uk` domains occur in top-100k | Remove `uk`/`co.uk` from the mirror and add `DOMAIN-SUFFIX,uk,🌐 国外网站` to `GENERIC_INTL_EDGE_FALLBACK_RULES` after streaming segments; explicit BBC/ITV/Sky Go hosts remain in EU streaming |
| `geosite:cn` carried bare `+.ms`/`+.full`, sending Montserrat `.ms` domains to CN site | Top-20k `mcas.ms`, `whiteboard.ms`, `1u.ms`, `rbl.ms` matched `DOMAIN-SUFFIX,ms` as `🏠 国内网站`; top-1m has 99 `.ms/.full` domains | Drop `ms`/`full` for provider `cn` and add `DOMAIN-SUFFIX,ms,🌐 国外网站` to the international fallback; `aka.ms`/`1drv.ms`/`sfx.ms`/`svc.ms`/`gfx.ms`/`wbd.ms` still match Microsoft rows and `google.ms` matches Google |
| Bare keywords routed unrelated services into AI/Tools/Ads/EU streaming | `datadoghq.com` (#283) went to AI, conflicting with the exact ChatGPT telemetry exception; `gmail.org`/`gmail.co` went to AI; `christojeanneclaude.net` went to AI; `antigravity.tech` went to AI; 21 top-100k `registry` hits (`myregistry.com`, `dupontregistry.com`, `registry.in`, etc.) went to Tools; `pancakeswap.finance` was ad-blocked; `skygolf.com`/`seatoskygondola.com` went to EU streaming | `szkane-ai` drops `datadoghq`/`gmail`/`antigravity` and replaces bare `claude` with `claudeassets.com`/`claudecdn.com` (`claude.app/dev/site`, `claudeusercontent` etc. stay covered by existing exact providers); `vpsdance-ai-coding` drops `datadog`; `tools-guard` pins `datadoghq.com` and `helm.sh`; `szkane-developer` drops `registry`; `advertising` drops `pancakeswap` (official hosts are covered by Crypto); `skygo` replaces its keyword with `skygo.com`/`sky.de`/`sky.it` |
| TUN + Fake-IP prevented local tunnel/control-plane real DNS | Community cloudflared connections hit `198.18.0.x:7844` and timed out; Tailscale control-plane login timed out | All 7 owned projections (3 JS files, CMFA, Concord YAML, 2 OpenClash) add `+.argotunnel.com`, `+.tailscale.com`, `+.tailscale.io` to fake-ip-filter; Stash/Egern/Meow/Aerove regenerate from the authoritative sources and validators assert the entries |
### Probes and boundaries
- Probes confirm: `analyticsinsight.net`/`analyticsindiamag.com`/`analyticsvidhya.com` are no longer blocked; `datadoghq.com`, `www.datadoghq.com`, `registry.helm.sh` route to Tools; `browser-intake-datadoghq.com` stays exact AI; `datadoghq.eu` and `datadog.com` remain anti-AD blocked by explicit upstream entries; `pancakeswap.finance`/`pancakeswap.com` route to Crypto; `claude.app`/`claude.ai`/`claude.com`/`claudeassets.com`/`claudecdn.com` route to AI; `christojeanneclaude.net`, `gmail.org`, `antigravity.tech`, `skygolf.com`, `seatoskygondola.com`, `myregistry.com`, `dupontregistry.com` leave the wrong groups; `landregistry.gov.uk`/`gov.uk`/`ac.uk`/`voip.ms`/`whiteboard.ms` route to the international site; `bbc.co.uk`/`skygo.sky.de`/`skygo.sky.it`/`skygo.co.nz` stay in EU streaming; `aka.ms`/`google.ms` keep their business routes.
- Not adopted: automatic Aethersailor Rule-Bot MATCH upload; wholesale multi-client snapshot replacement; dler's personal DNS/IP direct rules; rolling unreviewed upstream feeds.
- Rebuild totals: `source_providers=525 source_rules=1028 segments=81 fused_providers=148 fused_rules=167 inline=19 mrs=106 srs=78 unresolved=0`; semantic approval, quality receipts, README localization manifest and all generated artifacts were refreshed for v6.0.32.
## v6.0.33 uncovered rule repositories, AI/Apple endpoints and carrier portals (2026-12-15)
### Newly surveyed repositories and findings
- **SukkaW/Surge (4807★, AGPL-3.0, updated 2026-12-14)**: the ruleset.skk.moe build pipeline separates `domainset`/`non_ip`/`ip` by whether DNS resolution is triggered; its `always-realip` module lists `time-ios.apple.com`, `*.srv.nintendo.net`, `xbox.*.microsoft.com`, `teredo.*.*`, `teredo.*.*.*`, `stun.*` and `lancache.steamcontent.com`; its AI source lists `geller-pa.googleapis.com`, `g.ai`, `openart.ai`, `groq.com`, `jasper.ai` and `livekit.cloud`. Adopted the AI/Apple gaps and fake-ip entries; did not import the AGPL corpus wholesale because the fused corpus, 55-group contract and single-source compilation already cover it.
- **powerfullz/override-rules (659★, MIT, 2026-12-14)**: commit `6c1befc` fixes Tailscale control-plane login under Fake-IP by adding `tailscale.com`/`*.tailscale.com` to fake-ip-filter; `ea15fd1` syncs the ShellCrash fake-ip list including `time-ios.apple.com`, `+.srv.nintendo.net`, `xbox.*.microsoft.com` and `teredo.*.*`. This independently corroborates the v6.0.32 Tailscale fix. Its `geosite:cn`/domestic music/bank blocks were not adopted because they change fake-IP mappings without device evidence.
- **ma-wenqian/ai-proxy-rules (14★, MIT, 2026-10-22)**: OpenAI/Claude/Apple Intelligence rules show `clau.de`, `claude.dev` and Apple relay/Siri/Private Relay endpoints are already covered by existing AI/Apple providers; they exposed `apple-cloudkit.com` (and siblings) being captured by the earlier Tools `developer` provider and the missing `livekit.cloud` ChatGPT advanced-voice host. Shared `segment.io`/`segment.com` stay ad-blocked; shared `cdn.auth0.com` stays Tools (v6.0.27 shared-SaaS decision).
- **n0de-sudo/Perfect-Rules (3893★, 2026-10-07)**: uses `GEOSITE,category-ai-!cn`/`category-ads-all`; its network-test list and Surge/Shadowrocket `udp-policy-not-supported-behaviour=REJECT`/`block-quic=all-proxy` settings already entered this repository in v5.4.22; no duplicate corpus adopted.
- **Lanlan13-14/Rules (578★, GPL-3.0, 2026-12-14)**: `pcdn.list` contains only `mcdn.bilivideo.com`/`mcdn.bilivideo.cn`/`szbdyd.com` (already CN media / ad feeds); per-title game rules are large and were not merged; its fake-ip list again corroborates Nintendo/Xbox/Teredo/time-ios entries.
- **Other newly checked repos**: Repcz/EgernRules (129★, blackmatrix7 Egern conversion fork; corroborates native Egern rule_set without MRS); REIJI007/AdBlock_Rule_For_Clash (384★) and Sing-box edition (157★) refresh every 20 minutes with no separate allowlist, so rolling feeds were not adopted; their `rcode://success` DNS suggestion changes DNS semantics and was rejected. luestr/ShuntRules (1890★, 2026-11-06) is README-only guidance; surgioproject/surgio (1823★, MIT) is a generator framework with no new rule data; SagerNet/sing-geosite (1038★)/sing-geoip (340★) are official sing-box datasets; PaPerseller/chn-iplist (1193★, MIT, 2026-12-03) mirrors the existing China IP fallback; Loyalsoldier/surge-rules (3249★, GPL-3.0) mirrors Surge sets; h2y/Shadowrocket-ADBlock-Rules (16736★, stale 2021), sve1r/Rules-For-Quantumult-X (3779★, last update 2026-02) and Z-Siqi/Clash-for-Windows_Rule (661★, stale 2025-12) are too old; 21stware/bowel (1464★) is a Mihomo native client rather than a rule set, and StashDock (1105★) was a false name match. No new client release or field change appeared on 2026-12-15 beyond the versions already recorded in REFERENCE and the v6.0.32 section.
### v6.0.33 fixes
| Defect | Evidence | Fix |
| --- | --- | --- |
| Carrier login/portal hosts were present in fake-ip-filter but still hit ad-block or fallback routing | `id6.me`, `mdn.open.wo.cn`, `opencloud.wostore.cn` and `auth.wosms.cn` were captured by `scki-fused-010-ad-domain`; `cmpassport.com` had no match; `wo.com.cn` was ad-blocked in the Sukka domestic audit | `clash/local-direct.list` pins `id6.me`, `cmpassport.com`, `open.e.189.cn`, `mdn.open.wo.cn`, `opencloud.wostore.cn`, `wosms.cn`, `10099.com.cn` and `wo.com.cn` to DIRECT before ads; probes confirm all DIRECT |
| AI endpoint classification gaps | `geller-pa.googleapis.com` was ad-blocked; `g.ai`/`openart.ai` were captured by GFW; `groq.com`/`jasper.ai` fell to the international-site catch-all; `livekit.cloud` was unmatched | `clash/adfp-ai.list` pins `geller-pa.googleapis.com` (ADFP registry `v6033-geller-pa`); `clash/ai-supplement.list` adds `g.ai`, `openart.ai`, `groq.com`, `jasper.ai` and `livekit.cloud` |
| Apple runtime hosts were taken by the earlier Tools `developer` provider | `apple-cloudkit.com`, `apple-mapkit.com`, `push-apple.com.akadns.net` and siblings routed to `🔧 工具与服务`, shadowing the Apple provider | `routing-graph.js` adds `dropDomainSuffixes` to `developer`, letting Apple provider route them to 🍎 苹果服务 |
| Missing NTP/Xbox/Nintendo/Teredo real-DNS entries | SukkaW/Surge `always-realip`, powerfullz/ShellCrash and Lanlan fake-ip lists | All 7 owned projections add `time-ios.apple.com`, `+.srv.nintendo.net`, `xbox.*.microsoft.com`, `teredo.*.*` and `teredo.*.*.*` to fake-ip-filter; derived Stash/Egern/Meow/Aerove regenerate |
- v6.0.33 keeps `fused_providers=148 fused_rules=167`, 81 segments and 106 MRS + 78 SRS; the 55-group contract is unchanged.
## v6.0.34 parallel subagent re-audit, incremental repositories and compiler hardening (2026-12-15)
### Parallel official client/documentation review
- No new stable rule/DNS field changes appeared from 2026-12-14 to 2026-12-15; the only new release was `meow-rs v0.31.3` (2026-12-15, config save three-way merge and lwIP TUN listener cleanup fixes). Stale version records were synchronized: meow-rs v0.31.3, Loon 3.5.4 (promoted stable 2026-12-10; new DNS/Host Map multi-address and per-domain/alias/SSID DNS servers), Quantumult X 1.9.1 (2026-12-11; removes `[general]` `reflected_routes`, which this repository never used), OpenClash dev 0.48.022 (12-13; 12-14 Gemini fix only in the streaming-unlock script), Stash 5.1.0 stable build 621 / 5.2.0 beta build 622, and sing-box MT App Store 1.14.12 (12-10). Documentation only; artifact baselines are unchanged.
### Newly surveyed repositories
- **Lynricsy/HyperADRules**: found two Volcengine business domains `ark.cn-beijing.volces.com` and `prod-chat-kimi.tos-cn-beijing.volces.com` without explicit coverage and documented whole-`volces.com` blocking risk (issue #24, 2026-07-28 commits); pinned both to `local-direct`. Its warning that empty ipcidr MRS providers fail real Mihomo initialization prompted a non-empty ipcidr MRS assertion (current 106 MRS contain no empty ipcidr set); its conservative conversion rule (skip paths/ports/unsupported modifiers rather than widen to whole domains) is recorded for future feeds.
- Other checked repos: xiaolai's Surge AI set and jinxinkai/clash-ai-rules are already covered; bgpeer/rules, Dushnilin/tachyon-lists, Master-Yoba/shadowrocket-rules and REIJI007's Sing-box edition are mirrors/format variants; razaxq's orphan rule-set branch URLs, Potterli20/hosts (upstream unmaintained), region-specific runetfreedom/Chocolate4U/K4Z3X0R sets, system DNS profiles, sing-box 1.11 `network_*` conditions, and auto-generated/personal configs conflict with the 55-group contract, positional segment IDs/URL contract or lack device evidence, so they were not adopted. Codeberg coverage remains incomplete due HTTP 429.
### Independent code-review fixes
- **Semantic witness generation for trailing-dot keywords (medium)**: `entryWitnesses('DOMAIN-KEYWORD,analytics.')` generated probes that could not match; `keywordWitnesses` now produces a valid positive host containing the literal keyword and a negative host that does not, covering trailing dots and hyphen-ending keywords; all current keywords have decidable positive/negative witnesses and regression assertions were added.
- **sing-box rule parsing**: `toSingRule` and the main loop now use `splitTopLevel` instead of naive `split(',')`, matching `toSingAndRule` and preventing silent field shifts for future rules with embedded commas.
- **Stash Subscribe scoping**: `extractSubscribeField` now locates the named `proxy-providers.Subscribe` block before reading four-space fields, preventing wrong provider URL/interval/path if more providers or field order changes.
- **Typed suffix normalization**: `normalizeMihomoMrsProviderEntries` strips trailing dots on typed DOMAIN/DOMAIN-SUFFIX values before `dropDomainSuffixes` checks, with a `DOMAIN-SUFFIX,ms.` regression.
- Non-functional cleanups: `optimizeEntries` skips `keywordSubsumedIndexes` when no keywords exist; `providerMatch` documents why same-policy provider unknowns do not block later matches.
### Independent corpus audit (Tranco top-1m and shadowing)
| Candidate | Current behavior | Action |
| --- | --- | --- |
| `wixsite.com` / `foo.wixsite.com` (#277) | Bare `DOMAIN-KEYWORD,wixsite.com` in `advertising` blocked the whole platform and shadowed the Tools `wixsite.com` suffix | Drop the bare keyword from `advertising`; keep specific ad subdomains and let Wix route to Tools |
| `qianfan.baidubce.com` | Blocked by an exact ad rule | Add to `cnsite-guard` as `🏠 国内网站` |
| `ezviz7.com`, `hicloudcam.com`, `ezvizlife.com` (Tranco #3/#13/#553) | Unmatched fallback while sibling `ezviz.com`/`hikvision.com`/`ys7.com` are CN site | Add to `cnsite-guard` as `🏠 国内网站` |
| `dnsapi12.com`, `okx-httpdns.com` | Ad-blocked by `dnsapi`/`httpdns` keywords; `dnsapi12.com` also conflicted with a later CN-site suffix | Add to `local-direct` before ads |
| `market.xiaomi.com` | Already real-IP in fake-ip-filter but ad-blocked | Add to `local-direct` before ads |
| `gandi.net` (#67) | French registrar misclassified into the CN-site feed | Add to `intl-site-guard` as `🌐 国外网站` |
| `sentry.io` and functional SaaS | Tools source rule shadowed by frozen anti-ad/AI feeds; `ipify.org` etc. blocked by exact ad entries | Keep frozen anti-AD telemetry policy and document the conflict; do not bypass the adfp mechanism or add an early Tools segment that would renumber IDs |
| `DOMAIN-KEYWORD,google` and similar | Third-party sites such as `9to5google.com` route to Google instead of international site, but both use proxy | Keep keyword for Google country domains; record as low-impact category difference |
| `akamai.com`, `nba.com`, `garmin.com`, `amd.com` in CN site | Upstream CN-site feed; possible China local sites/CDN, unclear impact | Leave unchanged pending verification |
- All v6.0.34 rule additions use early guards or provider overrides; the 55-group, 81-segment, 148-fused-provider and 167-rule contract is unchanged.
### Community-platform re-audit (V2EX, mihomo, Clash Verge, AWAvenue, blogs)
- Google AI placement: Gemini, AI Studio, NotebookLM, Antigravity and Jules domains are reached by the earlier Google segment, so those later AI-list entries are intentionally shadowed; all Google account and AI traffic shares `🔍 Google 服务` to avoid region drift. No rule split was made; the routing-policy guide now tells users to pin that group to a supported region when using Google AI.
- QUIC fallback order: the `block-foreign` rejection sits after early guard segments (including a few early AI/CDN hosts such as `a-api.anthropic.com` and `a-cdn.anthropic.com`). Reordering would force TCP for all early business segments and was not done without device evidence; the traffic-options guide now documents the boundary and the node `udp: true` / `DIRECT` fallback check.
- Content-CDN false positives: `p3-tt.byteimg.com` is already neutralized by the earlier `byteimg.com` direct suffix. Four other exact ad entries (`s2.hdslb.com`, `skynet.bilivideo.com`, `sf1-scmcdn-tos.pstatp.com`, `dm.video.weibocdn.com`) lacked reproducible content-use evidence and were left unchanged.
- DNS/TUN notes: existing `ipv6: false`, `fake-ip-filter-mode: blacklist` and absence of `SRC-IP-CIDR` avoid the reported rules; a restart-TUN note was added for stale fake-IP mappings after profile reloads. No client field or rule change resulted from these discussions.
## v6.0.35 compatibility and comfort enhancements (2026-12-15)
This release leaves the rule payload, 55-group default contract, 81 segments, 148 fused providers and 167 rules unchanged. Following the AIsouler/MyClash comparison, it adds opt-in comfort features without moving the routing authority:
- **Group icon metadata**: 59 deterministic repository-owned SVG icons under `docs/assets/group-icons/` are attached via `icon` to Mihomo JS, CMFA, Concord and OpenClash policy groups, including the conditional custom/chain groups. Stash stays without `icon` per its documented field set.
- **Bettbox-compatible switches**: the three desktop JS adapters declare `Compatible_With_Bettbox` in the first 2000 characters and expose `ruleOptionsEnable`, `serviceConfigs[].icon` and `policyGroupOptions`. Settings remain default-on; turning off one of the 24 optional service groups reuses business-profile semantics, removes the group and its dedicated rules, and retargets to protected China/non-China base groups.
- **Custom nodes and chain proxy**: top-level `SCKI_CUSTOM_PROXIES` accepts standard Mihomo proxy objects. Name collisions are prefixed `自建-`, duplicate custom names fail closed before writes, `🧩 自建节点` joins `🌍 全球节点`, and optional `SCKI_CHAIN_PROXY` routes custom nodes through `🔗 链式中转`, which selects from subscription nodes (skipped gracefully when none exist).
- **IPv4/IPv6 preference**: `nodeIpVersionPolicy` / `--ip-version` writes `ip-version: ipv4-prefer` or `ipv6-prefer` only to subscription nodes, never custom or built-in outbounds; conflicting both-on selections resolve to `off`.
- **Explicit enhanced Node-DNS**: `subscriptionAdapterProfile: enhanced` extends `adaptive` with active-node hosts eligibility and non-public/non-loopback source `nameserver` fallback resolvers, under the existing 512/128/64 caps and closure checks. Default remains `adaptive`; subscriptions still cannot select a profile.
## v6.0.36 WeChat process routing adjustment (2026-12-16)
Live Clash Party diagnostics on a user network showed that direct connectivity to Tencent endpoints used by WeChat Channels failed (`channels.weixin.qq.com`, `res.wx.qq.com`, `finder.video.qq.com` timeouts/refused) while the selected Hong Kong proxy path succeeded. The source graph forced `Weixin.exe`, `WeChatAppEx.exe` and `WeChat.exe` to `DIRECT` through `rulesets/supplemental/clash/local-process-direct.list` before business-domain groups, so group selections could not take effect. Removing these three process entries from the supplemental DIRECT list lets WeChat processes follow normal rules: exact early DIRECT exceptions (`scki-adfp-direct` for HTTPDNS/connection hosts), advertising guards, then domain policies such as `🏠 国内网站`, `📺 国内流媒体`, `📥 下载更新` and `🌐 国外网站`. The 55-group contract, rule order, segment IDs and other process rules (QQ.exe, remote-desktop tools, VPN tools) remain unchanged; all generated clients are rebuilt from the same source. Callers that need direct WeChat can select `DIRECT` in the relevant groups or keep a local client override.
