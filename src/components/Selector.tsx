import { SERIES, versionsOf } from '../data';
import type { VersionMeta } from '../data/types';

interface Props {
  current: VersionMeta;
  onVersion: (v: VersionMeta) => void;
  onStep: (dir: number) => void;
}

export function Selector({ current, onVersion, onStep }: Props) {
  const list = versionsOf(current.series);
  return (
    <div className="selector">
      <nav className="selector__series" aria-label="Series">
        {SERIES.map((s, i) => (
          <button key={s.id} className={s.id === current.series ? 'is-on' : ''} onClick={() => onVersion(versionsOf(s.id)[0])}>
            <kbd>{i + 1}</kbd>{s.name}
          </button>
        ))}
      </nav>
      <div className="selector__row">
        <button className="shoulder" onClick={() => onStep(-1)} aria-label="Previous version"><kbd>Q</kbd></button>
        <span className="selector__arrow" aria-hidden>◀</span>
        <div className="selector__list">
          {list.map((v) => (
            <button key={v.id} className={`portrait${v.id === current.id ? ' is-on' : ''}`} title={v.name}
              style={v.background ? { backgroundImage: `url(${v.background})` } : undefined} onClick={() => onVersion(v)}>
              <img src={v.egg ?? v.icon ?? ''} alt={v.name} />
            </button>
          ))}
        </div>
        <span className="selector__arrow" aria-hidden>▶</span>
        <button className="shoulder" onClick={() => onStep(1)} aria-label="Next version"><kbd>E</kbd></button>
      </div>
      <div className="selector__name">{current.name}</div>
    </div>
  );
}
