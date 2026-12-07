import { useEffect, useRef, useState } from 'react';
import { VERSIONS, findDigimon, getVersion } from '../data/digimon';
import { MAX_HEARTS, battle, clean, feedMeat, feedVitamin, newPet, tick, train, type PetState } from '../game/engine';
import { Sprite } from '../components/Sprite';

const KEY = 'digivault.pet.v1';
interface Saved { pet: PetState; lastSeen: number }

function load(): PetState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const { pet, lastSeen } = JSON.parse(raw) as Saved;
    const v = getVersion(pet.versionId);
    if (!v) return null;
    // Catch up on the time spent away (capped at 12h to stay forgiving).
    const away = Math.min(12 * 60, Math.floor((Date.now() - lastSeen) / 60000));
    return tick(pet, v, away);
  } catch {
    return null;
  }
}

const Hearts = ({ n }: { n: number }) => (
  <span className="hearts">{Array.from({ length: MAX_HEARTS }, (_, i) => (i < n ? '♥' : '♡')).join('')}</span>
);

export function Pet() {
  const [pet, setPet] = useState<PetState | null>(load);
  const [turbo, setTurbo] = useState(false);
  const [mode, setMode] = useState<'idle' | 'train' | 'battle' | 'stats'>('idle');
  const [gauge, setGauge] = useState(0);
  const gaugeDir = useRef(1);

  const version = pet ? getVersion(pet.versionId)! : null;
  const mon = pet && version ? findDigimon(version, pet.digimonId) : null;

  // persistence
  useEffect(() => {
    if (pet) localStorage.setItem(KEY, JSON.stringify({ pet, lastSeen: Date.now() } satisfies Saved));
  }, [pet]);

  // clock: 1 real minute = 1 game minute (turbo: 1 s = 1 min)
  useEffect(() => {
    if (!pet || !version) return;
    const id = setInterval(() => setPet((p) => (p ? tick(p, version, 1) : p)), turbo ? 1000 : 60000);
    return () => clearInterval(id);
  }, [turbo, version, pet === null]); // eslint-disable-line react-hooks/exhaustive-deps

  // training gauge
  useEffect(() => {
    if (mode !== 'train') return;
    const id = setInterval(() => {
      setGauge((g) => {
        let n = g + gaugeDir.current * 4;
        if (n >= 100 || n <= 0) gaugeDir.current *= -1;
        return Math.max(0, Math.min(100, n));
      });
    }, 30);
    return () => clearInterval(id);
  }, [mode]);

  if (!pet || !version || !mon) {
    const playable = VERSIONS.filter((v) => v.status === 'tree');
    return (
      <section className="window">
        <div className="titlebar"><span>■ choisir_un_oeuf.exe</span></div>
        <p className="pad">Choisis ton Digi-Œuf. Chaque version a son propre arbre d'évolution !</p>
        <div className="versions">
          {playable.map((v) => (
            <button key={v.id} className="device-chip" style={{ ['--shell' as string]: v.colour }} onClick={() => setPet(newPet(v))}>
              <span className="egg" />
              <span>{v.name}</span>
              <span className="tiny">{v.subtitle}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const stopTraining = () => {
    const score = 1 - Math.abs(gauge - 50) / 50;
    setPet((p) => p && train(p, score));
    setMode('idle');
  };
  const doBattle = () => {
    setMode('battle');
    setTimeout(() => {
      setPet((p) => p && battle(p, Math.random()));
      setMode('idle');
    }, 1200);
  };
  const calling = pet.callMin !== null;

  return (
    <div className="pet-layout">
      <div className="device" style={{ ['--shell' as string]: version.colour }}>
        <div className="device-label">DIGITAL MONSTER {version.name.toUpperCase()}</div>
        <div className="screen-frame">
          <div className="lcd screen">
            {mode === 'stats' ? (
              <div className="lcd-stats">
                <div>{mon.name}</div>
                <div>AGE {Math.floor(pet.ageMin / 60)}h{String(pet.ageMin % 60).padStart(2, '0')}</div>
                <div>{pet.weight}G</div>
                <div>FAIM <Hearts n={pet.hunger} /></div>
                <div>FORCE <Hearts n={pet.strength} /></div>
                <div>WIN {pet.battles ? Math.round((pet.wins / pet.battles) * 100) : 0}%</div>
              </div>
            ) : mode === 'train' ? (
              <div className="lcd-train">
                <div>STOP AU CENTRE !</div>
                <div className="gauge"><span style={{ left: `${gauge}%` }} /><i /></div>
              </div>
            ) : (
              <div className="lcd-scene">
                {pet.alive ? (
                  <Sprite name={mon.name} stage={mon.stage} scale={6} className={mode === 'battle' ? 'shake' : 'walk'} />
                ) : (
                  <span className="rip">RIP</span>
                )}
                <div className="poops">{'💩'.repeat(pet.poop)}</div>
                {mode === 'battle' && <span className="vs">VS!</span>}
              </div>
            )}
            {calling && <span className="call">!</span>}
          </div>
        </div>
        <div className="device-btns">
          <button className="btn-round" onClick={() => setMode(mode === 'stats' ? 'idle' : 'stats')} title="Statut">A</button>
          <button className="btn-round" onClick={() => (mode === 'train' ? stopTraining() : setMode('train'))} title="Entraîner">B</button>
          <button className="btn-round" onClick={() => setMode('idle')} title="Retour">C</button>
        </div>
      </div>

      <div className="pet-side">
        <section className="window">
          <div className="titlebar"><span>■ actions</span></div>
          <div className="actions">
            <button className="btn3d" onClick={() => setPet(feedMeat(pet))}>🍖 Viande</button>
            <button className="btn3d" onClick={() => setPet(feedVitamin(pet))}>💊 Protéine</button>
            <button className="btn3d" onClick={() => (mode === 'train' ? stopTraining() : setMode('train'))}>
              {mode === 'train' ? '⏹ STOP' : '🥊 Entraîner'}
            </button>
            <button className="btn3d" onClick={doBattle} disabled={mode === 'battle' || mon.stage === 'Baby I' || mon.stage === 'Baby II'}>⚔ Combat</button>
            <button className="btn3d" onClick={() => setPet(clean(pet))}>🧻 Nettoyer</button>
            <button className="btn3d danger" onClick={() => confirm('Relâcher ce Digimon ?') && setPet(null)}>✖ Reset</button>
          </div>
          <label className="turbo"><input type="checkbox" checked={turbo} onChange={(e) => setTurbo(e.target.checked)} /> Mode TURBO (1 s = 1 min)</label>
        </section>
        <section className="window">
          <div className="titlebar"><span>■ compteurs (cachés sur la vraie V-Pet)</span></div>
          <table className="stats">
            <tbody>
              <tr><th>Stade</th><td>{mon.stage} · {Math.max(0, Math.round(({ 'Baby I': 1, 'Baby II': 10, Child: 60, Adult: 180 } as Record<string, number>)[mon.stage] - pet.stageMin)) || '—'} min avant évo.</td></tr>
              <tr><th>Erreurs de soin</th><td>{pet.careMistakes}</td></tr>
              <tr><th>Entraînements</th><td>{pet.training}</td></tr>
              <tr><th>Suralimentation</th><td>{pet.overfeed}</td></tr>
              <tr><th>Combats</th><td>{pet.wins}/{pet.battles}</td></tr>
            </tbody>
          </table>
        </section>
        <section className="window">
          <div className="titlebar"><span>■ journal</span></div>
          <ul className="log">{pet.log.slice(0, 8).map((l, i) => <li key={i}>&gt; {l}</li>)}</ul>
        </section>
      </div>
    </div>
  );
}
