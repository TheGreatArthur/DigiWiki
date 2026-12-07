import index from './index.json';
import type { Series, Version, VersionMeta } from './types';

export const SERIES: Series[] = index.series;
export const VERSIONS: VersionMeta[] = index.versions;

export const versionsOf = (seriesId: string) => VERSIONS.filter((v) => v.series === seriesId);
export const versionMeta = (id: string | undefined) => VERSIONS.find((v) => v.id === id);
export const seriesOf = (v: VersionMeta) => SERIES.find((s) => s.id === v.series)!;

const cache = new Map<string, Promise<Version>>();

export function loadVersion(id: string): Promise<Version> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(`/data/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(`${id}: ${r.status}`);
      return r.json() as Promise<Version>;
    });
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}
