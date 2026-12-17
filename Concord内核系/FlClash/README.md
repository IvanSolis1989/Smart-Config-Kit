[**English**](README.md) | [中文](README.zh-CN.md)
# FlClash Concord import guide
For **FlClash v0.9.6 stable (Concord)**, use the JavaScript extension with a regular subscription. A complete YAML profile is also available.

[![Downloads](../../docs/assets/readme/nav-downloads.svg)](../../docs/guide/downloads.md#flclash) [![Documentation](../../docs/assets/readme/nav-docs.svg)](../../docs/README.md) [![Validation](../../docs/assets/readme/nav-verify.svg)](../../docs/guide/dns-and-verification.md#verification)
[JS setup](#js-import) · [Download YAML](#download) · [Import YAML](#import) · [Verification](#verification) · [FAQ](#faq) · [Advanced](#advanced)
> JS extension: `FlClash(concord).js` · **v6.0.36-concord-js.1**.
> Complete YAML: `FlClash(concord).yaml` · **v6.0.36-concord.6** · Build: 2026-12-16. Source: `rulesets/source/routing-graph.js` v6.0.36. See [CHANGELOG](CHANGELOG.md) and the [Concord reference](REFERENCE-concord.md).
<a id="js-import"></a>
## Recommended JavaScript extension
[Download FlClash(concord).js](https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord%29.js)

1. Add a regular subscription in FlClash and update its nodes.
2. Open the subscription’s **Extend** menu. Under **Script**, choose **Go to script configuration → + → Import from file**. Save the script, return to **Extend**, select it under **Extend script**, and apply the profile. Custom profiles skip scripts.
3. Check the final groups, rule downloads and connection logs. Keep your subscription URL private.

The script reuses the existing FlClash dynamic processing logic. It supports inline proxies and `type: inline` providers whose nodes are directly available. Expand external HTTP or file providers into nodes first, or use the complete YAML when the script reports that it cannot group them. Concord on-device execution and compatibility with unknown nodes or fields remain unverified. The complete YAML import is available below.

## Before you start
- **Check the file type.** `FlClash(concord).yaml` includes groups and rules. Leave **Extend script** set to **None**. To extend an existing subscription, use the Concord JS steps above.
- **Seeing `v0.9.6-pre.4` in the file header?** It identifies the client version used when preparing this profile. The stable v0.9.6 release also uses Concord. Follow the file import steps below.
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
The file is self-contained apart from your subscription and the remote fused rule providers. Keep the `?scki=v6.0.36` asset revision; update the profile and remote rules together.
<a id="import"></a>
## Import
1. **Edit the subscription URL** in a local copy of `FlClash(concord).yaml`. Replace the placeholder in `proxy-providers.Subscribe.url` with your own Clash-compatible subscription URL.
2. **Open FlClash v0.9.6** (from the [official release](https://github.com/concord-net/FlClash/releases/tag/v0.9.6)). Back up any existing profile first.
3. **Import the complete YAML.** In Profiles → Add → File, select your edited local YAML, save, select the profile and apply it. Leave the extension script set to None. The repository Raw URL contains a placeholder and is not your subscription URL. Do not paste YAML into the script editor.
4. **Keep the profile DNS.** Turn off FlClash's **DNS override** and **append system DNS** so the DNS section of this profile stays authoritative. Do not paste a second DNS YAML into the UI.
5. **Check app-level networking.** On Android enable VPN and keep VPN "system proxy" off unless you intentionally need the extra HTTP proxy; disable IPv6 in both the app/VPN settings and the profile/core settings as required. On desktop let FlClash manage TUN and ports.
6. **Start the core and wait for resources.** The first start downloads Geo data from `geox-url` and the 148 frozen rule providers. Check logs for failed rule downloads or unsupported-key warnings, then verify routing.
<a id="verification"></a>
## Verification
- The profile shows the fixed global selector and business groups, 22 regional `url-test` groups and `♻️ 全球自动`.
- Rule-provider downloads finish; connection logs show the expected business/regional chain instead of everything hitting `🐟 漏网之鱼`.
- Check a few representative routes: `paddle.com` and `stripe.com` → `🏦 金融支付`, `cloudflarestorage.com` → `🌐 国外网站`, `youtube-3rd-party.com` → `📹 YouTube`, `kwai.com` → `📺 国内流媒体`, and Xiaomi account/cloud hosts → `DIRECT`.
- Verify DNS with the [runtime checklist](../../docs/guide/dns-and-verification.md#verification): fake-IP mode, domestic/foreign nameserver policy and the explicit `fake-ip-filter` entries (LAN, NTP, captive portal, STUN/TURN, remote-control and game hosts).
- This repository validates the profile structure, schema counts, YAML parsing and artifact contracts. **A live import and connection test inside FlClash v0.9.6 has not been performed in this environment**; record your app version, core version and any warning in an issue if something differs.
<a id="faq"></a>
## FAQ
**Why is there a separate folder from `Mihomo内核系/FlClash`?** That folder's JS override targets FlClash v0.9.5 and older Mihomo builds. This folder supplies a JS extension and YAML for the Concord core in v0.9.6. Choose the entry that matches the app version and core shown on the About page.

**Does v0.9.6 support extension scripts?** Yes. Regular subscription and file profiles can run JavaScript with a `main(config)` entry point. Custom profiles created in the app skip scripts. The older Mihomo override still needs on-device verification with Concord.

**Seeing `invalid first character of private name at eval_script:1:1`?** Selecting this YAML as a script causes the JavaScript parser to fail at the first `#`. In the original profile, set **Extend → Script → Extend script** to **None**, then follow the [import steps](#import) to add the local file. Keep its `.yaml` extension. [Issue #213](https://github.com/IvanSolis1989/Smart-Config-Kit/issues/213)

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
node tools/generate-flclash-concord.js
node tools/generate-flclash-concord.js --check
node --test tools/tests/flclash-concord-profile.test.js
node tools/validate-artifact-contracts.js --strict-ruby
```
`build-fused-rule-sets.js` synchronizes fused rules and health checks. `sync-business-dns-policy.js` synchronizes the DNS policy. Run `generate-flclash-concord.js` afterward to rebuild the Concord extension from the FlClash Mihomo script. Edit the generator to adjust Concord-specific fields.

[FlClash(concord).js](FlClash%28concord%29.js) · [FlClash(concord).yaml](FlClash%28concord%29.yaml) · [Concord reference](REFERENCE-concord.md) · [Changelog](CHANGELOG.md)
</details>
[Client support](../../docs/guide/client-support.md) · [Routing policy](../../docs/guide/routing-policy.md) · [Downloads](../../docs/guide/downloads.md) · [Report an issue](https://github.com/IvanSolis1989/Smart-Config-Kit/issues)
