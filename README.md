# Dtool - 程序开发常用工具（增强版）

Dtool 是独立维护的多平台开发工具集合，核心代码来自 [nidhogg1024/Ctool](https://github.com/nidhogg1024/Ctool)，原始项目为 [baiy/Ctool](https://github.com/baiy/Ctool)。

项目已完成仓库、包名、发布资产、uTools 功能 code、环境变量和存储标识的 Dtool 技术重命名。旧 Ctool 标识只保留在升级迁移代码中，用于保留已有用户配置。

使用过程中的任何问题或需要新工具，欢迎提交 [Issue](https://github.com/bytehola/Dtool/issues)

## 项目优势

- **持续维护**：集中处理上游长期未修复的 Issue，并补充回归测试。
- **多端统一**：共享核心、配置和工具实现，分别适配 Chrome、Edge、Firefox、uTools、ZTools、Web 与 Tauri。
- **uTools 深度适配**：动态功能、完整关键词、自定义关键词、内容识别和冷启动路由均有专门实现。
- **工程验证完整**：Lint、类型检查、自动化测试、生产构建、宿主包结构和 SHA-256 校验全部纳入发布流程。
- **文档本地化**：uTools 官方文档和上游 Issue 覆盖情况保存在仓库内，便于持续维护。

## 新增功能

- **Chmod 权限计算器** — 可视化勾选矩阵生成八进制权限（rwx ↔ 755）
- **密码生成器** — 自定义字符集、长度、批量生成，密码强度可视化
- **User-Agent 解析器** — 解析浏览器、操作系统、设备、引擎信息
- **Stacktrace 格式化** — 支持 Java/Python/JS/Go/C#/Ruby/PHP/Rust 等多语言堆栈解析，自动从 JSON 日志（GCP 等）提取堆栈和元信息，Sentry 风格 UI
- **配置格式互转** — 10 种格式一键互转（JSON/YAML/TOML/XML/CSV/Properties/HTML Table/Query String/PHP Array/PHP Serialize）
- **JSON Transform** — 用 JavaScript + lodash 表达式对 JSON 数据做变换（groupBy、sortBy、filter 等）
- **IPv4 反掩码输入** — 支持直接输入通配符掩码（反掩码），自动转换为子网掩码计算
- **URL 全字符编码** — 对所有字符（含未保留字符）进行百分号编码
- **Base58 编码/解码** — 新增 Base58 工具
- **Base32 编码/解码** — 新增 Base32 工具
- **多行数字统计** — 多行数字求和、平均值等
- **SQL 具名参数填充** — 支持 `:name` 风格的具名参数
- **uTools 动态关键词配置** — 支持全部搜索、全部含内容识别、仅主入口和自定义关键词四种模式
- **JSON 单次扫描压缩** — 支持空对象、空数组、注释、字符串转义和文件末尾注释
- **Copilot** — 多轮开发对话，支持流式输出、思考过程和停止生成
- **Regex Test Lab 2.0** — AI 生成正则与正反测试用例，并在本地验证结果
- **Shell 命令助手** — 根据环境和任务生成 Shell 命令、风险提示和执行前检查项，不自动执行
- **AI 流式与思考** — 支持答案逐字输出、思考过程展示，以及 Auto/关闭/低/中/高思考强度

## 改进

- **JSON 工具 UX 重构** — 转实体类改为内联面板，语言按热门程度分层展示；新增格式转换快捷跳转
- **工具分类重构** — 7 个语义化分类（加密/安全、编解码、数据处理、文本工具、网络/Web、开发辅助、生成器），消灭"其他"分类和工具重复
- **randomString 安全性提升** — 底层换用 `crypto.getRandomValues()`
- **构建版本号自动化** — 从 Git tag 自动获取，无需手动维护
- 时区选择器支持搜索过滤
- 文本对比语言选择可搜索
- 界面缩放设置，适配不同显示器和浏览器缩放
- 网络带宽换算
- 升级 Tauri v1 → v2，支持 macOS 26（Tahoe）

## 修复问题

- CRC16 Modbus 校验结果字节序错误
- 正则表达式「常用」选择覆盖而非追加
- Base64 解码不兼容 URL 编码的输入
- JSON 压缩多出空格、转义格式化出错
- 解密工具缺少 Hex 输出格式
- 时间戳/时区页面崩溃、日期计算精度问题
- 进制转换大写十六进制输入失败
- PHP array() 语法转 JSON 不支持

## 先睹为快

![](images/v2.0.0.png)

## 安装使用

### 桌面客户端（Tauri，源码构建）

当前 Release 未包含 Tauri 安装包。请在目标操作系统安装 Rust 工具链后，按下方开发章节的 Tauri 命令本地构建。

### 浏览器扩展

Dtool 尚未建立独立的应用商店条目。请从 [Releases](https://github.com/bytehola/Dtool/releases) 下载 Chrome、Edge 或 Firefox 的 ZIP 包并按宿主要求手动加载。

### uTools

可从当前 Release 下载 `dtool_utools.zip`，也可以运行以下命令在本地生成：

```bash
DTOOL_VERSION=2.14.0 pnpm run build
DTOOL_VERSION=2.14.0 pnpm --filter dtool-adapter-utools run platform-release
```

生成的文件位于 `_release/dtool_utools.zip`。解压后在 uTools 开发者工具中导入其中的 `plugin.json`，安装为本地插件。

首次启动会建立全部功能的搜索入口，并保持与原版 Ctool 接近的关键词匹配范围。设置页支持以下模式：

- **启用全部搜索**：所有功能均可通过关键词搜索，不启用输入内容识别。
- **启用全部（含内容识别）**：额外启用时间戳、IP、Unicode 和二维码内容匹配。
- **仅保留主入口**：适合觉得入口过多、只希望搜索 `Dtool`、`dtool` 或 `dtools` 的场景。

### ZTools

ZTools 与 uTools 使用相近的插件规范。本项目生成独立的 `dtool_ztools.zip`：

```bash
DTOOL_VERSION=2.14.0 pnpm run build
DTOOL_VERSION=2.14.0 pnpm --filter dtool-adapter-ztools run platform-release
```

解压后通过 ZTools 的开发者模式加载目录。ZTools 兼容目前仍属于实验性功能，需要在对应客户端完成实际导入验证。

## 开发

开发环境要求 Node.js `>= 22.18`、pnpm `>= 12.29`。

提交代码前请阅读 [贡献指南](CONTRIBUTING.md)。安全问题请按照 [安全策略](SECURITY.md) 私下报告。

```bash
# 安装依赖
pnpm install

# 开发调试
pnpm run dev

# 编译核心文件
pnpm run build

# 打包桌面端（需要 Rust 环境，无法交叉编译，请在对应操作系统下运行）
pnpm --filter dtool-adapter-tauri run platform-release

# 打包浏览器扩展
pnpm --filter dtool-adapter-chrome run platform-release
pnpm --filter dtool-adapter-edge run platform-release
pnpm --filter dtool-adapter-firefox run platform-release
```

> 打包文件存放位置: `/_release`

### 部署在线版到 Cloudflare

在线版使用 Workers Static Assets 托管。部署需要 Node.js 22.18 或更高版本，以及目标 Cloudflare 账号的 Workers 权限。部署完成后使用 Worker 的 `workers.dev` 地址，或由部署者在 Cloudflare 中绑定自定义域名。

```bash
pnpm install --frozen-lockfile
pnpm --filter dtool-adapter-web exec cf auth login

# 构建并检查部署产物，不上传
pnpm run deploy:cloudflare:check

# 构建并部署，同时绑定配置中的自定义域名
pnpm run deploy:cloudflare
```

部署配置位于 `packages/dtool-adapter/web/`：`cloudflare.config.ts` 定义目标账号和 Worker，`wrangler.config.ts` 指定现有前端构建目录。Web 默认代理使用同源 `/api/proxy`，部署到 Vercel 时由仓库内的 `api/proxy.ts` 提供。

## 更新日志

详见 [CHANGELOG.md](CHANGELOG.md) 和 Releases。

## 功能列表

| 分类 | 功能 | 说明 | 离线 |
|------|------|------|:----:|
| **加密/安全** | 哈希 | `md5`, `sha1`, `sha256`, `sha512`, `sm3`, 批量处理, 支持文件 | √ |
| | HMAC | `md5`, `sha1`, `sha256`, `sha512` | √ |
| | 加密/解密 | `AES`, `DES`, `RC4`, `Rabbit`, `TripleDes`, `sm2`, `sm4` | √ |
| | RSA | 公钥加密, 私钥解密 | √ |
| | 签名/验签 | 数字签名验证 | √ |
| | Bcrypt | 加密, 验证 | √ |
| | 密码生成器 | 自定义字符集, 强度可视化, 批量生成 | √ |
| **编解码** | BASE64 | 编码, 解码, 支持文件 | √ |
| | Base32 | 编码, 解码 | √ |
| | URL编码 | 编码, 解码, 全字符编码 | √ |
| | Unicode | 双向转换, emoji, html实体, css实体 | √ |
| | JWT | header, payload 解码/编码 | √ |
| | Hex/String | 十六进制 ↔ 字符串 | √ |
| | HTML编码 | 实体编码/解码 | √ |
| | Gzip | 压缩, 解压 | √ |
| | ASN.1 | DER/PEM 结构解析 | √ |
| | Punycode | 编码, 解码 | √ |
| | Base58 | 编码, 解码 | √ |
| **数据处理** | JSON工具 | 格式化, 校验, 压缩, 转义, Transform, JSONPath, 转实体类 | √ |
| | 配置格式互转 | JSON/YAML/TOML/XML/CSV/Properties 等 10 种格式 | √ |
| | 序列化转换 | json, xml, yaml, phpArray, phpSerialize, properties | √ |
| | 进制转换 | 2-64 进制 | √ |
| | ASCII转换 | 十进制, 十六进制, 八进制, 二进制, 字符串 | √ |
| | ARM/HEX | 互转 | × |
| | MongoDB ObjectId | 解析时间戳、机器标识等 | √ |
| **文本工具** | 文本处理 | 大小写, 中英文标点, 简繁转换, 替换, 统计, 去重, 排序 | √ |
| | 汉字转拼音 | 声调, 首字母, 分隔符 | √ |
| | 变量名转换 | camelCase, PascalCase, snake_case, kebab-case 等 | √ |
| | 文本差异对比 | 行, 单词, CSS | √ |
| | 正则表达式 | 匹配, 查找, 替换 | √ |
| | Regex Test Lab 2.0 | AI 生成正则和正反测试用例，本地执行验证 | × |
| | 中文数字 | 阿拉伯数字 ↔ 中文大小写数字 | √ |
| | 代码格式化 | js, ts, html, css, less, scss, graphql, vue, xml, yaml, sql, 压缩 | √ |
| **网络/Web** | IP地址查询 | 运营商, 城市 | × |
| | URL解析 | 协议, 域名, 路径, 参数, 锚点 | √ |
| | WebSocket | 在线调试 | × |
| | HTTP Snippet | cURL/Fetch/Axios/Python 等 HTTP 客户端代码生成 | √ |
| | User-Agent解析 | 浏览器, 操作系统, 设备, 引擎 | √ |
| | Docker Compose | docker run 转 docker-compose | √ |
| **开发辅助** | Crontab | 规则校验, 执行时间预览 | √ |
| | Copilot | 多轮开发对话, 流式输出, 思考过程 | × |
| | Shell 命令助手 | 自然语言生成命令, 风险提示, 不自动执行 | × |
| | SQL参数填充 | Mybatis 参数填充, 具名参数 | √ |
| | Stacktrace格式化 | Java/Python/JS/Go/C#/Ruby/PHP/Rust, JSON 日志提取 | √ |
| | Chmod计算器 | rwx 勾选矩阵 ↔ 八进制权限 | √ |
| | 数据校验 | BCC, CRC, LRC | √ |
| | 颜色转换 | HEX, RGB, HSL, HSV | √ |
| | 单位换算 | 长度, 面积, 体积, 质量, 温度, 压力, 功率, 速度, 数据存储等 | √ |
| | 时间工具 | 时间戳转换, 时区, 计算器 | √ |
| **生成器** | 二维码 | 生成, 解析 | √ |
| | 条形码 | 生成 | √ |
| | 随机字符串 | 批量, 特殊字符, crypto 安全随机 | √ |
| | UUID | 在线生成 | √ |
| | 原码/反码/补码 | 生成 | √ |
| | IP网络计算器 | 子网掩码换算, 反掩码/通配符输入 | √ |
| | 数字计算器 | 大数计算, 表达式求值 | √ |

## 致谢

感谢原作者 [baiy](https://github.com/baiy) 创建了这个优秀的工具集。
