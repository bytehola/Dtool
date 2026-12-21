<h1 align="center">Dtool</h1>

<p align="center">面向开发者的多平台工具集合，支持浏览器扩展、Web、uTools、ZTools 与 Tauri。</p>

## 项目简介

Dtool 是 [baiy/Ctool](https://github.com/baiy/Ctool) 的独立维护版本，当前维护底座来自 [nidhogg1024/Ctool](https://github.com/nidhogg1024/Ctool)。

项目统一了仓库、包名、发布资产、uTools 功能 code、环境变量和存储标识。旧 Ctool 标识仅保留在升级迁移逻辑中，用于兼容已有用户配置。

当前源码包含 `62` 个工具、`90` 个功能入口和 `7` 个工具分类，其中 `14` 个功能接入了 AI 能力。

在线使用：<https://dtool.bytehola.com/>

兼容入口：<https://dctool.bytehola.com/>

## 核心能力

- **经典界面**：恢复 v2.13.0 的分类、工具、功能标签与紧凑布局，同时保留当前 AI 和多端能力。
- **多端统一**：共享核心、配置和工具实现，分别适配 Chrome、Edge、Firefox、uTools、ZTools、Web 与 Tauri。
- **开发工具齐全**：覆盖加解密、编解码、JSON、文本处理、网络调试、时间日期、生成器等常用场景。
- **uTools 深度适配**：默认关键词按全局归属去重，保留具体功能名称与唯一扩展词，同时支持自定义关键词、内容识别和冷启动路由。
- **AI 开发助手**：支持 Copilot、Regex Test Lab、Shell 命令助手，以及代码、SQL、JSON、Cron、堆栈等 AI 辅助功能。
- **可访问性设计**：包含亮色/暗色主题、键盘导航、焦点管理、触控目标、减少动效和响应式布局。
- **本地优先**：AI 配置保存在当前宿主本地存储；Ollama 和 OpenAI 兼容接口由用户自行配置。
- **可验证发布**：仓库包含 Lint、类型检查、自动化测试、生产构建和宿主包结构校验命令。

## 快速安装

### 环境要求

- Node.js `>=22.18.0`
- pnpm `>=12.29.0`

安装工作区依赖：

```bash
pnpm install --frozen-lockfile
```

## Quick Start

启动开发环境：

```bash
pnpm run dev
```

打开终端输出的 Vite 地址，并进入 `/tool.html`，默认地址为 `http://localhost:5173/tool.html`。通过左侧分类、底部工具栏或搜索框选择工具。

## 项目结构

```text
packages/
├── dtool-core/          Vue 应用、工具页面和共享 UI
├── dtool-config/        工具、分类、路由和 i18n 配置
└── dtool-adapter/       浏览器、uTools、ZTools、Tauri 和 Web 适配器
```

共享业务能力放在 `dtool-core` 或 `dtool-config`，宿主差异由对应适配器处理。

## 安装与打包

发布包统一生成到 `_release/`。打包前设置当前包版本：

```bash
export DTOOL_VERSION="$(node -p "require('./package.json').version")"
pnpm run build
```

### uTools 与 ZTools

```bash
pnpm --filter dtool-adapter-utools run platform-release
pnpm --filter dtool-adapter-ztools run platform-release
```

生成：

- `_release/dtool_utools.zip`
- `_release/dtool_ztools.zip`

解压后，在宿主开发者工具中导入对应的 `plugin.json`。

### 浏览器扩展

```bash
pnpm --filter dtool-adapter-chrome run platform-release
pnpm --filter dtool-adapter-edge run platform-release
pnpm --filter dtool-adapter-firefox run platform-release
```

生成 Chrome、Edge 和 Firefox 对应的 ZIP 包，按浏览器要求加载解压后的扩展目录。

### Web

```bash
pnpm run build
```

静态文件位于 `packages/dtool-core/dist/`，可部署到静态站点或 Cloudflare Workers。

部署当前主域名：

```bash
CLOUDFLARE_DOMAIN=dtool.bytehola.com pnpm run deploy:cloudflare
```

### Tauri

Tauri 构建需要 Rust 工具链和对应平台的系统依赖：

```bash
pnpm --filter dtool-adapter-tauri run dev
pnpm --filter dtool-adapter-tauri run platform-release
```

桌面端不进行跨平台交叉编译，请在目标操作系统上构建。

## 验证

```bash
pnpm run lint
pnpm run test
pnpm run check
pnpm run build
```

生成宿主包后执行结构校验：

```bash
pnpm run verify:packages
```

## AI 能力

Dtool 支持两类 AI 服务：

- **Ollama**：使用本地模型服务。
- **OpenAI 兼容接口**：支持兼容 OpenAI 请求格式的服务。

AI 功能包括：

- Copilot 多轮开发对话、流式输出和思考过程
- Regex Test Lab：生成正则与正反测试用例，并在本地验证
- Shell 命令生成、参数解释和风险提示，不自动执行
- JSON 提取、代码解释、Diff 总结
- Cron 生成、SQL 代码生成、配置格式识别
- Stacktrace、HTTP 请求、URL 和 User-Agent 分析

AI 配置保存在当前宿主本地存储。使用远程模型时，输入内容会发送到用户配置的模型服务商。

## 工具概览

| 分类 | 工具 |
| --- | --- |
| 加密/安全 | 哈希、HMAC、AES、DES、Triple DES、RC4、Rabbit、SM2、SM4、RSA、签名/验签、Bcrypt、密码生成器 |
| 编解码 | Base64、Base32、Base58、URL 编码、Unicode、JWT、Hex/String、HTML 编码、Gzip、ASN.1、Punycode |
| 数据处理 | JSON 工具、MsgPack、配置格式互转、序列化转换、进制转换、ASCII、ARM/HEX、MongoDB ObjectId |
| 文本工具 | 文本处理、汉字转拼音、变量名转换、文本差异对比、正则表达式、中文数字、代码格式化 |
| 网络/Web | IP 地址查询、URL 解析、WebSocket、HTTP Snippet、User-Agent 解析、Docker Compose |
| 开发辅助 | Copilot、Shell 命令助手、Crontab、SQL代码生成、Stacktrace 格式化、Chmod、BCC/CRC/LRC、颜色、单位换算、时间日期 |
| 生成器 | 二维码、条形码、随机字符串、UUID、原码/反码/补码、IP 网络计算器、数字计算器 |

## 数据与隐私

- 纯计算类工具在 Dtool 运行环境内处理数据。
- IP 查询、WebSocket 等联网功能会访问对应网络服务。
- AI 请求发送到用户配置的 Ollama 或 OpenAI 兼容服务地址。
- API Key 和 AI 配置保存在当前宿主本地存储。

## 更新日志

版本变更、Bug 修复和验证记录见 [CHANGELOG.md](CHANGELOG.md)。

## 参与维护

- 问题反馈：[GitHub Issues](https://github.com/bytehola/Dtool/issues)
- 开发约定：[AGENTS.md](AGENTS.md)
- 新工具应复用 `dtool-core` 与 `dtool-config` 的共享能力，避免在宿主适配层重复业务逻辑。

## 上游与许可

- 原始项目：[baiy/Ctool](https://github.com/baiy/Ctool)
- 当前上游维护版本：[nidhogg1024/Ctool](https://github.com/nidhogg1024/Ctool)
- 当前仓库：[bytehola/Dtool](https://github.com/bytehola/Dtool)
- 许可证：[MIT](LICENSE)

MIT 许可证保留原作者、上游维护者和当前维护者的版权信息。
