# 0003. Import evolution data and assets from Humulos, self-hosted
Date: 2026-12-07
Status: Accepted — data layout superseded by 0004

## Context
The procedural placeholder sprites (ADR 0002) and hand-entered conditions were not good enough:
the goal is the same content as humulos.com (official Color sprites, artworks, exact requirements).

## Decision
- Import charts and detail cards from humulos.com with throttled scripts kept in `scripts/humulos/`.
- Store the result as one typed JSON dataset (`src/data/generated/dataset.json`).
- Download sprites, artworks and LCD backgrounds into `public/img/` and serve them ourselves.
- Artworks get a transparent background (flood fill from the border) and are converted to WebP.
- Scope = Color devices only: Digital Monster Color Ver.1–5, Pendulum Color (10 versions),
  Xros Wars 15th Edition, Godzilla / Monster Hunter editions. Digital Monster X is monochrome: out of scope.

## Alternatives considered
- Hotlinking Humulos images: uses their bandwidth and breaks if their paths change.
- Re-typing the data by hand: slow and error prone.

## Consequences
- + Exact requirements and real sprites; the site does not depend on Humulos at runtime.
- − Assets are © Bandai, collected by Humulos: credited in the footer of the README; permission should be asked.
- − Data updates require re-running the import scripts.
