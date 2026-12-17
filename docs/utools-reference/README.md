# uTools 开发者文档本地参考

该目录用于保存本项目开发 uTools 插件时的离线参考资料，内容不作为项目运行时依赖。

## 当前官方文档

- 来源：<https://www.u-tools.cn/docs/>
- 抓取日期：2026-12-17
- 目录：`current-site/`
- 内容：当前站点 34 个页面的正文 Markdown 镜像，每个文件头部保留原始页面地址。
- 生成方式：读取 VitePress 页面正文后使用 Turndown 转换为 Markdown。

## 官方 GitHub 文档仓库

- 来源：<https://github.com/uTools-Labs/utools-docs>
- 快照提交：`81c631b`（2023-12-12）
- 许可证：MIT
- 目录：`official-github/`
- 用途：补充历史 API、完整配置字段和旧版示例。该仓库落后于当前在线文档，冲突时以 `current-site/` 为准。

## 本项目相关的关键约束

- `features.cmds` 中的字符串是「功能指令」，用于在 uTools 主搜索框搜索并进入功能。
- 每个功能最多配置 5 个功能指令，超出部分会被忽略。
- 中文功能指令会自动支持拼音和拼音首字母搜索，不需要重复添加拼音。
- `regex`、`over`、`img`、`files`、`window` 对象属于「匹配指令」，用于匹配输入文本、图片、文件或当前窗口。
- 动态功能通过 `utools.getFeatures()`、`utools.setFeature()` 和 `utools.removeFeature()` 管理。
- `mainPush` 可按搜索输入向 uTools 推送多条候选结果，但必须与功能指令或匹配指令配合使用。
