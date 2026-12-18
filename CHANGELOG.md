# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-18

### Added

- `page` / `p` attributes for selecting a video part; falls back to `?p=` or `?page=` on `url`, defaults to `1`, and is applied to the card link, `data-page`, and the detail-page player.
- `start` / `t` attributes for the playback start time in seconds; falls back to `?t=` on `url`, defaults to `0`, and is applied to the card link, `data-start`, and the detail-page player.
- `aspectRatio` (and `aspectratio`) attribute for the player aspect ratio (positive numbers or `a/b` ratios); sets `data-aspect-ratio` on the card and an inline `aspect-ratio` style on the detail-page player wrapper.
- `parseBilibiliVideo(properties)` export resolving the video ID and playback parameters together.

### Fixed

- Video URLs now require a strict Bilibili hostname (`bilibili.com` or `*.bilibili.com`) before an ID is extracted.
- `BV` prefixes are normalized to uppercase (matching remains case-insensitive), so IDs such as `bv1...` consistently render as `BV1...`.

## [0.1.0]

### Added

- Initial release of `rehype-bilibili-card`.
- `remarkLeafBilibiliDirective()` remark plugin converting `::bilibili{...}` leaf directives into `<bilibili>` HAST nodes.
- `rehypeBilibiliCard()` rehype plugin replacing `<bilibili>` elements with rendered Bilibili video cards.
- `BilibiliCardComponent(props, children?)` HAST component builder for custom rehype pipelines.
- `extractBilibiliVideoId(props)` helper extracting normalized `BV...` / `av...` video IDs from `bvid` or `url`.
- `dynamicBilibiliDetailHtml(html)` helper upgrading rendered cards into responsive embedded Bilibili `<iframe>` players.
- Standalone theme-aware CSS via `rehype-bilibili-card/styles.css` and an interactive demo.
