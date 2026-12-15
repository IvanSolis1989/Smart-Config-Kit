[English](README.md) | **中文**

<picture>
  <source media="(max-width: 600px)" srcset="../../docs/assets/readme/zh-CN/page-rules-source-mobile.svg">
  <img src="../../docs/assets/readme/zh-CN/page-rules-source.svg" alt="补充规则集：按客户端语法维护的仓库规则与有界例外" width="100%">
</picture>

# Supplemental Rule Sets

This directory contains small repository-owned rule sets for manual overrides
that should not stay as scattered inline rules in product profiles.

[![文档中心](../../docs/assets/readme/zh-CN/nav-docs.svg)](../../docs/README.md) [![配置下载](../../docs/assets/readme/zh-CN/nav-downloads.svg)](../../docs/guide/downloads.md)

文档中心：[docs/README.md](../../docs/README.zh-CN.md) · 配置下载：[downloads.md](../../docs/guide/downloads.zh-CN.md)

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

`adfp-ai.list` 在广泛的广告规则前放行 Copilot 的精确建议接口 `origin-tracker.githubusercontent.com`。GitHub 将它列入 [Copilot 建议接口放行清单](https://docs.github.com/en/copilot/reference/copilot-allowlist-reference#specific-required-domains)，并说明 [GHE.com 的公开代码检测](https://docs.github.com/en/enterprise-cloud@latest/copilot/reference/copilot-allowlist-reference#copilot-on-ghecom) 需要访问这个主机。上一版在它到达业务规则前就拦截了它。Copilot 的独立统计主机仍由广告规则处理。

Inline single rules in main product files are allowed only when the rule cannot
be represented safely as a supplemental rule set, such as port rules, logical
AND/OR/NOT rules, platform-local syntax traps, or documented engine gaps.

## Routing audit CA and Microsoft mail exceptions

The 2026-10-04 logged routing audit records shared certificate-status endpoints misclassified by Apple vendor keywords and Microsoft mail category collisions. Its source evidence is retained in [the historical audit](../../docs/research/2026-10-04-routing-priority-audit.zh-CN.md). The four exact hosts crl3.digicert.com, crl4.digicert.com, ocsp.digicert.com, and ocsp.sectigo.com use DIRECT; sibling CA hosts are not exempted. mail.live.com and the bounded outlook.live.com suffix retain the reviewed foreign-mail category. Registry records include positive and negative boundary examples; the regression named confirmed routing audit collisions retain their declared business policy also preserves game/Microsoft advertising rejection. These finite checks do not establish live traffic behavior.

## WeChat connection endpoint exceptions

`clash/adfp-direct.list` protects only the exact `DOMAIN` hosts `szlong.weixin.qq.com`, `hklong.weixin.qq.com`, and `hkshort.weixin.qq.com` with DIRECT before the ad feeds. Tencent's first-party [captured WeChat service-discovery response](../../docs/research/2026-10-16-wechat-issue-187.zh-CN.md) lists all three connection endpoints; the captured response, hash and [Huawei's independent connection allowance](https://support.huaweicloud.com/qiankuncmn-qiankuncs/qiankuncs_cmn_uaa_01_1011.html) for `szlong.weixin.qq.com` are documented in the [bounded Issue #187 review](../../docs/research/2026-10-16-wechat-issue-187.zh-CN.md).

These exceptions do not cover `weixin.qq.com` or child hosts. The advertising neighbours `ad.weixin.qq.com` and `log.weixin.qq.com` remain rejected. The regression checks first-match policy and matching boundaries; the reporter's real-device recovery still requires verification after reloading the configuration.

## Issue #203 钉钉与豆包兼容性例外

`clash/adfp-direct.list` 在广告规则前仅对 `static.dingtalk.com` 和 `mcs.doubao.com` 做精确直连。[Issue #203](https://github.com/IvanSolis1989/Smart-Config-Kit/issues/203) 报告两个域名被拒绝时图片加载失败。冻结的 HaGeZi Ultimate 输入和生成规则都能复现拦截。[钉钉 CLI 讨论](https://github.com/DingTalk-Real-AI/dingtalk-workspace-cli/issues/273) 记录了 `static.dingtalk.com/media/` 图片链接。

[HaGeZi #7801](https://github.com/hagezi/dns-blocklists/issues/7801) 将 `mcs.doubao.com` 分类为遥测。本次针对报告做兼容性放行，该主机的遥测请求也可以通过。豆包图片加载是否恢复仍需在报告者的客户端验证。两个例外仅覆盖上述主机名，`log.doubao.com` 和 `resolver.dingtalk.com` 继续拦截。
## v6.0.27 分流分类例外
blackmatrix7 的 Copilot classical provider 把共享收款、身份、搜索与客服组件后缀和 Copilot 端点合并在同一清单里。本次发布前 `stripe.com` 被 AI 组提前截获而非金融支付组，`auth0.com`、`algolia.net`、`intercom.io`、`launchdarkly.com`、`identrust.com` 同样被 AI 区块吞掉。现在 `clash/adfp-payments.list` 把 `stripe.com` 锚定到金融支付，`clash/tools-guard.list` 承载共享 SaaS 后缀，`clash/intl-site-guard.list` 承载 `identrust.com`。
同一轮复核还发现 `elevenlabs.io`、`lumalabs.ai`、`luma.ai`、`pika.art`、`ideogram.ai`、`leonardo.ai` 等当代 AI 服务未被覆盖或落入受限网站/国际兜底。`clash/adfp-ai.list` 在广谱规则前把它们锚定到 AI 策略。`clash/youtube-guard.list` 补入被 `googleapis.com`/`googleusercontent.com` 后缀遮蔽的 YouTube InnerTube 与缩略图主机，使 YouTube API 不再走 Google 组。
以上仅为分流分类例外；各域名于 2026-12-14 对照官方站点核对，不声称当前广告清单会拦截这些主机。父子域与相似域名按注册表记录保持例外范围之外。
## v6.0.28 分流与 provider 归一化例外
v6.0.28 审计发现上游存在过宽条目，并有少量服务被错分。`clash/adfp-ai.list` 新增 `genspark.ai`（被广告清单捕获的 AI 服务）。`clash/ai-supplement.list` 新增当代 AI 服务（`udio.com`、`kling.ai`、`blackforestlabs.ai`、`bfl.ai`、`fal.ai`、`anyscale.com`、`sambanova.ai`、`voyageai.com`、`phind.com`、`aider.chat`、`heygen.com`、`synthesia.io`、`descript.com`、`otter.ai`、`gamma.app`、`tome.app`、`copy.ai`、`writesonic.com`、`quillbot.com`、`hailuoai.video`、`pplx.ai`、`deepwiki.com`、`deepwiki.org`、`clipdrop.co`、`lovart.ai`）与 `gateway.ai.cloudflare.com`。`clash/social-guard.list` 新增共享社交/CDN 与创作者平台主机（`facebook.net`、`platform.twitter.com`、`guilded.gg`、`patreon.com`、`patreonusercontent.com`、`substack.com`、`substackcdn.com`、`ko-fi.com`、`fantia.jp`）。`clash/tools-guard.list` 新增共享 SaaS、软件、学习、网盘与密码管理工具。`clash/microsoft-live-guard.list` 恢复被 szkane AI 清单捕获的微软消费级/Azure 后缀。`clash/intl-site-guard.list` 锚定 `cbsnews.com`，`clash/cnsite-guard.list` 锚定 `hexun.com`、`variflight.com`、`qanything.ai`。`clash/local-direct.list` 将本地面板直连（`yacd.metacubex.one`、`metacubexd.pages.dev`、`dash.sing-box.app`、`sing-box-dashboard.sagernet.org`、`metacubex.github.io`）。
`routing-graph.js` 的 provider 归一化从 szkane GFW 清单与 geosite GFW 集合剔除整国 ccTLD 后缀（`eu`、`hk`、`jp`、`kr`、`sg`、`tw`、`us`、`ca`）及 Steam/Roblox 顶级域；把 Accademia MicrosoftAPPs 与 PreRepairEasyPrivacy 的类域名关键词转成后缀（`live.com` 不再误吞 `pplive.com`，`todesk.com` 不再误吞 `autodesk.com`）；从 szkane-ai 移除裸 `bing` 关键词；从 Download provider 移除泛化 `thunder` 关键词，使 Thunderbird、Thunderstore、War Thunder 各归其位。
## v6.0.29 provider 归一化补充
`acc-prerepaireasyprivacy` 绑定在广告策略上，但其上游文件包含 Step 1 直连修正块。已把 Step 1 的 28 条条目（`msftncsi.com`、`msftconnecttest.com`、`i4.cn`、`byteimg.com`、ByteGecko/淘宝/360/百度/qchannel/sc.com/17track/dmallcdn/todesk/aqara/mairuan/piaohua 及腾讯广告平台开发者主机）移入 `clash/local-direct.list`（广告前 DIRECT），并从广告 provider 剔除。`click.redditmail.com` 移入 `clash/social-guard.list` 而非被拒绝；`clash/tools-guard.list` 锚定 `qualtrics.com`（Intel provider 曾把它送入下载更新）。
`routing-graph.js` 从 `szkane-ai` 移除 Bing 后缀，使 Copilot 专属主机保留在更早的 copilot provider，而普通 Bing 搜索进入工具组的 `bing` provider；新增 `DOMAIN-KEYWORD,google` 内联规则，使 google provider 漏掉的 Google 国家域名仍归 Google 组；从 AI coding 与 Web3 provider 移除 `sentry`、`okx` 裸关键词，避免误吞 `certsentry.com` 与 `gimokxo.org`。

## v6.0.30 守卫与关键词清理
 锚定 、、、、、，这些域名此前被上游裸关键词  /  /  /  /  /  误捕。
 另锚定  与 5 个  桶，避免 GitHub 发布下载被更早的  国外网站后缀截走。融合优化器同时只删除可证明被包含的字面量关键词，并合并完全等价的兄弟 CIDR。
## v6.0.34 语料审计、HyperADRules 放行与编译器加固
v6.0.34 规则语料审计处理了剩余高影响冲突。`advertising` 移除裸 `wixsite.com` 关键词（具体广告子域仍保留，Wix 服务归工具组）；`clash/cnsite-guard.list` 增加百度千帆 `qianfan.baidubce.com` 以及萤石/海康云域名 `ezviz7.com`、`hicloudcam.com`、`ezvizlife.com`；`clash/local-direct.list` 增加 HyperADRules issue #24 提到的火山引擎 Ark/Kimi 后端（`ark.cn-beijing.volces.com`、`prod-chat-kimi.tos-cn-beijing.volces.com`）、HTTPDNS 端点（`dnsapi12.com`、`okx-httpdns.com`）与 `market.xiaomi.com`（已在 fake-ip-filter 中要求真实 DNS）；`clash/intl-site-guard.list` 将法国注册商 `gandi.net` 固定为国外网站。编译器加固修复尾点关键词见证、带类型后缀尾点归一化、sing-box 含括号/逗号规则解析、Stash Subscribe 字段作用域，并新增非空 ipcidr MRS 断言。
