[**English**](README.md) | [中文](README.zh-CN.md)

<picture>
  <source media="(max-width: 600px)" srcset="../../docs/assets/readme/page-rules-source-mobile.svg">
  <img src="../../docs/assets/readme/page-rules-source.svg" alt="Supplemental rule sets and bounded exceptions by client syntax" width="100%">
</picture>

# Supplemental Rule Sets

This directory contains small repository-owned rule sets for manual overrides
that should not stay as scattered inline rules in product profiles.

[![Documentation](../../docs/assets/readme/nav-docs.svg)](../../docs/README.md) [![Downloads](../../docs/assets/readme/nav-downloads.svg)](../../docs/guide/downloads.md)

Documentation：[docs/README.md](../../docs/README.md) · Downloads：[downloads.md](../../docs/guide/downloads.md)

- `clash/`: Clash classical syntax. Used by Mihomo, CMFA, OpenClash, Stash,
  Shadowrocket, Surge, Loon, and the SingBox generator expansion path.
- `surge/`: Surge Mac-only process rules. Mobile profiles do not consume these.
- `quantumultx/`: Quantumult X native lowercase syntax for remote filters.
- `egern/`: Egern native YAML rule-set syntax generated from `clash/` by
  `tools/generate-egern-supplemental.js`. Process rules are skipped because
  Egern does not expose Clash-style `PROCESS-NAME`.

Rules here intentionally omit policy targets. Each product binds the rule set to
the correct policy in its own syntax.

`clash/local-process-direct.list` is the exact-name Windows desktop direct
whitelist. `WorkPro.exe` and `WorkProWebProcess.exe` are repository-maintained entries guarded by
`tools/fixtures/process-name-direct-tools.json` so it cannot be lost during a
future fused-rule rebuild.

`adfp-*.list` files are deliberately narrow false-positive guards that run
before broad ad/privacy feeds. `adfp-ai.list` protects verified ChatGPT
telemetry hosts whose parent Sentry or Datadog domains occur in those feeds.

`adfp-ai.list` also protects the exact Claude Desktop hosts
`a-api.anthropic.com` and `a-cdn.anthropic.com`. Anthropic lists both in its
[Desktop network requirements](https://code.claude.com/docs/en/desktop#network-access-requirements)
for loading application code and user content (checked 2026-10-13). The current
ad feed otherwise matches both before the general AI providers. These exact
exceptions do not exempt other Anthropic subdomains or optional telemetry.

`adfp-ai.list` protects the exact GitHub Copilot suggestion endpoint
`origin-tracker.githubusercontent.com` before the broad ad feeds. GitHub lists
it in the [Copilot allowlist](https://docs.github.com/en/copilot/reference/copilot-allowlist-reference#specific-required-domains)
and requires it for [public code detection on GHE.com](https://docs.github.com/en/enterprise-cloud@latest/copilot/reference/copilot-allowlist-reference#copilot-on-ghecom).
The baseline rejects this hostname before it reaches its normal service rules.
The exception leaves the separate Copilot analytics hosts subject to the ad feeds.

Inline single rules in main product files are allowed only when the rule cannot
be represented safely as a supplemental rule set, such as port rules, logical
AND/OR/NOT rules, platform-local syntax traps, or documented engine gaps.

## Routing audit CA and Microsoft mail exceptions

The 2026-10-04 logged routing audit records shared certificate-status endpoints misclassified by Apple vendor keywords and Microsoft mail category collisions. Its source evidence is retained in [the historical audit](../../docs/research/2026-10-04-routing-priority-audit.md). The four exact hosts crl3.digicert.com, crl4.digicert.com, ocsp.digicert.com, and ocsp.sectigo.com use DIRECT; sibling CA hosts are not exempted. mail.live.com and the bounded outlook.live.com suffix retain the reviewed foreign-mail category. Registry records include positive and negative boundary examples; the regression named confirmed routing audit collisions retain their declared business policy also preserves game/Microsoft advertising rejection. These finite checks do not establish live traffic behavior.

## WeChat connection endpoint exceptions

`clash/adfp-direct.list` protects only the exact `DOMAIN` hosts `szlong.weixin.qq.com`, `hklong.weixin.qq.com`, and `hkshort.weixin.qq.com` with DIRECT before the ad feeds. Tencent's first-party [captured WeChat service-discovery response](../../docs/research/2026-10-16-wechat-issue-187.md) lists all three connection endpoints; the captured response, hash and [Huawei's independent connection allowance](https://support.huaweicloud.com/qiankuncmn-qiankuncs/qiankuncs_cmn_uaa_01_1011.html) for `szlong.weixin.qq.com` are documented in the [bounded Issue #187 review](../../docs/research/2026-10-16-wechat-issue-187.md).

These exceptions do not cover `weixin.qq.com` or child hosts. The advertising neighbours `ad.weixin.qq.com` and `log.weixin.qq.com` remain rejected. The regression checks first-match policy and matching boundaries; the reporter's real-device recovery still requires verification after reloading the configuration.

## Issue #203 DingTalk and Doubao compatibility exceptions

`clash/adfp-direct.list` gives only `static.dingtalk.com` and `mcs.doubao.com` exact-host DIRECT exceptions before the ad feeds. [Issue #203](https://github.com/IvanSolis1989/Smart-Config-Kit/issues/203) reports image breakage with both hosts rejected; the frozen HaGeZi Ultimate payload and generated domain rules reproduce their rejection. The first-party [DingTalk CLI discussion](https://github.com/DingTalk-Real-AI/dingtalk-workspace-cli/issues/273) documents `static.dingtalk.com/media/` image URLs.

[HaGeZi issue #7801](https://github.com/hagezi/dns-blocklists/issues/7801) classifies `mcs.doubao.com` as telemetry. Allowing that exact host is a compatibility tradeoff based on the reported failure, and also permits its telemetry; this evidence does not establish that it serves images or that blocking always breaks Doubao. Parent and child domains are outside both exceptions; `log.doubao.com` and `resolver.dingtalk.com` remain rejected. Static routing regression cannot verify the reporter's recovery after reloading the configuration.
## v6.0.27 routing classification exceptions
The blackmatrix7 Copilot classical provider merges shared checkout, identity, search and support-widget suffixes with Copilot endpoints. Before this release `stripe.com` left through the AI group instead of the payments group, and `auth0.com`, `algolia.net`, `intercom.io`, `launchdarkly.com`, `identrust.com` were captured by the AI block instead of the tools/international guards. `clash/adfp-payments.list` now pins `stripe.com` to the payments policy, `clash/tools-guard.list` carries the shared SaaS suffixes, and `clash/intl-site-guard.list` carries `identrust.com`.
The same review found current-generation AI services that were uncovered or had drifted into the GFW and international catch-alls: `elevenlabs.io`, `lumalabs.ai`, `luma.ai`, `pika.art`, `ideogram.ai`, and `leonardo.ai`. `clash/adfp-ai.list` pins them to the AI policy before the broad feeds. `clash/youtube-guard.list` now pins the YouTube InnerTube and thumbnail hosts (`youtubei.googleapis.com`, `youtube.googleapis.com`, `youtubeembeddedplayer.googleapis.com`, `youtube-ui.l.google.com`, `wide-youtube.l.google.com`, `yt3.googleusercontent.com`) that the earlier `googleapis.com`/`googleusercontent.com` suffixes had shadowed, so YouTube APIs no longer leave through the Google group.
These are routing-classification exceptions only. Each domain was checked against its first-party service site on 2026-12-14; no claim is made that an ad feed currently blocks these hosts, and parent/child lookalikes are deliberately outside the suffix scope where noted in the registry.
## v6.0.28 routing and provider-normalization exceptions
The v6.0.28 audit found over-broad upstream entries and a handful of misrouted services. `clash/adfp-ai.list` adds `genspark.ai`, an AI service otherwise captured by the ad feeds. `clash/ai-supplement.list` adds current AI services (`udio.com`, `kling.ai`, `blackforestlabs.ai`, `bfl.ai`, `fal.ai`, `anyscale.com`, `sambanova.ai`, `voyageai.com`, `phind.com`, `aider.chat`, `heygen.com`, `synthesia.io`, `descript.com`, `otter.ai`, `gamma.app`, `tome.app`, `copy.ai`, `writesonic.com`, `quillbot.com`, `hailuoai.video`, `pplx.ai`, `deepwiki.com`, `deepwiki.org`, `clipdrop.co`, `lovart.ai`) and `gateway.ai.cloudflare.com`. `clash/social-guard.list` adds shared social/CDN and creator-platform hosts (`facebook.net`, `platform.twitter.com`, `guilded.gg`, `patreon.com`, `patreonusercontent.com`, `substack.com`, `substackcdn.com`, `ko-fi.com`, `fantia.jp`). `clash/tools-guard.list` adds shared SaaS, software, study, storage and password tools. `clash/microsoft-live-guard.list` restores Microsoft consumer/Azure suffixes that the szkane AI list captured. `clash/intl-site-guard.list` pins `cbsnews.com` and `clash/cnsite-guard.list` pins `hexun.com`, `variflight.com`, and `qanything.ai`. `clash/local-direct.list` pins the local proxy dashboards (`yacd.metacubex.one`, `metacubexd.pages.dev`, `dash.sing-box.app`, `sing-box-dashboard.sagernet.org`, `metacubex.github.io`) to DIRECT.
Provider normalization in `routing-graph.js` drops the ccTLD-wide suffixes (`eu`, `hk`, `jp`, `kr`, `sg`, `tw`, `us`, `ca`) and the Steam/Roblox apexes from the szkane GFW list and the geosite GFW sets, converts Accademia MicrosoftAPPs and PreRepairEasyPrivacy domain-like keywords to suffixes (so `live.com` no longer captures `pplive.com`, `todesk.com` no longer captures `autodesk.com`), drops the bare `bing` keyword from szkane-ai, and drops the generic `thunder` keyword from the Download provider so Thunderbird, Thunderstore and War Thunder keep their own policies.
## v6.0.29 provider-normalization follow-up
`acc-prerepaireasyprivacy` is bound to the ad policy, but its upstream file contains a Step 1 direct-correction block. Its 28 Step 1 entries (`msftncsi.com`, `msftconnecttest.com`, `i4.cn`, `byteimg.com`, the ByteGecko/taobao/360/baidu/qchannel/sc.com/17track/dmallcdn/todesk/aqara/mairuan/piaohua hosts and the Tencent ad-platform developer hosts) were moved into `clash/local-direct.list` (DIRECT, evaluated before ads) and dropped from the ad provider. `click.redditmail.com` moved to `clash/social-guard.list` instead of being rejected. `clash/tools-guard.list` pins `qualtrics.com` (the Intel provider had routed it to Downloads).
`routing-graph.js` now drops Bing suffixes from `szkane-ai` so Copilot-specific hosts stay in the earlier copilot provider while plain Bing search reaches the dedicated `bing` provider in Tools; a `DOMAIN-KEYWORD,google` inline rule keeps Google country domains missed by the google provider on Google; `sentry` and `okx` bare keywords are dropped from the AI-coding and Web3 providers so `certsentry.com` and `gimokxo.org` are no longer captured.

## v6.0.34 corpus audit, HyperADRules allowlist and compiler hardening
The v6.0.34 rule corpus audit resolved remaining high-impact conflicts. `advertising` now drops the bare `wixsite.com` keyword (specific ad subdomains remain listed and the Wix provider keeps the service on Tools), `clash/cnsite-guard.list` adds Baidu Qianfan `qianfan.baidubce.com` and EZVIZ/Hikvision cloud domains (`ezviz7.com`, `hicloudcam.com`, `ezvizlife.com`), `clash/local-direct.list` adds Volcengine Ark/Kimi backend hosts from HyperADRules issue #24 (`ark.cn-beijing.volces.com`, `prod-chat-kimi.tos-cn-beijing.volces.com`), HTTPDNS endpoints (`dnsapi12.com`, `okx-httpdns.com`) and `market.xiaomi.com` (already a fake-ip-filter real-IP host), and `clash/intl-site-guard.list` pins the French registrar `gandi.net` as international. Compiler hardening in this release fixes trailing-dot keyword witnesses, typed-suffix normalization, colon-aware sing-box rule parsing, scoped Stash Subscribe parsing and non-empty ipcidr MRS assertions.
## v6.0.33 AI endpoint and carrier-portal exceptions
The v6.0.33 community review (SukkaW/Surge `Source/non_ip/ai.conf`, `Source/non_ip/apple_services.conf`, `ma-wenqian/ai-proxy-rules`, `powerfullz/override-rules` and ShellCrash fake-ip lists) found several classification and routing gaps. `clash/adfp-ai.list` pins the Gemini/Bard endpoint `geller-pa.googleapis.com` to the AI policy before anti-ad; the registry record `v6033-geller-pa` records its positive/negative boundary probes. `clash/ai-supplement.list` adds `g.ai`, `openart.ai`, `groq.com`, `jasper.ai` and `livekit.cloud` (ChatGPT advanced-voice dynamic hosts) so they no longer fall into GFW, international-site or unmatched fallbacks.
The fake-ip carrier portal entries (`id6.me`, `cmpassport.com`, `open.e.189.cn`, `mdn.open.wo.cn`, `opencloud.wostore.cn`, `wosms.cn`, `10099.com.cn`) had remained in ad or fallback routes, so `clash/local-direct.list` now pins them (and `wo.com.cn`) to DIRECT before the ad feeds. The earlier Tools `developer` provider duplicated Apple runtime hosts later owned by the Apple provider; `routing-graph.js` now drops `apple-cloudkit.com`, `apple-mapkit.com`, `push-apple.com.akadns.net`, `courier-push-apple.com.akadns.net` and `apple.com.akadns.net` from `developer`, restoring Apple policy. These are classification and direct-access fixes, not claims of live-device recovery.
## v6.0.30 guards and keyword hygiene
 pins , , , ,  and ; each was captured by a bare upstream keyword (, , , , , ).
 now also pins  and the five  buckets so GitHub release downloads stay in Tools instead of falling through to the earlier  international-site suffix. The fused optimizer also drops only provably covered literal keywords and collapses exact sibling CIDRs.
