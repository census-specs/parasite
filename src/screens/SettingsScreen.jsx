import { useEffect, useRef, useState } from 'react';
import pauseBackdrop from '../assets/images/menu_pause_backdrop_1798285345145.jpg';
import { PWAInstallButton } from '../components/common/PWAInstallButton.jsx';
import { ScreenBackdrop } from '../components/common/ScreenBackdrop.jsx';

export function SettingsScreen({
  hidden,
  settingsFrom,
  wipedMsg,
  settings,
  engine
}) {
  const [askingWipe, setAskingWipe] = useState(false);
  const wipeBtnRef = useRef(null);
  const wipeNoRef = useRef(null);

  useEffect(() => {
    if (!hidden) setAskingWipe(false);
  }, [hidden]);

  const { cfg, toggleSound, toggleShake, toggleLeft, setSize } = settings;

  return (
    <div id="settings" className="screen solid" hidden={hidden}>
      <ScreenBackdrop src={pauseBackdrop} variant="pause" />
      <div className="card panel">
        <h2>Paramètres</h2>
        <button
          className="opt"
          id="optSound"
          role="switch"
          aria-checked={cfg.sound}
          data-focus=""
          onClick={toggleSound}
        >
          <span>Son</span>
          <i />
        </button>
        <button
          className="opt"
          id="optShake"
          role="switch"
          aria-checked={cfg.shake}
          onClick={toggleShake}
        >
          <span>Tremblements de l'écran</span>
          <i />
        </button>
        <button
          className="opt"
          id="optLeft"
          role="switch"
          aria-checked={cfg.left}
          onClick={toggleLeft}
        >
          <span>
            Mode gaucher
            <small>Joystick à droite</small>
          </span>
          <i />
        </button>
        <div className="opt static">
          <span>Taille des commandes</span>
          <span className="seg" id="optSize" role="group" aria-label="Taille des commandes">
            {['Petite', 'Normale', 'Grande'].map((label, v) => (
              <button
                key={v}
                data-v={v}
                aria-pressed={cfg.size === v}
                onClick={() => setSize(v)}
              >
                {label}
              </button>
            ))}
          </span>
        </div>
        <button id="bindsBtn" className="ghost" onClick={() => engine.openBinds()}>
          Clavier et manette
        </button>
        <PWAInstallButton compact />
        <button
          id="wipe"
          className="ghost"
          ref={wipeBtnRef}
          hidden={settingsFrom === 'pause' || askingWipe}
          onClick={() => {
            setAskingWipe(true);
            requestAnimationFrame(() => wipeNoRef.current && wipeNoRef.current.focus());
          }}
        >
          Effacer la progression
        </button>
        <div id="wipeAsk" className="row" hidden={!askingWipe}>
          <span>Tout effacer ?</span>
          <button
            id="wipeYes"
            className="ghost"
            onClick={() => {
              engine.wipeProgress();
              setAskingWipe(false);
            }}
          >
            Oui, effacer
          </button>
          <button
            id="wipeNo"
            className="ghost"
            ref={wipeNoRef}
            onClick={() => {
              setAskingWipe(false);
              requestAnimationFrame(() => wipeBtnRef.current && wipeBtnRef.current.focus());
            }}
          >
            Non
          </button>
        </div>
        <div className="small" id="wiped">{wipedMsg}</div>
        <button id="setBack" onClick={() => engine.closeSettings()}>
          Retour
        </button>
      </div>
    </div>
  );
}
