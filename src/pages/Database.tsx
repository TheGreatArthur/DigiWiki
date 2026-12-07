import { useEffect, useMemo, useState } from 'react';
import { DATA, evolutionPath, getDigimon, getVersion, stagesOf, versionsOf } from '../data';
import type { Digimon, EvoLink, Version } from '../data/types';
import { MonCard } from '../components/MonCard';
import { Key } from '../components/Keycap';

type Col = 0 | 1 | 2;
interface Props {
  versionId?: string;
  digimonId?: string;
  go: (path: string) => void;
}

const STAT_ORDER = ['Power', 'Min Weight', 'Energy (DP)', 'Energy', 'Heal Doses', 'Sleep Time', 'Hunger Loss', 'Strength Loss', 'HP', 'Library Number'];
const MAX_POWER = Math.max(...DATA.versions.flatMap((v) => v.digimon.map((d) => Number(d.stats.Power) || 0)));

/** Find a Digimon that lives on another chart (Jogress, cross-version evolutions). */
function locate(id: string, prefer: Version): [Version, Digimon] | null {
  const pool = [...versionsOf(prefer.series), ...DATA.versions];
  for (const v of pool) {
    const d = getDigimon(v, id);
    if (d) return [v, d];
  }
  return null;
}

export function Database({ versionId, digimonId, go }: Props) {
  const version = getVersion(versionId) ?? DATA.versions[0];
  const base = getDigimon(version, digimonId) ?? version.digimon[0];
  const siblings = versionsOf(version.series);
  const [focus, setFocus] = useState<{ col: Col; idx: number }>({ col: 1, idx: 0 });
  const [trail, setTrail] = useState<string[]>([]);

  useEffect(() => setFocus({ col: 1, idx: 0 }), [version.id, base.id]);

  const cols: [EvoLink[], EvoLink[]] = [base.evolvesFrom, base.evolvesTo];
  const focusedLink = focus.col === 1 ? null : cols[focus.col === 0 ? 0 : 1][focus.idx];
  const focusedMon = focusedLink ? (getDigimon(version, focusedLink.id) ?? locate(focusedLink.id, version)?.[1]) : base;
  const shown = focusedMon ?? base;
  const path = useMemo(() => evolutionPath(version, base.id), [version, base.id]);

  const open = (v: Version, id: string, remember = true) => {
    if (remember) setTrail((t) => [...t.slice(-30), `${version.id}/${base.id}`]);
    go(`db/${v.id}/${id}`);
  };
  const openLink = (l: EvoLink) => {
    if (l.inChart) return open(version, l.id);
    const hit = locate(l.id, version);
    if (hit) open(hit[0], hit[1].id);
  };
  const switchVersion = (dir: number) => {
    const i = siblings.findIndex((v) => v.id === version.id);
    const next = siblings[(i + dir + siblings.length) % siblings.length];
    open(next, next.digimon[0].id, false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const len = (c: Col) => (c === 1 ? 1 : cols[c === 0 ? 0 : 1].length);
      const k = e.key;
      if (k === 'q' || k === 'Q') switchVersion(-1);
      else if (k === 'e' || k === 'E') switchVersion(1);
      else if (k === 'ArrowLeft' || k === 'ArrowRight') {
        const d = k === 'ArrowLeft' ? -1 : 1;
        let c = (focus.col + d) as Col;
        while (c >= 0 && c <= 2 && len(c) === 0) c = (c + d) as Col;
        if (c >= 0 && c <= 2) setFocus({ col: c, idx: Math.min(focus.idx, len(c) - 1) });
      } else if (k === 'ArrowUp' || k === 'ArrowDown') {
        const n = len(focus.col);
        if (n) setFocus({ col: focus.col, idx: (focus.idx + (k === 'ArrowUp' ? -1 : 1) + n) % n });
      } else if (k === 'Enter' && focusedLink) openLink(focusedLink);
      else if (k === 'Escape' || k === 'Backspace') {
        const last = trail[trail.length - 1];
        if (last) {
          setTrail((t) => t.slice(0, -1));
          go(`db/${last}`);
        }
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const band =
    focus.col === 1 ? 'Base Digimon' : focus.col === 0 ? 'De-Digivolution' : 'Digivolution';
  const stats = STAT_ORDER.filter((k) => shown.stats[k]).map((k) => [k === 'Energy (DP)' ? 'DP' : k, shown.stats[k]]);
  const power = Number(shown.stats.Power) || 0;

  return (
    <div className="db">
      <header className="db-head">
        <h1 className="screen-title"><span>D</span>atabase</h1>
        <nav className="series-tabs">
          {DATA.series.map((s) => (
            <button
              key={s.id}
              className={s.id === version.series ? 'on' : ''}
              onClick={() => { const v = versionsOf(s.id)[0]; open(v, v.digimon[0].id, false); }}
            >
              {s.name}
            </button>
          ))}
        </nav>
        <div className="version-switch">
          <button className="shoulder" onClick={() => switchVersion(-1)} aria-label="Previous version">Q</button>
          <div className="version-list">
            {siblings.map((v) => (
              <button
                key={v.id}
                className={`version-chip${v.id === version.id ? ' on' : ''}`}
                onClick={() => open(v, v.digimon[0].id, false)}
                title={v.name}
              >
                <span className="version-thumb" style={v.background ? { backgroundImage: `url(${v.background})` } : undefined}>
                  <img src={v.egg ?? v.digimon[0]?.sprite ?? ''} alt="" />
                </span>
                <span className="version-name">{v.name}</span>
              </button>
            ))}
          </div>
          <button className="shoulder" onClick={() => switchVersion(1)} aria-label="Next version">E</button>
        </div>
      </header>

      <section className="roster">
        {stagesOf(version).map((st) => (
          <div className="roster-group" key={st}>
            <div className="roster-label">{st}</div>
            <div className="roster-row">
              {version.digimon.filter((d) => d.stage === st).map((d) => (
                <MonCard key={d.id} mon={d} size="sm" background={version.background} active={d.id === base.id} onClick={() => open(version, d.id)} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <div className="db-main">
        <section className="navigator">
          <div className="nav-col">
            <div className="nav-col-title">De-Digivolution</div>
            <LinkColumn links={base.evolvesFrom} version={version} focusIdx={focus.col === 0 ? focus.idx : -1}
              onFocus={(i) => setFocus({ col: 0, idx: i })} onOpen={openLink} side="left" />
          </div>
          <div className="nav-col nav-base">
            <div className="nav-col-title accent">Base Digimon<small>{base.name}</small></div>
            <MonCard mon={base} background={version.background} active focused={focus.col === 1} onFocus={() => setFocus({ col: 1, idx: 0 })} />
          </div>
          <div className="nav-col">
            <div className="nav-col-title teal">Digivolution</div>
            <LinkColumn links={base.evolvesTo} version={version} focusIdx={focus.col === 2 ? focus.idx : -1}
              onFocus={(i) => setFocus({ col: 2, idx: i })} onOpen={openLink} side="right" />
          </div>
        </section>

        <section className={`info${focus.col !== 1 ? ' is-preview' : ''}`}>
          <div className="info-band">{band}</div>
          <div className="info-head">
            <div>
              <h2 className="info-name">{shown.name}</h2>
              <div className="info-sub">
                {[shown.attribute, shown.stageLevel && `Stage ${shown.stageLevel}`, shown.stage].filter(Boolean).join('  /  ')}
              </div>
            </div>
            {shown.stageLevel && (
              <div className="info-level"><small>Stage</small><b>{shown.stageLevel}</b></div>
            )}
          </div>

          {power > 0 && (
            <div className="bar-row">
              <span>Power</span><b>{power}</b>
              <i className="bar"><i style={{ width: `${(power / MAX_POWER) * 100}%` }} /></i>
            </div>
          )}
          <div className="stat-grid">
            {stats.filter(([k]) => k !== 'Power').map(([k, v]) => (
              <div className="stat" key={k}><span>{k}</span><b>{v}</b></div>
            ))}
          </div>

          {focusedLink ? (
            <ReqBlock title={focus.col === 0 ? `${focusedLink.name} → ${base.name}` : `${base.name} → ${focusedLink.name}`} reqs={focusedLink.reqs} />
          ) : (
            <>
              <LinkTable title="Digivolves To" links={base.evolvesTo} onOpen={openLink} />
              <LinkTable title="Digivolves From" links={base.evolvesFrom} onOpen={openLink} />
            </>
          )}
        </section>

        <section className="showcase">
          <div className="history">
            <div className="history-title">Digivolution History</div>
            <div className="history-row">
              {path.map((d, i) => (
                <span key={d.id} className="history-step">
                  {i > 0 && <i>–</i>}
                  <button onClick={() => open(version, d.id)} title={d.name}><img src={d.sprite ?? ''} alt={d.name} /></button>
                </span>
              ))}
            </div>
          </div>
          {shown.art && <img key={shown.art} className="art" src={shown.art} alt={shown.name} />}
        </section>
      </div>

      <footer className="hints">
        <span><Key k="Q" /><Key k="E" /> Version</span>
        <span><Key k="←" /><Key k="→" /><Key k="↑" /><Key k="↓" /> Select</span>
        <span><Key k="Enter" /> Confirm</span>
        <span><Key k="Esc" /> Back</span>
      </footer>
    </div>
  );
}

function LinkColumn({ links, version, focusIdx, onFocus, onOpen, side }: {
  links: EvoLink[]; version: Version; focusIdx: number; side: 'left' | 'right';
  onFocus: (i: number) => void; onOpen: (l: EvoLink) => void;
}) {
  return (
    <div className={`link-col link-col-${side}`}>
      {links.map((l, i) => {
        const mon = getDigimon(version, l.id) ?? locate(l.id, version)?.[1];
        return (
          <div className="link-slot" key={l.id + i}>
            <MonCard mon={mon} name={l.name} background={version.background} focused={focusIdx === i}
              external={!l.inChart} onFocus={() => onFocus(i)} onClick={() => onOpen(l)} />
          </div>
        );
      })}
      {links.length === 0 && <div className="link-slot empty" />}
    </div>
  );
}

function ReqBlock({ title, reqs }: { title: string; reqs: string[] }) {
  return (
    <div className="block">
      <div className="block-head">Requirements<span>{title}</span></div>
      {reqs.length === 0 && <div className="req">—</div>}
      {reqs.map((r, i) => (
        <div className="req" key={i}>
          {reqs.length > 1 && <em>{String.fromCharCode(65 + i)}</em>}
          <span>{r}</span>
        </div>
      ))}
    </div>
  );
}

function LinkTable({ title, links, onOpen }: { title: string; links: EvoLink[]; onOpen: (l: EvoLink) => void }) {
  if (!links.length) return null;
  return (
    <div className="block">
      <div className="block-head">{title}</div>
      {links.map((l) => (
        <button className="link-row" key={l.id} onClick={() => onOpen(l)}>
          <b>{l.name}{!l.inChart && <i className="ext">↗</i>}</b>
          <span className="alts">
            {l.reqs.length === 0 && '—'}
            {l.reqs.map((r, i) => (
              <span key={i}>{l.reqs.length > 1 && <em>{String.fromCharCode(65 + i)}</em>}{r}</span>
            ))}
          </span>
        </button>
      ))}
    </div>
  );
}
