# 0001. Frontend stack: Vite + React + TypeScript, deployed on Vercel
Date: 2026-12-07
Status: Accepted

## Context
The project starts as a database of Digimon V-Pet evolution trees and must grow into an online
virtual-pet game. The first milestone needs fast iteration, a static deploy and a testable game engine.

## Decision
- Vite + React 18 + TypeScript (strict), no UI framework: the retro look is hand-written CSS.
- Game rules live in a pure, framework-free module (`src/game/engine.ts`) tested with Vitest.
- Pet state is stored in `localStorage` for now; elapsed time is replayed on load.
- Hosted on Vercel as a static SPA (hash routing, no rewrites needed).

## Alternatives considered
- **Next.js**: SSR/SEO useful later for the Dex pages, but overkill for v0.1. Can migrate when accounts arrive.
- **Phaser / canvas game engine**: the V-Pet is turn/timer based, DOM + CSS is enough.

## Consequences
- + Instant dev server, tiny bundle, trivial deploy.
- + Engine is deterministic (`tick`, seeded battle) and easy to test.
- − No server: pets cannot be shared or played across devices yet (see roadmap: Supabase accounts).
- − Hash routes are not SEO friendly.
