[English](2026-12-14-deep-routing-research.md) | **简体中文**
# 深度分流研究与 v6.0.27 变更（2026-12-14）
本页记录 v6.0.27 的研究依据：只读调研上游分流规则仓库，并核对全部受支持客户端的最新官方文档与版本。规则权威源仍是 `rulesets/source/routing-graph.js`；这里只记录采纳、拒绝与剩余边界。
## 核对过的客户端版本
| 产品 | 当前版本 | 日期 | 来源 |
| --- | --- | --- | --- |
| MetaCubeX/mihomo 主线 | v1.19.35 | 2026-12-12 | https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.35 |
| Clash Party | v2.0.5 | 2026-11-20 | https://github.com/mihomo-party-org/clash-party/releases/tag/v2.0.5 |
| Clash Meta For Android | v2.11.38 | 2026-12-12 | https://github.com/MetaCubeX/ClashMetaForAndroid/releases/tag/v2.11.38 |
| OpenClash | v0.48.002 | 2026-10-12 | https://github.com/vernesong/OpenClash/releases/tag/v0.48.002 |
| FlClash | v0.9.5 | 2026-11-26 | https://github.com/chen08209/FlClash/releases/tag/v0.9.5 |
| sing-box | v1.14.9 | 2026-12-11 | https://github.com/SagerNet/sing-box/releases/tag/v1.14.9 |
| Karing | v1.2.28.3100 | 2026-12-13 | https://github.com/KaringX/karing/releases/tag/v1.2.28.3100 |
| Stash | 5.0.0（5.1 beta） | 2026-11-15 | https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349 |
| Egern | 2.22.0 | 2026-12-11 | https://getegern.org/egern-releases/ |
| Surge | Surge iOS 6.1 | 当前页面 | https://nssurge.com/surge-ios-6/release-notes |
| Loon | 3.5.3 | 2026-10-30 | https://getloon.org/loon-releases/ |
| Quantumult X | 1.8.1 | 2026-10-07 | https://apps.apple.com/us/app/quantumult-x/id1443988620 |
| Shadowrocket | 2.2.93 | 2026-10-29 | https://apps.apple.com/us/app/shadowrocket/id932747118 |
| Xray-core | v26.11.9 | 2026-11-09 | https://github.com/XTLS/Xray-core/releases |
| v2rayN | 7.25.6 | 2026-10-11 | https://github.com/2dust/v2rayN/releases/tag/7.25.6 |
| Passwall | 26.12.13-1 | 2026-12-13 | https://github.com/Openwrt-Passwall/openwrt-passwall/releases |
| Passwall2 | 26.12.1-1 | 2026-12-01 | https://github.com/Openwrt-Passwall/openwrt-passwall2/releases |
逐字段核对未发现会使现有产物失效的语法变更。两条能力结论已复核：sing-box 1.14 弃用 `download_detour`（Full 产物使用命名 `http_client`，仅 1.13 变体保留 `download_detour`）；mihomo v1.19.35 新增 `dns.fake-ip-disable-mapping`，本仓库未启用，因为 fake-IP 过滤已覆盖需要真实 IP 的主机，启用会改变 DNS 映射语义且无法在本机做真机验证。
## 上游调研实际改变了什么
上游最值得吸收的是**顺序证据**与**共享基础设施拆分**，而不是继续堆域名。对现有融合语料做探针后可见，宽泛类别几乎没有增益：`category-ai-!cn` 只会新增 5 个未覆盖域名，`category-games-!cn` 只新增 2 个，因为融合语料已有 57.3 万条域名。因此拒绝加入这些类别，避免各端下载量无谓增长。
调研同时暴露了几处真实的首命中缺陷：
| 缺陷 | 证据 | 修复 |
| --- | --- | --- |
| YouTube InnerTube/缩略图主机走了 `🔍 Google 服务` | `youtubei.googleapis.com` 属于 youtube provider，但更早的 `google` provider 含 `googleapis.com`/`googleusercontent.com`；靠后的 youtube 段 100% 被遮蔽，现已剪除 | 在 `scki-youtube-guard` 前置 6 个 API/缩略图主机 |
| `stripe.com` 走了 `🤖 AI 服务` | blackmatrix7 的 Copilot classical 清单把 `stripe.com` 与 Copilot 端点混排，且位于支付区块之前 | 写入 `scki-adfp-payments` 并登记证据记录 |
| 共享身份/搜索/客服 SaaS 被 AI 区块吞并 | `auth0.com`、`algolia.net`、`intercom.io`、`launchdarkly.com` 同来自 Copilot 清单 | 改由 `scki-tools-guard` 承载 |
| IdenTrust 的 OCSP/CRL 走了 AI 区块 | `identrust.com` 同来自 Copilot 清单 | 归入 `scki-intl-site-guard`，与其他 CA 一致 |
| 当代 AI 服务未覆盖或被广谱清单吞并 | `elevenlabs.io` 落入国际兜底；`luma.ai`、`pika.art`、`ideogram.ai` 未覆盖；`leonardo.ai` 被 `geosite gfw` 截获 | 6 个 AI 服务写入 `scki-adfp-ai` 并登记证据 |
| 长尾流媒体/游戏主机分类错误 | `mubi.com`、`kkbox.com` 被 `geosite gfw` 截获；`hidive.com` 落入国际兜底；`shudder.com`、`criterionchannel.com` 未覆盖；`valorant.com` 未覆盖 | 分别锚定到其他国外流媒体、音乐流媒体与国外游戏区块 |
## 明确未采纳的做法
- **加入 `category-ai-!cn` / `category-games-!cn`**：重叠分析只新增 5 + 2 条，融合语料已覆盖其余部分，属于无谓膨胀。
- **移动 Amazon provider 或 GFW 区块**：段 ID 是位置式（`scki-fused-NNN-policy`），移动一条规则会重编号后续全部段并改写所有客户端 URL；实测仅约 53 条 CDN 主机受益，风险与契约噪音不划算，保持原顺序。
- **对 Surge/Loon/QX/Shadowrocket 规则集整体加 `no-resolve`**：Surge 官方支持该选项，但共享清单刻意保留需要解析的 IP 规则（例如广告 IP 段）；整体启用会改变未解析域名的首命中分类，且无真机证据。
- **Stash `pre-matching` + `REJECT-DROP`**：Stash 5 官方支持，但要求直接使用 REJECT 系策略，会剥夺用户通过广告组放行的能力，保留为后续选项。
- **`dns.fake-ip-disable-mapping`**：mihomo v1.19.35 新字段，启用会改变被过滤主机的 fake-IP 映射，当前无法真机验证。
- **blackmatrix7 迁移**：403 个 provider 中仍有 245 个指向已归档仓库。来源台账与 2026-11-28 韧性报告仍是迁移记录；本次不静默替换 provider。
## 验证
- `node tools/validate-js-overwrites.js`：Smart/Normal/FlClash 全通过。
- `node tools/validate-artifact-contracts.js --strict-ruby`：2317 项检查、22 个产物通过（仅遗留一条 OpenClash `.conf` 版本提示）。
- `node tools/generate-karing.js --check`：96 条规则、19 个来源资产。
- `node tools/validate-process-name-direct.js`、`validate-adfp-exceptions.js`、`validate-generated-remote-asset-size.js`、`validate-readme-locales.js` 全通过。
- `node --test tools/tests/passwall-backend-guard.test.js`：24/24。
- 有序规则语义差分：20 个 provider 变化、19,236 条条目变化、442 条路由变化、689 个不可判定见证；有界审批记录在 `rulesets/source/semantic-approval.json`。
- 微信广告兄弟域回归已修复：静态探针显式声明 `resolution: unresolved`，与官方 no-resolve 语义一致（纯域名连接不会匹配 IP 规则，也不得遮蔽后续广告规则）。`domestic-route-regression` 16/16 通过。
