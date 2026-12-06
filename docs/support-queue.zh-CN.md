[English](support-queue.md) | **中文**

# 客户端支持队列

记录通用适配与各客户端验收进展。源码支持、核心校验、App 导入和真实连接分别记录。

[文档中心](README.md) · [客户端选择](guide/client-support.md) · [Meow 内核系](../Meow内核系/README.md)

| 对象 | 入口 | 当前阶段 |
| --- | --- | --- |
| [官方 meow-rs 核心](#meow) | 原生 YAML / WebUI | v0.26.1 与 v0.30.0 加载本地资产的 `-t` 均通过，生产订阅、HTTP 下载与路由待验 |
| [官方 meow-android / meow-ios](#meow-official-apps) | 原生 YAML | 导入接口及旧核心关键能力已核源码；完整 App 导入与连接待验 |
| [AEROVE Lite](#aerove-lite-meow) | JS 覆写及专用 MRS 分片 | 生产校验链已接通，QuickJS 原子性及命名 HTTP 代理用例已通过；beta18 拒绝旧三片；新候选待 App 全资源重验及真实路由验收 |

## <a id="meow"></a>Meow / meow-rs 通用适配

核对日期：2026-10-24。两个客户端目录并列：[官方 Meow](../Meow内核系/Meow/README.md)使用 [Meow(meow).yaml](../Meow内核系/Meow/Meow%28meow%29.yaml)，[AEROVE Lite](../Meow内核系/Aerove%20Lite/README.md)使用 [AeroveLite(meow).js](../Meow内核系/Aerove%20Lite/AeroveLite%28meow%29.js)；各自提供 README、参考文档和日志，共享生成器与规则基线。

已完成同源融合规则、33 业务组、22 个原生地区/家宽组、通用 JS、原生 YAML、输入/输出哈希、失败原子性、空池拒绝，以及自动刷新/CI。官方 v0.26.1 核心真实 -t 已加载 149 个本地规则资产、168 条规则、55 个组及实际 Geo 数据，没有 WARN/ERROR。节点为合成样例，未启动代理流量。依据见 [REFERENCE](../Meow内核系/Meow/REFERENCE-meow-rs.md)。

共同待验：

1. 用有效订阅替换占位 URL，验证生产 HTTP 下载、provider 下载代理与规则更新。
2. 验证首轮健康检查、空池/全故障拒绝、广告拦截、国内直连、国外及业务出口；不能以 -t 代替实际连接。
3. 各 App 导出最终配置并读回，核对宿主装配后的 DNS、VPN、端口、进程元数据与资源路径。

## <a id="meow-official-apps"></a>官方 Android / iOS

Meow Android GitHub v1.0.11 内嵌 meow-rs v0.29.0，iOS/tvOS App Store 2.0 内嵌 v0.21.2。Android GitHub 签名变更及 iOS/tvOS 隧道 DNS 字段的控制边界见 [Meow 参考](../Meow内核系/Meow/REFERENCE-meow-rs.zh-CN.md)。

待验包括在目标安装包导入原生 YAML、加载资源、刷新订阅、读回最终配置并核对真实连接。Android 记录内置 DNS 开关状态；iOS/tvOS 检查源 DNS 策略、宿主监听及 fake-IP 地址池，Apple TV 加验 iCloud 配置同步。官方 App 走原生 YAML 入口。

## <a id="aerove-lite-meow"></a>AEROVE Lite

目标为 Android 13+ 原生 Lite；标准版仍使用 Mihomo。操作步骤见 [AEROVE Lite README](../Meow内核系/Aerove%20Lite/README.md)。固定 beta18 `457fab8…`、[run 40420651068](https://github.com/IvanSolis1989/Aerove/actions/runs/40420651068) attempt 1 的 Smart 用例实际执行后，旧广告 part-001 被 500,000 原生点分标签预算拒绝。

已完成并核对的接线与单项验收：

- 生产 factory 已切换 `forMeow`，source、资源 preflight、prepared 与真实 JNI 校验链已接通；逻辑规则及 provider proxy/header 已准入并传入原生下载器。资源容量已从早期 128 提升为 256，保留 256 MiB bundle 预算。
- 真实 Android execution 已通过 QuickJS 输入保持/失败原子性、JNI 命名 HTTP 代理及取消所有权，以及四项 JNI 文件规则解析/损坏拒绝用例。
- 自定义 header 实传、完整逻辑与 Geo/prepared 转换、256 资源边界全流程尚未取得本轮通过结果。固定源码和 execution 行号见[最新联调核查](../Meow内核系/Aerove%20Lite/VALIDATION.md)。

以下是当时分片快照的本地检查。当前规则数、资源数和字节数见[适配清单](../Meow内核系/adapter-manifest.json)及[资源清单](../Meow内核系/Aerove%20Lite/rule-assets/manifest.json)，App 验收进度见下文。

- 保留原单资源安全预算，将广告资源拆为四片、国内站点拆为两片，其他 147 个规则源复用；原位置、目标与 provider 元数据保持。
- 当时的投影包含 153 个规则资源、172 条主规则、55 个 fixture 组，规则资源共 4,496,629 字节。全部 111 个投影 MRS 通过固定 Rust reader 和 App 原样头部/条目预算。两个来源的 canonical 与实际原生 leaf 并集均已确认 `missing=0 / added=0`。
- 共享 fused、规则权威源和官方 Meow YAML 字节不变，23 项组件测试通过且无跳过；完整 App checked matcher、native preflight、JNI、APK、HTTP 和 VPN 均未由该检查覆盖。详细身份及许可边界见[分片依据](../Meow内核系/Aerove%20Lite/RESOURCE-SPLITTING.md)。

剩余生产与设备验收：

1. 固定目标 APK 版本、宿主源码提交及核心提交，重新核对宿主输入、协议支持与 DNS/TUN 字段。同步更新 AEROVE 内置脚本、分片、URL 和来源清单，再用目标 APK 重新运行实际 Smart 用例。
2. 实际下载所有资源，沿用逐资源预检、不可变保存和字节校验、完整 prepared 校验；把 Geo、订阅和派生记录一并纳入 256 资源/256 MiB 的最终 bundle 预算。
3. 读回最终 YAML，核对命名代理/header 下载、可信 Geo 上下文、规则顺序、更新及恢复，再验收 Android VPN、广告、国内/国外与业务出口，区分模拟器和真机。

早期 74 项 JVM、AndroidTest 编译及旧 128 资源限制保存在[历史联调核查](../Meow内核系/Aerove%20Lite/VALIDATION.md)；当前接线与单项执行结果以该页最新核查为准，不代替本候选的完整 App 验收。

## AEROVE Full 与 FlClash RS

- AEROVE Full 稳定版 `v0.13.0+2026102340` 提供 Android ARM64 APK，使用 Mihomo。原构建内置的 Smart-Config-Kit 脚本固定在 `v6.0.21-flclash.26`。验证更新脚本时，通过 App 实际装配节点、provider、规则、过滤器及 DNS，读回最终配置。[Full 发布](https://github.com/IvanSolis1989/Aerove/releases/tag/v0.13.0%2B2026102340) · [内置脚本收据](https://github.com/IvanSolis1989/Aerove/blob/0b938396afbda83efef427a0b401d0682a404c93/apps/aerove/assets/data/smart-config-kit-flclash.source.json)。
- FlClash RS `v0.9.5-rs.2+1` 为独立预发布，固定 Concord `4d58934`。该核心对 `path-in-bundle` 提示告警，并使用已有本地规则文件或普通 URL。Smart 组根据站点状态和实际流量失败择路，忽略 LightGBM 字段。候选适配需用固定 App 验证最终 YAML、MRS 加载、分流和 TUN 捕获范围。[RS 预发布](https://github.com/Vialibrex/FlClash/releases/tag/v0.9.5-rs.2%2B1) · [核心兼容说明](https://github.com/Vialibrex/concord/blob/4d5893409d1aff1b7e068510190080052398dac1/docs/compatibility.md)。

## 维护

```bash
node tools/generate-aerove-rule-assets.js
node tools/generate-meow.js
node tools/generate-aerove-rule-assets.js --check
node tools/generate-meow.js --check
node --test tools/tests/aerove-rule-assets.test.js tools/tests/aerove-rule-projection.test.js tools/tests/meow-generation.test.js tools/tests/meow-native-profile.test.js
```

两种生成物已进入上游刷新链和发布批次清单。自动同步或核心通过不会自动把各 App 待验项标为通过。Ruby 用于生成阶段的 YAML 解析，不是客户端依赖。
