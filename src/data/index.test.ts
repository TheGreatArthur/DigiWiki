import { describe, expect, it } from 'vitest';
import { DATA, evolutionPath, getDigimon, getVersion, stagesOf } from './index';

describe('dataset', () => {
  it('covers the four Color families', () => {
    expect(DATA.series.map((s) => s.id)).toEqual(['original', 'pendulum', 'xros', 'special']);
    expect(DATA.versions.filter((v) => v.series === 'original')).toHaveLength(5);
    expect(DATA.versions.filter((v) => v.series === 'pendulum')).toHaveLength(10);
  });

  it('has unique Digimon ids inside every version', () => {
    for (const v of DATA.versions) {
      const ids = v.digimon.map((d) => d.id);
      expect(new Set(ids).size, v.id).toBe(ids.length);
    }
  });

  it('flags every in-chart link correctly', () => {
    for (const v of DATA.versions)
      for (const d of v.digimon)
        for (const e of [...d.evolvesTo, ...d.evolvesFrom])
          expect(!!getDigimon(v, e.id), `${v.id}:${d.id}->${e.id}`).toBe(e.inChart);
  });

  it('every Digimon has a sprite and an artwork', () => {
    for (const v of DATA.versions) for (const d of v.digimon) expect(d.sprite && d.art, `${v.id}:${d.id}`).toBeTruthy();
  });

  it('keeps the Humulos requirements for Ver.1 Agumon', () => {
    const agu = getDigimon(getVersion('dmc-c1')!, 'agu')!;
    expect(agu.evolvesTo.find((e) => e.id === 'grey')!.reqs).toEqual(['0-3 Care Mistakes, 32+ Training']);
    expect(agu.evolvesTo.find((e) => e.id === 'nume')!.reqs.length).toBeGreaterThan(1);
  });
});

describe('evolutionPath', () => {
  it('walks from the hatchling to the target', () => {
    const v = getVersion('dmc-c1')!;
    expect(evolutionPath(v, 'grey').map((d) => d.id)).toEqual(['bota', 'koro', 'agu', 'grey']);
  });
  it('lists stages in chart order', () => {
    expect(stagesOf(getVersion('dmc-c1')!).slice(0, 3)).toEqual(['Baby I', 'Baby II', 'Child']);
  });
});
