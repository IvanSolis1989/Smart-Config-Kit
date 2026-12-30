[English](README.en.md) | **中文**

<h1 align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/assets/readme/zh-CN/hero-mobile.svg">
    <img src="docs/assets/readme/zh-CN/hero.svg" alt="Smart-Config-Kit：同一规则源，多端原生分流" width="1120">
  </picture>
</h1>

<p align="center">
  <a href="#start">开始使用</a> ·
  <a href="#downloads">客户端与下载</a> ·
  <a href="#routing">分流设计</a> ·
  <a href="docs/README.zh-CN.md">文档中心</a>
</p>

面向**桌面、移动端与 OpenWrt**的分流配置与覆写脚本。基于同一套规则，生成各客户端需要的原生格式；节点订阅由你自行准备。

各客户端的策略组、DNS 和导入能力不同，具体边界在对应教程中说明。

支持嵌套策略组的配置提供 **🌍 全球节点** 统一入口，可选择全球自动、地区或家宽自动选路；具体客户端范围见[分流策略指南](docs/guide/routing-policy.zh-CN.md)。


[可选业务方案与本地参数](docs/configuration.zh-CN.md)：默认采用完整配置，20 个维护入口可在[在线配置页面](https://ivansolis1989.github.io/Smart-Config-Kit/)选择业务与支持的参数后直接下载。Clash Party 和 FlClash 可单独为 AI 服务排除香港节点，并支持 Bettbox 业务开关、带 emoji 前缀的策略组名称（如 🌍 全球节点、🏡 全球家宽）、自定义节点与链式代理及 IPv4/IPv6 优先选项。

## <a name="start"></a>从这里开始

1. **准备节点订阅**：先在客户端导入自己的订阅，确认节点可用。
2. **选择对应配置**：进入下方客户端入口，按教程关联脚本、导入配置或导入分流规则。
3. **检查实际命中**：<a name="-导入后-60-秒验证清单"></a>按[导入后验收清单](docs/guide/dns-and-verification.zh-CN.md#verification)检查规则下载、分流与 DNS。

## <a name="downloads"></a><a name="clients"></a><a name="按内核系列浏览"></a>找到你的客户端

按客户端所在系列进入，获取 **Raw 下载链接、版本选择和导入教程**。不知道内核名称时，可直接按卡片上的 APP 名称查找。

<p align="center">
  <a href="docs/guide/downloads.zh-CN.md#mihomo"><img src="docs/assets/readme/zh-CN/family-mihomo.svg" alt="Mihomo 内核系：Clash Party、CMFA、OpenClash、FlClash" width="250" height="128"></a>
  <a href="docs/guide/downloads.zh-CN.md#sing-box"><img src="docs/assets/readme/zh-CN/family-sing-box.svg" alt="sing-box 内核系：SingBox、Karing" width="250" height="128"></a>
  <a href="docs/guide/downloads.zh-CN.md#xray"><img src="docs/assets/readme/zh-CN/family-xray.svg" alt="Xray 内核系：v2rayN 路由" width="250" height="128"></a>
  <a href="docs/guide/downloads.zh-CN.md#dual-core"><img src="docs/assets/readme/zh-CN/family-dual-core.svg" alt="双内核系：Passwall、Passwall2" width="250" height="128"></a>
  <a href="docs/guide/downloads.zh-CN.md#independent"><img src="docs/assets/readme/zh-CN/family-independent.svg" alt="独立内核系：Shadowrocket、Surge、Loon、Quantumult X、Stash、Egern" width="250" height="128"></a>
  <a href="docs/guide/downloads.zh-CN.md#meow"><img src="docs/assets/readme/zh-CN/family-meow.svg" alt="Meow 内核系：官方 Meow 原生 YAML、AEROVE Lite JS 覆写；各客户端验收进展见教程" width="250" height="128"></a>
</p>

<p>
  <strong>客户端索引</strong>
  <a href="docs/guide/downloads.zh-CN.md#mihomo">Clash Party / Clash Verge Rev / Mihomo Party</a> ·
  <a href="docs/guide/downloads.zh-CN.md#mihomo">CMFA / ClashMi</a> ·
  <a href="docs/guide/downloads.zh-CN.md#mihomo">OpenClash</a> ·
  <a href="https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord%29.js">FlClash Concord Smart JS</a> ·
  <a href="https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/Concord%E5%86%85%E6%A0%B8%E7%B3%BB/FlClash/FlClash%28concord-normal%29.js">FlClash Concord Normal JS</a> ·
  <a href="Concord内核系/FlClash/README.zh-CN.md">FlClash Concord YAML / 教程</a> ·
  <a href="Mihomo内核系/FlClash/README.zh-CN.md">FlClash（JS 扩展脚本）</a> ·
  <a href="docs/guide/downloads.zh-CN.md#sing-box">SingBox / Hiddify / HomeProxy</a> ·
  <a href="docs/guide/downloads.zh-CN.md#sing-box">Karing</a> ·
  <a href="docs/guide/downloads.zh-CN.md#xray">v2rayN</a> ·
  <a href="docs/guide/downloads.zh-CN.md#dual-core">Passwall / Passwall2</a> ·
  <a href="docs/guide/downloads.zh-CN.md#independent">Shadowrocket</a> ·
  <a href="docs/guide/downloads.zh-CN.md#independent">Surge</a> ·
  <a href="docs/guide/downloads.zh-CN.md#independent">Loon</a> ·
  <a href="docs/guide/downloads.zh-CN.md#independent">Quantumult X</a> ·
  <a href="docs/guide/downloads.zh-CN.md#independent">Stash</a> ·
  <a href="docs/guide/downloads.zh-CN.md#independent">Egern</a> ·
  <a href="Meow内核系/Meow/README.zh-CN.md">官方 Meow</a> ·
  <a href="Meow内核系/Aerove%20Lite/README.zh-CN.md">AEROVE Lite</a>
</p>

[打开完整下载目录](docs/guide/downloads.zh-CN.md) · [按平台与协议选择客户端](docs/guide/client-support.zh-CN.md)

[Meow 内核系](Meow内核系/README.zh-CN.md)提供两个独立入口：**官方 Meow 原生 YAML**与 **AEROVE Lite JS 覆写**。Lite 配套无损 MRS 分片，遵守客户端的单资源预算；官方核心配置校验已通过，Lite 当前候选仍待 App 重验。导入步骤、已完成项目与连接验收进度见各自教程及[支持队列](docs/support-queue.zh-CN.md)。

## <a name="routing"></a>一套策略，按客户端落地

- **规则同源**：业务规则和命中顺序集中维护，再生成各端原生配置。
- **用途与出口分层**：具备策略组能力的客户端可分别选择业务出口与地区节点；FCM 推送跟随 Google 服务所选出口，详见[策略与规则来源](docs/guide/routing-policy.zh-CN.md)。
- **差异写清楚**：保留平台能力边界，导入后以实际配置和连接日志验收。

<picture>
  <source media="(max-width: 600px)" srcset="docs/assets/readme/zh-CN/overview-mobile.svg">
  <img src="docs/assets/readme/zh-CN/overview.svg" alt="同一规则源生成原生配置，交给各客户端完成分流；策略组与节点接入能力因平台而异" width="1120">
</picture>

[了解 33 业务组、区域策略与规则来源](docs/guide/routing-policy.zh-CN.md)

## <a name="dns"></a><a name="guides"></a>按需深入

**选客户端与配置**　[下载目录](docs/guide/downloads.zh-CN.md) · [协议与导入边界](docs/guide/client-support.zh-CN.md)

**了解分流与 DNS**　[策略与规则来源](docs/guide/routing-policy.zh-CN.md) · [DNS 设计与验收](docs/guide/dns-and-verification.zh-CN.md)

**管理多机场订阅**　[Sub-Store 聚合教程](SubStore/README.zh-CN.md) · [浏览器同步助手](SubStore/edge-extension/README.zh-CN.md)

更多高级选项、能力矩阵、维护工具与官方证据，见[文档中心](docs/README.zh-CN.md)。Mihomo 命中规则和出口链可按[连接证据指南](docs/mihomo-connection-evidence.zh-CN.md)核对。

## 参与项目

遇到问题，先完成[验收与排查](docs/guide/dns-and-verification.zh-CN.md)。仍无法定位时，[提交 Issue](https://github.com/IvanSolis1989/Smart-Config-Kit/issues)，附客户端版本、脱敏配置和连接日志。

[维护契约](AGENTS.md#10-readme-与文档编写契约) · [变更日志](CHANGELOG.md) · [上游项目与致谢](docs/guide/acknowledgements.zh-CN.md) · [支持本项目](docs/donate.zh-CN.md)

<sub>本项目用于个人技术研究与学习，不提供节点、订阅或代理服务。仓库当前没有根许可证文件，不能据早期说明推断全仓采用 MIT；第三方规则与数据仍遵循各自许可证。[使用与许可边界](docs/disclaimer.zh-CN.md)</sub>
