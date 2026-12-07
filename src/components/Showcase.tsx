import type { Digimon } from '../data/types';

export function Showcase({ mon }: { mon: Digimon }) {
  return (
    <section className="showcase" aria-label={`${mon.name} artwork`}>
      {mon.art ? (
        <div className="showcase__stage">
          <img key={mon.art} className="showcase__art" src={mon.art} alt={mon.name} />
          <span className="showcase__shadow" aria-hidden />
        </div>
      ) : <span className="showcase__none">—</span>}
    </section>
  );
}
