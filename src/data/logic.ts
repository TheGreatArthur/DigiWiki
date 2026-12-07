import type { Digimon, EvoLink, Series, Version } from './types';

export const getDigimon = (v: Version, id: string | undefined) => v.digimon.find((d) => d.id === id);
export const isInChart = (l: EvoLink, v: Version) => l.versionId === v.id;

/** Hatchlings of a chart: Digimon nobody in the same chart evolves into. */
export function roots(v: Version): Digimon[] {
  const r = v.digimon.filter((d) => !d.evolvesFrom.some((l) => isInChart(l, v)));
  return r.length ? r : v.digimon.slice(0, 1);
}

/** Shortest in-chart path from any hatchling to `target`. */
export function evolutionPath(v: Version, target: string): Digimon[] {
  const prev = new Map<string, string | null>();
  const queue: string[] = [];
  for (const r of roots(v)) {
    prev.set(r.id, null);
    queue.push(r.id);
  }
  while (queue.length) {
    const id = queue.shift()!;
    if (id === target) break;
    for (const l of getDigimon(v, id)?.evolvesTo ?? []) {
      if (isInChart(l, v) && !prev.has(l.id)) {
        prev.set(l.id, id);
        queue.push(l.id);
      }
    }
  }
  const end = getDigimon(v, target);
  if (!end) return [];
  if (!prev.has(target)) return [end];
  const path: Digimon[] = [];
  for (let id: string | null | undefined = target; id; id = prev.get(id)) path.unshift(getDigimon(v, id)!);
  return path;
}

export function stagesOf(v: Version): string[] {
  return [...new Set(v.digimon.map((d) => d.stage))];
}

/** Battle conditions are shown on the right, like an SP cost. */
export function splitReq(req: string): { main: string; side: string } {
  const parts = req.split(/,\s*/);
  const side = parts.filter((p) => /Battles|Win Ratio/.test(p));
  const main = parts.filter((p) => !side.includes(p));
  if (!main.length) return { main: side.join(', '), side: '' };
  return { main: main.join(', '), side: side.join(', ') };
}

export interface StatRow {
  label: string;
  value: string;
  bar?: { ratio: number; tone: 'yellow' | 'white' };
}

const EXTRA = ['Condition Hearts', 'Heart Loss', 'Required DP', 'Evolution Time', 'Library Number', 'Encounter Time Group', 'Encounter Opponent Group'];

export function statLayout(d: Digimon, series: Series): { left: StatRow[]; right: StatRow[] } {
  const s = d.stats;
  const v = (k: string) => s[k] ?? '—';
  const ratio = (k: string, max: number) => (max > 0 && /^\d+$/.test(s[k] ?? '') ? Math.min(1, Number(s[k]) / max) : 0);
  const left: StatRow[] = [
    { label: 'Power', value: v('Power'), bar: { ratio: ratio('Power', series.maxPower), tone: 'yellow' } },
    { label: 'DP', value: v('DP'), bar: { ratio: ratio('DP', series.maxDP), tone: 'white' } },
    { label: 'Min Weight', value: v('Min Weight') },
  ];
  const right: StatRow[] = [
    { label: 'Heal Doses', value: v('Heal Doses') },
    { label: 'Sleep Time', value: v('Sleep Time') },
  ];
  if (s['Hunger / Strength Loss']) right.push({ label: 'Hunger / Strength Loss', value: s['Hunger / Strength Loss'] });
  else right.push({ label: 'Hunger Loss', value: v('Hunger Loss') }, { label: 'Strength Loss', value: v('Strength Loss') });
  for (const k of EXTRA) if (s[k]) right.push({ label: k, value: s[k] });
  return { left, right };
}
