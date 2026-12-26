import { useCallback } from 'react';
import homeBackdrop from '../assets/images/home_bio_backdrop_1798285346289.jpg';
import { SettingsIcon } from '../components/common/Icons.jsx';
import { PWAInstallButton } from '../components/common/PWAInstallButton.jsx';
import { ScreenBackdrop } from '../components/common/ScreenBackdrop.jsx';

export function MainMenu({
  hidden,
  hasRun,
  runSummary,
  heroRef,
  engine
}) {
  const setHeroRef = useCallback(el => {
    heroRef.current = el;
    engine.setMenuCanvas('hero', el);
  }, [engine, heroRef]);

  return (
    <div id="menu" className="screen home" hidden={hidden}>
      <ScreenBackdrop src={homeBackdrop} variant="home" />
      <div className="homewrap">
        <div className="brand">
          <div className="hero-stage">
            <canvas id="hero" aria-hidden="true" ref={setHeroRef} />
          </div>
          <h1>PARASITE</h1>
          <p className="tag">Un petit alien, un grand garçon, dix organes à conquérir.</p>
        </div>
        <nav className="nav-panel" aria-label="Menu principal">
          <div className="nav">
            <button
              id="cont"
              className="big"
              hidden={!hasRun}
              data-focus={hasRun ? '' : undefined}
              onClick={() => engine.startGame(true)}
            >
              <span>Continuer</span>
              <small id="contInfo">{runSummary}</small>
            </button>
            <button
              id="missionsBtn"
              className={`big${hasRun ? ' second' : ''}`}
              data-focus={!hasRun ? '' : undefined}
              onClick={() => engine.openMissions()}
            >
              <span>Missions</span>
              <small>Sélection sur terminal</small>
            </button>
            <button id="arms" className="ghost menuline" onClick={() => engine.openArsenal()}>
              Arsenal
            </button>
            <button id="opts" className="ghost menuline" onClick={() => engine.openSettings('menu')}>
              <SettingsIcon />
              Paramètres
            </button>
            <PWAInstallButton />
          </div>
          <p className="nav-meta">Chapitre I · L&apos;Opération Organisme</p>
        </nav>
      </div>
    </div>
  );
}
