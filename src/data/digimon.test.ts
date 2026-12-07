import { describe, expect, it } from 'vitest';
import { VERSIONS } from './digimon';

describe('dataset integrity', () => {
  for (const v of VERSIONS.filter((x) => x.status === 'tree')) {
    it(`${v.id}: every evolution points to an existing Digimon`, () => {
      const ids = new Set(v.digimon.map((d) => d.id));
      expect(ids.has(v.root!)).toBe(true);
      for (const d of v.digimon) for (const e of d.evolutions) expect(ids.has(e.to)).toBe(true);
    });
    it(`${v.id}: ids are unique`, () => {
      const ids = v.digimon.map((d) => d.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  }
});
