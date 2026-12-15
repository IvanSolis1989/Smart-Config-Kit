[English](README.md) | **中文**

<picture>
  <source media="(max-width: 600px)" srcset="../../docs/assets/readme/zh-CN/page-egern-mobile.svg">
  <img src="../../docs/assets/readme/zh-CN/page-egern.svg" alt="Egern 导入指南" width="100%">
</picture>

# Egern 使用教程

可导入的 Egern Profile，使用 22 个原生 smart 区域组与 33 个业务组。先替换订阅地址，再下载原生 YAML 规则集并验证请求。

[![下载目录](../../docs/assets/readme/zh-CN/nav-downloads.svg)](../../docs/guide/downloads.md) [![文档导航](../../docs/assets/readme/zh-CN/nav-docs.svg)](../../docs/README.md) [![导入步骤](../../docs/assets/readme/zh-CN/nav-tutorial.svg)](#import) [![导入验收](../../docs/assets/readme/zh-CN/nav-verify.svg)](#verification)

[开始前](#before-start) · [获取配置](#download) · [顺序导入](#import) · [必要设置](#settings) · [验收](#verification) · [常见问题](#faq) · [进阶与参考](#reference)

在 `🌍 全球节点` 中选择 `♻️ 全球自动` 或指定普通地区组、家宽组。首项继续对符合原有筛选条件的订阅节点自动选择，沿用 Egern 原生 smart，地区组继续选择各自成员，各业务组仍可独立选择出口。新增一个全球手动入口后共 57 个策略组（含原有节点选择入口）。[策略组参考](https://egernapp.com/docs/configuration/policy_groups/)

> 配置：`Egern.yaml` · **v6.0.33-egern.27**（Build 2026-12-15）
> 22 原生 smart 区域组 + 33 业务组；跟随 Clash Party v6.0.33 分流基线。

<a id="before-start"></a>


## 开始前

- 准备 Egern、机场订阅 URL 与上方模板；本配置不含可用节点。
- 截至 2026-12-15，Egern 正式版为 2.22.0（2026-12-11；ASN 规则不再误匹配以 AS 开头的组织名，规则集支持 rule-provider 格式，Smart 策略组重构）；设备兼容性以[官方商店](https://apps.apple.com/app/egern/id1616105820)为准。
- Egern `smart` 使用自身自适应逻辑，不是 Mihomo Smart / LightGBM；本配置使用原生 `rule_set`，不能据 Mihomo 兼容性推断支持 `.mrs`。

<a id="download"></a>

## 获取配置

[![下载 Egern YAML](../../docs/assets/readme/zh-CN/button-egern-yaml.svg)](https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/%E7%8B%AC%E7%AB%8B%E5%86%85%E6%A0%B8%E7%B3%BB/Egern/Egern.yaml)

点击按钮打开 Raw 原始文件；右键按钮可复制链接，需要本地文件时可另存为。

**Egern YAML 直链：**

```text
https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/%E7%8B%AC%E7%AB%8B%E5%86%85%E6%A0%B8%E7%B3%BB/Egern/Egern.yaml
```

下载 Egern Profile，按下文导入并接入节点订阅。

配置下载和远程规则更新需要访问 GitHub Raw；失败时参见[下载排错](../../docs/rule-asset-delivery.zh-CN.md)。本地定制先保留副本，远程更新可能覆盖修改。

### 在线选择与本地导入

打开[在线配置页面](https://ivansolis1989.github.io/Smart-Config-Kit/)，选择 **Egern** 和 Full、Lite 或 Custom 业务方案。此端没有测速、QUIC、运行时节点 DNS 或倍率参数：测速保留原生 `smart`，修改 QUIC 需配套生成规则资产。

下载 YAML 后按下方步骤替换 `policy_groups → Subscribe → urls` 的订阅占位地址，在配置管理中导入并选中 Profile，再刷新订阅和规则。

Lite / Custom 的业务组按所选方案裁剪；下方组数量为 Full 基线。更新时刷新在线页面，重新选择相同业务方案和参数并下载；先备份已有配置及节点定制，再按上述方式替换或重新导入。不要用本仓库完整配置直链刷新覆盖定制文件。选择和生成在本机完成，不读取或上传订阅和个人配置。含订阅地址的配置应妥善保管，托管时避免公开暴露。详见[在线配置指南](../../docs/configuration.zh-CN.md)。

<a id="import"></a>

## 按顺序导入

### 1. 下载并替换订阅地址

保存 `Egern.yaml` 到本地，在副本的 `policy_groups -> Subscribe -> urls` 中替换机场订阅；这里的 Subscribe 是 `external` 项中 `name: Subscribe` 的组。将 `https://example.com/your-subscription-url` 换成实际 URL，保留 Subscribe 名称与其他策略组引用。

### 2. 导入并启用 Profile

在 Egern 的配置管理中导入修改后的 YAML，并选择该 Profile。若使用自己的远程托管地址，先确保托管的是已替换订阅的副本。此教程尚未完成具体版本的菜单与 App 导入验收，以当前客户端显示为准。

### 3. 下载并连接

刷新 Subscribe，检查订阅节点与远程 `rule_set` 下载完成。GitHub Raw 不可达时，先使用可用代理下载。确认区域组实际成员，选择业务组上游，再启动连接；首次连接按系统提示授权 VPN。

<a id="settings"></a>

## 必要设置

### 策略组与订阅

22 个原生 `smart` 区域组按节点名称筛选，33 个业务组选择上游。检查 Subscribe 实际展开的节点，再检查区域组成员；策略选择参考[分流策略](../../docs/guide/routing-policy.zh-CN.md)。

当前保留兼容的 `external` 订阅写法。2.20.0 起（当前 2.22.0）支持基本组直接附 `urls`，本配置暂无迁移需要。

### DNS 与平台边界

模板的普通 DNS 使用 `bootstrap`、命名 `upstreams` 和按顺序匹配的 `forward`。代理 DNS 按 `proxy_nameservers` 直连列出的 DoH 地址，跳过 `forward`。新版本 DNS 行为与来源 IP 规则的适用范围见 [Egern 参考](REFERENCE-Egern.zh-CN.md)。

进程规则缺少对应官方字段证据，相关逻辑作为平台例外；不把 iOS 限制推断为所有桌面平台能力。字段与生成依据见 [REFERENCE](REFERENCE-Egern.zh-CN.md)。

<a id="verification"></a>

## 导入验收

1. 确认当前启用本目录配置，22 个区域组与 33 个业务组已载入；检查区域组内确有可用节点。
2. 确认订阅与全部 `rule_set` 下载成功；连接开关开启不能代替下载检查。
3. 访问 `chat.openai.com`、`www.netflix.com`、`www.bilibili.com`，在请求或连接日志中核对 AI、Netflix、国内流媒体的命中规则与实际出口。
4. 完成[DNS 与导入后验证清单](../../docs/guide/dns-and-verification.zh-CN.md#verification)，按需复测 Wi-Fi / 蜂窝切换。

本仓库尚未完成该 App 的实际导入与 DNS 故障验收；静态配置检查不能替代设备上的验证。

<a id="faq"></a>

## 常见问题

### 导入后区域组为空？

先确认 Subscribe 的占位 URL 已替换，订阅成功下载且格式受 Egern 支持，再核对节点名中的地区标识和 smart 组实际成员。本仓库尚未完成真实订阅展开验收。

### 规则集无法更新？

确认配置引用的是 Egern 原生规则资产，检查 GitHub Raw 连通性与客户端错误，按[下载排错](../../docs/rule-asset-delivery.zh-CN.md)处理；不要替换为 Mihomo `.mrs`。

### 原生 smart 是 LightGBM 吗？

不是。Egern 使用自身健康评分与真实失败反馈；服务可用性仍应通过请求日志和实际出口验收。

### 更新配置会影响订阅定制吗？

先保留副本；下载新模板后重新检查 Subscribe 地址、业务组选择与本地修改，再应用更新。

<a id="reference"></a>

## 进阶与参考

<details>
<summary>维护者：生成 Profile 与规则资产</summary>

仓库维护通过生成器更新 Egern Profile 与原生 YAML 规则集；不要手工修改仓库生成结果。用户可编辑自己的本地副本。

```bash
node tools/generate-egern-supplemental.js
node tools/generate-egern-from-cmfa.js
```

完整来源链路与字段取舍见 [REFERENCE-Egern.md](REFERENCE-Egern.zh-CN.md)。

</details>

官方依据：[策略组](https://egernapp.com/docs/configuration/policy_groups/) · [规则](https://egernapp.com/docs/configuration/rules/) · [DNS](https://egernapp.com/docs/configuration/dns/)。官方缓存、版本证据与 App 验证缺口见上方复核报告。

[分流策略](../../docs/guide/routing-policy.zh-CN.md) · [客户端支持](../../docs/guide/client-support.zh-CN.md) · [DNS 与验收](../../docs/guide/dns-and-verification.zh-CN.md)

[测速与 QUIC](../../docs/traffic-options.zh-CN.md) · [微信连接排错](../../docs/research/2026-10-16-wechat-issue-187.zh-CN.md) · [Claude Desktop 网络依赖](../../docs/claude-service-dependencies.zh-CN.md)

[配置变更记录](CHANGELOG.md) · [官方资料复核与待验边界](../../docs/upstream/2026-10-19/apple/report.zh-CN.md) · [支持本项目](../../docs/donate.zh-CN.md)
