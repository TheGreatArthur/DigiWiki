import { useState } from 'react';
import { STAGES } from '../data/digimon';
import type { Conditions, Digimon, Version } from '../data/types';
import { Sprite } from './Sprite';

export function describe(c: Conditions): string[] {
  const out: string[] = [];
  const r = (label: string, v?: readonly [number, number]) => {
    if (!v) return;
    out.push(v[1] >= 99 ? `${label} ${v[0]}+` : `${label} ${v[0]}–${v[1]}`);
  };
  r('Erreurs de soin', c.careMistakes);
  r('Entraînement', c.training);
  r('Suralim.', c.overfeed);
  r('Sommeil dérangé', c.sleepDisturbances);
  if (c.battles !== undefined) out.push(`Combats ${c.battles}+`);
  if (c.winRatio !== undefined) out.push(`Victoires ${Math.round(c.winRatio * 100)}%+`);
  if (c.note && out.length === 0) out.push(c.note);
  return out;
}

export function EvoTree({ version }: { version: Version }) {
  const [selected, setSelected] = useState<Digimon | null>(version.digimon.find((d) => d.id === version.root) ?? null);
  const byId = new Map(version.digimon.map((d) => [d.id, d]));
  const sources = (id: string) => version.digimon.filter((d) => d.evolutions.some((e) => e.to === id));
  const stages = STAGES.filter((s) => version.digimon.some((d) => d.stage === s));

  return (
    <div className="tree-wrap">
      <div className="tree" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(120px, 1fr))` }}>
        {stages.map((stage) => (
          <div key={stage} className="tree-col">
            <div className="tree-col-title">{stage}</div>
            {version.digimon
              .filter((d) => d.stage === stage)
              .map((d) => {
                const active = selected?.id === d.id;
                const related = selected && (selected.evolutions.some((e) => e.to === d.id) || d.evolutions.some((e) => e.to === selected.id));
                return (
                  <button
                    key={d.id}
                    className={`mon-card ${active ? 'active' : ''} ${related ? 'related' : ''}`}
                    onClick={() => setSelected(d)}
                  >
                    <span className="lcd mini"><Sprite name={d.name} stage={d.stage} scale={3} /></span>
                    <span className="mon-name">{d.name}</span>
                    <span className={`attr attr-${d.attribute}`}>{d.attribute}</span>
                  </button>
                );
              })}
          </div>
        ))}
      </div>

      {selected && (
        <aside className="window detail">
          <div className="titlebar"><span>■ {selected.name}.dat</span><span className="tb-btns">_ □ ×</span></div>
          <div className="detail-body">
            <div className="detail-art">
              <div className="lcd big"><Sprite name={selected.name} stage={selected.stage} scale={8} /></div>
              <p className="tiny">sprite placeholder · artwork officiel à venir</p>
            </div>
            <div>
              <table className="stats">
                <tbody>
                  <tr><th>Stade</th><td>{selected.stage}</td></tr>
                  <tr><th>Attribut</th><td>{selected.attribute}</td></tr>
                  <tr><th>Vient de</th><td>{sources(selected.id).map((s) => s.name).join(', ') || '— (Digi-Œuf)'}</td></tr>
                </tbody>
              </table>
              <h4>▶ Évolutions</h4>
              {selected.evolutions.length === 0 && <p className="tiny">Forme finale (pour l'instant).</p>}
              <ul className="evo-list">
                {selected.evolutions.map((e) => (
                  <li key={e.to}>
                    <button className="link" onClick={() => setSelected(byId.get(e.to) ?? null)}>
                      {byId.get(e.to)?.name}
                    </button>
                    {e.fallback && <span className="tag">par défaut</span>}
                    <div className="conds">{describe(e.conditions).map((c) => <span key={c}>{c}</span>)}</div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
