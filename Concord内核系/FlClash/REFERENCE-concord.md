# Concord / FlClash reference

> Reviewed 2026-12-30. The local FlClash core accepted v6.0.36-concord-js.3 in Smart and Normal modes. Both retained emoji in group names without remote SVG icons and rejected a rule targeting an absent group. Device import and connectivity remain unverified.

- In FlClash v0.9.7, the app stores proxy selection per subscription and passes it when applying the prepared profile. Concord resolves a `select` member of `PASS` by continuing through the remaining rules. The ZeroTier JS selector relies on these two behaviors. [FlClash saved selection](https://github.com/concord-net/FlClash/blob/d488ab617865816df06690b39a98f5a14c9b7f46/lib/providers/actions/proxies.dart#L242-L268) · [Apply selection](https://github.com/concord-net/FlClash/blob/d488ab617865816df06690b39a98f5a14c9b7f46/lib/providers/actions/setup_apply.dart#L230-L245) · [Concord route matching](https://github.com/concord-net/concord/blob/75f4014f32e149732979cf167485820199263400/crates/tunnel/src/route.rs#L461-L489)

## FlClash v0.9.7 stable (reviewed 2026-12-28)

- The [v0.9.7 release](https://github.com/concord-net/FlClash/releases/tag/v0.9.7) is the current Concord entry. The reviewed App tag is `d488ab617865816df06690b39a98f5a14c9b7f46`; the embedded Concord core source is pinned at `75f4014f32e149732979cf167485820199263400`.
- Regular subscription profiles can attach an extension script. App setup builds the source recipe, runs the script, then applies App patches. By default URL profiles do not trust source inbounds; enabling the profile's trust-inbounds setting allows them. [Source recipe](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/common/recipe.dart#L136-L159) · [Setup and patch order](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/providers/actions/setup_profile.dart#L48-L87)
- App-added rule targets and mapped exits are selected from the effective post-script groups and proxies; a missing target rejects the profile. The target picker reads the effective profile preview. [Added-rule target picker](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/views/profiles/extend/added_rules.dart#L266-L290) · [v0.9.7 release notes](https://github.com/concord-net/FlClash/releases/tag/v0.9.7) After the script finishes, FlClash puts App-added rules at the front of the output rules list. [Rule patch](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/common/recipe.dart#L487-L500) · App label: “Inserted after the script runs, ahead of the profile's rules.”
- DNS overrides are field-based. A selected, non-empty nameserver override replaces the whole list; “Append system DNS” is an independent setting. [DNS patch implementation](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/common/recipe.dart#L432-L455)
- FlClash v0.9.7 has two JS outputs, both v6.0.36-concord-js.2: recommended Smart and Normal (`url-test`). They differ only in probe-group type; static YAML remains `url-test`. Concord smart groups avoid intermittently slow members. [Official smart-groups usage](https://github.com/concord-net/concord/blob/75f4014f32e149732979cf167485820199263400/docs/usage.md#smart-groups) · [v0.9.7 release notes](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)
- Offline acceptance used the official FlClash v0.9.7 Windows core with `-t -c <recipe> --document`: three positive cases per mode (minimal, regional/home broadband, and synthetic App rules + DNS) passed with zero warnings; one wrong-target negative case per mode was rejected. Readback matched apart from the intentional group `type` difference; all 106 local MRS files decoded. This does not establish device import or connectivity.

## Concord JavaScript extension

- The repository generates `FlClash(concord).js` from its FlClash Mihomo script to share dynamic grouping, fused rules, and node-specific DNS handling. It accepts a list of inline `proxies` or a node provider with only `type: inline` and `payload`.
- The script preserves explicit TLS fingerprints and fills in `chrome` for REALITY nodes with a missing fingerprint. It replaces the subscription’s rules and removes its sub-rules. A `rematch` node that depends on the subscription’s sub-rules causes a validation error. [REALITY fingerprint check](https://github.com/concord-net/concord/blob/1a5fa60285bc2a864a5cd539c55a81f13b31eba0/crates/proxy/src/tlsmap.rs#L115-L130) · [Sub-rule parsing](https://github.com/concord-net/concord/blob/1a5fa60285bc2a864a5cd539c55a81f13b31eba0/crates/config/src/profile/rules.rs#L36-L57)
- Synthetic subscriptions passed offline tests using the FlClash v0.9.6 QuickJS evaluator. Core loading, in-app import, and live connections still need validation. [FlClash evaluator](https://github.com/concord-net/FlClash/blob/v0.9.6/plugins/rust_api/rust/src/script/mod.rs#L28-L93)


## Prerelease reference

> Reviewed 2026-12-15. Covers the Rust **Concord** core (`concord-net/concord`) and the **FlClash v0.9.6-pre.4** prerelease that embeds it. This is separate from FlClash v0.9.5 and older releases that embed Mihomo; see [the FlClash Mihomo reference](../../Mihomo内核系/FlClash/REFERENCE-flclash.md).
## Sources reviewed (2026-12-15)
- Concord repository: <https://github.com/concord-net/concord> (Rust, GPL-3.0; reviewed `main` at `e101dffb` on 2026-12-14).
- Official Concord documentation: [compatibility](https://github.com/concord-net/concord/blob/main/docs/compatibility.md), [usage](https://github.com/concord-net/concord/blob/main/docs/usage.md), [performance](https://github.com/concord-net/concord/blob/main/docs/performance.md), [mihomo keys](https://github.com/concord-net/concord/blob/main/schema/mihomo-keys.json), [config schema](https://github.com/concord-net/concord/blob/main/schema/config-schema.json).
- FlClash v0.9.6-pre.4 release: <https://github.com/concord-net/FlClash/releases/tag/v0.9.6-pre.4> (published 2026-12-14, prerelease, tag commit `8cd5c451`).
- FlClash repository at the tag: <https://github.com/concord-net/FlClash/tree/v0.9.6-pre.4> (profile models, `concord` integration and tests).
- FlClash stable v0.9.5 (2026-11-26, Mihomo) is still current; the Concord prerelease is not yet a stable channel release.
<a id="clients-and-core"></a>
## Client and core identity
- **Core:** Concord is a new Rust proxy core by `concord-net` under GPL-3.0. It is **not** the mihomo Go core and does not ship LightGBM or a Smart training model. `mihomo` keys such as `uselightgbm`, `collectdata`, `sample-rate`, `prefer-asn`, `lgbm-url`, `lgbm-auto-update` and `lgbm-update-interval` are ignored.
- **App:** FlClash v0.9.6-pre.4 is a prerelease of the Flutter app that couples to Concord through a local JSON-RPC core protocol instead of embedding Mihomo. Stable v0.9.5 continues to use Mihomo; the two profiles are not interchangeable.
- **License / distribution:** FlClash remains GPL-3.0; downloads cover Android (arm64/armv7/amd64), Windows x64/ARM64, macOS Apple Silicon/Intel and Linux x64/ARM64 packages. Desktop starts the core only after the disclaimer is accepted; `FLCLASH_ACCEPT_DISCLAIMER=1` is documented for unattended environments.
- **Release notes for v0.9.6-pre.4 (2026-12-14):**
  - `concord`: delay tests report a timeout when dialing fails at the deadline.
  - `core`: run on Concord with smart groups and faster rule loading.
  - `profiles`: import editable templates and protect unsaved profile changes.
  - `proxies`: search large groups and see delay results as they arrive.
  - `dashboard`: explore outbound quality and memory history.
  - `usage`: traffic totals and rankings by time period.
  - `requests`: inspect routes and filter captured requests on desktop.
  - `mitm`: import Surge, Loon and Quantumult X modules.
  - `tailscale`: join a tailnet and choose an upstream per profile.
  - `desktop` / `android`: desktop service, shutdown and tray improvements; Android VPN startup/restart synchronization fixes.
- **Mihomo-compatible input:** Concord reads mihomo-style YAML. `concord -t -c <profile.yaml>` loads a profile without running it and reports warnings/errors; `concord run -c <profile.yaml>` runs the core. FlClash embeds the core in `FlClashCore.exe`/Android `libconcord`, so this repository's profile is a profile input to FlClash rather than a standalone core release.
<a id="profile-compatibility"></a>
## Profile compatibility relevant to this repository
This folder's `FlClash(concord).yaml` derives from the same fused source graph and CMFA sections. The following table separates the common surface from Concord-specific deltas.
| Area | Repository profile choice | Concord behavior / evidence |
| --- | --- | --- |
| Policy groups | 22 regional `url-test` groups + 33 business groups (+ `♻️ 全球自动` and `🌍 全球节点` selectors); `exclude-type: direct\|reject`, `empty-fallback: REJECT`, 300 s interval, lazy true | `select`, `url-test`, `fallback`, `load-balance` and `smart` are supported. Concord's `smart` is model-free scoring (probe delay + failures + site affinity, `policy-priority`; no LightGBM). This profile deliberately keeps `url-test`. |
| Rule providers | 148 HTTP providers with explicit `behavior`/`format`; domain/ipcidr use `format: mrs`, classical residual uses `format: yaml`; `size-limit: 12582912`; `proxy: 🚫 受限网站` | Concord reads `yaml`, `text`, `mrs` and its `domain-set`; it can infer omitted behavior/format from content, and `mrs` is a supported format. Remote/cached providers default to a 64 MiB cap and `.mrs` zstd inflation to 128 MiB; the explicit 12 MiB limit is within bounds. Some classical `RULE-SET` nesting restrictions apply; this profile only references providers at top-level `rules`. |
| Rules | `RULE-SET`, `AND` with `GEOSITE` (QUIC guards), `DST-PORT`, `MATCH`; 167 rules | Concord supports the mihomo rule types used here, including `AND`/`OR`/`NOT`, `GEOSITE`, `GEOIP`, `PROCESS-NAME`, `PROCESS-PATH`, `DST-PORT`, `NETWORK`, `RULE-SET` and `MATCH`. `GEOIP` reads the mmdb database rather than `GeoIP.dat`; `IP-ASN`/GeoIP databases are downloaded from `geox-url` when missing. |
| DNS | Explicit `fake-ip` mode, `fake-ip-filter-mode: blacklist`, 69 `fake-ip-filter` entries, `nameserver-policy`, `fallback-filter` with `geoip: true, geoip-code: CN`, `respect-rules`, `direct-nameserver-follow-policy`, ARC cache | Concord supports the DNS keys in `schema/mihomo-keys.json`; differences include: if `fake-ip-filter` is omitted Concord defaults to correct `msftncsi.com`/`msftconnecttest.com` entries (this profile sets the full list explicitly); if `fallback-filter` is omitted Concord defaults to `geoip: false` (this profile sets it explicitly); `dhcp://` becomes `system://`; `et://`/`ts://`/`tailscale://` are skipped with a warning; empty nameserver lists answer REFUSED rather than falling through. |
| GeoX | `geox-url` has `mmdb`, `asn`, `geosite` only; `geo-auto-update: true`, interval 24 h | `geodata-mode` and `geox-url.geoip` are inert for Concord (`GEOIP` reads mmdb only), so both are omitted. `GeoSite.dat` supplies the QUIC `GEOSITE` categories; `Country.mmdb`/`ASN.mmdb` supply GEOIP/ASN. |
| TUN / ports | No `tun:` block; FlClash app manages TUN/VPN, ports and system proxy | Concord always uses its own userspace TUN stack; `tun.stack` is ignored. `tun.dns-mode` is not read; with `auto-route` it makes the TUN the desktop system resolver. Package/UID/port/MAC capture filters and `inet6-address`/`loopback-address` are ignored or warned. App-level FlClash settings therefore own these layers. |
| Sniffer | `sniffer.enable: true`, HTTP/TLS/QUIC sniff definitions, `skip-domain`, `skip-dst-address` | Keys are present in Concord's `sniffer` schema; `sniff` is used for QUIC/SNI classification. |
| Profile storage | `profile.store-selected: true`, `profile.store-fake-ip: true`; `tracing` omitted | Concord supports `store-selected` and `store-fake-ip`. `tracing` is not a supported key, so it is removed. Concord's fake-IP persistence is capped at 65,536 entries per pool and written on a timer/shutdown (not every allocation like mihomo). |
| Provider health | `Subscribe` HTTP provider with `health-check`, 300 s interval, lazy true, `exclude-filter` junk keywords | FlClash/Concord supports provider health checks and filtering; the profile keeps the shared `exclude-filter` baseline. `Subscription input` is manual: replace `Subscribe.url` before import. |
| External controller | No `external-controller` in this profile; FlClash sets its own RPC/controller | Concord serves the Clash REST/WebSocket API for dashboards and applies dashboard changes except `PUT /configs` and `tun` in `PATCH /configs` when embedded. Standalone `concord run` reads profile controller settings; external-controller TLS/unix/pipe/ui/DoH endpoints are not opened. |
<a id="deliberate-limits"></a>
## Known limits and differences to watch
- **Unsupported input is not always fatal:** an invalid profile is rejected as a whole; unsupported node types are set aside with a warning; unknown or inert keys are ignored with `info` entries. Use `concord -t` if a standalone core binary is available, or inspect FlClash's warning/config status UI.
- **Smart group fields:** `uselightgbm`, `collectdata`, `sample-rate`, `prefer-asn` and top-level `lgbm-*` / `profile.smart-collector-size` are ignored. This profile does not use any of them.
- **No relay group:** use `dialer-proxy`; this profile does not use `relay`.
- **Rule-provider bundle:** `path-in-bundle` is ignored; only remote/cached providers are used here.
- **Local provider storage:** relative paths live inside the Concord home directory; paths escaping it or passing through symlinks are refused. This profile uses `./proxy_providers/subscribe.yaml` and `./ruleset/v6.0.33/...` remote cache paths; FlClash chooses the home directory.
- **DNS / TUN differences:** a `dhcp://` server becomes `system://`; Tailscale `ts://`/`tailscale://` DNS servers are skipped (Tailscale uses `mesh.tailscale`); TUN `stack` is always sing-box's stack; TUN route/package filters are ignored. This profile avoids those unsupported keys.
- **Rule-set cache:** Concord caches parsed domain rule sets under `rule-set-cache/`; deleting it is safe and triggers reparse.
- **App validation:** this repository has validated the YAML structure, schema key set, MRS/YAML provider formats, group counts, DNS synchronization and Ruby YAML parsing, but has not executed a live FlClash v0.9.6-pre.4 import or connection test on a device. Record app/core versions and warnings when reporting behavior differences.
<a id="rule-providers-and-rules"></a>
## Rule-provider and rule notes
- `behavior: domain` and `behavior: ipcidr` providers use `format: mrs`; classical residual providers use `format: yaml`. Concord accepts both declared formats and caches domain text/YAML; remote MRS downloads are bounded by the default limits and the provider `size-limit`.
- Frozen provider URLs include `?scki=v6.0.33`; the profile's `rule-providers` and `rules` sections are refreshed by `tools/build-fused-rule-sets.js`, and `nameserver-policy` by `tools/sync-business-dns-policy.js`.
- `AND,((DST-PORT,443),(NETWORK,UDP),(NOT,((GEOSITE,cn)))),REJECT` and the four Google/YouTube/Microsoft/Apple QUIC guards rely on Concord reading `GeoSite.dat` from the `geosite` geox URL. If GeoSite data is missing, wait for the background download or pre-place the file in the Concord home directory.
<a id="verification"></a>
## Repository checks and pending app acceptance
- Checked by `node --test tools/tests/flclash-concord-profile.test.js` and `node tools/validate-artifact-contracts.js --strict-ruby` (group/provider/rule counts, CMFA section parity, QUIC rules, fake-IP filter, business DNS policy, Ruby YAML parse, provider formats, key omissions).
- Not checked here: actual FlClash v0.9.6-pre.4 UI import, Android VPN/TUN behavior, live rule downloads through the selected proxy, and real-device connection tests. These remain explicit acceptance items.

## JavaScript extension entry
The v0.9.7 [script selector](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/views/profiles/extend/script.dart#L32-L44) and [profile setup](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/providers/actions/setup_profile.dart#L48-L87) attach scripts to regular profiles. The extension uses `main(config)` and reuses existing FlClash dynamic processing. The Smart and Normal outputs share dynamic processing and differ only in probe-group type; the full YAML is unaffected. Concord on-device execution and unknown nodes or fields remain unverified.
