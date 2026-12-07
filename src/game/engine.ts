import type { Conditions, Digimon, Stage, Version } from '../data/types';
import { findDigimon } from '../data/digimon';

/** Real minutes a Digimon stays in each stage before trying to evolve (accelerated for the web). */
export const STAGE_DURATION_MIN: Record<Stage, number> = {
  'Baby I': 1,
  'Baby II': 10,
  Child: 60,
  Adult: 180,
  Perfect: Infinity,
  Ultimate: Infinity,
};

export const MAX_HEARTS = 4;
export const HUNGER_EVERY_MIN = 4; // lose one hunger heart every N minutes
export const STRENGTH_EVERY_MIN = 6;
export const POOP_EVERY_MIN = 12;
export const CALL_GRACE_MIN = 10; // an unanswered call becomes a care mistake
export const MAX_POOP = 4;

export interface PetState {
  versionId: string;
  digimonId: string;
  ageMin: number;
  stageMin: number;
  hunger: number; // 0..4
  strength: number; // 0..4
  weight: number;
  careMistakes: number;
  training: number;
  overfeed: number;
  battles: number;
  wins: number;
  poop: number;
  callMin: number | null; // minutes since a call started (hunger/strength at 0), null = no call
  alive: boolean;
  log: string[];
}

export function newPet(version: Version): PetState {
  if (!version.root) throw new Error(`Version ${version.id} has no playable tree`);
  return {
    versionId: version.id,
    digimonId: version.root,
    ageMin: 0,
    stageMin: 0,
    hunger: 0,
    strength: 0,
    weight: 5,
    careMistakes: 0,
    training: 0,
    overfeed: 0,
    battles: 0,
    wins: 0,
    poop: 0,
    callMin: null,
    alive: true,
    log: ['Un Digi-Œuf a éclos !'],
  };
}

const inRange = (v: number, r?: readonly [number, number]) => !r || (v >= r[0] && v <= r[1]);

export function meetsConditions(s: PetState, c: Conditions): boolean {
  const ratio = s.battles === 0 ? 0 : s.wins / s.battles;
  return (
    inRange(s.careMistakes, c.careMistakes) &&
    inRange(s.training, c.training) &&
    inRange(s.overfeed, c.overfeed) &&
    (c.battles === undefined || s.battles >= c.battles) &&
    (c.winRatio === undefined || ratio >= c.winRatio)
  );
}

/** Returns the id of the next form, or null if the Digimon cannot evolve right now. */
export function pickEvolution(s: PetState, current: Digimon): string | null {
  const strict = current.evolutions.filter((e) => !e.fallback);
  const hit = strict.find((e) => meetsConditions(s, e.conditions));
  if (hit) return hit.to;
  const fb = current.evolutions.find((e) => e.fallback);
  // Perfect-stage branches have no fallback: no evolution if the battle record is not good enough.
  return fb ? fb.to : null;
}

const log = (s: PetState, msg: string): PetState => ({ ...s, log: [msg, ...s.log].slice(0, 30) });

/** Advance time by `minutes` real minutes, one minute at a time (deterministic). */
export function tick(state: PetState, version: Version, minutes: number): PetState {
  let s = state;
  for (let i = 0; i < Math.floor(minutes) && s.alive; i++) {
    s = { ...s, ageMin: s.ageMin + 1, stageMin: s.stageMin + 1 };
    const isEgg = findDigimon(version, s.digimonId)?.stage === 'Baby I';
    if (!isEgg) {
      if (s.ageMin % HUNGER_EVERY_MIN === 0) s = { ...s, hunger: Math.max(0, s.hunger - 1) };
      if (s.ageMin % STRENGTH_EVERY_MIN === 0) s = { ...s, strength: Math.max(0, s.strength - 1) };
      if (s.ageMin % POOP_EVERY_MIN === 0) s = { ...s, poop: Math.min(MAX_POOP, s.poop + 1) };
    }
    // Calls: an empty hunger/strength meter or a full poop tray needs attention.
    const needsCare = !isEgg && (s.hunger === 0 || s.strength === 0 || s.poop >= MAX_POOP);
    if (needsCare) {
      const callMin = (s.callMin ?? 0) + 1;
      if (callMin >= CALL_GRACE_MIN) {
        s = log({ ...s, careMistakes: s.careMistakes + 1, callMin: null, poop: Math.min(s.poop, MAX_POOP - 1) },
          'Appel ignoré… +1 erreur de soin');
      } else s = { ...s, callMin };
    } else if (s.callMin !== null) s = { ...s, callMin: null };

    if (s.careMistakes >= 20) s = log({ ...s, alive: false }, 'Votre Digimon est retourné au Digital World…');

    const current = findDigimon(version, s.digimonId);
    if (current && s.stageMin >= STAGE_DURATION_MIN[current.stage]) s = evolve(s, version, current);
  }
  return s;
}

export function evolve(s: PetState, version: Version, current: Digimon): PetState {
  const next = pickEvolution(s, current);
  if (!next) return s;
  const target = findDigimon(version, next);
  const reset = target?.stage === 'Adult' || target?.stage === 'Perfect';
  return log(
    {
      ...s,
      digimonId: next,
      stageMin: 0,
      // Counters reset at each stage on real V-Pets.
      careMistakes: reset ? 0 : s.careMistakes,
      training: reset ? 0 : s.training,
      overfeed: reset ? 0 : s.overfeed,
      hunger: s.hunger,
    },
    `Digivolution ! ${current.name} → ${target?.name ?? next}`,
  );
}

export function feedMeat(s: PetState): PetState {
  if (!s.alive) return s;
  if (s.hunger >= MAX_HEARTS) return log({ ...s, overfeed: s.overfeed + 1, weight: s.weight + 1 }, 'Il mange encore… suralimentation !');
  return log({ ...s, hunger: s.hunger + 1, weight: s.weight + 1 }, 'Miam ! Viande +1 ♥');
}

export function feedVitamin(s: PetState): PetState {
  if (!s.alive) return s;
  return log({ ...s, strength: Math.min(MAX_HEARTS, s.strength + 1), weight: s.weight + 2 }, 'Protéine ! Force +1');
}

/** Training: success depends on the player's timing score (0..1). */
export function train(s: PetState, score: number): PetState {
  if (!s.alive) return s;
  const ok = score >= 0.5;
  return log(
    { ...s, training: s.training + 1, weight: Math.max(1, s.weight - 1), strength: ok ? Math.min(MAX_HEARTS, s.strength + 1) : s.strength },
    ok ? 'Entraînement réussi ! Force +1' : 'Entraînement raté…',
  );
}

export function clean(s: PetState): PetState {
  return s.poop === 0 ? s : log({ ...s, poop: 0 }, 'Tout propre ✨');
}

/** Battle with a seeded random number (0..1) so it stays testable. */
export function battle(s: PetState, rnd: number): PetState {
  if (!s.alive) return s;
  const winChance = 0.35 + s.strength * 0.1 + Math.min(s.training, 30) * 0.005;
  const won = rnd < winChance;
  return log(
    { ...s, battles: s.battles + 1, wins: s.wins + (won ? 1 : 0), hunger: Math.max(0, s.hunger - 1) },
    won ? 'Victoire !' : 'Défaite…',
  );
}
