# rehype-bilibili-card

English | [简体中文](./README.zh-CN.md)

[![CI](https://github.com/Darcy-1024/rehype-bilibili-card/actions/workflows/ci.yml/badge.svg)](https://github.com/Darcy-1024/rehype-bilibili-card/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-FB7299)](https://darcy-1024.github.io/rehype-bilibili-card/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A remark & rehype Markdown directive plugin that transforms `::bilibili{...}` leaf directives into responsive Bilibili video cards and provides a detail-page embedded iframe player helper.

👉 **[Try the Live Demo](https://darcy-1024.github.io/rehype-bilibili-card/)**

- Parses `BV` (case-insensitive, normalized to an uppercase `BV` prefix) and legacy `av` IDs from either `bvid` or full Bilibili video URLs (`url`).
- Validates video URLs strictly: only `bilibili.com` and `*.bilibili.com` hostnames are accepted.
- Supports playback parameters: `page`/`p` (part number, default `1`), `start`/`t` (start time in seconds, default `0`), and `aspectRatio` (e.g. `16/9`), applied to the card link, data attributes, and detail-page player.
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

### Playback attributes (v0.2.0)

| Attribute | Alias | Default | Description |
| --- | --- | --- | --- |
| `bvid` | — | — | `BV...` ID (case-insensitive, normalized to `BV` prefix) or legacy `av...` ID. |
| `url` | — | — | Full Bilibili video URL; hostname must be `bilibili.com` or a subdomain of it. Used as a fallback when `bvid` is omitted. |
| `page` | `p` | `1` | Video part number (integer ≥ 1). Falls back to `?p=` or `?page=` on `url`. |
| `start` | `t` | `0` | Playback start time in seconds (integer ≥ 0). Falls back to `?t=` on `url`. |
| `aspectRatio` | `aspectratio` | `16 / 9` (CSS) | Player aspect ratio, e.g. `16/9` or `4/3`. Positive numbers or `a/b` ratios only. |

Example with playback parameters:

```markdown
::bilibili{bvid="BV1GJ411x7h7" title="Example Video" page="2" start="90" aspectRatio="16/9"}
```

`page` and `start` are appended to the card link (`?p=...`, `?t=...`) and passed to the detail-page Bilibili player. `aspectRatio` sets `data-aspect-ratio` on the card and an inline `aspect-ratio` style on the detail-page player wrapper.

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
