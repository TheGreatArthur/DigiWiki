import { useEffect, useState } from 'react';
import { Home } from './pages/Home';
import { Dex } from './pages/Dex';
import { Pet } from './pages/Pet';

const read = () => window.location.hash.replace(/^#\/?/, '');

export function App() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (r: string) => {
    window.location.hash = `/${r}`;
    window.scrollTo(0, 0);
  };
  const [page, ...params] = route.split('/');

  return (
    <div className="site">
      <header className="masthead">
        <div className="logo" onClick={() => go('')}>
          <span className="chrome">DIGI</span><span className="chrome alt">VAULT</span>
          <span className="ver">v0.1β</span>
        </div>
        <div className="marquee"><span>★ Bienvenue dans le DigiVault ★ Base de données V-Pet Digimon COLOR ★ Élève, nourris, entraîne ton Digimon ★ Best viewed in 800×600 ★</span></div>
        <nav className="nav">
          <button className={!page ? 'on' : ''} onClick={() => go('')}>HOME</button>
          <button className={page === 'dex' ? 'on' : ''} onClick={() => go('dex')}>DIGI-DEX</button>
          <button className={page === 'pet' ? 'on' : ''} onClick={() => go('pet')}>MA V-PET</button>
        </nav>
      </header>
      <main>
        {page === 'dex' ? <Dex params={params} go={go} /> : page === 'pet' ? <Pet /> : <Home go={go} />}
      </main>
      <footer className="footer">
        <div>[ ◄ DIGI-RING ► ] · Site de fans non officiel · Digimon © Bandai / Toei Animation</div>
        <div className="tiny">made with ♥ and HTML · © 2026 DigiVault</div>
      </footer>
    </div>
  );
}
