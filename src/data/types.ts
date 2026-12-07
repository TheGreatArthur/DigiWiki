export interface EvoLink {
  id: string;
  name: string;
  /** Each entry is one alternative set of requirements ("choose one"). */
  reqs: string[];
  /** false when the target lives on another device/version (Jogress, DigiXros…). */
  inChart: boolean;
}

export interface Digimon {
  id: string;
  name: string;
  stageLevel: string;
  stage: string;
  attribute: string | null;
  sprite: string | null;
  sprite2: string | null;
  art: string | null;
  stats: Record<string, string>;
  evolvesFrom: EvoLink[];
  evolvesTo: EvoLink[];
}

export interface Version {
  id: string;
  series: string;
  name: string;
  egg: string | null;
  background: string | null;
  roster: string[];
  digimon: Digimon[];
}

export interface Series {
  id: string;
  name: string;
}

export interface Dataset {
  series: Series[];
  versions: Version[];
}
