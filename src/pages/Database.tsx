import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SERIES, loadVersion, seriesOf, versionMeta, versionsOf } from '../data';
import { evolutionPath, getDigimon, roots } from '../data/logic';
import type { EvoLink, Version, VersionMeta } from '../data/types';
import { shouldHandleKey } from '../lib/keys';
import { Tree, type Focus } from '../components/Tree';
import { InfoPanel } from '../components/InfoPanel';
import { Showcase } from '../components/Showcase';
import { History } from '../components/History';
import { Selector } from '../components/Selector';
import { Roster } from '../components/Roster';
import { Stinger } from '../components/Stinger';
import { Prompts } from '../components/Prompts';
import { Tile } from '../components/Tile';

interface Props {
  versionId: string;
  digimonId?: string;
}

const BASE: Focus = { col: 1, idx: 0 };
const HOVER_DELAY = 120;

const navigate = (versionId: string, digimonId?: string, replace = false) => {
  const hash = `#/db/${versionId}${digimonId ? `/${digimonId}` : ''}`;
  if (replace) history.replaceState(null, '', hash);
  else if (location.hash !== hash) location.hash = hash;
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'));
};

export function Database({ versionId, digimonId }: Props) {
  const meta = versionMeta(versionId)!;
  const series = seriesOf(meta);
  const [version, setVersion] = useState<Version | null>(null);
  const [error, setError] = useState(false);
  const [focus, setFocus] = useState<Focus>(BASE);
  const [roster, setRoster] = useState(false);
  const [stinger, setStinger] = useState({ run: 0, label: '' });
  const hoverTimer = useRef<number>();

  useEffect(() => {
    let live = true;
    setError(false);
    loadVersion(versionId).then((v) => live && setVersion(v)).catch(() => live && setError(true));
    return () => { live = false; };
  }, [versionId]);

  const ready = version?.id === versionId ? version : null;
  const base = ready ? getDigimon(ready, digimonId) ?? roots(ready)[0] : null;

  useEffect(() => {
    if (ready && digimonId && !getDigimon(ready, digimonId)) navigate(ready.id, undefined, true);
  }, [ready, digimonId]);

  useEffect(() => setFocus(BASE), [versionId, base?.id]);

  const link: EvoLink | null = base && focus.col !== 1
    ? (focus.col === 0 ? base.evolvesFrom : base.evolvesTo)[focus.idx] ?? null
    : null;
  const [preview, setPreview] = useState<{ key: string; mon: Version['digimon'][number] } | null>(null);
  useEffect(() => {
    if (!link || !ready) return setPreview(null);
    const key = `${link.versionId}/${link.id}`;
    if (link.versionId === ready.id) return setPreview({ key, mon: getDigimon(ready, link.id)! });
    let live = true;
    loadVersion(link.versionId).then((v) => live && setPreview({ key, mon: getDigimon(v, link.id)! }));
    return () => { live = false; };
  }, [link?.id, link?.versionId, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const path = useMemo(() => (ready && base ? evolutionPath(ready, base.id) : []), [ready, base?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const confirm = useCallback((l: EvoLink, dir: 'from' | 'to') => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStinger((s) => ({ run: s.run + 1, label: dir === 'to' ? 'DIGIVOLUTION' : 'DE-DIGIVOLUTION' }));
    }
    navigate(l.versionId, l.id);
  }, []);

  const stepVersion = useCallback((dir: number) => {
    const list = versionsOf(meta.series);
    const i = list.findIndex((v) => v.id === meta.id);
    navigate(list[(i + dir + list.length) % list.length].id);
  }, [meta]);
  const pickVersion = (v: VersionMeta) => navigate(v.id);

  const hover = (f: Focus) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setFocus(f), HOVER_DELAY);
  };
  const press = (f: Focus, pointer: string) => {
    window.clearTimeout(hoverTimer.current);
    if (!base || f.col === 1) return setFocus(BASE);
    const l = (f.col === 0 ? base.evolvesFrom : base.evolvesTo)[f.idx];
    const already = focus.col === f.col && focus.idx === f.idx;
    if (pointer === 'mouse' || pointer === 'keyboard' || already) confirm(l, f.col === 0 ? 'from' : 'to');
    else setFocus(f);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!base || !shouldHandleKey(e.key, e.target)) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const len = (c: number) => (c === 1 ? 1 : (c === 0 ? base.evolvesFrom : base.evolvesTo).length);
      if (k === 'q') stepVersion(-1);
      else if (k === 'e') stepVersion(1);
      else if (k === 'r') setRoster((o) => !o);
      else if (/^[1-4]$/.test(k)) { const s = SERIES[Number(k) - 1]; if (s) navigate(versionsOf(s.id)[0].id); }
      else if (roster && k !== 'Escape') return;
      else if (k === 'ArrowLeft' || k === 'ArrowRight') {
        const d = k === 'ArrowLeft' ? -1 : 1;
        let c = focus.col + d;
        while (c >= 0 && c <= 2 && len(c) === 0) c += d;
        if (c < 0 || c > 2) return;
        setFocus({ col: c as Focus['col'], idx: Math.min(focus.idx, len(c) - 1) });
      } else if (k === 'ArrowUp' || k === 'ArrowDown') {
        const n = len(focus.col);
        if (n <= 1) return;
        setFocus({ col: focus.col, idx: (focus.idx + (k === 'ArrowUp' ? -1 : 1) + n) % n });
      } else if (k === 'Enter') {
        if (!link) return;
        confirm(link, focus.col === 0 ? 'from' : 'to');
      } else if (k === 'Escape') {
        if (roster) setRoster(false);
        else if (focus.col !== 1) setFocus(BASE);
        else history.back();
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (error) return <div className="db db--error"><div className="info__band">Data could not be loaded</div></div>;

  const shown = link ? preview?.mon : base;
  const mode = focus.col === 0 ? 'from' : focus.col === 2 ? 'to' : 'base';
  const help = roster
    ? 'Select a Digimon from the roster.'
    : link
      ? `${shown?.name ?? link.name}: ${mode === 'to' ? 'Digivolve' : 'De-Digivolve'} to view its chart.`
      : 'Select a Digimon to Digivolve or De-Digivolve.';

  return (
    <div className="db">
      <header className="db__top">
        <h1 className="screen-title" data-echo="Database"><span>D</span>atabase</h1>
        <Selector current={meta} onVersion={pickVersion} onStep={stepVersion} />
      </header>

      {ready && base ? (
        <main className="db__main">
          <div className="db__hero">
            <Tile variant="base" name={base.name} sprite={base.sprite} sprite2={base.sprite2} attribute={base.attribute} background={meta.background} selected />
            <Showcase mon={shown ?? base} />
          </div>
          <Tree version={ready} meta={meta} base={base} focus={focus} onFocus={hover} onPress={press} />
          {shown && (
            <InfoPanel shown={shown} base={base} series={series} mode={mode} link={link}
              onOpen={(l, dir) => confirm(l, dir)} onConfirm={() => link && confirm(link, mode === 'from' ? 'from' : 'to')} />
          )}
          <aside className="db__side">
            <History path={path} onOpen={(id) => navigate(ready.id, id)} />
            <Showcase mon={shown ?? base} />
          </aside>
          <Roster open={roster} version={ready} meta={meta} current={base.id}
            onPick={(id) => { setRoster(false); navigate(ready.id, id); }} onClose={() => setRoster(false)} />
        </main>
      ) : (
        <main className="db__main db__main--loading" />
      )}

      <footer className="db__foot">
        <p className="help">{help}</p>
        <button className="roster-toggle" onClick={() => setRoster((o) => !o)}>Roster</button>
        <Prompts items={[['Q E', 'Version'], ['1-4', 'Series'], ['R', 'Roster'], ['↵', 'Confirm'], ['Esc', 'Back']]} />
      </footer>
      <Stinger label={stinger.label} run={stinger.run} />
    </div>
  );
}
