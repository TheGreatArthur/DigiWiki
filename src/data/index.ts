import raw from './generated/dataset.json';
import type { Dataset, Digimon, Version } from './types';

export const DATA = raw as Dataset;

export const versionsOf = (seriesId: string) => DATA.versions.filter((v) => v.series === seriesId);
export const getVersion = (id: string | undefined) => DATA.versions.find((v) => v.id === id);
export const getDigimon = (v: Version, id: string | undefined) => v.digimon.find((d) => d.id === id);

/** Shortest evolution path from the first Digimon of the chart (the hatchling) to `target`. */
export function evolutionPath(v: Version, target: string): Digimon[] {
  const root = v.digimon[0];
  if (!root) return [];
  const prev = new Map<string, string | null>([[root.id, null]]);
  const queue = [root.id];
  while (queue.length) {
    const id = queue.shift()!;
    if (id === target) break;
    for (const e of getDigimon(v, id)?.evolvesTo ?? []) {
      if (e.inChart && !prev.has(e.id)) {
        prev.set(e.id, id);
        queue.push(e.id);
      }
    }
  }
  if (!prev.has(target)) return [getDigimon(v, target)].filter(Boolean) as Digimon[];
  const path: Digimon[] = [];
  for (let id: string | null | undefined = target; id; id = prev.get(id)) path.unshift(getDigimon(v, id)!);
  return path;
}

/** Stages in chart order, keeping the order of first appearance. */
export function stagesOf(v: Version): string[] {
  return [...new Set(v.digimon.map((d) => d.stage))];
}

/** "Stage III (Child)" style label. */
export const stageLabel = (d: Digimon) => (d.stageLevel ? `Stage ${d.stageLevel} · ${d.stage}` : d.stage);
