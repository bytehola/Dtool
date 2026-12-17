# 贡献指南

## 开发环境

- Node.js `>= 22.18`
- pnpm `>= 12.29`

## 开发流程

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

提交前必须运行：

```bash
pnpm run lint
pnpm run test
pnpm run check
pnpm run build
```

## 修改原则

- uTools、ZTools 相关行为先查阅 `docs/utools-reference/current-site/`。
- Bug 修复应包含可稳定复现的回归测试。
- 功能变更应更新 `CHANGELOG.md`。
- 不提交 `node_modules`、`dist`、`_release` 或本地调试产物。
- 保持上游来源和版权信息完整。

## 发布流程

1. 更新根 `package.json` 版本和 `CHANGELOG.md`。
2. 运行全部检查并确认 `main` 干净。
3. 创建稳定 Tag，例如 `v2.11.1`。
4. 推送 Tag，等待 Release 工作流生成 uTools、ZTools、浏览器扩展和桌面端资产。
5. 验证草稿 Release 中的资产完整后再发布。
