import { useEffect, useState } from 'react';
import { Database } from './pages/Database';
import { Pet } from './pages/Pet';
import { Particles } from './components/Particles';
import { parseRoute } from './lib/route';

function current() {
  const { route, canonical } = parseRoute(location.hash);
  if (canonical !== location.hash) history.replaceState(null, '', canonical);
  return route;
}

export function App() {
  const [route, setRoute] = useState(current);
  useEffect(() => {
    const on = () => setRoute(current());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const pet = route.page === 'pet';

  return (
    <div className={`app${pet ? ' app--black' : ''}`}>
      {!pet && <Particles />}
      <nav className="topnav">
        <a className="topnav__brand" href="#/">DigiWiki</a>
        <a className={pet ? '' : 'is-on'} href="#/">Database</a>
        <a className={pet ? 'is-on' : ''} href="#/pet">V-Pet</a>
        <span className="topnav__credit">Sprites &amp; artwork © Bandai · data: Humulos</span>
      </nav>
      {pet ? <Pet /> : <Database versionId={route.versionId} digimonId={route.digimonId} />}
    </div>
  );
}
