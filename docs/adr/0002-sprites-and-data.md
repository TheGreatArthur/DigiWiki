# 0002. Placeholder procedural sprites, data entered as typed TS modules
Date: 2026-12-07
Status: Superseded by 0003

## Context
Official sprites and artworks are © Bandai. Reference sites (e.g. humulos.com) host them, but copying
their assets and text into a public repo is not acceptable without permission.

## Decision
- Ship procedural, symmetric "dot" sprites generated from the Digimon name (`Sprite.tsx`).
- Keep evolution data in typed TypeScript (`src/data/digimon.ts`) with a `verified` flag per version;
  unverified data is shown with a "DATA BETA" banner.
- The 5 original versions share one tree shape and are generated from a template.

## Alternatives considered
- Hot-linking official sprites: legal and availability risk.
- JSON files: loses type checking on conditions.

## Consequences
- + Repo is clean of copyrighted assets; the data model is ready for real sprite URLs later.
- − Placeholders look generic; real pixel art (self-drawn or licensed) is needed for the final product.
- − Conditions must be checked one by one before switching `verified` to true.
