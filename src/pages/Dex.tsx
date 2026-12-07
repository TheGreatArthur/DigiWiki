import { SERIES, VERSIONS, getVersion } from '../data/digimon';
import type { SeriesId } from '../data/types';
import { EvoTree } from '../components/EvoTree';
import { Sprite } from '../components/Sprite';

export function Dex({ params, go }: { params: string[]; go: (r: string) => void }) {
  const seriesId = (params[0] as SeriesId) || 'original';
  const series = SERIES.find((s) => s.id === seriesId) ?? SERIES[0];
  const versions = VERSIONS.filter((v) => v.series === series.id);
  const version = getVersion(params[1] ?? '') ?? versions[0];

  return (
    <>
      <nav className="tabs">
        {SERIES.map((s) => (
          <button key={s.id} className={`tab ${s.id === series.id ? 'on' : ''}`} onClick={() => go(`dex/${s.id}`)}>
            {s.name}
          </button>
        ))}
      </nav>
      <section className="window">
        <div className="titlebar"><span>■ {series.name}</span><span className="tb-btns">_ □ ×</span></div>
        <div className="versions">
          {versions.map((v) => (
            <button
              key={v.id}
              className={`device-chip ${v.id === version?.id ? 'on' : ''}`}
              onClick={() => go(`dex/${series.id}/${v.id}`)}
              style={{ ['--shell' as string]: v.colour }}
            >
              <span className="egg" />
              <span>{v.name}</span>
              {v.subtitle && <span className="tiny">{v.subtitle}</span>}
            </button>
          ))}
        </div>

        {version && (
          <div className="version-body">
            {!version.verified && (
              <div className="warn">⚠ DATA BETA — conditions saisies de mémoire, en cours de vérification.</div>
            )}
            {version.status === 'tree' && <EvoTree key={version.id} version={version} />}
            {version.status === 'roster' && (
              <>
                <p className="tiny">Arbre complet à venir. Roster partiel :</p>
                <div className="roster">
                  {version.digimon.map((d) => (
                    <div key={d.id} className="mon-card">
                      <span className="lcd mini"><Sprite name={d.name} stage={d.stage} scale={3} /></span>
                      <span className="mon-name">{d.name}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
            {version.status === 'planned' && (
              <div className="construction">
                <span className="stripes" /> UNDER CONSTRUCTION <span className="stripes" />
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
