# DigiVault

> A Y2K-style encyclopedia of Digimon COLOR V-Pets — and an online virtual pet you can feed and train.

![CI](https://github.com/TheGreatArthur/digivault/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)

**Live demo:** https://digivault-swart.vercel.app

| Digi-Dex | Online V-Pet |
|---|---|
| ![Dex](docs/screenshot-dex.png) | ![Pet](docs/screenshot-pet.png) |

## Features
- **Digi-Dex** — every Digimon COLOR series (Original Ver.1–5, Pendulum, X, Special/Event) with an interactive evolution tree.
- **Evolution conditions** — care mistakes, training, overfeed, battles and win ratio for each branch.
- **Online V-Pet** — hatch an egg, feed, give protein, train (timing mini-game), battle, clean; ignored calls become care mistakes.
- **Real evolution logic** — your pet evolves using the same condition data shown in the Dex.
- **Persistent** — saved in `localStorage`, time spent away is replayed when you come back. Turbo mode for demos.
- **Retro-futuristic UI** — chrome logo, marquee, CRT scanlines, LCD screen, beveled buttons.

## Architecture
```mermaid
flowchart LR
  data[src/data/digimon.ts<br/>versions + evolution trees] --> dex[Dex page<br/>EvoTree]
  data --> engine[src/game/engine.ts<br/>pure game rules]
  engine --> pet[Pet page<br/>device UI]
  pet <--> ls[(localStorage)]
```
The game engine is pure TypeScript (no React), so every rule is unit-tested.

## Stack
Vite · React 18 · TypeScript (strict) · Vitest · GitHub Actions · Vercel

## Quick start
Prerequisites: Node 22+.
```bash
make dev   # = npm ci && npm run dev  → http://localhost:5173
```

## Tests
```bash
make test  # Vitest + coverage
make lint  # TypeScript type-check
```

## Decisions
See [docs/adr/](docs/adr/).

## Roadmap / known limits
- [ ] Verify every evolution condition against a reference (`verified: false` for now)
- [ ] Full Pendulum COLOR, Digimon X and Event trees, Ultimate/Mega forms
- [ ] Real pixel sprites & artworks (placeholders are procedural — see ADR 0002)
- [ ] Player accounts (Supabase), cloud save, online battles, sleep cycle

## License
MIT — unofficial fan project. Digimon © Bandai / Toei Animation.
