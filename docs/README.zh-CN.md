[English](README.md) | **中文**

<picture>
  <source media="(max-width: 600px)" srcset="assets/readme/zh-CN/page-docs-mobile.svg">
  <img src="assets/readme/zh-CN/page-docs.svg" alt="Smart-Config-Kit 文档中心" width="100%">
</picture>

# 文档中心

从选配置、完整导入到运行验收，按当前任务选择阅读路径。专题与客户端教程随仓库版本统一维护。

[![下载目录](assets/readme/zh-CN/nav-downloads.svg)](guide/downloads.md) [![导入后验收](assets/readme/zh-CN/nav-verify.svg)](guide/dns-and-verification.md#verification)

[项目首页](../README.md) · [下载目录](guide/downloads.zh-CN.md) · [客户端选择](guide/client-support.zh-CN.md) · [提交问题](https://github.com/IvanSolis1989/Smart-Config-Kit/issues)

## 先完成这三步

1. **[找到配置](guide/downloads.zh-CN.md)**：按内核系列查找全部客户端、Raw 文件与导入教程。
2. **[确认客户端能力](guide/client-support.zh-CN.md)**：按平台选客户端，核对协议、最低版本和 GUI 导入边界。
3. **[完成导入后验收](guide/dns-and-verification.zh-CN.md)**：了解解析路径，检查规则下载、实际命中与最终出口。

## Meow 系客户端入口

- [官方 Meow](../Meow内核系/Meow/README.zh-CN.md)：官方核心及 Android/iOS 原生 YAML，先替换节点订阅 URL；核心配置校验与 App 导入分别验收。
- [AEROVE Lite](../Meow内核系/Aerove%20Lite/README.zh-CN.md)：JS 覆写；[验收记录](../Meow内核系/Aerove%20Lite/VALIDATION.zh-CN.md)区分已通过的候选检查、生产接线及 APK 真实联调。
- [Meow 内核系](../Meow内核系/README.zh-CN.md) · [下载入口](guide/downloads.zh-CN.md#meow) · [支持队列](support-queue.zh-CN.md#meow)。

## 理解分流设计

- **[策略与规则来源](guide/routing-policy.zh-CN.md)**：架构、33 业务组、区域选择和规则来源。
- [跨客户端能力矩阵](client-capability-matrix.zh-CN.md)：16 个已发布产品的订阅输入、动态分组、Node-DNS 与可选能力；Meow 候选边界见上述独立入口。
- [规则质量与来源台账](rule-quality.zh-CN.md)：来源收据、有序语义、例外治理与发布约束。
- [GEOSITE 覆盖台账](GEOSITE_COVERAGE_LEDGER.zh-CN.md)：已有分类、补充规则与覆盖依据。

## 订阅与高级选项

- **[统一配置入口](configuration.zh-CN.md)**：[在线配置下载](https://ivansolis1989.github.io/Smart-Config-Kit/)、离线备用、本地 JS 安全更新、全端业务方案与功能覆盖范围。

- **[Sub-Store 多机场聚合](../SubStore/README.zh-CN.md)**：清洗、命名、去重并生成单一订阅。
- [浏览器订阅同步助手](../SubStore/edge-extension/README.zh-CN.md)：账号登录、站点授权与订阅更新边界。
- [节点过滤与倍率筛选](subscription-node-filter.zh-CN.md)：订阅清洗、家宽识别和筛选语义。
- [私有节点 DNS](private-node-dns.zh-CN.md)：活动节点域名的受限投影及静态端边界。
- [测速与 QUIC 选项](traffic-options.zh-CN.md)：可选流量行为与跨端支持范围。
- [WebRTC 隐私与验收](guide/webrtc-privacy.zh-CN.md)：STUN 直连取舍、浏览器隐私策略与连接证据。
- [ZeroTier UDP 代理](zerotier-planet-proxy.zh-CN.md)：默认关闭的可选方案与验证方式。
- [PROCESS-NAME 兼容性](process-name-compatibility.zh-CN.md)：各平台进程规则限制。

## 维护与证据

- **[仓库维护契约](../AGENTS.md)**：生成链路、版本同步和 README 编写与视觉验收要求。
- [维护工具](../tools/README.zh-CN.md)：官方文档缓存、生成与验证工具。
- [客户端支持队列](support-queue.zh-CN.md)：预适配候选、接口边界与正式支持的剩余验收。
- [规则资产交付](rule-asset-delivery.zh-CN.md)：下载 URL 与完整内容校验。
- [Mihomo 连接证据](mihomo-connection-evidence.zh-CN.md)说明怎样从本机采集规则命中和出口链。
- [blackmatrix7 来源韧性](research/2026-11-28-blackmatrix7-source-resilience.zh-CN.md)记录 provider 依赖与 Claude 替代来源试点。
- [深度分流研究（2026-12-14）](research/2026-12-14-deep-routing-research.zh-CN.md)：上游规则仓库调研、客户端版本与 v6.0.27 采纳/拒绝项。
- [分流复审（2026-12-15）](research/2026-12-15-routing-reaudit.zh-CN.md)：provider 归一化修复、共享基础设施守卫、优化器/Xray 修复、关键词/TLD/运营商门户修复、AI/Apple 端点守卫、编译器加固、Tranco 与社区调研、FlClash Concord 配置及 v6.0.35 兼容性增强（v6.0.28–v6.0.35 证据）。
- [发布批次](release-batch.zh-CN.md)：生成物、版本与发布验收。
- [官方参考与历史核验](archive/README.zh-CN.md)：客户端 REFERENCE、注明日期的官方版本复核和专题验收原文。
- [AI Issue 自动回复](ai-issue-responder.zh-CN.md) · [通知说明](telegram.zh-CN.md) · [变更日志](../CHANGELOG.md)

历史核验档案 `upstream/2026-10-19/` 按当时的 `base_commit` 保留原路径；当前客户端位置以[下载目录](guide/downloads.zh-CN.md)为准。

## 社区与支持

[上游项目与致谢](guide/acknowledgements.zh-CN.md) · [使用边界](guide/acknowledgements.zh-CN.md#usage) · [支持项目](donate.zh-CN.md)
