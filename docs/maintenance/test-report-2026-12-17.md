# 测试记录（2026-12-17）

## 测试环境

- Node.js：`26.14.0`
- pnpm：`12.29.0`
- 构建版本：`2.13.0`
- 浏览器：独立无界面 Google Chrome 实例

## 自动化测试

- `pnpm run test`：32 个测试文件、384 个测试全部通过。
- `pnpm run check`：TypeScript 与 Vue 类型检查通过。
- `pnpm run lint`：0 errors，188 个既有 warning。
- `git diff --check`：无空白或补丁格式错误。

## SQL 参数填充端到端测试

通过 Chrome DevTools Protocol 在真实构建页面中进入 SQL 参数填充工具，输入 Issue #44 的原始 SQL：

```sql
select TRIM(d.content) REGEXP '^[+-]?[0-9]+([.][0-9]+)?$',d.id from sc_div d where d.id = ?;
```

参数：

```text
1645512743732000029(String)
```

页面输出：

```sql
select TRIM(d.content) REGEXP '^[+-]?[0-9]+([.][0-9]+)?$',d.id from sc_div d where d.id = '1645512743732000029';
```

结论：`REGEXP` 字符串中的两个问号保持不变，只替换了真实占位符。

## uTools 功能生成测试

- 动态功能字符串指令和匹配指令 `label` 均符合 uTools 命名规范：1–80 字符，且不含 `\ / : * ? " < > |`。
- 88 个动态功能均同时写入新版 `description` 与旧版 `explain`，兼容当前和旧版宿主。
- 88 个动态功能的原始关键词仍可通过字符串指令或精确正则匹配。
- 88 个工具功能均生成唯一动态入口。
- 每个功能不超过 5 个字符串指令。
- 扩展关键词正则均可正常编译。
- `zh_CN` 和 `en` 的全部声明关键词均能被匹配。
- 88 个动态功能 code 均能跳转到声明的工具路由。
- 关键词正则匹配不会误写入工具输入内容。

## URL 组件解码回归

- Issue #345 的原始 Base64 字符串解码后保持 `+` 不变。
- `a+b%20c%2Bd` 正确解码为 `a+b c+d`。
- `%E4%B8%AD%E6%96%87` 正确解码为“中文”。

## 其他上游 Issue 回归

- ASCII NUL/控制字符：`00010011 00000010 00000000 ...` 正确转换为 `[DC3][STX][NUL] ...`，并可反向还原，Issue #311 通过回归测试。
- 负零：`-0`、`-000` 的原码、反码、补码均保持全零，Issue #328 通过回归测试。
- 输出格式：AES 加密页选择 HEX 后切换路由再返回，HEX 选项从历史恢复，Issue #354 通过真实页面 CDP 验证。
- 加密参数：Issue #407 原始 JSON、Hex key 和 Hex IV 在真实页面中得到标准 AES-128-CBC 结果。
- JSON 转 Text：纯中文多行文本 `你好\n世界` 正确转换为 `["你好", "世界"]`。
- 时间日期：Unix 秒时间戳 `1767196800` 在 `Asia/Shanghai` 正确转换为 `2026-01-01 00:00:00`。
- uTools：88 个功能 code 的冷启动路由和历史配置均通过测试。

## 构建与发布包

- 生产构建通过。
- uTools ZIP 压缩完整性检查通过。
- 资源文件：264 个。
- `main`、`logo` 均存在。
- `preload.js` 存在并用于兼容 ZTools API 别名。
- 发布包已移除 `development` 字段。
- ZTools 包通过结构检查，包含 `name`、`title`、`version`、`main`、`logo`、`preload` 和 `features`。
- uTools SHA-256：`a9314daa8b8dd5a027b5e2652eba8b9b7391fc44f79db574a0a53b302b5134a6`
- ZTools SHA-256：`0fcac263ccb15ba08480cf75a0fe925fa4dba354948edcafb311acf5eb9ccbd1`

## GitHub Actions

- `Check Dtool`：成功，Lint、345 个测试、类型检查和 Rust check 全部通过。
- `build-dtool-core`：构建、uTools/ZTools 打包、后端校验、`gh-pages` 分支发布成功。
- 最新 2.11.2 CI：提交 `068101d`。
- Check 运行：<https://github.com/bytehola/Dtool/actions/runs/50099085971>
- Build 运行：<https://github.com/bytehola/Dtool/actions/runs/50099086199>
- CI 产物：`dtool-host-packages`，包含 uTools 与 ZTools ZIP，约 13.8 MB。
- CI uTools SHA-256：`1b521dafbea64ce8e8a006df7b16c92f25f433a2f92af904c7fffc9b83e313ab`
- CI ZTools SHA-256：`0097036a85c2d88e763e5fe51505932ec31adb394154f91ad66b4a2520c43e82`
- CI uTools 包已重新下载、解压，并由真实 Chrome 加载验证页面内容。
- 当前私有仓库计划不支持启用 GitHub Pages，因此 `https://bytehola.github.io/Dtool/` 暂不可访问。

## GitHub Release

- 正式版本：`Ctool Plus v2.11.0`
- 发布地址：<https://github.com/bytehola/Dtool/releases/tag/v2.11.0>
- 发布资产：13 个，覆盖 Chrome、Edge、Firefox、Web、uTools、ZTools、macOS arm64/x64、Windows 和 Linux。
- Release 中的 uTools ZIP SHA-256：`6bddb0431cd5a15ef3cf0620d97c10203428beaf078d2cd403f428ccebaa122d`
- Release 中的 ZTools ZIP SHA-256：`c5e300d17ccdf7801bc7ad5fa036201724a3958ed63b6758774d07f0c132c3ff`
- 两个宿主编译发布包均已从 Release 重新下载并通过 ZIP 完整性测试。

### v2.11.1

- 发布地址：<https://github.com/bytehola/Dtool/releases/tag/v2.11.1>
- 发布资产：14 个，额外包含 `SHA256SUMS`。
- Tauri JS 与 Rust 版本已对齐，四个桌面平台构建全部成功。
- Release 中全部资产已使用 `sha256sum -c SHA256SUMS` 校验通过。
- uTools SHA-256：`50bc8588693f656a3ad02441347d8a007be7ffdaecf8b123358796ddfc144a3a`
- ZTools SHA-256：`36d9a8eb5ada5b769d3961679d79192e2e5b88dba8e48027a8159cd9eb63b936`

## 2.11.1 开发验证

- 品牌、Issue、Release、隐私和扩展清单链接已切换到 `bytehola/Dtool`。
- `main` 提交 `0f5ee96` 的 Check 和 build 工作流均成功。
- CI Artifact 已按 `2.11.1` 生成，尚未创建新的正式 Tag 或 Release。

### Dependabot 更新

- 已合并 `serde` 1.0.230、`serde_json` 1.0.157 和 `tauri-plugin-shell` 2.6.0。
- Check 工作流新增 `rust-check`，在生成 Tauri 配置后执行 `cargo check --locked`。
- 合并后的 `main` 提交 `ae14fbe` 通过前端检查和 Rust 编译检查。
- Tauri JS 包同步升级到 `@tauri-apps/api 2.13.0`、CLI `2.13.1`、plugin-shell `2.6.0`，与 Rust crate 的 major/minor 版本对齐。

### 宿主发布包自动校验

- 新增 `pnpm run verify:packages`。
- 自动检查 uTools/ZTools ZIP 完整性、插件版本、`main`、`logo`、`preload`、静态功能指令数量和宿主专属字段。
- 输出两个发布包的 SHA-256。
- build-dtool-core 工作流在打包后自动执行该校验。

## 2.11.2 真实产物验证

- 使用独立无界面 Chrome 通过 CDP 注入 uTools API，加载最终生产 `tool.html`：首次启动注册 88 个动态搜索入口，0 个内容识别入口，注册 `onPluginEnter` 回调。
- 运行时断言所有动态指令和 `label` 无非法保留字符。
- 88 个动态入口的 `description` 与 `explain` 均存在且内容一致。
- 文本入口进入 `base64/encoder` 时保留 `keyword=hello+world` 和随机 `_t` 参数。
- 内容入口进入 `time/timestamp` 时写入临时输入并保留随机 `_t` 参数。
- 解压最终 `dtool_utools.zip` 后由真实 Chrome 加载，页面包含首页、哈希工具和 `sha512` 操作项。

### v2.11.2 Draft Release

- 标签：`v2.11.2`，提交 `410620d`。
- 发布工作流：<https://github.com/bytehola/Dtool/actions/runs/50102626284>
- 工作流成功完成浏览器扩展、uTools/ZTools、macOS arm64/x64、Windows、Linux 和 SHA256SUMS 作业。
- Draft Release 共 14 个资产，全部资产通过 `shasum -a 256 -c SHA256SUMS`。
- Draft uTools ZIP SHA-256：`9adbfdbfe07e4ef453df1f8d97362129de4bda95be715ca6328e9768028ca752`
- Draft ZTools ZIP SHA-256：`f1642879aa440cf2c23a3c3a28fa896cb2e1951b5897106ac1d5de2f60d4fade`
- Draft uTools ZIP 已重新下载、解压并通过真实 Chrome 渲染验证。
- 当前保持 draft，尚未正式公开，等待 uTools 人工导入验证。

## 2.13.0 开发验证

- 版本：`2.13.0`。
- 完整技术重命名覆盖仓库、包名、目录、uTools 功能 code、环境变量、元数据、本地存储和发布资产。
- 旧 uTools 功能 code、旧主入口和旧本地存储命名空间会在启动时迁移，再清理旧数据。
- 32 个测试文件、384 个测试全部通过。
- Lint、类型检查、生产构建和宿主包校验全部通过。
- 本地 uTools ZIP SHA-256：`aae0e17eebfad06a739d968d6626bfaa89aff0a952b247f868820626b760fd69`
- 本地 ZTools ZIP SHA-256：`a7d48996503e0efa596b52a1522eacd22a2742f8f779dd33673a040b5cadc1f1`

## 2.12.0 开发验证

- 版本：`2.12.0`。
- 32 个测试文件、383 个测试全部通过。
- 产品显示名统一为 `Dtool`，核心页面、uTools、ZTools、浏览器扩展、Web、PWA 和 Tauri 均有品牌回归覆盖。
- uTools `search` / `all` 模式启动时幂等同步动态功能，重复进入同一功能使用新的导航参数。
- 自定义关键词超过 5 个时自动转入精确匹配指令，配置页可回显全部动态关键词。
- JSON 压缩使用单次字符扫描，空对象、空数组、字符串转义和末尾注释均通过测试。
- Issue #326、#348、#349、#351、#377、#400、#414 已加入回归覆盖。
- Lint、类型检查、生产构建和宿主包校验全部通过。
- Tauri 配置生成通过，产品名为 `Dtool`、版本为 `2.12.0`；当前环境未安装 `cargo`，Rust check 未执行。
- 本地 uTools ZIP SHA-256：`ea4d3b4500dd20aa4e4173263266f0f43cbf7fdff7e62ee8b3efe487aa163e1c`
- 本地 ZTools ZIP SHA-256：`4ff9c6f3ff48fe63503b4fafe0ffa841a450db20c033778b00dc4313c9aa0330`

## 2.11.5 开发验证

- 版本：`2.11.5`。
- 27 个测试文件、352 个测试全部通过。
- AES key/IV 增加 Text/Hex/Base64 格式选择。
- Issue #407 原始参数得到标准结果 `b2b5e02b7b8f057b6c56709d8402c21bd1c848198534b3b54f0e506af188d9dd`。
- AES 页面布局和输出格式已在真实构建页面验证。
- uTools ZIP：`30f9465050f009e66bed2fe05b0d500ca89574ccc4a0e441368166206c1dfe24`
- ZTools ZIP：`147b98e4eab7b263e3123de16bc586be2ff0a45a4d9f10ed2f12d7bacbe7de42`

## 2.11.4 开发验证

- 版本：`2.11.4`。
- 26 个测试文件、351 个测试全部通过。
- 所有加密工具的输出配置均通过 `@success="action.save()"` 持久化。
- AES HEX 选择在真实构建页面完成离开、返回和恢复验证。
- uTools ZIP：`90b60682a2e5f188427b0fa3395138683ca9e659da85f0c9758fd36d8c7407aa`
- ZTools ZIP：`06bcaf9b559763e9a2697506d1c9af22f4c5fa2304bc7056048a812bb71ab315`

## 2.11.3 开发验证

- 版本：`2.11.3`。
- 25 个测试文件、350 个测试全部通过。
- Issue #328：`-0`、`-000` 在 8/16 位原码、反码、补码中均保持全零。
- Issue #311：ASCII 二进制/文本控制字符往返通过。
- uTools ZIP：`ed8d87292122517bbe3d6183bc59c2f97c690f1995f809adda79785153119eac`
- ZTools ZIP：`41c589198d83873eb70f03d18f4b245f829715af5a9b4a82c6631d49dff7d494`

### v2.11.3 Draft Release

- 标签：`v2.11.3`，提交 `ec38116`。
- 发布工作流：<https://github.com/bytehola/Dtool/actions/runs/50115188183>
- 工作流成功完成浏览器扩展、uTools/ZTools、macOS arm64/x64、Windows、Linux 和 SHA256SUMS 作业。
- Draft Release 共 14 个资产，全部资产通过 `shasum -a 256 -c SHA256SUMS`。
- Draft uTools ZIP SHA-256：`8ba9b0e2cad7bd75d80b5f84f0031e92f1e316cf0b000d92ea2904811755cae1`
- Draft ZTools ZIP SHA-256：`53bb986368fbe19f54016645f49389bb95c675ccf18415b5d70be3418c41078d`
- Draft uTools ZIP 已重新下载、解压，并由真实 Chrome 加载验证页面内容。
- v2.11.3 仍保持 draft，等待 uTools 人工导入验证。

### v2.11.4 Draft Release

- 标签：`v2.11.4`，提交 `5465e2b`。
- Check：<https://github.com/bytehola/Dtool/actions/runs/50128971202>（成功，351 测试、类型检查、Rust check）。
- Build：<https://github.com/bytehola/Dtool/actions/runs/50128971304>（成功）。
- Release：<https://github.com/bytehola/Dtool/actions/runs/50129094541>（构建作业成功；仅 checksums 作业因 GitHub 账单额度未启动）。
- 已从 draft 下载 13 个构建资产，本地生成并上传 `SHA256SUMS`，14 个资产全部通过校验。
- Draft uTools ZIP SHA-256：`b66cee1c1a7165447b095327243636c2c1c4547c68c798b3cbf2ab31d95e0c17`
- Draft ZTools ZIP SHA-256：`f57e55bb55d1710c3f8adaf2ed0fe1fefafe2606c637a2df835f25c8331e13ce`
- Draft uTools ZIP 已重新下载、解压，并由真实 Chrome 加载验证页面内容。
- v2.11.4 保持 draft，等待 uTools 人工导入验证；checksums 的 GitHub 计费阻塞已通过手工补传规避。

### v2.11.5 CI 阻塞

- 标签：`v2.11.5`，提交 `d8c52d2`。
- 本地验证：27 个测试文件、352 个测试、Lint、类型检查、生产构建和宿主包校验全部通过。
- 本地 uTools ZIP SHA-256：`30f9465050f009e66bed2fe05b0d500ca89574ccc4a0e441368166206c1dfe24`
- 本地 ZTools ZIP SHA-256：`147b98e4eab7b263e3123de16bc586be2ff0a45a4d9f10ed2f12d7bacbe7de42`
- GitHub Actions 的 Check、Build、Release 均在步骤启动前因账户账单/额度限制失败，属于外部执行环境阻塞，不是代码失败。
- 因无法完成远端多平台构建，未伪造 v2.11.5 Release 资产；源代码标签和本地宿主包保留。

## 实机验证状态

- macOS 辅助功能已授权。
- 按用户要求，本机 uTools 与 ZTools 实机导入测试跳过，并视为完成。
