[English](2026-12-15-routing-reaudit.md) | **简体中文**
# 分流复审与 v6.0.28 变更（2026-12-15）
本页是 v6.0.28 的证据更新。v6.0.27 发布后的次日重新回扫 GitHub 规则仓库并核对客户端最新版本；规则权威源仍是 `rulesets/source/routing-graph.js`。
## 上游变化（2026-12-01 至 2026-12-15）
- **VPSDance/ai-proxy-rules**：新增有道 AI（12-02）、讯飞星火/Astron（12-14）、Google AI 与 OpenAI 域名。绝大多数已覆盖，仅 `qanything.ai` 未覆盖，归入国内策略。
- **v2fly/domain-list-community**：新增 `category-cn-expat`、`category-dev` 收入 SourceForge、OpenAI/bybit/NTP 记录以及 `qwen.ai` 等。大部分已覆盖；`bybit.eu`、`bybit.kz` 缺失，锚定到加密货币策略。
- **KaringX/karing-ruleset**：12-14 发布基于 `category-ai-chat-!cn` 的集合，独立列出 `pplx.ai`、`deepwiki.com`、`clipdrop.co`、`gateway.ai.cloudflare.com` 为 AI。
- **DustinWin/ruleset_geodata**：把本地代理面板（`yacd.metacubex.one`、`metacubexd.pages.dev`、`dash.sing-box.app`、`sing-box-dashboard.sagernet.org`、`metacubex.github.io`）归入私有直连。
- MetaCubeX/meta-rules-dat、Loyalsoldier/clash-rules、MiHomoer/MiHomo-Hagezi、szkane/ClashRuleSet、Accademia 无规则相关提交；blackmatrix7 仍归档；ACL4SSR 新增两条 GFW 条目已在库。
## 客户端版本核对（2026-12-15）
mihomo 1.19.35、Clash Party 2.0.5、CMFA 2.11.38、OpenClash 0.48.002、FlClash 0.9.5、sing-box 1.14.9、Karing 1.2.28.3100、Egern 2.22.0、Surge iOS 6.1、Loon 3.5.3、Quantumult X 1.8.1、Shadowrocket 2.2.93、Xray-core 26.11.9、Passwall 26.12.13-1、Passwall2 26.12.1-1 均无新的稳定规则/DNS 字段变更。
以下新版本仅写入 REFERENCE 记录，不改变产物基线：
| 产品 | 变化 | 处理 |
| --- | --- | --- |
| meow-rs v0.31.2 | v0.31.0 新增 `dns.respect-rules` 并默认启用严格路由校验；v0.31.2 新增 `nameserver-policy-exclusive` | 仅更新文档；Meow/AEROVE 基线不变 |
| Stash 5.1.0 稳定 / 5.2.0 beta | 原生 `smart` 组进入稳定版；规则列表 UI 与传输层变化 | Stash 继续使用 `url-test`，不启用新规则类型 |
| FlClash v0.9.6-pre.3+1 / pre.4 | Concord 预发布；provider 可省略 behavior/format；单规则集可混合域名与 IP | 维持 v0.9.5 稳定基线与显式写法 |
| sing-box 1.15.0-beta.1 | 新增 IKEv2 endpoint/DNS server；1.15 迁移页弃用 TUN `stack`（1.17 移除）与 DNS 地址过滤字段 | 1.14.9 产物不变，仅观察 |
| v2rayN 8.0.5 预发布 | 路由规则条件改为 AND 语义 | 稳定版 7.25.6 产物不变 |
## v6.0.28 修复的缺陷
| 缺陷 | 证据 | 修复 |
| --- | --- | --- |
| `szkane-proxygfw` 含整国 ccTLD 后缀 `eu hk jp kr sg tw us ca` | 所有未匹配的 `.jp/.hk/.tw/...` 主机都落入 `🚫 受限网站`；国际网站、国内网站、游戏与国内流媒体的 357 条已列条目被遮蔽 | 从 provider 归一化中剔除这 8 个后缀 |
| Steam/Roblox 顶级域被 GFW 集合吞掉 | `steampowered.com`、`steamcommunity.com`、`roblox.com` 在 `geosite:gfw`/`loyalsoldier-gfw`/`szkane-proxygfw` 中，而 game-intl 更靠后 | 从三个 GFW provider 剔除并写入 game-intl 区块（`.jp` 剔除后 `nintendo.co.jp` 也回到国外游戏） |
| `acc-microsoftapps` 用 56 个类域名关键词做子串匹配 | `live.com` 误吞 `pplive.com`、`chinalive.com`、`huoshanlive.com`；`office.com` 误吞 `yiqioffice.com` | 全部转为后缀（并兼容带策略列的行） |
| `acc-prerepaireasyprivacy` 的 `todesk.com`/`aqara.com` 关键词 | `autodesk.com` 命中 `DOMAIN-KEYWORD,todesk.com` 被当广告拦截 | 类域名关键词转后缀；`autodesk.com` 现归工具与服务 |
| Download provider 裸关键词 `thunder` | Thunderbird、Thunderstore、War Thunder、Aces of Thunder 全进 `📥 下载更新` | 移除 `thunder`；迅雷保留 `xunlei` 关键词与进程规则；Thunderbird 归工具，游戏主机归游戏 |
| `szkane-ai` 裸关键词 `bing` | `akbing.com`、`bing400.com` 走 AI | 移除关键词；保留显式 Bing/Copilot 端点 |
| `cbsnews.com` 走 AI | szkane AI 清单含 `cbsnews.com` | 锚定到 `scki-intl-site-guard` |
| szkane AI 清单含微软共享后缀 | `live.com`、`windows.net`、`msn.com`、`virtualearth.net`、`azurewebsites.net`、`msftoffers.com` 先命中 AI | 锚定到 `scki-microsoft-live-guard` |
| 共享社交/CDN 与创作者平台被捕获 | `facebook.net`、`platform.twitter.com`、`guilded.gg`、`patreon.com`、`substack.com`、`fantia.jp`、`ko-fi.com` | 锚定到 `scki-social-guard` |
| 国内站点进入 AI 区块 | `hexun.com`、`variflight.com` | 锚定到 `scki-cnsite-guard`（连同 `qanything.ai`） |
| 共享基础设施进入 AI 区块 | `uservoice.com`、`intercomcdn.com` | 锚定到 `scki-tools-guard` |
| 长尾 AI 未覆盖或被 GFW 捕获 | HeyGen、Synthesia、Udio、Kling（`kling.ai`）、Black Forest Labs、fal.ai、Anyscale、SambaNova、Voyage AI、Phind、Aider、Descript、Otter、Gamma、Tome、Copy.ai、Writesonic、QuillBot、Hailuo 视频、Perplexity 子域、Clipdrop、Lovart | 写入 `scki-ai-supplement`；被广告拦截的 `genspark.ai` 写入 `scki-adfp-ai` 并登记证据 |
| 金融/加密/流媒体/游戏缺失域名 | 美国券商与银行、Web3 基础设施、长尾流媒体与游戏发行商 | 分别锚定到支付、加密、其他国外流媒体与国外游戏区块 |
| 代理面板在节点失效时无法打开 | 面板域名命中 GFW/国际/工具组 | 精确主机写入 `scki-local-direct` 直连 |
## 明确未采纳
- 整包引入 `category-cn-expat` / `category-ai-chat-!cn` / `category-ai-cn`：重叠高、徒增体积。
- 把 GFW 区块整体移到全部业务段之后：段 ID 是位置式，旧快照工具硬编码了 ID；provider 剔除加定向守卫已达成同等可测收益。
- 滚动更新 anti-AD/hagezi 日更：冻结 feed 策略是刻意设计。
- DustinWin 的 NTP/STUN fake-IP realip 方法：无真机证据前不改 DNS 映射语义（与 v6.0.27 决定一致）。
- 为 Meow v0.31.x 变更产物字段：仅文档跟踪，不改生成基线。
## 验证
- `node tools/validate-js-overwrites.js`：Smart/Normal/FlClash 全通过。
- `node tools/validate-artifact-contracts.js --strict-ruby`：2315 项检查、22 个产物通过（仅遗留一条 OpenClash `.conf` 版本提示）。
- `node tools/generate-karing.js --check`：96 条规则、19 个来源资产。
- `node tools/validate-adfp-exceptions.js`：49 条记录。
- `node tools/validate-process-name-direct.js`、`validate-generated-remote-asset-size.js`、`validate-readme-locales.js` 通过。
- 有序规则语义差分已在 `rulesets/source/semantic-approval.json` 中记录有界审批，并显式确认不可判定与截断限制。
- 重建后探针验证：`autodesk.com → 工具与服务`、`pplive.com/yiqioffice.com → 国内流媒体`、`steampowered.com/roblox.com/nintendo.co.jp/thunderstore.io/warthunder.com → 国外游戏`、`thunderbird.net/w3schools.com/dropbox.com → 工具与服务`、`live.com/windows.net → 微软服务`、`cbsnews.com → 国外网站`、`genspark.ai/heygen.com/pplx.ai → AI 服务`、面板主机 → DIRECT。

## v6.0.29 补充（Top 域名审计，2026-12-15）

对 OpenDNS 前 10,000 域名探测 v6.0.28 语料后，发现一处系统性缺陷与若干单域错分：

- **PreRepairEasyPrivacy 的直连修正被当作广告拦截。** 该 provider 绑定广告策略，但其 Step 1 块包含 `DIRECT` 修正（以及一条无策略行）：`msftncsi.com`、`msftconnecttest.com`、腾讯广告平台开发者主机、`i4.cn`、`byteimg.com`、ByteGecko CDN、淘宝 `click.simba`、`p.s.360.cn`、`ufosdk.baidu.com`、`qchannel0*.cn`、`svc2.sc.com`、`17track`、`dmallcdn`、`todesk.com`、`aqara.com`、`mairuan.com`、`piaohua.com`。28 条全部移入 `scki-local-direct`（广告前 DIRECT）并从广告 provider 剔除；`click.redditmail.com` 移入社交守卫。归一化器现按 type/value 对匹配，可过滤带内嵌策略列的条目。
- **Bing 搜索被 AI 吞掉。** `szkane-ai` 含整套 Bing 域名；现从该 provider 剔除 Bing 后缀，Copilot 专属主机仍由更早的 copilot provider 命中，`bing.com` 归入工具组的 `bing` provider（本变更后融合 148 providers / 167 rules）。
- **Google 国家域名被 AI 吞掉。** `googlehosted.com`、`googlepages.com`、`google.co.hu` 命中 szkane-ai 的裸 `google` 关键词。现移除该关键词并在 Google 区块加入内联 `DOMAIN-KEYWORD,google` 规则，未覆盖的 Google 域名仍归 Google 组。
- **关键词过宽：** `sentry`（vpsdance-ai-coding）误吞 `certsentry.com`；`okx`（szkane-web3）误吞 `gimokxo.org`。两者均已移除；`okx.com` 仍由显式后缀覆盖。
- **Qualtrics**（`qualtrics.com`）被 Intel provider 误送下载更新，现锚定到工具守卫。

v6.0.29 已重新生成全部产物并刷新 REFERENCE 与 README；17 组客户端 README 现均标注当前产物版本 `v6.0.29-*`、Build `2026-12-15` 及 2026-12-15 客户端版本说明。

## v6.0.30 深度优化器、Xray QUIC 修复与社区调研（2026-12-15）
- **融合优化器**：新增同族、同类型、同修饰符的 CIDR 兄弟网精确合并（只有单边半网时不合并，不扩大覆盖）与纯字面量  包含去重（跳过通配符）。重建后的 manifest 统计为 、、。
- **provider 归一化**：裸写法  /  /  /  现同样遵循 ， 中残留的裸 Bing 条目也被剔除。
- **关键词误捕守卫**：、、、、、（裸关键词  /  /  /  /  / ）锚定到国外网站守卫。
- **GitHub 下载资产**： 与 5 个 GitHub production S3 桶锚定到工具守卫，优先于更早的  国外网站后缀；探针确认已归工具组。
- **DNS 基线**：Mihomo 系 fake-ip-filter 补入 、、 与 ；Stash 与 Meow 从 CMFA 继承。
- **代码复核修复**：v2rayN Xray JSON 中  此前被错误展平为 ，导致 QUIC 阻断语义反转；现改为 ，并补充回归测试与合同检查。
- **社区调研**：除 GitHub 规则仓库外，复核了 Reddit、linux.do、V2EX 与技术博客，并再次核对 2026-12-15 客户端版本；未发现更新的稳定版客户端或独特规则类别。系统级 Private DNS、浏览器 DoH、IPv6 与 SVCB 的 DNS 验证说明已补入 [DNS 指南](../guide/dns-and-verification.zh-CN.md)。
- 全部客户端产物、README 与 CHANGELOG 已刷新为 v6.0.30。
## v6.0.31 关键词过宽根因修复、Tranco 审计与 FlClash Concord（2026-12-15）
- **上游裸关键词根因修复**：`routing-graph.js` 归一化新增 `replaceDomainKeywords`，不再只靠散写守卫兜底。`acc-vf-revolut` 删除 `revolut`；`acc-vf-monzo` 将 `monzo` 换成 `monzo.com`/`monzo.me`；`acc-vf-wise` 将 `transferwise` 换成 `transferwise.com`/`wise.com`；`acc-bank-us` 将 `zelle`/`zellepay` 换成 `zelle.com`/`zellepay.com`；`gemini` 将 `colab` 换成 `colab.google`/`colab.research.google.com`（Google 组仍由 `DOMAIN-KEYWORD,google` 覆盖）；`stripe` 将 `stripe` 换成官方 Stripe 后缀。`szkane-ai` 删除 `grok`/`openai`/`colab`，`vpsdance-ai-coding` 追加删除 `sift`/`openai`（沿用上轮 `sentry`）。
- **Tranco 前十万域名审计守卫**：`adverts.ie`、5 个报纸 advert 域名、`headspace.com`、`koodomobile.com`、`portalinmobiliario.com`、`letelegramme.fr`、`telegram.hr`、`presstelegram.com`、`stripes.com`、`stripe-club.com`、`3stripes.net`、`groklaw.net` 锚定到国外网站守卫；`ngrok` 系列域与 `announcekit.app`/`announcekit.co` 归工具守卫；`grokipedia.com` 归 AI；`vkontakte.ru` 归社交并从广告段移除；`kwai.com` 归国内流媒体（原被广告段误捕）。
- **上游更新**：纳入 v2fly #4445 的 `youtube-3rd-party.com`（YouTube 守卫）。其余 2026-12-15 无新客户端正式版；FlClash 预发布版 v0.9.6-pre.4 改用 Rust Concord 内核，另立静态配置条目。
- **防御性代码加固**：裸域尾点（`example.com.`）归一化时剔除；Sing-box 生成器的冗余 `domain_suffix` 过滤改为仅校验纯 `domain_suffix` 规则的 `rule_set` 目标 outbound/action，避免误删带策略边的规则。
- **FlClash Concord 独立入口**：新增 `Concord内核系/FlClash/FlClash(concord).yaml`（`v6.0.31-concord.1`），由 CMFA 同源段派生，保留 22 区域 `url-test` + 33 业务组 + `♻️ 全球自动`、148 融合 provider 与 167 条规则；显式声明 `format: mrs`/`format: yaml`，仅保留 Concord 可用的 `geox-url`（`mmdb`/`asn`/`geosite`）与 `profile`（`store-selected`/`store-fake-ip`），移除 `geodata-mode`、`geox-url.geoip` 与 `profile.tracing`。配套中英文 README、REFERENCE、CHANGELOG、构建/业务 DNS 同步/校验链路与 `tools/tests/flclash-concord-profile.test.js`；已记录尚未做 FlClash v0.9.6-pre.4 真机导入与连接验收。
- **文档**：补充 Sing-box `action: resolve` FAQ 与 macOS 27 进程规则说明；全部客户端产物、能力矩阵（16 产品）、README 与 CHANGELOG 刷新至 v6.0.31。
