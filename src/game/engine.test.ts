import { describe, expect, it } from 'vitest';
import { getVersion } from '../data/digimon';
import { battle, clean, feedMeat, newPet, pickEvolution, tick, train, type PetState } from './engine';

const v1 = getVersion('dmc-v1')!;
const find = (id: string) => v1.digimon.find((d) => d.id === id)!;

describe('engine', () => {
  it('hatches into the version root', () => {
    expect(newPet(v1).digimonId).toBe('botamon');
  });

  it('evolves Baby I into Baby II after its stage duration', () => {
    const s = tick(newPet(v1), v1, 1);
    expect(s.digimonId).toBe('koromon');
  });

  it('picks the good-care child with few care mistakes', () => {
    const s: PetState = { ...newPet(v1), careMistakes: 0 };
    expect(pickEvolution(s, find('koromon'))).toBe('agumon');
    expect(pickEvolution({ ...s, careMistakes: 5 }, find('koromon'))).toBe('betamon');
  });

  it('uses training and overfeed for adult branches, with a fallback', () => {
    const base = newPet(v1);
    expect(pickEvolution({ ...base, careMistakes: 1, training: 40 }, find('agumon'))).toBe('greymon');
    expect(pickEvolution({ ...base, careMistakes: 6, training: 10, overfeed: 4 }, find('agumon'))).toBe('tyranomon');
    expect(pickEvolution({ ...base, careMistakes: 6, training: 0, overfeed: 0 }, find('agumon'))).toBe('numemon');
  });

  it('only reaches Perfect with a good battle record', () => {
    const base = newPet(v1);
    expect(pickEvolution({ ...base, battles: 15, wins: 12 }, find('greymon'))).toBe('metal-greymon');
    expect(pickEvolution({ ...base, battles: 15, wins: 5 }, find('greymon'))).toBeNull();
  });

  it('counts an ignored call as a care mistake', () => {
    let s = tick(newPet(v1), v1, 1); // Koromon, hunger 0 → calling
    s = tick(s, v1, 10);
    expect(s.careMistakes).toBeGreaterThanOrEqual(1);
  });

  it('feeding a full Digimon counts as overfeed', () => {
    let s = newPet(v1);
    for (let i = 0; i < 5; i++) s = feedMeat(s);
    expect(s.hunger).toBe(4);
    expect(s.overfeed).toBe(1);
  });

  it('training, cleaning and battles update counters', () => {
    let s = { ...newPet(v1), poop: 3 };
    s = train(s, 0.9);
    expect(s.training).toBe(1);
    expect(s.strength).toBe(1);
    expect(clean(s).poop).toBe(0);
    const won = battle({ ...s, strength: 4 }, 0.01);
    expect(won.wins).toBe(1);
    expect(battle(s, 0.99).wins).toBe(0);
  });
});
