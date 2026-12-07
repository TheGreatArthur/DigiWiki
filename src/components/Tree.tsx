import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { Digimon, EvoLink, Version, VersionMeta } from '../data/types';
import { isInChart } from '../data/logic';
import { EmptyTile, Tile } from './Tile';

export type Col = 0 | 1 | 2;
export interface Focus { col: Col; idx: number }

interface Props {
  version: Version;
  meta: VersionMeta;
  base: Digimon;
  focus: Focus;
  onFocus: (f: Focus) => void;
  onPress: (f: Focus, pointer: string) => void;
}

const VISIBLE = 6;

export function Tree({ version, meta, base, focus, onFocus, onPress }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{ left: string; right: string }>({ left: '', right: '' });

  const draw = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const baseEl = el.querySelector('.tree__base .tile')?.getBoundingClientRect();
    if (!baseEl) return;
    const path = (side: 'left' | 'right') => {
      const col = el.querySelector(`.tree__col--${side} .tree__scroll`);
      if (!col) return '';
      const view = col.getBoundingClientRect();
      const tiles = [...col.querySelectorAll('.tile')].map((t) => t.getBoundingClientRect())
        .filter((r) => r.top + r.height / 2 >= view.top - 1 && r.top + r.height / 2 <= view.bottom + 1);
      if (!tiles.length) return '';
      const x = side === 'left' ? tiles[0].right - box.left + 10 : tiles[0].left - box.left - 10;
      const startX = side === 'left' ? baseEl.left - box.left : baseEl.right - box.left;
      const y0 = baseEl.top - box.top + baseEl.height / 2;
      const ys = tiles.map((r) => r.top - box.top + r.height / 2);
      const edge = side === 'left' ? x - 10 : x + 10;
      let d = `M${startX} ${y0}H${x}V${ys[ys.length - 1]}`;
      for (const y of ys) d += `M${x} ${y}H${edge}M${x - 4} ${y}H${x + 4}`;
      return d;
    };
    setLines({ left: path('left'), right: path('right') });
  }, []);

  useLayoutEffect(() => {
    draw();
    const ro = new ResizeObserver(draw);
    if (root.current) ro.observe(root.current);
    window.addEventListener('resize', draw);
    return () => { ro.disconnect(); window.removeEventListener('resize', draw); };
  }, [draw, base.id, version.id]);

  useLayoutEffect(() => {
    if (focus.col === 1) return;
    const side = focus.col === 0 ? 'left' : 'right';
    root.current?.querySelectorAll(`.tree__col--${side} .tile`)[focus.idx]?.scrollIntoView({ block: 'nearest' });
  }, [focus]);

  const column = (links: EvoLink[], col: Col, side: 'left' | 'right', title: string) => (
    <div className={`tree__col tree__col--${side}`}>
      <div className="tree__title">{title}</div>
      <Scroller onScroll={draw} count={links.length}>
        {links.map((l, i) => (
          <Tile key={l.id} name={l.name} sprite={l.sprite} attribute={l.attribute}
            external={!isInChart(l, version)} selected={focus.col === col && focus.idx === i}
            onHover={() => onFocus({ col, idx: i })} onPress={(p) => onPress({ col, idx: i }, p)} />
        ))}
        {Array.from({ length: Math.max(0, Math.min(VISIBLE, 3) - links.length) }, (_, i) => <EmptyTile key={`e${i}`} />)}
      </Scroller>
    </div>
  );

  return (
    <section className="tree" ref={root} aria-label="Digivolution tree">
      <svg className="tree__lines" aria-hidden>
        <path d={lines.left} className="line line--white" />
        <path d={lines.right} className="line line--teal" />
      </svg>
      {column(base.evolvesFrom, 0, 'left', 'De-Digivolution')}
      <div className="tree__base">
        <div className="tree__title tree__title--base"><b>Base Digimon</b><span>{base.name}</span></div>
        <Tile variant="base" name={base.name} sprite={base.sprite} sprite2={base.sprite2} attribute={base.attribute}
          background={meta.background} selected={focus.col === 1} onHover={() => onFocus({ col: 1, idx: 0 })}
          onPress={() => onFocus({ col: 1, idx: 0 })} />
      </div>
      {column(base.evolvesTo, 2, 'right', 'Digivolution')}
    </section>
  );
}

function Scroller({ children, onScroll, count }: { children: React.ReactNode; onScroll: () => void; count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ up: false, down: false });
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ up: el.scrollTop > 2, down: el.scrollTop + el.clientHeight < el.scrollHeight - 2 });
    onScroll();
  }, [onScroll]);
  useLayoutEffect(update, [update, count]);
  return (
    <div className="tree__viewport">
      {edge.up && <span className="tree__more tree__more--up">▲</span>}
      <div className="tree__scroll" ref={ref} onScroll={update}>{children}</div>
      {edge.down && <span className="tree__more tree__more--down">▼</span>}
    </div>
  );
}
