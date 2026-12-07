import type { Digimon } from '../data/types';

interface Props {
  mon?: Digimon;
  name?: string;
  background: string | null;
  active?: boolean;
  focused?: boolean;
  external?: boolean;
  size?: 'sm' | 'md';
  onClick?: () => void;
  onFocus?: () => void;
}

/** Square sprite tile with the version's LCD background. */
export function MonCard({ mon, name, background, active, focused, external, size = 'md', onClick, onFocus }: Props) {
  const label = mon?.name ?? name ?? '';
  return (
    <button
      className={`tile tile-${size}${active ? ' is-active' : ''}${focused ? ' is-focused' : ''}${external ? ' is-external' : ''}`}
      style={background ? { backgroundImage: `url(${background})` } : undefined}
      onClick={onClick}
      onMouseEnter={onFocus}
      onFocus={onFocus}
      title={label}
      aria-label={label}
    >
      {mon?.sprite ? (
        <span className="tile-sprite">
          <img src={mon.sprite} alt="" className="f1" />
          {mon.sprite2 && <img src={mon.sprite2} alt="" className="f2" />}
        </span>
      ) : (
        <span className="tile-unknown">?</span>
      )}
      {mon?.attribute && <span className={`tile-attr attr-${mon.attribute}`} />}
    </button>
  );
}
