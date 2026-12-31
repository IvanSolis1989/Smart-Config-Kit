[**English**](README.md) | [中文](README.zh-CN.md)
# FlClash Concord import guide
For **FlClash v0.9.7 (Concord)**, use the JavaScript extension with a regular subscription. A complete YAML profile is also available.

[![Downloads](../../docs/assets/readme/nav-downloads.svg)](../../docs/guide/downloads.md#flclash) [![Documentation](../../docs/assets/readme/nav-docs.svg)](../../docs/README.md) [![Validation](../../docs/assets/readme/nav-verify.svg)](../../docs/guide/dns-and-verification.md#verification)
[JS setup](#js-import) · [Download YAML](#download) · [Import YAML](#import) · [Verification](#verification) · [FAQ](#faq) · [Advanced](#advanced)
> Smart JS: `FlClash(concord).js` · **v6.0.36-concord-js.4**.
> Normal JS: `FlClash(concord-normal).js` · **v6.0.36-concord-js.4**.
> Complete YAML: `FlClash(concord).yaml` · **v6.0.36-concord.7** · Build: 2026-12-30. Source: `rulesets/source/routing-graph.js` v6.0.36. See [CHANGELOG](CHANGELOG.md) and the [Concord reference](REFERENCE-concord.md).

Policy group names retain their emoji prefixes, including 🌍 全球节点 and ♻️ 全球自动.
<a id="js-import"></a>
## Recommended JavaScript extension
[Download Smart JS: FlClash(concord).js](https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord%29.js) · [Download Normal JS: FlClash(concord-normal).js](https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord-normal%29.js)

1. Add a regular subscription in FlClash and update its nodes.
2. Open the subscription’s **Extend** menu. Under **Script**, choose **Go to script configuration → + → Import from file**. Save the script, return to **Extend**, select it under **Extend script**, and apply the profile. Custom profiles skip scripts.
3. Check the final groups, rule downloads and connection logs. Keep your subscription URL private.

### Save the ZeroTier choice on this device

After applying the new script to the existing subscription, open `🛰️ ZeroTier 根节点` under **Proxies**. On the device that needs the proxy, select `🇺🇸 美国节点`. If a local copy already shows that choice initially, select `PASS` and then select the U.S. group to save it explicitly. Refresh the script or subscription in place, reapply and verify the saved choice and actual UDP replies.

FlClash saves the choice per subscription on this device. The published script defaults to `PASS`, which continues through the original routing rules. If the U.S. group is unavailable, the published script offers only `PASS`. Setting `SCKI_ZEROTIER_PLANET_PROXY` to `true` in a local copy makes the U.S. group the initial choice and requires it to exist. Keep the selector name reserved and rename any subscription node with that exact name.

Both JS files reuse FlClash dynamic processing and accept inline proxies or `type: inline` providers; expand external providers first. Smart is the default recommendation; Normal keeps `url-test`. Both affect the global automatic and generated regional/home broadband probe groups while retaining probe settings and routing rules. Concord smart scoring is model-free, not LightGBM. The static YAML remains `url-test`. FlClash removes untrusted source inbounds after the script unless **Trust subscription** is enabled; App patches follow. Added-rule targets use the resulting groups/proxies, missing targets reject the profile, and added rules go at the front of output rules. Device execution and unknown inputs remain unverified.

## Before you start
- **Check the file type.** `FlClash(concord).yaml` includes groups and rules. Leave **Extend script** set to **None**. To extend an existing subscription, use the Concord JS steps above.
- **Seeing `v0.9.6-pre.4` in the YAML header?** It identifies the app version used when preparing that static profile; the current entry targets FlClash v0.9.7. Follow the file import steps below.
- **A Rust core is a different runtime.** Concord reads mihomo-style YAML, including MRS rule providers and the logical/GEOSITE rules used by this profile, but it has its own compatibility limits. The [Concord reference](REFERENCE-concord.md) lists the checked features and differences.
- **Prepare your endpoint subscription.** Back up existing profiles and keep a copy of your subscription URL. Replace `https://my.example.com/your-subscription-url` in `proxy-providers.Subscribe.url` of your local copy before importing.
- **FlClash manages the app layers.** TUN/VPN, ports, system proxy, access control and Android VPN behavior stay in the FlClash UI. This profile contains routing, proxy-provider, policy-group, DNS and sniffer settings; it does not ship a `tun:` block.
- Rule-provider downloads use GitHub Raw. The initial update needs a reachable route to the rule URLs; the profile points provider downloads at `🚫 受限网站` just like the Mihomo entries.

The YAML keeps the repository's fixed 22 regional `url-test` groups + 33 business groups (plus `♻️ 全球自动`), 148 fused rule providers and 167 rules. See [REFERENCE-concord](REFERENCE-concord.md) for the reviewed boundaries.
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
2. **Open FlClash v0.9.7** (from the [official release](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)). Back up any existing profile first.
3. **Import the complete YAML.** In Profiles → Add → File, select your edited local YAML, save, select the profile and apply it. Leave the extension script set to None. The repository Raw URL contains a placeholder and is not your subscription URL. Do not paste YAML into the script editor.
4. **Review DNS UI settings.** Overrides apply by selected field. A non-empty `nameserver` override replaces the profile list; **Append system DNS** is a separate option that can append `system://`. Check both options and the effective DNS values after applying the profile; do not paste a second DNS YAML into the UI.
5. **Check app-level networking.** On Android enable VPN and keep VPN "system proxy" off unless you intentionally need the extra HTTP proxy; disable IPv6 in both the app/VPN settings and the profile/core settings as required. On desktop let FlClash manage TUN and ports.
6. **Start the core and wait for resources.** The first start downloads Geo data from `geox-url` and the 148 frozen rule providers. Check logs for failed rule downloads or unsupported-key warnings, then verify routing.
<a id="verification"></a>
## Verification
- The profile shows the fixed global selector and business groups, 22 regional `url-test` groups and `♻️ 全球自动`.
- Rule-provider downloads finish; connection logs show the expected business/regional chain instead of everything hitting `🐟 漏网之鱼`.
- Check a few representative routes: `paddle.com` and `stripe.com` → `🏦 金融支付`, `cloudflarestorage.com` → `🌐 国外网站`, `youtube-3rd-party.com` → `📹 YouTube`, `kwai.com` → `📺 国内流媒体`, and Xiaomi account/cloud hosts → `DIRECT`.
- Verify DNS with the [runtime checklist](../../docs/guide/dns-and-verification.md#verification): fake-IP mode, domestic/foreign nameserver policy and the explicit `fake-ip-filter` entries (LAN, NTP, captive portal, STUN/TURN, remote-control and game hosts).
- Offline acceptance used the official FlClash v0.9.7 Windows core: `-t -c <recipe> --document` passed three positive cases in each of two modes (minimal, regional/home broadband, and synthetic App rules + DNS), each with zero warnings; one wrong-target negative case per mode was rejected. Readback matched after excluding the intentional group `type` difference, and all 106 local MRS files decoded. **A live app import and connection test on a device has not been performed**; record your app/core versions and warnings if behaviour differs.
<a id="faq"></a>
## FAQ
**Why is there a separate folder from `Mihomo内核系/FlClash`?** That folder's JS override targets FlClash v0.9.5 and older Mihomo builds. This folder supplies a JS extension and YAML for the Concord core in v0.9.7. Choose the entry that matches the app version and core shown on the About page.

**Does v0.9.7 support extension scripts?** Yes. Regular subscription and file profiles can run JavaScript with a `main(config)` entry point. Custom profiles created in the app skip scripts. The older Mihomo override still needs on-device verification with Concord.

**Seeing `invalid first character of private name at eval_script:1:1`?** Selecting this YAML as a script causes the JavaScript parser to fail at the first `#`. In the original profile, set **Extend → Script → Extend script** to **None**, then follow the [import steps](#import) to add the local file. Keep its `.yaml` extension. [Issue #213](https://github.com/IvanSolis1989/Smart-Config-Kit/issues/213)

**Does Concord support rule-provider `format: mrs`?** Yes. The profile declares `format: mrs` for domain/ipcidr providers and `format: yaml` for the classical residual providers, rather than relying on inferred formats. See the [Concord reference](REFERENCE-concord.md#rule-providers-and-rules).
**Can I use regular `url-test`?** Yes. Choose the Normal JS file; the Smart JS is the default recommendation. The complete YAML also remains `url-test`.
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
