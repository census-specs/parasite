import pauseBackdrop from '../assets/images/menu_pause_backdrop_1798285345145.jpg';
import { ScreenBackdrop } from '../components/common/ScreenBackdrop.jsx';

export function VictoryScreen({ hidden, stars, stats, summary, engine }) {
  const isTraining = summary && summary.missionId === 'm01_training';
  const kicker = summary ? summary.kicker : 'La Bouche conquise';
  const title = summary ? summary.title : 'Langue sous contrôle';
  const tagline = summary
    ? summary.tagline
    : "Le gamin tire la langue à sa maîtresse. Il n'a rien décidé.";
  const nextMissionId = summary ? summary.nextMissionId : null;
  const nextMissionLabel = summary ? summary.nextMissionLabel : 'Mission suivante';
  const missionId = summary ? summary.missionId : 'm02_bouche';

  return (
    <div id="end" className="screen solid" hidden={hidden}>
      <ScreenBackdrop src={pauseBackdrop} variant="pause" />
      <div className="card pause-panel">
        <span className="panel-kicker">{kicker}</span>
        <h1 style={{ fontSize: 'clamp(28px,7.5vmin,48px)' }}>{title}</h1>
        {!isTraining ? (
          <div className="stars big" id="endStars">
            {stars.map((s, i) => (
              <b key={i} className={s ? 'on' : ''}>★</b>
            ))}
          </div>
        ) : null}
        <div id="stats" className="stats">
          {stats ? (
            <>
              <div>
                <b>{stats.crumbs}</b>
                <span>{stats.crumbsLabel || 'miettes'}</span>
              </div>
              <div>
                <b>{stats.deaths}</b>
                <span>{stats.deathsLabel || 'éclaboussures'}</span>
              </div>
              <div>
                <b>{stats.time}</b>
                <span>temps</span>
              </div>
            </>
          ) : null}
        </div>
        {summary && summary.archiveLine ? (
          <p
            style={{
              margin: '6px 0 8px',
              padding: '8px 12px',
              borderRadius: '10px',
              background: 'rgba(54, 14, 78, 0.85)',
              border: '2px solid #e56eff',
              color: '#ffe8ff',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.04em'
            }}
          >
            {summary.archiveLine}
          </p>
        ) : null}
        <p className="tag">{tagline}</p>
        <div className="row">
          {nextMissionId ? (
            <button
              id="endNext"
              data-focus=""
              onClick={() => engine.launchMission(nextMissionId, false)}
            >
              {nextMissionLabel}
            </button>
          ) : null}
          <button
            id="endMissions"
            className={nextMissionId ? 'ghost' : undefined}
            data-focus={!nextMissionId ? '' : undefined}
            onClick={() => engine.openMissions()}
          >
            Missions
          </button>
          <button
            id="again"
            className="ghost"
            onClick={() => engine.launchMission(missionId, false)}
          >
            Rejouer
          </button>
        </div>
      </div>
    </div>
  );
}
