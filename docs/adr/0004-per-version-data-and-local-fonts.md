# 0004 — Per-version data files and local fonts

Date: 2026-12-07
Status: Accepted (supersedes the data layout of 0003)

## Context
The full dataset was bundled in the main JS (673 KB), and the font came from Google Fonts.

## Decision
- `build.py` writes one JSON per chart to `public/data/` and a small `src/data/index.json` (series maxima, version list).
- The app fetches a version when it is opened and caches the promise; off-chart previews fetch the target version.
- Each link stores its resolved `versionId`, sprite and attribute, so a tree renders from one file.
- M PLUS 1 is bundled through `@fontsource/m-plus-1` (latin, 400/500/700).
- `/img/*` is served `immutable` for a year; `/data/*` revalidates after an hour.

## Consequences
- First paint loads ~165 KB of JS plus one 20–60 KB data file.
- No third-party request at runtime.
- Changing the dataset only needs `build.py`; image paths must stay stable because they are cached as immutable.
