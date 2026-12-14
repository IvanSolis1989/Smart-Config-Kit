# Deep routing research and v6.0.27 changes (2026-12-14)

Research basis for v6.0.27: a read-only survey of upstream routing-rule
repositories plus the current official documentation and releases of every
supported client. The authoritative routing source remains
`rulesets/source/routing-graph.js`; this page records what was adopted, what was
rejected, and which limits remain.

## Client versions checked

| Product | Current release | Date | Source |
| --- | --- | --- | --- |
| MetaCubeX/mihomo (mainline) | v1.19.35 | 2026-12-12 | https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.35 |
| Clash Party | v2.0.5 | 2026-11-20 | https://github.com/mihomo-party-org/clash-party/releases/tag/v2.0.5 |
| Clash Meta For Android | v2.11.38 | 2026-12-12 | https://github.com/MetaCubeX/ClashMetaForAndroid/releases/tag/v2.11.38 |
| OpenClash | v0.48.002 | 2026-10-12 | https://github.com/vernesong/OpenClash/releases/tag/v0.48.002 |
| FlClash | v0.9.5 | 2026-11-26 | https://github.com/chen08209/FlClash/releases/tag/v0.9.5 |
| sing-box | v1.14.9 | 2026-12-11 | https://github.com/SagerNet/sing-box/releases/tag/v1.14.9 |
| Karing | v1.2.28.3100 | 2026-12-13 | https://github.com/KaringX/karing/releases/tag/v1.2.28.3100 |
| Stash | 5.0.0 (5.1 beta) | 2026-11-15 | https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349 |
| Egern | 2.22.0 | 2026-12-11 | https://getegern.org/egern-releases/ |
| Surge | Surge iOS 6.1 | current page | https://nssurge.com/surge-ios-6/release-notes |
| Loon | 3.5.3 | 2026-10-30 | https://getloon.org/loon-releases/ |
| Quantumult X | 1.8.1 | 2026-10-07 | https://apps.apple.com/us/app/quantumult-x/id1443988620 |
| Shadowrocket | 2.2.93 | 2026-10-29 | https://apps.apple.com/us/app/shadowrocket/id932747118 |
| Xray-core | v26.11.9 | 2026-11-09 | https://github.com/XTLS/Xray-core/releases |
| v2rayN | 7.25.6 | 2026-10-11 | https://github.com/2dust/v2rayN/releases/tag/7.25.6 |
| Passwall | 26.12.13-1 | 2026-12-13 | https://github.com/Openwrt-Passwall/openwrt-passwall/releases |
| Passwall2 | 26.12.1-1 | 2026-12-01 | https://github.com/Openwrt-Passwall/openwrt-passwall2/releases |

Field-level review found no rule-syntax change that invalidates the current
artifacts. Two capability notes were re-confirmed: sing-box 1.14 deprecates
`download_detour` (the Full profile uses named `http_client`; only the 1.13
variant keeps `download_detour`), and mihomo v1.19.35 adds
`dns.fake-ip-disable-mapping`, which this repository does not enable because the
fake-IP filter already targets real-IP hosts and the field would change DNS
mapping semantics without device evidence.

## What the upstream survey changed

The most useful upstream methods were **ordering evidence** and **shared-infra
separation**, not extra domain volume. A probe over the current fused corpus
showed that broad categories add almost nothing: `category-ai-!cn` would add 5
uncovered domains and `category-games-!cn` 2, because the fused corpus already
contains 573k domain entries. Adding those categories was therefore rejected as
bloat.

The survey did expose several real first-match defects:

| Defect | Evidence | Fix |
| --- | --- | --- |
| YouTube InnerTube/thumbnail hosts left through `🔍 Google 服务` | `youtubei.googleapis.com` sits in the youtube provider, but the earlier `google` provider carries `googleapis.com` and `googleusercontent.com`; the later youtube segment was 100% shadowed and is now pruned | Pin the six API/thumbnail hosts in `scki-youtube-guard` (before the google provider) |
| `stripe.com` left through `🤖 AI 服务` | The blackmatrix7 Copilot classical list merges `stripe.com` with Copilot endpoints and precedes the payments block | Add `stripe.com` to `scki-adfp-payments` with an evidence record |
| Shared identity/search/support SaaS captured by the AI block | `auth0.com`, `algolia.net`, `intercom.io`, `launchdarkly.com` arrived via the same Copilot list | Route them through `scki-tools-guard` |
| IdenTrust OCSP/CRL captured by the AI block | `identrust.com` also arrived via the Copilot list | Move to `scki-intl-site-guard` with the other certificate authorities |
| Current AI services uncovered or captured by broad feeds | `elevenlabs.io` fell to the international catch-all; `luma.ai`, `pika.art`, `ideogram.ai` were uncovered; `leonardo.ai` was captured by `geosite gfw` | Add six AI services to `scki-adfp-ai` with evidence records |
| Long-tail streaming/game hosts misclassified | `mubi.com` and `kkbox.com` were captured by `geosite gfw`; `hidive.com` fell to the international catch-all; `shudder.com` and `criterionchannel.com` were uncovered; `valorant.com` was uncovered | Pin them in the stream-other, music and game-intl sections |

## What was deliberately not adopted

- **Adding `category-ai-!cn` / `category-games-!cn` geosite rules** – overlap
  analysis found only 5 and 2 new domains; the fused corpus already covers the
  rest. Adding them would grow every client's download for negligible gain.
- **Reordering the Amazon provider or the GFW block** – segment IDs are
  positional (`scki-fused-NNN-policy`), so moving a rule renumbers every later
  segment and rewrites all client URLs. The measurable gain was ~53 shadowed
  CDN hosts against a high-risk contract churn, so the order was kept.
- **Set-level `no-resolve` on Surge/Loon/QX/Shadowrocket rule sets** – Surge
  documents the option, but the shared lists intentionally keep resolving IP
  rules (for example the ad IP ranges). Applying it would change first-match
  classification for unresolved domains without device evidence.
- **Stash `pre-matching` + `REJECT-DROP`** – officially supported from Stash 5,
  but it requires a direct REJECT-family policy and would remove the user's
  ability to override ad blocking through the group. Left as a future option.
- **`dns.fake-ip-disable-mapping`** – new in mihomo v1.19.35; enabling it changes
  fake-IP mapping for filtered hosts and cannot be verified on-device here.
- **blackmatrix7 migration** – 245 of 403 providers still point at the archived
  repository. The source ledger and the 2026-11-28 resilience report remain the
  migration record; this release does not silently swap providers.

## Verification

- `node tools/validate-js-overwrites.js` – Smart/Normal/FlClash pass.
- `node tools/validate-artifact-contracts.js --strict-ruby` – 2317 checks over 22
  artifacts pass (one pre-existing OpenClash `.conf` version warning).
- `node tools/generate-karing.js --check` – 96 rules, 19 source assets.
- `node tools/validate-process-name-direct.js`, `validate-adfp-exceptions.js`,
  `validate-generated-remote-asset-size.js`, `validate-readme-locales.js` – pass.
- `node --test tools/tests/passwall-backend-guard.test.js` – 24/24.
- Ordered-rule semantics: 20 changed providers, 19,236 entry changes, 442 route
  changes, 689 undecidable witnesses; the bounded approval is recorded in
  `rulesets/source/semantic-approval.json`.
- The WeChat ad-sibling regression is resolved: the static probe now declares
  `resolution: unresolved`, which matches the documented no-resolve semantics
  (a domain-only connection cannot match an IP rule and must not mask the later
  ad rule). `domestic-route-regression` passes 16/16.
