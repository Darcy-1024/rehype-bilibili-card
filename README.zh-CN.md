# rehype-bilibili-card

[English](./README.md) | 简体中文

[![CI](https://github.com/Darcy-1024/rehype-bilibili-card/actions/workflows/ci.yml/badge.svg)](https://github.com/Darcy-1024/rehype-bilibili-card/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-FB7299)](https://darcy-1024.github.io/rehype-bilibili-card/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

一个 remark 与 rehype 的 Markdown 指令插件，将 `::bilibili{...}` 叶子指令转换为响应式的 Bilibili 视频卡片，并提供详情页内嵌 iframe 播放器辅助函数。

👉 **[查看在线演示](https://darcy-1024.github.io/rehype-bilibili-card/)**

- 支持从 `bvid` 或完整的 Bilibili 视频 URL（`url`）解析 `BV`（不区分大小写，统一规范为 `BV` 前缀）和旧版 `av` 视频 ID。
- 严格校验视频 URL 主机名：仅接受 `bilibili.com` 及其子域名（`*.bilibili.com`）。
- 支持播放参数：`page`/`p`（分 P 编号，默认 `1`）、`start`/`t`（起始时间，单位秒，默认 `0`）以及 `aspectRatio`（如 `16/9`），并同步应用到卡片链接、data 属性和详情页播放器。
- 渲染可访问的语义化 HAST 卡片，包含封面图、时长标签、徽标、UP 主标签、播放/弹幕数据，并支持暗色模式。
- 提供 `dynamicBilibiliDetailHtml(html)`，在详情页将已渲染的 `<a data-bilibili-card>` 卡片升级为响应式 16:9 的 Bilibili `<iframe>` 播放器。
- 附带独立 CSS（`rehype-bilibili-card/styles.css`），并提供主题 CSS 自定义属性回退。

## 快速开始

需要 Node.js 22.18+ 或 24+。

```sh
npm install
npm run dev
```

运行 `npm run check` 进行 TypeScript 类型检查，运行 `npm test` 执行 `node:test` 测试套件，或运行 `npm run build` 构建库与静态演示站点。

## Markdown 语法

```markdown
::bilibili{bvid="BV1GJ411x7h7" title="示例视频" author="UP 主" duration="12:34" badge="4K" views="12.8万" danmaku="1,420" cover="https://..." desc="可选描述"}
```

### 播放属性（v0.2.0）

| 属性 | 别名 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `bvid` | — | — | `BV...` 视频 ID（不区分大小写，统一为 `BV` 前缀）或旧版 `av...` ID。 |
| `url` | — | — | 完整的 Bilibili 视频 URL；主机名必须为 `bilibili.com` 或其子域名。省略 `bvid` 时作为回退来源。 |
| `page` | `p` | `1` | 分 P 编号（整数 ≥ 1）。可从 `url` 的 `?p=` 或 `?page=` 回退解析。 |
| `start` | `t` | `0` | 起始播放时间，单位秒（整数 ≥ 0）。可从 `url` 的 `?t=` 回退解析。 |
| `aspectRatio` | `aspectratio` | `16 / 9`（CSS） | 播放器宽高比，例如 `16/9` 或 `4/3`。仅接受正数或 `a/b` 形式的比例。 |

带播放参数的示例：

```markdown
::bilibili{bvid="BV1GJ411x7h7" title="示例视频" page="2" start="90" aspectRatio="16/9"}
```

`page` 与 `start` 会附加到卡片链接（`?p=...`、`?t=...`）并传递给详情页 Bilibili 播放器。`aspectRatio` 会在卡片上设置 `data-aspect-ratio`，并在详情页播放器容器上设置内联 `aspect-ratio` 样式。

## API

| 导出 | 用途 |
| --- | --- |
| `remarkLeafBilibiliDirective()` | Remark 插件（在 `remark-directive` 之后使用），将 `::bilibili{...}` 叶子指令转换为 `<bilibili>` HAST 节点。 |
| `rehypeBilibiliCard()` | Rehype 插件，将 `<bilibili>` 元素替换为渲染后的 Bilibili 视频卡片 HAST 树。 |
| `BilibiliCardComponent(props, children?)` | 直接构建 HAST 组件的函数，用于自定义 rehype 管线（如 `rehype-components`）。 |
| `extractBilibiliVideoId(props)` | 从 `bvid` 或 `url` 提取并规范化 `BV...` 或 `av...` 视频 ID。 |
| `dynamicBilibiliDetailHtml(html)` | 将已渲染 HTML 中的 `<a data-bilibili-card>` 卡片替换为响应式内嵌 Bilibili `<iframe>` 播放器。 |

## 参与贡献

Issue → Branch → PR → CI 工作流请参见 [CONTRIBUTING.md](CONTRIBUTING.md)。

提取自 [Darcy-1024/dcelysion-blog](https://github.com/Darcy-1024/dcelysion-blog)。基于 [MIT License](LICENSE) 发布。
