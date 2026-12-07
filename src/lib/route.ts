import { VERSIONS, versionMeta } from '../data';

export interface Route {
  page: 'db' | 'pet';
  versionId: string;
  digimonId?: string;
}

/** Parses the hash and returns the canonical route; `canonical` differs from the input when it was invalid. */
export function parseRoute(hash: string): { route: Route; canonical: string } {
  const [page, a, b] = hash.replace(/^#\/?/, '').split('/');
  if (page === 'pet') return { route: { page: 'pet', versionId: VERSIONS[0].id }, canonical: '#/pet' };
  const meta = versionMeta(a) ?? VERSIONS[0];
  const digimonId = meta.id === a ? b || undefined : undefined;
  return {
    route: { page: 'db', versionId: meta.id, digimonId },
    canonical: `#/db/${meta.id}${digimonId ? `/${digimonId}` : ''}`,
  };
}
