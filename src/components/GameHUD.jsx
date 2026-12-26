import { GameControls } from './GameControls.jsx';
import { PauseButton } from './PauseButton.jsx';

export function GameHUD({ visible, onPause, touchRefs, slots, activeSlot, slotRefs, engine }) {
  return (
    <div id="hud" hidden={!visible}>
      <PauseButton onPause={onPause} />
      <GameControls
        touchRefs={touchRefs}
        slots={slots}
        activeSlot={activeSlot}
        slotRefs={slotRefs}
        engine={engine}
      />
    </div>
  );
}
