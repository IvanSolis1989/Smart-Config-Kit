# Concord / FlClash 参考

> 2026-12-30 复核。v6.0.36-concord-js.3 的 Smart 和 Normal 均通过本地 FlClash 内核检查。两版加载后的组名均保留 emoji，未附加远程 SVG，规则引用不存在的组时均按预期拒绝。未验证真机导入与连通性。

- FlClash v0.9.7 由 App 按订阅保存代理组选择，并在应用配置时传给内核。Concord 的 `select` 组选择 `PASS` 时继续匹配后续规则。ZeroTier JS 选择组使用这两个行为。[FlClash 保存选择](https://github.com/concord-net/FlClash/blob/d488ab617865816df06690b39a98f5a14c9b7f46/lib/providers/actions/proxies.dart#L242-L268) · [应用选择](https://github.com/concord-net/FlClash/blob/d488ab617865816df06690b39a98f5a14c9b7f46/lib/providers/actions/setup_apply.dart#L230-L245) · [Concord 路由匹配](https://github.com/concord-net/concord/blob/75f4014f32e149732979cf167485820199263400/crates/tunnel/src/route.rs#L461-L489)

## FlClash v0.9.7 正式版（2026-12-28 复核）

- [v0.9.7 发布页](https://github.com/concord-net/FlClash/releases/tag/v0.9.7) 是当前 Concord 入口。已核对 App tag `d488ab617865816df06690b39a98f5a14c9b7f46`；内置 Concord 源码固定在 `75f4014f32e149732979cf167485820199263400`。
- 普通订阅配置可关联扩展脚本。App 先构造源配置 recipe、运行脚本，再应用 App patch。URL 订阅默认不信任源入站；启用该配置的 trust-inbounds 选项后才允许保留。[源配置 recipe](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/common/recipe.dart#L136-L159) · [处理与补丁顺序](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/providers/actions/setup_profile.dart#L48-L87)
- App「附加规则」与映射出口按脚本处理后的有效组和节点选择；目标选择器读取处理后的配置预览，缺失目标会拒绝配置。[附加规则目标选择器](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/views/profiles/extend/added_rules.dart#L266-L290) · [v0.9.7 发布说明](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)。脚本执行完成后，App 将附加规则放在输出规则列表最前。[规则 patch](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/common/recipe.dart#L487-L500) · App 原文说明为 “Inserted after the script runs, ahead of the profile's rules.”
- DNS 覆写按字段生效。选中的非空 nameserver 覆写会整体替换服务器列表；「追加系统 DNS」是独立设置。[DNS patch 实现](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/common/recipe.dart#L432-L455)
- FlClash v0.9.7 提供两个 v6.0.36-concord-js.2 JS 成品：推荐 Smart，Normal 使用 `url-test`。两者仅切换全局自动组及生成的地区/家宽测速组类型；静态 YAML 仍为 `url-test`。内置 Concord 的 smart 组会避开间歇性变慢的成员。[官方 smart-groups 用法](https://github.com/concord-net/concord/blob/75f4014f32e149732979cf167485820199263400/docs/usage.md#smart-groups) · [v0.9.7 发布说明](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)
- 离线验收使用官方 FlClash v0.9.7 Windows 核心执行 `-t -c <recipe> --document`：两种模式各有 3 个正例（最小配置、地区/家宽、含合成 App 附加规则和 DNS）以 0 warnings 通过；每种模式各 1 个错目标负例被拒绝。读回除预期组 `type` 差异外完全一致；106 个本地 MRS 文件均解码成功。该结果不代表已完成设备导入或连通性验收。

## Concord JS 扩展适配

- `FlClash(concord).js` 由本仓库的 FlClash Mihomo JS 生成，复用动态分组、融合规则和节点 DNS 策略。支持订阅中直接列出的 `proxies`，以及仅含 `type: inline` 和 `payload` 的节点提供者。
- 保留节点显式指定的 TLS 指纹。仅为缺少指纹的 REALITY 节点填入 `chrome`，以满足固定版内核的检查。订阅自带的子规则随原路由一起替换。依赖订阅子规则的 `rematch` 节点会触发报错，提示先调整源订阅。[REALITY 指纹检查](https://github.com/concord-net/concord/blob/1a5fa60285bc2a864a5cd539c55a81f13b31eba0/crates/proxy/src/tlsmap.rs#L115-L130) · [子规则解析](https://github.com/concord-net/concord/blob/1a5fa60285bc2a864a5cd539c55a81f13b31eba0/crates/config/src/profile/rules.rs#L36-L57)
- 使用 FlClash v0.9.6 的 QuickJS 执行器对合成订阅做了离线验证。内核加载、客户端导入和真实连接仍需验证。[FlClash 执行器源码](https://github.com/concord-net/FlClash/blob/v0.9.6/plugins/rust_api/rust/src/script/mod.rs#L28-L93)


## 预发布版历史参考

> 复核于 2026-12-15。覆盖 Rust 内核 **Concord**（`concord-net/concord`）与内置它的 **FlClash v0.9.6-pre.4** 预发布版。它与仍内置 Mihomo 的 FlClash v0.9.5 及更早版本不同；Mihomo 入口见 [FlClash Mihomo 参考](../../Mihomo内核系/FlClash/REFERENCE-flclash.md)。
## 已核对来源（2026-12-15）
- Concord 仓库：<https://github.com/concord-net/concord>（Rust，GPL-3.0；复核 `main` 的 `e101dffb`，2026-12-14）。
- Concord 官方文档：[compatibility](https://github.com/concord-net/concord/blob/main/docs/compatibility.md)、[usage](https://github.com/concord-net/concord/blob/main/docs/usage.md)、[performance](https://github.com/concord-net/concord/blob/main/docs/performance.md)、[mihomo keys](https://github.com/concord-net/concord/blob/main/schema/mihomo-keys.json)、[config schema](https://github.com/concord-net/concord/blob/main/schema/config-schema.json)。
- FlClash v0.9.6-pre.4 发布页：<https://github.com/concord-net/FlClash/releases/tag/v0.9.6-pre.4>（2026-12-14 发布，预发布，tag commit `8cd5c451`）。
- FlClash 该 tag 源码：<https://github.com/concord-net/FlClash/tree/v0.9.6-pre.4>（配置模型、`concord` 集成与测试）。
- FlClash 正式版 v0.9.5（2026-11-26，Mihomo）当前仍为稳定版；Concord 预发布尚未成为稳定通道版本。
<a id="clients-and-core"></a>
## 客户端与内核身份
- **内核：** Concord 是 `concord-net` 维护的 Rust 代理内核，GPL-3.0。它不是 mihomo Go 内核，不携带 LightGBM 或 Smart 训练模型。`uselightgbm`、`collectdata`、`sample-rate`、`prefer-asn`、`lgbm-url`、`lgbm-auto-update`、`lgbm-update-interval` 等 mihomo 字段会被忽略。
- **App：** FlClash v0.9.6-pre.4 是 Flutter App 的预发布版，通过本地 JSON-RPC 内核协议接入 Concord，不再内嵌 Mihomo；正式版 v0.9.5 继续使用 Mihomo，两个配置不能互换。
- **许可与分发：** FlClash 仍为 GPL-3.0；提供 Android（arm64/armv7/amd64）、Windows x64/ARM64、macOS Apple Silicon/Intel、Linux x64/ARM64 安装包。桌面端需接受免责声明后才启动核心；无人值守环境可使用文档所述的 `FLCLASH_ACCEPT_DISCLAIMER=1`。
- **v0.9.6-pre.4（2026-12-14）发布说明：**
  - `concord`：拨号在截止时间失败时，延迟测试报告超时。
  - `core`：运行在 Concord 上，提供 smart 组和更快的规则加载。
  - `profiles`：导入可编辑模板并保护未保存的配置修改。
  - `proxies`：大量节点组可搜索，并实时显示延迟结果。
  - `dashboard`：查看出口质量与内存历史。
  - `usage`：按时间统计流量总量与排名。
  - `requests`：桌面端检查路由并筛选捕获的请求。
  - `mitm`：导入 Surge、Loon 与 Quantumult X 模块。
  - `tailscale`：加入 tailnet，并为每份配置选择上游。
  - `desktop` / `android`：桌面服务、退出与托盘改进；Android VPN 启动/重启同步修复。
- **mihomo 兼容输入：** Concord 读取 mihomo 风格 YAML。`concord -t -c <配置.yaml>` 可只加载校验并输出告警/错误；`concord run -c <配置.yaml>` 运行核心。FlClash 将核心嵌入 `FlClashCore.exe`/Android `libconcord`，所以本仓库提供的是交给 FlClash 的配置文件，而不是独立内核发行包。
<a id="profile-compatibility"></a>
## 与本仓库配置相关的兼容性
本目录的 `FlClash(concord).yaml` 与融合源规则图、CMFA 同源，下面区分通用字段与 Concord 专属调整。
| 领域 | 本仓库配置选择 | Concord 行为/依据 |
| --- | --- | --- |
| 策略组 | 22 个区域 `url-test` 组 + 33 个业务组（另含 `♻️ 全球自动` 与 `🌍 全球节点` 选择入口）；`exclude-type: direct\|reject`、`empty-fallback: REJECT`、300 秒、lazy true | 支持 `select`、`url-test`、`fallback`、`load-balance`、`smart`。Concord 的 `smart` 是无模型评分（探测延迟 + 失败 + 站点亲和、`policy-priority`，无 LightGBM）。本配置有意保留 `url-test`。 |
| Rule providers | 148 个 HTTP providers，显式 `behavior`/`format`；domain/ipcidr 用 `format: mrs`，classical 残余用 `format: yaml`；`size-limit: 12582912`；`proxy: 🚫 受限网站` | Concord 支持 `yaml`、`text`、`mrs` 与自有 `domain-set`，可省略 behavior/format 并按内容推断，明确支持 `mrs`。远程/缓存 provider 默认上限 64 MiB、`.mrs` zstd 解压上限 128 MiB；显式 12 MiB 在上限内。对 classical 规则集内嵌套 `RULE-SET` 有约束；本配置只在顶层 `rules` 引用 provider。 |
| 规则 | `RULE-SET`、带 `GEOSITE` 的 `AND`（QUIC 守卫）、`DST-PORT`、`MATCH`，共 167 条 | 支持本配置使用的 mihomo 规则类型，包括 `AND`/`OR`/`NOT`、`GEOSITE`、`GEOIP`、`PROCESS-NAME`、`PROCESS-PATH`、`DST-PORT`、`NETWORK`、`RULE-SET`、`MATCH`。`GEOIP` 读取 mmdb 而非 `GeoIP.dat`；缺少 `IP-ASN`/GeoIP 数据库时按 `geox-url` 下载。 |
| DNS | 显式 `fake-ip` 模式、`fake-ip-filter-mode: blacklist`、69 条 `fake-ip-filter`、`nameserver-policy`、`fallback-filter`（`geoip: true, geoip-code: CN`）、`respect-rules`、`direct-nameserver-follow-policy`、ARC 缓存 | 支持 `schema/mihomo-keys.json` 所列 DNS 键；差异包括：省略 `fake-ip-filter` 时 Concord 默认使用正确的 `msftncsi.com`/`msftconnecttest.com` 条目（本配置显式保留完整列表）；省略 `fallback-filter` 时默认 `geoip: false`（本配置显式设置）；`dhcp://` 变成 `system://`；`et://`/`ts://`/`tailscale://` 会被跳过并警告；空 nameserver 列表返回 REFUSED 而不是回落。 |
| GeoX | `geox-url` 仅含 `mmdb`、`asn`、`geosite`；`geo-auto-update: true`，间隔 24 小时 | `geodata-mode` 与 `geox-url.geoip` 对 Concord 无效（`GEOIP` 只读 mmdb），已省略。`GeoSite.dat` 为 QUIC 的 `GEOSITE` 类别提供数据；`Country.mmdb`/`ASN.mmdb` 提供 GEOIP/ASN。 |
| TUN / 端口 | 无 `tun:` 块；TUN/VPN、端口与系统代理由 FlClash App 管理 | Concord 始终使用自有用户态 TUN 栈，`tun.stack` 被忽略；不读取 `tun.dns-mode`，启用 `auto-route` 时桌面端 TUN 成为系统解析器；包名/UID/端口/MAC 过滤及 `inet6-address`/`loopback-address` 被忽略或告警。因此这些层由 FlClash App 设置管理。 |
| 嗅探 | `sniffer.enable: true`、HTTP/TLS/QUIC 嗅探、`skip-domain`、`skip-dst-address` | 字段均在 Concord `sniffer` schema 内；`sniff` 用于 QUIC/SNI 分类。 |
| 配置存储 | `profile.store-selected: true`、`profile.store-fake-ip: true`；省略 `tracing` | Concord 支持 `store-selected`、`store-fake-ip`；不支持 `tracing`，已移除。Concord 的 fake-IP 持久化每池最多 65,536 条，并在定时/正常退出时写入（不像 mihomo 每次分配即写）。 |
| Provider 健康检查 | `Subscribe` HTTP provider，含 `health-check`、300 秒、lazy true 与垃圾节点 `exclude-filter` | FlClash/Concord 支持 provider 健康检查与筛选；配置保留共享 `exclude-filter` 基线。订阅输入为手工方式：导入前替换 `Subscribe.url`。 |
| 外部控制 | 本配置不含 `external-controller`；由 FlClash 设置自身 RPC/控制口 | Concord 为 dashboard 提供 Clash REST/WebSocket API；嵌入 App 时除 `PUT /configs` 与 `PATCH /configs` 中的 `tun` 外允许 dashboard 更改。独立 `concord run` 才读取配置中的控制口设置；不开放 external-controller TLS/unix/pipe/ui/DoH 端点。 |
<a id="deliberate-limits"></a>
## 需要注意的限制与差异
- **不支持输入的处理不是一律报错：** 错误配置会整体拒绝；不支持的节点类型带警告搁置；未知/无效键以 `info` 忽略。若可用独立核心，请运行 `concord -t`，或在 FlClash 的警告/配置状态界面查看。
- **Smart 组字段：** `uselightgbm`、`collectdata`、`sample-rate`、`prefer-asn` 及顶层 `lgbm-*` / `profile.smart-collector-size` 均被忽略；本配置未使用。
- **无 relay 组：** 使用 `dialer-proxy`；本配置未使用 `relay`。
- **Rule-provider bundle：** `path-in-bundle` 被忽略；本配置只使用远程/缓存 provider。
- **Provider 本地路径：** 相对路径位于 Concord home 目录内；越出 home 或经过符号链接的路径会被拒绝。本配置使用 `./proxy_providers/subscribe.yaml` 与 `./ruleset/v6.0.33/...` 远程缓存路径；home 目录由 FlClash 管理。
- **DNS / TUN 差异：** `dhcp://` 服务器变为 `system://`；Tailscale 的 `ts://`/`tailscale://` DNS 服务器会被跳过（Tailscale 使用 `mesh.tailscale`）；TUN `stack` 始终为 sing-box 栈；TUN 路由/应用过滤被忽略。本配置避开这些不支持字段。
- **规则集缓存：** Concord 将解析后的域名规则集缓存在 `rule-set-cache/`；删除缓存安全，之后会重新解析。
- **App 验收：** 仓库已验证 YAML 结构、schema 键集合、MRS/YAML provider 格式、组数量、DNS 同步与 Ruby YAML 解析，但尚未在真机执行 FlClash v0.9.6-pre.4 导入与真实连接测试。反馈行为差异时请附 App/内核版本与告警。
<a id="rule-providers-and-rules"></a>
## Rule provider 与规则说明
- `behavior: domain` / `behavior: ipcidr` provider 使用 `format: mrs`；classical 残余 provider 使用 `format: yaml`。Concord 接受显式声明的格式，并缓存域名文本/YAML；远程 MRS 下载受默认上限与 provider `size-limit` 限制。
- 冻结 provider URL 带 `?scki=v6.0.33`；配置的 `rule-providers` 与 `rules` 段由 `tools/build-fused-rule-sets.js` 刷新，`nameserver-policy` 由 `tools/sync-business-dns-policy.js` 刷新。
- `AND,((DST-PORT,443),(NETWORK,UDP),(NOT,((GEOSITE,cn)))),REJECT` 与 Google/YouTube/Microsoft/Apple 四条 QUIC 守卫依赖 Concord 从 `geosite` geox URL 读取 `GeoSite.dat`。若 GeoSite 数据缺失，请等待后台下载或预先放入 Concord home 目录。
<a id="verification"></a>
## 仓库检查与待完成 App 验收
- 由 `node --test tools/tests/flclash-concord-profile.test.js` 与 `node tools/validate-artifact-contracts.js --strict-ruby` 检查（组/provider/规则数量、与 CMFA 段一致、QUIC 规则、fake-IP 过滤、业务 DNS 策略、Ruby YAML 解析、provider 格式、不支持键省略）。
- 本环境未检查：FlClash v0.9.6-pre.4 真实 UI 导入、Android VPN/TUN 行为、经所选代理的真实规则下载、真机连接测试。这些仍是明确的待验收项。

## JavaScript 扩展入口
v0.9.7 的[脚本选择页](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/views/profiles/extend/script.dart#L32-L44)与[配置处理](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/providers/actions/setup_profile.dart#L48-L87)支持普通订阅配置关联脚本。扩展入口为 `main(config)`，并复用现有 FlClash 动态处理逻辑。Smart / Normal 两份成品共用动态处理逻辑，仅测速组类型不同；不影响完整 YAML。Concord 真机执行和未知节点、字段尚未验证。
