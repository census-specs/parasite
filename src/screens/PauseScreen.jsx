import pauseBackdrop from '../assets/images/menu_pause_backdrop_1798285345145.jpg';
import { ScreenBackdrop } from '../components/common/ScreenBackdrop.jsx';

export function PauseScreen({ hidden, engine }) {
  return (
    <div id="pause" className="screen pause-screen" hidden={hidden}>
      <ScreenBackdrop src={pauseBackdrop} variant="pause" />
      <div className="card pause-panel" role="dialog" aria-label="Menu pause">
        <span className="panel-kicker">Partie en pause</span>
        <h2>Reprendre l&apos;infiltration</h2>
        <div className="pause-actions">
          <button id="resume" className="big" data-focus="" onClick={() => engine.togglePause()}>
            Reprendre
          </button>
          <button id="restart" className="ghost menuline" onClick={() => engine.restartCurrentMission()}>
            Recommencer le niveau
          </button>
          <button id="pMissions" className="ghost menuline" onClick={() => engine.openMissions()}>
            Missions
          </button>
          <button id="pOpts" className="ghost menuline" onClick={() => engine.openSettings('pause')}>
            Paramètres
          </button>
          <button id="pHome" className="ghost menuline pause-home" onClick={() => engine.goHome()}>
            Menu principal
          </button>
        </div>
        <span className="small">La partie est sauvegardée à chaque dent en or.</span>
      </div>
    </div>
  );
}
