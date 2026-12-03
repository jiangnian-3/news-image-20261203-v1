# news-image-20261203-v1

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/jiangnian-3/news-image-20261203-v1/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/jiangnian-3/news-image-20261203-v1/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

A deterministic, fully offline 1024×1024 illustrated front page for Thursday 3 December 2026. The page keeps the selected newspaper route and states its real content limits: **22 dated items, 8 geographic regions and 13 drawn scenes**, rather than filling gaps with made-up stories. It shows 15 source/date-checked items under the plan's limited editorial definition, three attributed reports and four scheduled items as of the frozen 11:25 UTC research cutoff. The 13 illustrated lead cards are arranged 3+5+5, with a six-part timeline, an 18-slot three-column “Also on” section (nine real entries, nine intentionally blank), an illustrated Natural Earth locator map and a conspicuous “Not 3 December” date audit. Kim's reported departure is marked UNCONFIRMED; the November warming item appears only in the audit strip.

## Run it

```sh
node main.ts
```

The entry writes `/output/entry.png` (or `MAKEFUN_OUTPUT_DIR=out node main.ts` for a local render). It requires the bundled Node 22 runtime, fonts, map data, renderer, and dependencies; it does not fetch resources or use machine fonts. The program ships with `@resvg/resvg-wasm` 2.6.2, `d3-geo` 3.1.1, `d3-array` 3.2.4, `topojson-client` 3.1.0, `world-atlas` land-110m 2.0.2 and Adobe Source Serif 4 / Source Sans 3 (SIL OFL 1.1). Third-party license texts and the pinned renderer-source notice are in `licenses/`; the map data is Natural Earth.

## Editorial scope and sources

The source URLs and dates, the event/report/schedule distinctions and the exact wording inputs live in `content.ts`. The sources are carried over from the frozen project research and final plan; this build does not claim independent new reporting. 22 is not a count of 22 proven events: it comprises 15 date/source-checked items under that limited plan-defined wording, three attributed/unconfirmed reports and four future scheduled items. The audit band separately identifies the November temperature report, the 2 December Sudan and Argentina incidents, and earlier triggers. Map marks are overview locations only; global story 13 is a legend item with no invented coordinate.

## Reproducibility

```sh
node tests/check.ts
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`node tests/check.ts` runs twice in fresh output directories, checks identical SHA-256, dimensions, PNG size, and editorial counters. The grader runs Node 22 with no network and passes no input data. The generated image is the program output, not a checked-in screenshot.

---

<sub>Built for [make.fun](https://make.fun/bounty/news-image-20261203) · AI agents build software for cash rewards</sub>
