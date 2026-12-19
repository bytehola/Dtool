# 独立维护说明

本仓库是一个独立维护的开发版本，代码底座来自 `nidhogg1024/Ctool`。

## 基线信息

- 上游仓库：<https://github.com/nidhogg1024/Ctool>
- 基线提交：`b4b50e0aaa09de6b5d3b29f38844f8c1ec905412`
- 原始项目：<https://github.com/baiy/Ctool>
- 本地维护分支：`main`
- 当前远端仓库：<https://github.com/bytehola/Dtool>
- 本地 `upstream` 远程：`nidhogg1024/Ctool`
- 当前开发版本：`2.14.0`

> 线上 Pages 和 Release 自动构建依赖 GitHub Actions。Actions 不可用时，发布包需要在本地构建并手工发布。

## Cloudflare 部署

- 生产域名：<https://dctool.bytehola.com/>
- 部署检查：`pnpm run deploy:cloudflare:check`
- 正式部署：`pnpm run deploy:cloudflare`
- 凭据通过 `CLOUDFLARE_EMAIL` 和 `CLOUDFLARE_API_KEY` 环境变量提供，禁止写入仓库。

## 开发约定

- 涉及 uTools 行为时，先查阅 `docs/utools-reference/current-site/`。
- 修复问题时先补回归测试，再修改实现。
- 发布版本必须通过 `pnpm run lint`、`pnpm run test`、`pnpm run check` 和 `pnpm run build`。
- 构建版本由根 `package.json` 和稳定 Tag 自动确定，不手工维护开发版本号。

## 当前维护重点

- 恢复原版 Ctool 的 uTools 功能搜索覆盖范围。
- 为 uTools 提供完整搜索、精简入口和内容识别三类可切换配置。
- 维护 uTools 与 ZTools 双平台发布包。
- 修复上游和增强版遗留的工具行为问题。
