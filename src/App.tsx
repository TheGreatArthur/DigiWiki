import { useEffect, useState } from 'react';
import { Database } from './pages/Database';
import { Pet } from './pages/Pet';
import { Particles } from './components/Particles';

const read = () => window.location.hash.replace(/^#\/?/, '');

export function App() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (r: string) => { window.location.hash = `/${r}`; };
  const [page, ...params] = route.split('/');
  const isPet = page === 'pet';

  return (
    <div className={`app${isPet ? ' is-black' : ''}`}>
      {!isPet && <Particles />}
      <header className="topbar">
        <a className="brand" href="#/">DIGIWIKI</a>
        <nav>
          <a className={!isPet ? 'on' : ''} href="#/">Database</a>
          <a className={isPet ? 'on' : ''} href="#/pet">V-Pet</a>
        </nav>
      </header>
      {isPet ? <Pet /> : <Database versionId={params[0]} digimonId={params[1]} go={go} />}
    </div>
  );
}
