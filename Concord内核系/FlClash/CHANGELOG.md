# FlClash Concord — Changelog

> Standalone static routing profile for FlClash v0.9.6-pre.4 and its Rust Concord core. The Mihomo FlClash entry remains in `Mihomo内核系/FlClash/`.

## v6.0.31-concord.1 (2026-12-15)
- Add `FlClash(concord).yaml`, derived from the v6.0.31 fused rule graph and CMFA sections, with 22 regional `url-test` groups, 33 business groups, 148 fused rule providers and 167 rules.
- Tailor the profile to Concord compatibility: keep explicit `format: mrs` (domain/ipcidr) and `format: yaml` (classical residual) providers, `geox-url` with `mmdb`/`asn`/`geosite`, and omit `geodata-mode`, `geox-url.geoip` and `profile.tracing`.
- Add English/Chinese import guides, `REFERENCE-concord` official-document review, and repository synchronization/validation hooks (fused build, business DNS sync, contract checks, asset-size audit and tests).
- Document FlClash v0.9.6-pre.4 Concord features and remaining limits; live app import and connections remain pending acceptance.
