import { useEffect, useRef } from 'react';
import { stagesOf } from '../data/logic';
import type { Version, VersionMeta } from '../data/types';
import { Tile } from './Tile';

interface Props {
  open: boolean;
  version: Version;
  meta: VersionMeta;
  current: string;
  onPick: (id: string) => void;
  onClose: () => void;
}

export function Roster({ open, version, meta, current, onPick, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.toggleAttribute('inert', !open); }, [open]);
  return (
    <div ref={ref} className={`roster${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <div className="roster__head">
        <span>Roster · {meta.name}</span>
        <button onClick={onClose}><kbd>R</kbd> Close</button>
      </div>
      <div className="roster__grid">
        {stagesOf(version).map((st) => (
          <div className="roster__stage" key={st}>
            <div className="roster__label">{st}</div>
            <div className="roster__tiles">
              {version.digimon.filter((d) => d.stage === st).map((d) => (
                <Tile key={d.id} variant="roster" name={d.name} sprite={d.sprite} attribute={d.attribute}
                  selected={d.id === current} onPress={() => onPick(d.id)} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
