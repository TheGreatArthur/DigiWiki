import { SERIES, VERSIONS } from '../data/digimon';
import { Sprite } from '../components/Sprite';

export function Home({ go }: { go: (r: string) => void }) {
  const count = VERSIONS.reduce((n, v) => n + v.digimon.length, 0);
  return (
    <>
      <section className="window hero">
        <div className="titlebar"><span>■ welcome.exe</span><span className="tb-btns">_ □ ×</span></div>
        <div className="hero-body">
          <div className="hero-lcd lcd big">
            <Sprite name="Agumon" stage="Child" scale={7} className="bob" />
          </div>
          <div>
            <h1 className="chrome">DIGIVAULT</h1>
            <p className="blink-cursor">&gt; Base de données des V-Pets Digimon COLOR + élevage en ligne_</p>
            <p>
              Explore les arbres d'évolution de chaque version, leurs conditions (erreurs de soin, entraînement,
              suralimentation, combats)… puis <b>élève ton propre Digimon</b> directement dans ton navigateur.
            </p>
            <div className="btn-row">
              <button className="btn3d" onClick={() => go('dex')}>▶ DIGI-DEX</button>
              <button className="btn3d lime" onClick={() => go('pet')}>▶ MA V-PET</button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid2">
        <section className="window">
          <div className="titlebar"><span>■ séries.txt</span></div>
          <ul className="series-list">
            {SERIES.map((s) => (
              <li key={s.id}>
                <button className="link" onClick={() => go(`dex/${s.id}`)}>» {s.name}</button>
                <div className="tiny">{s.blurb}</div>
              </li>
            ))}
          </ul>
        </section>
        <section className="window">
          <div className="titlebar"><span>■ news.log</span></div>
          <ul className="news">
            <li><span className="date">07.12.2026</span> Ouverture du DigiVault ! Ver.1→5 jouables.</li>
            <li><span className="date">07.12.2026</span> Pendulum COLOR : roster en cours de saisie.</li>
            <li><span className="date">bientôt</span> Digimon X, éditions Event, sprites & artworks.</li>
            <li><span className="date">bientôt</span> Comptes joueurs + combats en ligne.</li>
          </ul>
          <div className="counter">
            VISITEURS : {String(count * 1337).padStart(7, '0').split('').map((d, i) => <span key={i}>{d}</span>)}
          </div>
        </section>
      </div>
    </>
  );
}
