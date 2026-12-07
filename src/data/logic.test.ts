import { evolutionPath, roots, splitReq, statLayout } from './logic';
import type { Digimon, EvoLink, Version } from './types';

const link = (id: string, versionId = 'v'): EvoLink => ({ id, name: id, reqs: [], versionId, sprite: null, attribute: null });
const mon = (id: string, from: EvoLink[], to: EvoLink[], stats: Record<string, string> = {}): Digimon => ({
  id, name: id, stageLevel: '', stage: 'Child', attribute: null, sprite: null, sprite2: null, art: null, stats, evolvesFrom: from, evolvesTo: to,
});

// Two hatchlings (Xros/Monster Hunter style): b is only reachable from the second root.
const v: Version = {
  id: 'v',
  digimon: [
    mon('a', [], [link('x')]),
    mon('b', [link('ext', 'other')], [link('y')]),
    mon('x', [link('a')], []),
    mon('y', [link('b')], []),
  ],
};

describe('logic', () => {
  it('roots ignores off-chart parents', () => {
    expect(roots(v).map((d) => d.id)).toEqual(['a', 'b']);
  });

  it('B4: evolutionPath starts from the right hatchling', () => {
    expect(evolutionPath(v, 'y').map((d) => d.id)).toEqual(['b', 'y']);
    expect(evolutionPath(v, 'x').map((d) => d.id)).toEqual(['a', 'x']);
    expect(evolutionPath(v, 'nope')).toEqual([]);
  });

  it('splitReq moves battle conditions to the side', () => {
    expect(splitReq('0-3 Care Mistakes, 15+ Battles')).toEqual({ main: '0-3 Care Mistakes', side: '15+ Battles' });
    expect(splitReq('15+ Battles')).toEqual({ main: '15+ Battles', side: '' });
  });

  it('B15: bars are relative to the series maximum', () => {
    const { left, right } = statLayout(mon('a', [], [], { Power: '50', DP: '20' }), { id: 's', name: 's', maxPower: 100, maxDP: 40 });
    expect(left[0].bar?.ratio).toBe(0.5);
    expect(left[1].bar?.ratio).toBe(0.5);
    expect(left[2].value).toBe('—');
    expect(right.map((r) => r.label)).toEqual(['Heal Doses', 'Sleep Time', 'Hunger Loss', 'Strength Loss']);
  });
});
