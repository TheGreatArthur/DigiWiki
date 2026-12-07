# DigiWiki

Evolution database for the Digimon Color V-Pets, with a Digimon Story: Time Stranger–style interface.

![CI](https://github.com/TheGreatArthur/DigiWiki/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)

**Live:** https://digiwiki-seven.vercel.app

![Database](docs/screenshot.png)

## Features
- 22 Color charts, 601 Digimon: Digital Monster Color Ver.1–5, Pendulum Color (10 versions), Xros Wars 15th Edition, Godzilla and Monster Hunter editions.
- Official Color sprites (animated), LCD backgrounds and artworks.
- De-Digivolution / Base / Digivolution navigator with exact requirements for every branch, including Jogress and cross-version links.
- Stats per Digimon (power, weight, DP, heal doses, sleep time, hunger/strength loss).
- Digivolution history from the egg, roster drawer, keyboard navigation (Q/E versions, 1–4 series, R roster, arrows, Enter, Esc).
- Mobile layout: first tap previews, second tap Digivolves.
- V-Pet game: in progress.

## Architecture
```mermaid
flowchart LR
  H[humulos.com] -->|scripts/humulos| J[public/data/*.json + src/data/index.json]
  H -->|scripts/humulos| I[public/img]
  J -->|fetched per version| D[src/data/index.ts]
  D --> UI[Database page]
  I --> UI
```

## Stack
Vite · React 18 · TypeScript · Vitest · GitHub Actions · Vercel

## Quick start
Node 22+.
```bash
make dev
```

## Tests
```bash
make test
make lint
```

## Data
Imported from [Humulos](https://humulos.com/digimon/) — see [scripts/humulos](scripts/humulos/README.md).
Decisions: [docs/adr](docs/adr/).

## Roadmap
- [ ] V-Pet game (feed, train, battle, evolve with these requirements)
- [ ] Accounts and cloud save
- [ ] Search across all versions

## License
Code: MIT. Digimon, sprites and artworks © Bandai / Toei Animation; data and assets collected by Humulos. Unofficial fan project.
