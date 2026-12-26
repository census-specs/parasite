import { useEffect } from 'react';
import { OfflineIndicator } from './components/common/OfflineIndicator.jsx';
import { GameCanvas } from './components/GameCanvas.jsx';
import { useGame } from './hooks/useGame.js';
import { useGameProgress } from './hooks/useGameProgress.js';
import { useGameSettings } from './hooks/useGameSettings.js';
import { ArsenalScreen } from './screens/ArsenalScreen.jsx';
import { BindsScreen } from './screens/BindsScreen.jsx';
import { GameOverScreen } from './screens/GameOverScreen.jsx';
import { GameScreen } from './screens/GameScreen.jsx';
import { MainMenu } from './screens/MainMenu.jsx';
import { MissionTerminalScreen } from './screens/MissionTerminalScreen.jsx';
import { PauseScreen } from './screens/PauseScreen.jsx';
import { SettingsScreen } from './screens/SettingsScreen.jsx';
import { VictoryScreen } from './screens/VictoryScreen.jsx';

export default function App() {
  const { ui, engine, refs } = useGame();
  const settings = useGameSettings(engine, ui.cfg);
  const progress = useGameProgress(engine, ui.save);

  useEffect(() => {
    const id = ui.activeScreen;
    if (!id) return;
    const root = document.getElementById(id);
    if (!root) return;
    const focusEl = root.querySelector('[data-focus]:not([hidden])');
    if (focusEl) focusEl.focus({ preventScroll: true });
  }, [ui.activeScreen]);

  return (
    <div id="app" ref={refs.appRef} className={ui.cfg.left ? 'left' : undefined}>
      <div id="sa" aria-hidden="true" ref={refs.saRef} />
      <GameCanvas canvasRef={refs.canvasRef} />

      <GameScreen
        hudVisible={ui.hudVisible}
        reader={ui.reader}
        readerRef={refs.readerRef}
        bulleRef={refs.bulleRef}
        touchRefs={refs.touchRefs}
        slots={ui.slots}
        activeSlot={ui.activeSlot}
        slotRefs={refs.slotRefs}
        trainingStatus={ui.trainingStatus}
        engine={engine}
      />

      <MainMenu
        hidden={ui.activeScreen !== 'menu'}
        hasRun={progress.hasRun}
        runSummary={progress.runSummary}
        heroRef={refs.heroRef}
        engine={engine}
      />

      <MissionTerminalScreen
        hidden={ui.activeScreen !== 'missions'}
        save={ui.save}
        selectedMissionId={ui.selectedMissionId}
        engine={engine}
      />

      <ArsenalScreen
        hidden={ui.activeScreen !== 'arsenal'}
        gunRefs={refs.gunRefs}
        engine={engine}
      />

      <SettingsScreen
        hidden={ui.activeScreen !== 'settings'}
        settingsFrom={ui.settingsFrom}
        wipedMsg={ui.wipedMsg}
        settings={settings}
        engine={engine}
      />

      <BindsScreen
        hidden={ui.activeScreen !== 'binds'}
        binds={ui.binds}
        waiting={ui.waiting}
        bindMsg={ui.bindMsg}
        engine={engine}
      />

      <PauseScreen
        hidden={ui.activeScreen !== 'pause'}
        engine={engine}
      />

      <GameOverScreen
        hidden={ui.activeScreen !== 'over'}
        stats={ui.overStats}
        engine={engine}
      />

      <VictoryScreen
        hidden={ui.activeScreen !== 'end'}
        stars={ui.endStars}
        stats={ui.endStats}
        summary={ui.endSummary}
        engine={engine}
      />

      <OfflineIndicator />
    </div>
  );
}
