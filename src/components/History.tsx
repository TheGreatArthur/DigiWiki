import type { Digimon } from '../data/types';

export function History({ path, onOpen }: { path: Digimon[]; onOpen: (id: string) => void }) {
  return (
    <div className="history">
      <div className="history__title">Digivolution History</div>
      <div className="history__row">
        {path.map((d, i) => (
          <span key={d.id} className="history__step">
            {i > 0 && <i>-</i>}
            <button className={i === path.length - 1 ? 'is-current' : ''} onClick={() => onOpen(d.id)} title={d.name}>
              <img src={d.sprite ?? ''} alt={d.name} />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
