import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SERIES, VERSIONS } from './index';
import type { Version } from './types';

const dir = join(__dirname, '../../public/data');
const all: Version[] = readdirSync(dir).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
const byId = new Map(all.map((v) => [v.id, v]));
const links = all.flatMap((v) => v.digimon.flatMap((d) => [...d.evolvesFrom, ...d.evolvesTo].map((l) => ({ v, d, l }))));

describe('dataset', () => {
  it('has one file per indexed version', () => {
    expect(all.length).toBe(VERSIONS.length);
    for (const m of VERSIONS) expect(byId.get(m.id)?.digimon.length).toBe(m.count);
  });

  it('B1: every link resolves to a version that holds its target', () => {
    for (const { l } of links) expect(byId.get(l.versionId)?.digimon.some((d) => d.id === l.id), l.id).toBe(true);
  });

  it('B1: an off-chart link prefers the version named in its requirements', () => {
    for (const { v, l } of links) {
      if (byId.get(v.id)!.digimon.some((d) => d.id === l.id)) continue;
      const text = l.reqs.join(' ').toLowerCase();
      const named = VERSIONS.filter((m) => text.includes(m.name.toLowerCase()) && byId.get(m.id)!.digimon.some((d) => d.id === l.id));
      if (named.length) expect(named.map((m) => m.id)).toContain(l.versionId);
    }
  });

  it('B3: no duplicate link targets in a list', () => {
    for (const v of all) for (const d of v.digimon) for (const list of [d.evolvesFrom, d.evolvesTo]) {
      expect(new Set(list.map((l) => l.id)).size).toBe(list.length);
    }
  });

  it('B5: no placeholder stage', () => {
    for (const v of all) for (const d of v.digimon) expect(d.stage).not.toBe('Digimon');
  });

  it('B6: no FAQ references in requirements', () => {
    for (const { l } of links) for (const r of l.reqs) expect(r).not.toMatch(/See FAQ/i);
  });

  it('B11: sleep times use 24h format', () => {
    for (const v of all) for (const d of v.digimon) {
      const t = d.stats['Sleep Time'];
      if (t) expect(t).toMatch(/^\d{2}:\d{2}$/);
    }
  });

  it('B15: each series has its own stat maxima', () => {
    for (const s of SERIES.filter((x) => x.id !== 'xros')) expect(s.maxPower).toBeGreaterThan(0);
  });

  it('B16: every version has a selector image even without an egg asset', () => {
    for (const m of VERSIONS) expect(m.egg ?? m.icon).toBeTruthy();
  });
});
