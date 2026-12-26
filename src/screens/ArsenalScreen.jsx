import { useMemo } from 'react';
import arsenalBackdrop from '../assets/images/arsenal_lab_backdrop_1798285346684.jpg';
import { ScreenBackdrop } from '../components/common/ScreenBackdrop.jsx';
import { WEAPONS } from '../utils/constants.js';

export function ArsenalScreen({ hidden, gunRefs, engine }) {
  const gunRefCallbacks = useMemo(
    () => Object.fromEntries(
      Object.keys(WEAPONS).map(k => [
        k,
        el => {
          gunRefs.current[k] = el;
          engine.setGunCanvas(k, el);
        }
      ])
    ),
    [engine, gunRefs]
  );

  return (
    <div id="arsenal" className="screen solid arsenal-screen" hidden={hidden}>
      <ScreenBackdrop src={arsenalBackdrop} variant="arsenal" />
      <div className="arsenal-shell">
        <header className="arsenal-header">
          <div className="arsenal-title">
            <span className="panel-kicker">Équipement biologique</span>
            <h2>Arsenal</h2>
            <p className="tag">
              Ramasse les capsules pour charger trois emplacements. Touche un emplacement pour activer son arme, retouche-le pour revenir au Plasma.
            </p>
          </div>
          <button id="armsBack" className="arsenal-back" data-focus="" onClick={() => engine.goHome()}>
            Retour
          </button>
        </header>
        <ul id="guns">
          {Object.entries(WEAPONS).map(([k, w]) => (
            <li key={k} style={{ '--c': w.col }}>
              <div className="gun-stage">
                <canvas
                  id={`gun-${k}`}
                  className="gun"
                  aria-hidden="true"
                  ref={gunRefCallbacks[k]}
                />
              </div>
              <div className="gun-info">
                <div className="gun-head">
                  <h3>{w.nom}</h3>
                  <span className="gun-meta">
                    {w.dmg} dégât{w.dmg > 1 ? 's' : ''} · {w.ammo ? w.ammo + ' tirs' : 'illimité'}
                  </span>
                </div>
                <p>{w.txt}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
