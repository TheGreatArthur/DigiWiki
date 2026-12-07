import type { Attribute, Digimon, Evolution, Series, Stage, Version } from './types';

export const SERIES: Series[] = [
  { id: 'original', name: 'Digital Monster COLOR', blurb: 'Les 5 versions originales de 1997, revisitées en couleur.' },
  { id: 'pendulum', name: 'Pendulum COLOR', blurb: 'Les 6 versions Pendulum : Nature Spirits, Deep Savers, Nightmare Soldiers…' },
  { id: 'x', name: 'Digimon X COLOR', blurb: "L'ère X-Antibody : nouveaux Digimon et évolutions X." },
  { id: 'special', name: 'Spéciaux / Event', blurb: 'Éditions limitées, anniversaires et collaborations.' },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

type Spec = [name: string, attribute: Attribute];

/**
 * The five original versions share the same tree *shape*
 * (1 Baby I → 1 Baby II → 2 Child → 7 Adult → 3 Perfect),
 * so they are generated from a template.
 * NOTE: conditions are approximate (entered from memory) — `verified: false`.
 */
function originalTree(
  babyI: Spec,
  babyII: Spec,
  children: [Spec, Spec],
  adults: [Spec, Spec, Spec, Spec, Spec, Spec, Spec],
  perfects: [Spec, Spec, Spec],
): Digimon[] {
  const mk = (s: Spec, stage: Stage, evolutions: Evolution[] = []): Digimon => ({
    id: slug(s[0]),
    name: s[0],
    stage,
    attribute: s[1],
    evolutions,
  });
  const [A1, A2, A3, A4, A5, A6, A7] = adults.map((a) => slug(a[0]));
  const [P1, P2, P3] = perfects.map((p) => slug(p[0]));
  const toPerfect = (to: string): Evolution[] => [
    { to, conditions: { battles: 15, winRatio: 0.8, note: 'Combats : 15+ et 80 %+ de victoires' } },
  ];
  return [
    mk(babyI, 'Baby I', [{ to: slug(babyII[0]), conditions: { note: 'Automatique après ~10 min' } }]),
    mk(babyII, 'Baby II', [
      { to: slug(children[0][0]), conditions: { careMistakes: [0, 2] } },
      { to: slug(children[1][0]), conditions: { careMistakes: [3, 99] }, fallback: true },
    ]),
    mk(children[0], 'Child', [
      { to: A1, conditions: { careMistakes: [0, 3], training: [32, 999] } },
      { to: A2, conditions: { careMistakes: [0, 3], training: [0, 31] } },
      { to: A3, conditions: { careMistakes: [4, 99], training: [5, 15], overfeed: [3, 99] } },
      { to: A4, conditions: { careMistakes: [4, 99], training: [16, 999], overfeed: [0, 2] } },
      { to: A7, conditions: { note: 'Si aucune autre condition' }, fallback: true },
    ]),
    mk(children[1], 'Child', [
      { to: A2, conditions: { careMistakes: [0, 3], training: [48, 999] } },
      { to: A4, conditions: { careMistakes: [0, 3], training: [0, 47] } },
      { to: A5, conditions: { careMistakes: [4, 99], training: [8, 31], overfeed: [0, 3] } },
      { to: A6, conditions: { careMistakes: [4, 99], training: [0, 7], overfeed: [4, 99] } },
      { to: A7, conditions: { note: 'Si aucune autre condition' }, fallback: true },
    ]),
    mk(adults[0], 'Adult', toPerfect(P1)),
    mk(adults[1], 'Adult', toPerfect(P1)),
    mk(adults[2], 'Adult', toPerfect(P2)),
    mk(adults[3], 'Adult', toPerfect(P2)),
    mk(adults[4], 'Adult', toPerfect(P1)),
    mk(adults[5], 'Adult', toPerfect(P2)),
    mk(adults[6], 'Adult', toPerfect(P3)),
    ...perfects.map((p) => mk(p, 'Perfect')),
  ];
}

const original: Version[] = [
  {
    id: 'dmc-v1', series: 'original', name: 'Ver. 1', subtitle: 'Botamon', colour: '#e8e8e8', root: 'botamon',
    verified: false, status: 'tree',
    digimon: originalTree(['Botamon', '—'], ['Koromon', '—'], [['Agumon', 'Vaccine'], ['Betamon', 'Virus']],
      [['Greymon', 'Vaccine'], ['Devimon', 'Virus'], ['Tyranomon', 'Data'], ['Meramon', 'Data'],
        ['Airdramon', 'Vaccine'], ['Seadramon', 'Data'], ['Numemon', 'Virus']],
      [['Metal Greymon', 'Virus'], ['Mamemon', 'Data'], ['Monzaemon', 'Vaccine']]),
  },
  {
    id: 'dmc-v2', series: 'original', name: 'Ver. 2', subtitle: 'Punimon', colour: '#3a3a3a', root: 'punimon',
    verified: false, status: 'tree',
    digimon: originalTree(['Punimon', '—'], ['Tsunomon', '—'], [['Gabumon', 'Data'], ['Elecmon', 'Data']],
      [['Kabuterimon', 'Vaccine'], ['Garurumon', 'Vaccine'], ['Angemon', 'Vaccine'], ['Yukidarumon', 'Vaccine'],
        ['Birdramon', 'Vaccine'], ['Whamon', 'Vaccine'], ['Vegimon', 'Virus']],
      [['Skull Greymon', 'Virus'], ['Metal Mamemon', 'Data'], ['Vademon', 'Virus']]),
  },
  {
    id: 'dmc-v3', series: 'original', name: 'Ver. 3', subtitle: 'Poyomon', colour: '#d8c27a', root: 'poyomon',
    verified: false, status: 'tree',
    digimon: originalTree(['Poyomon', '—'], ['Tokomon', '—'], [['Patamon', 'Data'], ['Kunemon', 'Virus']],
      [['Unimon', 'Vaccine'], ['Centalmon', 'Data'], ['Ogremon', 'Virus'], ['Bakemon', 'Virus'],
        ['Shellmon', 'Data'], ['Drimogemon', 'Data'], ['Sukamon', 'Virus']],
      [['Andromon', 'Vaccine'], ['Giromon', 'Vaccine'], ['Etemon', 'Virus']]),
  },
  {
    id: 'dmc-v4', series: 'original', name: 'Ver. 4', subtitle: 'Yuramon', colour: '#5fa8d3', root: 'yuramon',
    verified: false, status: 'tree',
    digimon: originalTree(['Yuramon', '—'], ['Tanemon', '—'], [['Piyomon', 'Vaccine'], ['Palmon', 'Data']],
      [['Monochromon', 'Data'], ['Leomon', 'Vaccine'], ['Coelamon', 'Data'], ['Kuwagamon', 'Virus'],
        ['Kokatorimon', 'Data'], ['Mojyamon', 'Vaccine'], ['Nanimon', 'Virus']],
      [['Megadramon', 'Virus'], ['Piccolomon', 'Data'], ['Digitamamon', 'Data']]),
  },
  {
    id: 'dmc-v5', series: 'original', name: 'Ver. 5', subtitle: 'Zurumon', colour: '#c94a4a', root: 'zurumon',
    verified: false, status: 'tree',
    digimon: originalTree(['Zurumon', '—'], ['Pagumon', '—'], [['Gazimon', 'Virus'], ['Gizamon', 'Virus']],
      [['Dark Tyranomon', 'Virus'], ['Cyclomon', 'Virus'], ['Devidramon', 'Virus'], ['Tuskmon', 'Virus'],
        ['Flymon', 'Virus'], ['Deltamon', 'Virus'], ['Raremon', 'Virus']],
      [['Metal Tyranomon', 'Virus'], ['Nanomon', 'Virus'], ['Extyranomon', 'Virus']]),
  },
];

const roster = (names: string[], stage: Stage = 'Child'): Digimon[] =>
  names.map((name) => ({ id: slug(name), name, stage, attribute: '—', evolutions: [] }));

const pendulum: Version[] = [
  ['pen-ns', 'Nature Spirits', '#7cc36b', ['Leafmon', 'Minomon', 'Agumon', 'Gabumon', 'Leomon', 'Garurumon']],
  ['pen-ds', 'Deep Savers', '#3f7fd8', ['Pichimon', 'Pukamon', 'Gomamon', 'Betamon', 'Seadramon', 'Whamon']],
  ['pen-nso', 'Nightmare Soldiers', '#7d4bb3', ['Pabumon', 'Motimon', 'Tsukaimon', 'Candlemon', 'Bakemon', 'Devimon']],
  ['pen-wg', 'Wind Guardians', '#f2c94c', ['Pururumon', 'Pukamon', 'Patamon', 'Piyomon', 'Unimon', 'Garudamon']],
  ['pen-me', 'Metal Empire', '#9aa4ad', ['Choromon', 'Caprimon', 'Hagurumon', 'Toy Agumon', 'Guardromon', 'Andromon']],
  ['pen-vb', 'Virus Busters', '#ffffff', ['Nyokimon', 'Yokomon', 'Biyomon', 'Patamon', 'Angemon', 'Holy Angemon']],
].map(([id, name, colour, names]) => ({
  id: id as string, series: 'pendulum' as const, name: name as string, colour: colour as string,
  verified: false, status: 'roster' as const, digimon: roster(names as string[]),
}));

const x: Version[] = [1, 2, 3].map((n) => ({
  id: `dmx-v${n}`, series: 'x' as const, name: `Ver. ${n}`, colour: ['#d0d0d0', '#222', '#3a8ee6'][n - 1],
  verified: false, status: 'planned' as const, digimon: [],
}));

const special: Version[] = [
  { id: 'sp-25th', series: 'special', name: '25th Anniversary', colour: '#d4af37', verified: false, status: 'planned', digimon: [] },
  { id: 'sp-event', series: 'special', name: 'Event / Limited', colour: '#ff5fa2', verified: false, status: 'planned', digimon: [] },
];

export const VERSIONS: Version[] = [...original, ...pendulum, ...x, ...special];

export const getVersion = (id: string) => VERSIONS.find((v) => v.id === id);

export const findDigimon = (version: Version, id: string) => version.digimon.find((d) => d.id === id);

export const STAGES: Stage[] = ['Baby I', 'Baby II', 'Child', 'Adult', 'Perfect', 'Ultimate'];
