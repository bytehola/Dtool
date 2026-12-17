# 更新日志

## 2.11.2 - 2026-12-18

### uTools

- 修复动态功能指令和匹配指令 `label` 包含 uTools 保留字符时可能被宿主忽略的问题。
- 生成器现在会清理 `\ / : * ? " < > |` 和控制字符，并将超出限制的名称截断到 80 个字符。
- 被清理的原始关键词仍通过精确正则保留匹配，确保 `arm/hex`、`签名/验签` 等功能词可搜索。
- 动态功能同时写入新版 `description` 和旧版 `explain` 字段，回读校验兼容两种宿主返回结构。

### 工程改进

- 新增 `verify:packages`，自动校验 uTools/ZTools ZIP 的版本、入口、preload、功能和 SHA-256。
- build-ctool-core 工作流在打包后自动执行宿主编译发布包校验。
- 345 个自动化测试、Lint、类型检查、Rust check、生产构建和宿主包校验全部通过。

## 2.11.1 - 2026-12-17

### 维护信息

- 包主页、仓库地址、应用内反馈入口和隐私链接切换到 `bytehola/Ctool`。
- uTools、Chrome、Edge、Firefox 清单中的作者和主页更新为当前维护版本。
- PKGBUILD 的版本查询更新为当前 GitHub Release。
- 保留原项目、nidhogg1024 和当前维护者的版权信息。

### 依赖更新

- `serde` 1.0.228 → 1.0.230。
- `serde_json` 1.0.149 → 1.0.157。
- `tauri-plugin-shell` 2.3.5 → 2.6.0。
- `@tauri-apps/api` 2.10.1 → 2.13.0。
- `@tauri-apps/cli` 2.10.0 → 2.13.1。
- `@tauri-apps/plugin-shell` 2.3.5 → 2.6.0。
- 新增 Tauri Rust 依赖的 `cargo check --locked` CI 校验。

## 2.11.0 - 2026-12-17

本版本作为独立维护版本的首个开发基线，基于 `nidhogg1024/Ctool` 的 `b4b50e0`。

### uTools

- 首次启动自动注册全部 88 个工具功能搜索入口。
- 每个功能优先使用名称和核心关键词，并遵守最多 5 个功能指令的限制。
- 超过 5 个的扩展关键词通过精确正则匹配，不增加额外功能入口。
- 支持 `ctool`、`ctools`、`ctool plus`、`ctools-plus` 等主入口。
- 新增“启用全部搜索”“启用全部（含内容识别）”“仅保留主入口”三种配置。
- 配置模式持久保存，避免重启后覆盖用户选择。
- 增加全部 88 个功能 code 的冷启动路由回归测试。
- 修复关键词正则被误当作工具输入的问题。

### Bug 修复

- SQL 参数填充只替换字符串、标识符和注释之外的占位符。
- 修复 MySQL `REGEXP` 中的问号被误识别为参数的问题。
- 同时改进 `:name` 和 `#{name}` 参数的上下文识别。
- URL 解码保持 Base64 中的 `+` 不变，并增加回归测试。
- Edge 和 Chrome 继续使用独立 `popup.html`，避免 action popup 尺寸测量竞态。

### 工程与发布

- 开发版本更新为 `2.11.0`。
- 新增 Node.js 22.18、pnpm 12.29 的构建约束。
- CI 切换到 `main` 分支，并覆盖构建、Lint、测试、类型检查和发布。
- 新增实验性 ZTools 发布包，复用 uTools 兼容 API，并通过 preload 挂载 `ztools` 别名。
- 新增 uTools 当前官方文档本地镜像与历史官方文档快照。
- 新增测试记录、Issue 处理记录和上游 Issue 覆盖清单。

### 验证

- 342 个自动化测试通过。
- TypeScript/Vue 类型检查通过。
- ESLint 0 errors。
- 生产构建通过。
- SQL 参数填充原始 Issue 案例通过真实页面端到端测试。
- uTools 和 ZTools 压缩包均通过结构完整性检查。
