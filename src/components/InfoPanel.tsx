import type { Digimon, EvoLink, Series } from '../data/types';
import { splitReq, statLayout } from '../data/logic';

interface Props {
  shown: Digimon;
  base: Digimon;
  series: Series;
  mode: 'base' | 'from' | 'to';
  link: EvoLink | null;
  onOpen: (l: EvoLink, dir: 'from' | 'to') => void;
  onConfirm: () => void;
}

const BAND = { base: 'Base Digimon', from: 'De-Digivolution', to: 'Digivolution' };

export function InfoPanel({ shown, base, series, mode, link, onOpen, onConfirm }: Props) {
  const { left, right } = statLayout(shown, series);
  const sub = [shown.attribute, shown.stage].filter(Boolean).join('  /  ') || '—';
  return (
    <section className={`info${mode !== 'base' ? ' info--preview' : ''}`} aria-live="polite">
      <header className="info__band">
        {mode !== 'base' && <span className="info__check" aria-hidden>✓</span>}
        {BAND[mode]}
      </header>
      <div className="info__body">
        <div className="info__head">
          <div>
            <h2 className="info__name">{shown.name}</h2>
            <div className="info__sub">
              {shown.attribute && <span className={`attr attr--${shown.attribute}`} />}
              {sub}
            </div>
          </div>
          <div className="info__level">
            <small>Stage</small>
            <b>{shown.stageLevel || '—'}</b>
          </div>
        </div>

        <div className="stats">
          <div className="stats__col">{left.map((r) => <Stat key={r.label} {...r} />)}</div>
          <div className="stats__col">{right.map((r) => <Stat key={r.label} {...r} />)}</div>
        </div>

        {link ? (
          <>
            <Section title="Requirements" aside={mode === 'to' ? `${base.name} → ${link.name}` : `${link.name} → ${base.name}`}>
              <Alts reqs={link.reqs} />
            </Section>
            <button className="info__confirm" onClick={onConfirm}>{mode === 'to' ? 'Digivolve' : 'De-Digivolve'}</button>
          </>
        ) : (
          <>
            <Section title="Digivolves To" aside="Requirements">
              <Links links={base.evolvesTo} onOpen={(l) => onOpen(l, 'to')} />
            </Section>
            <Section title="Digivolves From" aside="Requirements">
              <Links links={base.evolvesFrom} onOpen={(l) => onOpen(l, 'from')} />
            </Section>
          </>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value, bar }: { label: string; value: string; bar?: { ratio: number; tone: string } }) {
  return (
    <div className={`stat${bar ? ' stat--bar' : ''}`}>
      <span>{label}</span>
      <b className={value === '—' ? 'is-empty' : ''}>{value}</b>
      {bar && <i className={`stat__bar stat__bar--${bar.tone}`}><i style={{ width: `${bar.ratio * 100}%` }} /></i>}
    </div>
  );
}

function Section({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return (
    <div className="section">
      <div className="section__head"><span>{title}</span>{aside && <small>{aside}</small>}</div>
      {children}
    </div>
  );
}

function Alts({ reqs }: { reqs: string[] }) {
  if (!reqs.length) return <div className="row row--empty">—</div>;
  return (
    <>
      {reqs.map((r, i) => {
        const { main, side } = splitReq(r);
        return (
          <div className="row" key={i}>
            {reqs.length > 1 && <em>{String.fromCharCode(65 + i)}</em>}
            <span>{main}</span>
            {side && <small>{side}</small>}
          </div>
        );
      })}
    </>
  );
}

function Links({ links, onOpen }: { links: EvoLink[]; onOpen: (l: EvoLink) => void }) {
  if (!links.length) return <div className="row row--empty">—</div>;
  return (
    <>
      {links.map((l) => (
        <div className="link" key={l.id}>
          <button className="link__name" onClick={() => onOpen(l)}>
            {l.sprite && <img src={l.sprite} alt="" />}
            {l.name}
          </button>
          <Alts reqs={l.reqs} />
        </div>
      ))}
    </>
  );
}
