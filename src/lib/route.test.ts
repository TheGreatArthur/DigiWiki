import { VERSIONS } from '../data';
import { parseRoute } from './route';

const first = VERSIONS[0].id;

describe('parseRoute (B13)', () => {
  it('keeps a valid route', () => {
    expect(parseRoute(`#/db/${first}/agu`)).toEqual({ route: { page: 'db', versionId: first, digimonId: 'agu' }, canonical: `#/db/${first}/agu` });
    expect(parseRoute('#/pet').canonical).toBe('#/pet');
  });

  it('normalises unknown or empty hashes', () => {
    expect(parseRoute('').canonical).toBe(`#/db/${first}`);
    expect(parseRoute('#/db/nope/agu').canonical).toBe(`#/db/${first}`);
    expect(parseRoute('#/whatever').canonical).toBe(`#/db/${first}`);
  });
});
