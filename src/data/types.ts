export interface EvoLink {
  id: string;
  name: string;
  /** Each entry is one alternative set of requirements. */
  reqs: string[];
  versionId: string;
  sprite: string | null;
  attribute: string | null;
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

export interface VersionMeta {
  id: string;
  series: string;
  name: string;
  egg: string | null;
  background: string | null;
  icon: string | null;
  count: number;
}

export interface Version {
  id: string;
  digimon: Digimon[];
}

export interface Series {
  id: string;
  name: string;
  maxPower: number;
  maxDP: number;
}
