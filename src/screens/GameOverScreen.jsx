import pauseBackdrop from '../assets/images/menu_pause_backdrop_1798285345145.jpg';
import { ScreenBackdrop } from '../components/common/ScreenBackdrop.jsx';

export function GameOverScreen({ hidden, stats, engine }) {
  return (
    <div id="over" className="screen solid" hidden={hidden}>
      <ScreenBackdrop src={pauseBackdrop} variant="pause" />
      <div className="card pause-panel">
        <span className="panel-kicker">Game over</span>
        <h1 style={{ fontSize: 'clamp(34px,9vmin,58px)' }}>Parasite dissous</h1>
        <div id="overStats" className="stats">
          {stats ? (
            <>
              <div>
                <b>{stats.crumbs}</b>
                <span>miettes</span>
              </div>
              <div>
                <b>{stats.time}</b>
                <span>temps</span>
              </div>
            </>
          ) : null}
        </div>
        <p className="tag">Les défenses du gamin ont gagné. Cette fois.</p>
        <div className="row">
          <button id="retry" data-focus="" onClick={() => engine.restartCurrentMission()}>
            Recommencer
          </button>
          <button id="overMissions" className="ghost" onClick={() => engine.openMissions()}>
            Missions
          </button>
        </div>
      </div>
    </div>
  );
}
