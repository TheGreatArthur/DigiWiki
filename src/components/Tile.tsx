import { useRef, type PointerEvent } from 'react';

interface Props {
  name: string;
  sprite: string | null;
  sprite2?: string | null;
  attribute?: string | null;
  background?: string | null;
  external?: boolean;
  selected?: boolean;
  variant?: 'tree' | 'base' | 'roster';
  onHover?: () => void;
  onPress?: (pointerType: string) => void;
}

export function Tile({ name, sprite, sprite2, attribute, background, external, selected, variant = 'tree', onHover, onPress }: Props) {
  const pointer = useRef('mouse');
  return (
    <button
      type="button"
      className={`tile tile--${variant}${selected ? ' is-selected' : ''}`}
      style={background ? { backgroundImage: `url(${background})` } : undefined}
      aria-label={name}
      aria-pressed={selected}
      title={name}
      onPointerEnter={(e: PointerEvent) => e.pointerType === 'mouse' && onHover?.()}
      onPointerDown={(e: PointerEvent) => { pointer.current = e.pointerType; }}
      onClick={(e) => onPress?.(e.detail === 0 ? 'keyboard' : pointer.current)}
    >
      {sprite ? (
        <span className="tile__sprite">
          <img src={sprite} alt="" draggable={false} />
          {sprite2 && <img src={sprite2} alt="" className="tile__f2" draggable={false} />}
        </span>
      ) : (
        <span className="tile__unknown" />
      )}
      {external && <span className="tile__ext" title="Other device">↗</span>}
      {attribute && <span className={`attr attr--${attribute}`} title={attribute} />}
    </button>
  );
}

export const EmptyTile = () => <span className="tile tile--tree tile--empty" aria-hidden />;
