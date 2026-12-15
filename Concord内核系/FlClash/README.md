[**English**](README.md) | [中文](README.zh-CN.md)
# FlClash Concord import guide
Standalone static routing profile for **FlClash v0.9.6-pre.4**, which runs on the **Concord Rust core** instead of Mihomo. Download the YAML, set your subscription URL, and import it as a local profile.
[![Downloads](../../docs/assets/readme/nav-downloads.svg)](../../docs/guide/downloads.md) [![Documentation](../../docs/assets/readme/nav-docs.svg)](../../docs/README.md) [![Validation](../../docs/assets/readme/nav-verify.svg)](../../docs/guide/dns-and-verification.md#verification)
[Before you start](#before-you-start) · [Download](#download) · [Import](#import) · [Verification](#verification) · [FAQ](#faq) · [Advanced](#advanced)
> Configuration: `FlClash(concord).yaml` · **v6.0.32-concord.2** · Build: 2026-12-15. Source: `rulesets/source/routing-graph.js` v6.0.32. See [CHANGELOG](CHANGELOG.md) and the [Concord reference](REFERENCE-concord.md).
## Before you start
- **Use FlClash v0.9.6-pre.4 or later Concord prerelease.** The current stable FlClash v0.9.5 still embeds Mihomo and uses the separate [Mihomo JS override guide](../../Mihomo内核系/FlClash/README.md). Do not mix the two entries.
- **A Rust core is a different runtime.** Concord reads mihomo-style YAML, including MRS rule providers and the logical/GEOSITE rules used by this profile, but it has its own compatibility limits. The [Concord reference](REFERENCE-concord.md) lists the checked features and differences.
- **Prepare your endpoint subscription.** Back up existing profiles and keep a copy of your subscription URL. Replace `https://my.example.com/your-subscription-url` in `proxy-providers.Subscribe.url` of your local copy before importing.
- **FlClash manages the app layers.** TUN/VPN, ports, system proxy, access control and Android VPN behavior stay in the FlClash UI. This profile contains routing, proxy-provider, policy-group, DNS and sniffer settings; it does not ship a `tun:` block.
- Rule-provider downloads use GitHub Raw. The initial update needs a reachable route to the rule URLs; the profile points provider downloads at `🚫 受限网站` just like the Mihomo entries.
This profile keeps the repository's fixed 22 regional `url-test` groups + 33 business groups (plus `♻️ 全球自动`), 148 fused rule providers and 167 rules. Concord's `smart` group type is supported, but this profile intentionally uses `url-test` for regional groups so its transport and behaviour match the other static clients. See [REFERENCE-concord](REFERENCE-concord.md) for the full feature review.
<a id="download"></a>
## Download
[Download FlClash(concord).yaml](https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord%29.yaml)
Raw URL:
```text
https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord%29.yaml
```
The file is self-contained apart from your subscription and the remote fused rule providers. Keep the `?scki=v6.0.32` asset revision; update the profile and remote rules together.
<a id="import"></a>
## Import
1. **Edit the subscription URL** in a local copy of `FlClash(concord).yaml`. Replace the placeholder in `proxy-providers.Subscribe.url` with your own Clash-compatible subscription URL.
2. **Open FlClash v0.9.6-pre.4** (from the [official prerelease](https://github.com/concord-net/FlClash/releases/tag/v0.9.6-pre.4)). Back up any existing profile first.
3. **Add the profile.** On the Profiles/Configuration page, add a profile from the local YAML file (or use its Raw URL); on a prerelease UI the labels may differ slightly, but the profile editor/import flow is the same. Select the new profile and apply it.
4. **Keep the profile DNS.** Turn off FlClash's **DNS override** and **append system DNS** so the DNS section of this profile stays authoritative. Do not paste a second DNS YAML into the UI.
5. **Check app-level networking.** On Android enable VPN and keep VPN "system proxy" off unless you intentionally need the extra HTTP proxy; disable IPv6 in both the app/VPN settings and the profile/core settings as required. On desktop let FlClash manage TUN and ports.
6. **Start the core and wait for resources.** The first start downloads Geo data from `geox-url` and the 148 frozen rule providers. Check logs for failed rule downloads or unsupported-key warnings, then verify routing.
<a id="verification"></a>
## Verification
- The profile shows the fixed global selector and business groups, 22 regional `url-test` groups and `♻️ 全球自动`.
- Rule-provider downloads finish; connection logs show the expected business/regional chain instead of everything hitting `🐟 漏网之鱼`.
- Check a few representative routes: `paddle.com` and `stripe.com` → `🏦 金融支付`, `cloudflarestorage.com` → `🌐 国外网站`, `youtube-3rd-party.com` → `📹 YouTube`, `kwai.com` → `📺 国内流媒体`, and Xiaomi account/cloud hosts → `DIRECT`.
- Verify DNS with the [runtime checklist](../../docs/guide/dns-and-verification.md#verification): fake-IP mode, domestic/foreign nameserver policy and the explicit `fake-ip-filter` entries (LAN, NTP, captive portal, STUN/TURN, remote-control and game hosts).
- This repository validates the profile structure, schema counts, YAML parsing and artifact contracts. **A live import and connection test inside FlClash v0.9.6-pre.4 has not been performed in this environment**; record your app version, core version and any warning in an issue if something differs.
<a id="faq"></a>
## FAQ
**Why is there a separate folder from `Mihomo内核系/FlClash`?** That folder's JS override targets FlClash v0.9.5 and older Mihomo builds. FlClash v0.9.6-pre.4 replaces Mihomo with the Rust Concord core; this folder supplies a standalone static YAML profile for it. Choose the entry that matches the app version and core shown on the About page.
**Can I attach the old FlClash Mihomo JS override to this profile?** No. The JS override was written for the Mihomo entry and rewrites the configuration structure; it is not part of this Concord profile and can overwrite its settings. Use this YAML directly.
**Does Concord support rule-provider `format: mrs`?** Yes. The profile declares `format: mrs` for domain/ipcidr providers and `format: yaml` for the classical residual providers, rather than relying on inferred formats. See the [Concord reference](REFERENCE-concord.md#rule-providers-and-rules).
**Why not use Concord `smart` groups?** Concord implements model-free smart scoring, but this profile keeps `url-test` to preserve the same 22 regional/global-automatic selection model as the other clients. You can inspect or change it in the editor at your own risk; the repository baseline keeps `url-test`.
**Why did the core report an unsupported/inert key?** Concord intentionally ignores some mihomo-only keys. This profile omits `geodata-mode`, `geox-url.geoip` and `profile.tracing` and keeps only keys listed in Concord's `schema/mihomo-keys.json` and `schema/config-schema.json` as reviewed on 2026-12-15.
**Rule downloads fail or Geo data is missing?** Check the GitHub Raw URLs and the node selected by `🚫 受限网站`; the first Core start also downloads `Country.mmdb`, `GeoLite2-ASN.mmdb` and `geosite.dat` from `geox-url`. If the app's DNS override or system proxy interferes, turn those app overrides off before changing rules.
<a id="advanced"></a>
## Advanced reference
<details>
<summary>Maintainer checks and source layout</summary>
### Maintenance
The profile is synchronized by the repository build pipeline:
```sh
node tools/sync-mihomo-mrs-rule-providers.js
node tools/apply-mihomo-mrs-overrides.js
node tools/build-fused-rule-sets.js
node tools/sync-business-dns-policy.js
node --test tools/tests/flclash-concord-profile.test.js
node tools/validate-artifact-contracts.js --strict-ruby
```
`build-fused-rule-sets.js` refreshes the `rule-providers` and `rules` sections and the region health-check intervals; `sync-business-dns-policy.js` refreshes `nameserver-policy`. Edit the source graph or shared DNS policy, never only this generated profile.
Files: [FlClash(concord).yaml](FlClash(concord).yaml) · [REFERENCE-concord.md](REFERENCE-concord.md) · [CHANGELOG.md](CHANGELOG.md)
</details>
[Client support](../../docs/guide/client-support.md) · [Routing policy](../../docs/guide/routing-policy.md) · [Downloads](../../docs/guide/downloads.md) · [Report an issue](https://github.com/IvanSolis1989/Smart-Config-Kit/issues)
