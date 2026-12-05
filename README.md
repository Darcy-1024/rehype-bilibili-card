# rehype-bilibili-card

[![CI](https://github.com/Darcy-1024/rehype-bilibili-card/actions/workflows/ci.yml/badge.svg)](https://github.com/Darcy-1024/rehype-bilibili-card/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-FB7299)](https://darcy-1024.github.io/rehype-bilibili-card/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A remark & rehype Markdown directive plugin that transforms `::bilibili{...}` leaf directives into responsive Bilibili video cards and provides a detail-page embedded iframe player helper.

👉 **[Try the Live Demo](https://darcy-1024.github.io/rehype-bilibili-card/)**

- Parses `BV` (case-insensitive) and legacy `av` IDs from either `bvid` or full Bilibili video URLs (`url`).
- Renders accessible semantic HAST cards with cover image, duration pill, badge, UP author tag, view/danmaku stats, and dark mode support.
- Provides `dynamicBilibiliDetailHtml(html)` to upgrade rendered `<a data-bilibili-card>` cards into responsive 16:9 Bilibili `<iframe>` players on detail views.
- Includes standalone CSS (`rehype-bilibili-card/styles.css`) with theme CSS custom property fallbacks.

## Quick start

Requires Node.js 22.18+ or 24+.

```sh
npm install
npm run dev
```

Run `npm run check` for TypeScript diagnostics, `npm test` for the `node:test` suite, or `npm run build` to build the library and static demo.

## Markdown syntax

```markdown
::bilibili{bvid="BV1GJ411x7h7" title="Example Video" author="UP Name" duration="12:34" badge="4K" views="12.8万" danmaku="1,420" cover="https://..." desc="Optional description"}
```

## API

| Export | Purpose |
| --- | --- |
| `remarkLeafBilibiliDirective()` | Remark plugin (used after `remark-directive`) that converts `::bilibili{...}` leaf directives into `<bilibili>` HAST nodes. |
| `rehypeBilibiliCard()` | Rehype plugin that replaces `<bilibili>` elements with rendered Bilibili video card HAST trees. |
| `BilibiliCardComponent(props, children?)` | Direct HAST component builder for custom rehype pipelines (e.g. `rehype-components`). |
| `extractBilibiliVideoId(props)` | Extract and normalize a `BV...` or `av...` video ID from `bvid` or `url`. |
| `dynamicBilibiliDetailHtml(html)` | Replace `<a data-bilibili-card>` cards in rendered HTML with responsive embedded Bilibili `<iframe>` players. |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the Issue → Branch → PR → CI workflow.

Extracted from [Darcy-1024/dcelysion-blog](https://github.com/Darcy-1024/dcelysion-blog). Released under the [MIT License](LICENSE).
