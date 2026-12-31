[English](README.md) | **中文**
# FlClash Concord 导入指南
**FlClash v0.9.7（Concord）** 推荐为普通订阅关联 JS 扩展，完整 YAML 为备选。

[![下载目录](../../docs/assets/readme/zh-CN/nav-downloads.svg)](../../docs/guide/downloads.zh-CN.md#flclash) [![文档中心](../../docs/assets/readme/zh-CN/nav-docs.svg)](../../docs/README.zh-CN.md) [![导入验收](../../docs/assets/readme/zh-CN/nav-verify.svg)](../../docs/guide/dns-and-verification.zh-CN.md#verification)
[JS 关联](#js-import) · [YAML 下载](#download) · [YAML 导入](#import) · [导入验收](#verification) · [常见问题](#faq) · [进阶参考](#advanced)
> Smart JS：`FlClash(concord).js` · **v6.0.36-concord-js.4**。
> Normal JS：`FlClash(concord-normal).js` · **v6.0.36-concord-js.4**。
> 完整 YAML 版本：`FlClash(concord).yaml` · **v6.0.36-concord.7** · Build：2026-12-30。规则源：`rulesets/source/routing-graph.js` v6.0.36。历史见 [CHANGELOG](CHANGELOG.md)，内核与客户端依据见 [Concord 参考](REFERENCE-concord.zh-CN.md)。

策略组名称保留 emoji 前缀，例如 🌍 全球节点、♻️ 全球自动。
<a id="before-you-start"></a>
<a id="js-import"></a>
## 推荐使用 JS 扩展
[下载 Smart JS：FlClash(concord).js](https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord%29.js) · [下载 Normal JS：FlClash(concord-normal).js](https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord-normal%29.js)

1. 在 FlClash 添加普通订阅并更新节点。
2. 保存 JS 文件，打开订阅菜单的「扩展」，在「脚本」下选择「前往配置脚本 → + → 通过文件导入」。保存后返回「扩展」，在「扩展脚本」选中它并应用配置。应用内的「自定义配置」会跳过脚本。
3. 检查最终策略组、规则下载和连接日志。保留订阅链接，勿公开分享。

### 在本机保存 ZeroTier 分流选择

给原订阅应用新版脚本后，到「代理」打开「🛰️ ZeroTier 根节点」，在需要代理的设备上选择「🇺🇸 美国节点」。如果本地副本已把美国组显示为初始选项，先选一次 `PASS`，再切回美国组，确保 FlClash 写入选择。原位刷新脚本或订阅、重新应用后，核对该选择和实际 UDP 回包。

FlClash 在本机按订阅保存选择。发布脚本默认选 `PASS`，继续匹配原分流规则。发布脚本在美国组缺失时只提供 `PASS`。若把本地副本的 `SCKI_ZEROTIER_PLANET_PROXY` 手动设为 `true`，初始选项会改为美国组，加载时也要求该组存在。该选择组名为保留名，订阅中恰好同名的节点需先改名。

两个 JS 文件复用 FlClash 动态处理逻辑，支持内联 proxies 或 `type: inline` provider；外部 provider 请先展开节点。推荐 Smart 版；Normal 版使用 `url-test`。两者只切换全局自动组与生成的地区/家宽测速组类型，保留测速参数和分流规则；Concord smart 为无模型评分，不使用 LightGBM。静态 YAML 仍为 `url-test`。脚本后会移除不受信任的源入站，除非启用「信任订阅」；随后应用 App 覆写。附加规则目标按最终组/节点选择，缺失目标会拒绝配置，附加规则放在输出规则列表最前。真机执行及未知输入尚未验证。

## 开始前：确认版本、内核与订阅
- **先看文件类型。** `FlClash(concord).yaml` 已包含策略组和规则，扩展脚本选「无」。给现有订阅关联 JS 请使用上方 Concord 扩展步骤。
- **YAML 文件头仍标有 `v0.9.6-pre.4`？** 这是静态配置制作时使用的 App 版本；当前入口面向 FlClash v0.9.7。按下面的文件导入步骤操作即可。
- **这是新的 Rust 内核。** Concord 读取 mihomo 风格的 YAML，支持本配置使用的 MRS rule-providers 与逻辑/GEOSITE 规则，但有独立的兼容边界；详见 [Concord 参考](REFERENCE-concord.zh-CN.md)。
- **准备节点订阅。** 先备份现有配置并保存订阅链接；导入前在本地副本中把 `proxy-providers.Subscribe.url` 的占位地址 `https://my.example.com/your-subscription-url` 替换为你的机场订阅 URL。
- **App 层设置由 FlClash 管理。** TUN/VPN、端口、系统代理、访问控制与 Android VPN 行为仍在 FlClash UI 中设置。本配置只提供分流规则、代理订阅、策略组、DNS 与嗅探；不包含 `tun:` 块。
- **规则下载走 GitHub Raw。** 首次更新需要能访问规则 URL，provider 下载经 `🚫 受限网站`。

静态 YAML 保持仓库固定的 22 个区域 `url-test` 组、33 个业务组（另含 `♻️ 全球自动`）、148 个融合 rule-providers 与 167 条规则。特性与边界见 [REFERENCE-concord.zh-CN.md](REFERENCE-concord.zh-CN.md)。
<a id="download"></a>
<a id="下载配置"></a>
## 下载配置
[下载 FlClash(concord).yaml](https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord%29.yaml)
Raw 直链：
```text
https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord%29.yaml
```
配置文件除你的订阅与远程融合规则外已自包含。请保留 `?scki=v6.0.36` 资产版本号，并让配置与远程规则同步更新。
<a id="import"></a>
<a id="导入步骤"></a>
## 导入步骤
1. **替换订阅地址。** 在本地保存的 `FlClash(concord).yaml` 中，把 `proxy-providers.Subscribe.url` 的占位 URL 替换为你的 Clash 兼容订阅链接。
2. **打开 FlClash v0.9.7。** 从[官方发布页](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)下载对应平台版本；先备份已有配置。
3. **导入完整 YAML。** 在「配置 → 添加 → 文件」选择已修改的本地 YAML，保存后选中并应用。扩展脚本保持「无」。仓库 Raw 地址中的订阅仍为占位值，请勿当作机场订阅，也不要将 YAML 粘贴到脚本编辑器。
4. **检查 DNS UI 设置。** 覆写按已选字段应用；非空 `nameserver` 覆写会整体替换配置中的服务器列表。「追加系统 DNS」是独立选项，可能再追加 `system://`。分别检查两项和最终生效值；不要向 UI 另粘贴一份 DNS YAML。
5. **核对 App 网络设置。** Android 开启 VPN；除非确实需要额外 HTTP 代理，VPN「系统代理」保持关闭；IPv6 在 App/VPN 与核心配置中分别按要求关闭。桌面端由 FlClash 管理 TUN 与端口。
6. **启动核心并等待资源下载。** 首次启动会从 `geox-url` 下载 Geo 数据并拉取 148 个冻结 rule-providers；检查日志中的规则下载失败或不支持键警告，再进行分流验收。
<a id="verification"></a>
<a id="导入验收"></a>
## 导入验收
- 配置中可见统一的全局选择入口、33 个业务组、22 个区域 `url-test` 组与 `♻️ 全球自动`。
- rule-provider 下载完成；连接日志中的命中业务/区域链符合预期，而不是全部落入 `🐟 漏网之鱼`。
- 抽查典型路由：`paddle.com`、`stripe.com` → `🏦 金融支付`；`cloudflarestorage.com` → `🌐 国外网站`；`youtube-3rd-party.com` → `📹 YouTube`；`kwai.com` → `📺 国内流媒体`；小米账号/云服务主机 → `DIRECT`。
- 按[运行验证清单](../../docs/guide/dns-and-verification.zh-CN.md#verification)核对 DNS：fake-IP 模式、国内外 nameserver 策略，以及显式 `fake-ip-filter`（局域网、NTP、联网检测、STUN/TURN、远控与游戏主机）。
- 离线验收使用官方 FlClash v0.9.7 Windows 核心：`-t -c <recipe> --document` 两种模式各通过 3 个正例（最小配置、地区/家宽、含合成 App 附加规则和 DNS），均为 0 warnings；每种模式各有 1 个错目标负例被拒绝。读回结果除预期的组 `type` 差异外完全一致，106 个本地 MRS 文件均已解码。**尚未在设备上执行 App 导入与真实连接测试**。若实际行为有差异，请在 Issue 中附 App 版本、内核版本与告警文本。
<a id="faq"></a>
## 常见问题
**为什么与 `Mihomo内核系/FlClash` 分成两个目录？** 该目录的 JS 覆写面向 FlClash v0.9.5 的 Mihomo 内核；v0.9.7 使用 Rust Concord，本目录提供对应 JS 和 YAML。请按「关于」页显示的版本与内核选择入口。

**v0.9.7 支持扩展脚本吗？** 支持。普通订阅和文件配置可以关联带 `main(config)` 的 JavaScript，应用内的「自定义配置」会跳过脚本。旧版 Mihomo 覆写脚本在 Concord 上的真机兼容性尚未验证。

**出现 `invalid first character of private name at eval_script:1:1` 怎么办？** 如果选中了这份 YAML，JavaScript 解析器会在首行的 `#` 处报错。回到原配置的「扩展 → 脚本 → 扩展脚本」选「无」，再按[导入步骤](#import)添加本地文件。保留 `.yaml` 扩展名。[问题 #213](https://github.com/IvanSolis1989/Smart-Config-Kit/issues/213)

**Concord 支持 `format: mrs` 的 rule-provider 吗？** 支持。本配置对 domain/ipcidr provider 显式声明 `format: mrs`，对 classical 残余 provider 声明 `format: yaml`，不依赖自动推断。详见 [Concord 参考](REFERENCE-concord.zh-CN.md#rule-providers-and-rules)。
**如何使用 `url-test`？** 选择 Normal JS；Smart JS 为默认推荐。完整 YAML 也继续使用 `url-test`。
**为什么核心提示不支持或忽略某些键？** Concord 会有意忽略部分 mihomo 专属字段。本配置已省略 `geodata-mode`、`geox-url.geoip` 与 `profile.tracing`，仅保留 2026-12-15 复核的 Concord `schema/mihomo-keys.json` 与 `schema/config-schema.json` 所列字段。
**规则下载失败或缺少 Geo 数据怎么办？** 检查 GitHub Raw 可达性及 `🚫 受限网站` 当前选择的节点；首次启动还会从 `geox-url` 下载 `Country.mmdb`、`GeoLite2-ASN.mmdb` 与 `geosite.dat`。若 App 的 DNS 覆写或系统代理干扰，先关闭这些二次覆写，再排查规则。
<a id="advanced"></a>
<a id="进阶参考"></a>
## 进阶参考
<details>
<summary>维护命令与源文件</summary>
### 维护
本配置由仓库构建链同步：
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
`build-fused-rule-sets.js` 同步融合规则和测速设置，`sync-business-dns-policy.js` 同步 DNS 策略。完成这些同步后，用 `generate-flclash-concord.js` 从 FlClash Mihomo 脚本重新生成 Concord JS。要调整 Concord 兼容字段，请修改生成器。

[FlClash(concord).js](FlClash%28concord%29.js) · [FlClash(concord).yaml](FlClash%28concord%29.yaml) · [Concord 参考](REFERENCE-concord.zh-CN.md) · [变更日志](CHANGELOG.md)
</details>
[客户端支持](../../docs/guide/client-support.zh-CN.md) · [分流策略](../../docs/guide/routing-policy.zh-CN.md) · [下载目录](../../docs/guide/downloads.zh-CN.md) · [反馈问题](https://github.com/IvanSolis1989/Smart-Config-Kit/issues)
