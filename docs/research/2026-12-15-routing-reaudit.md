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
