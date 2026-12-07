export type Stage = 'Baby I' | 'Baby II' | 'Child' | 'Adult' | 'Perfect' | 'Ultimate';
export type Attribute = 'Vaccine' | 'Data' | 'Virus' | 'Free' | '—';
export type Range = readonly [min: number, max: number];

/** Conditions required for an evolution. Every defined field must be satisfied. */
export interface Conditions {
  careMistakes?: Range;
  training?: Range;
  overfeed?: Range;
  sleepDisturbances?: Range;
  battles?: number;
  winRatio?: number; // 0..1
  note?: string;
}

export interface Evolution {
  to: string; // Digimon id
  conditions: Conditions;
  /** Fallback evolution, taken when no other branch matches. */
  fallback?: boolean;
}

export interface Digimon {
  id: string;
  name: string;
  stage: Stage;
  attribute: Attribute;
  evolutions: Evolution[];
}

export type SeriesId = 'original' | 'pendulum' | 'x' | 'special';

export interface Version {
  id: string;
  series: SeriesId;
  name: string;
  subtitle?: string;
  colour: string; // shell colour used in the UI
  /** Root Digimon (the egg hatches into it). */
  root?: string;
  digimon: Digimon[];
  /** false = data entered from memory, still needs to be checked against a reference. */
  verified: boolean;
  status: 'tree' | 'roster' | 'planned';
}

export interface Series {
  id: SeriesId;
  name: string;
  blurb: string;
}
