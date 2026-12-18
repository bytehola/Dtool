# 上游 Issue 覆盖情况

该表记录当前维护版本已经验证或修复的上游 `baiy/Ctool` Issue。

| Issue | 主题 | 当前状态 | 验证方式 |
|---|---|---|---|
| [#304](https://github.com/baiy/Ctool/issues/304) | uTools 首次运行不跳转 | 已覆盖 | 88 个动态功能冷启动路由测试 |
| [#350](https://github.com/baiy/Ctool/issues/350) | uTools 关键词不跳转 | 已覆盖 | 动态功能 code 路由测试 |
| [#385](https://github.com/baiy/Ctool/issues/385) | uTools 概率不直达功能 | 已覆盖 | 随机 `_t` 参数与全量路由测试 |
| [#396](https://github.com/baiy/Ctool/issues/396) | uTools 冷启动未应用工具 | 已覆盖 | 全量动态功能路由测试 |
| [#400](https://github.com/baiy/Ctool/issues/400) | uTools 同一功能无法二次跳转 | 已覆盖 | 连续两次进入同一功能并校验随机导航参数测试 |
| [#414](https://github.com/baiy/Ctool/issues/414) | 进制转换显示 NaN | 已覆盖 | 常用进制转换、大写十六进制和非法输入测试 |
| [#345](https://github.com/baiy/Ctool/issues/345) | URL 解码把 `+` 变为空格 | 已验证 | Base64、百分号编码和多字节 UTF-8 测试 |
| [#348](https://github.com/baiy/Ctool/issues/348) | uTools 搜索关键字出现重复结果 | 已覆盖 | `json` 唯一结果、标签唯一性和关键词匹配源不重叠测试 |
| [#349](https://github.com/baiy/Ctool/issues/349) | Base64 解码中文乱码 | 已验证 | URL 转义 Base64、中文 JSON 和 UTF-8 编码识别测试 |
| [#351](https://github.com/baiy/Ctool/issues/351) | JSON 压缩后残留多余空格 | 已修复 | 单行、多行、空对象和空数组压缩测试 |
| [#377](https://github.com/baiy/Ctool/issues/377) | JSON 压缩后冒号后仍有空格 | 已修复 | Issue 原始示例精确输出测试 |
| [#426](https://github.com/baiy/Ctool/issues/426) | JSON 转 Text 时纯中文解析失败 | 已有回归测试 | `Serialize.formJson("你好\n世界")` |
| [#431](https://github.com/baiy/Ctool/issues/431) | 无法输入时间戳 | 已验证 | Unix 秒时间戳转换测试 |
| [#433](https://github.com/baiy/Ctool/issues/433) | macOS 无法粘贴时间戳 | 已验证 | `1767196800` 转换测试 |
| [#335](https://github.com/baiy/Ctool/issues/335) | 浏览器 125% 缩放出现滚动条 | 已提供方案 | 新增 50%-200% 界面缩放设置 |
| [#311](https://github.com/baiy/Ctool/issues/311) | ASCII NUL 被解析为空格 | 已验证 | 控制字符二进制/文本往返测试 |
| [#328](https://github.com/baiy/Ctool/issues/328) | `-0` 补码计算错误 | 已修复 | 8/16 位原码、反码、补码测试 |
| [#326](https://github.com/baiy/Ctool/issues/326) | CRC16 Modbus 高低字节顺序错误 | 已修复 | 标准向量 `01 03 02 01 84 -> B9 B7` 测试 |
| [#354](https://github.com/baiy/Ctool/issues/354) | AES 输出格式切换后丢失 | 已修复 | 加密工具持久化静态测试 + AES 真实页面 CDP 验证 |
| [#407](https://github.com/baiy/Ctool/issues/407) | AES Hex key/IV 结果不正确 | 已修复 | 原始参数标准向量测试 + 真实页面 CDP 验证 |

## 说明

- “已验证”表示当前实现已经满足 Issue 描述，并有自动化测试或明确代码路径。
- “已覆盖”表示现有修复通过新增回归测试锁定，避免后续修改重新引入问题。
