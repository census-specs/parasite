import pauseBackdrop from '../assets/images/menu_pause_backdrop_1798285345145.jpg';
import { ScreenBackdrop } from '../components/common/ScreenBackdrop.jsx';
import { padName } from '../game/input/GamepadControls.js';
import { keyName } from '../game/input/KeyboardControls.js';
import { ACTIONS, MOVES } from '../utils/constants.js';

export function BindsScreen({ hidden, binds, waiting, bindMsg, engine }) {
  return (
    <div id="binds" className="screen solid" hidden={hidden}>
      <ScreenBackdrop src={pauseBackdrop} variant="pause" />
      <div className="card binds">
        <h2>Clavier et manette</h2>
        <p className="tag">
          Choisis une case, puis appuie sur la nouvelle touche. Suppr vide la case, Échap annule.
        </p>
        <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>Touche 1</th>
              <th>Touche 2</th>
              <th>Manette</th>
            </tr>
          </thead>
          <tbody id="bindRows">
            {ACTIONS.map(([a, nom]) => (
              <tr key={a}>
                <td>{nom}</td>
                {[0, 1, 'pad'].map(i => {
                  if (i === 'pad' && MOVES.includes(a)) {
                    return <td key={i}>Stick</td>;
                  }
                  const on = waiting && waiting.a === a && waiting.i === i;
                  const txt = on ? '…' : i === 'pad' ? padName(binds.pad[a]) : keyName(binds.keys[a][i]);
                  const btnId = `bind-${a}-${i}`;
                  return (
                    <td key={i}>
                      <button
                        id={btnId}
                        className={on ? 'wait' : undefined}
                        aria-label={`${nom}, ${i === 'pad' ? 'manette' : 'touche ' + (i + 1)} : ${txt}`}
                        onClick={() => {
                          engine.startWaitBind(a, i);
                          requestAnimationFrame(() => {
                            const el = document.getElementById(btnId);
                            if (el) el.focus({ preventScroll: true });
                          });
                        }}
                      >
                        {txt}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small">
          Visée maintenue : le slime reste sur place et les directions orientent le tir. Le joystick gauche et la croix de la manette déplacent. Échap met en pause ; un clic sur le décor tire vers la souris.
        </p>
        <p className="small" id="bindMsg" aria-live="polite">{bindMsg}</p>
        <div className="row">
          <button id="bindsBack" data-focus="" onClick={() => engine.closeBinds()}>
            Retour
          </button>
          <button id="bindsReset" className="ghost" onClick={() => engine.resetBinds()}>
            Touches par défaut
          </button>
        </div>
      </div>
    </div>
  );
}
