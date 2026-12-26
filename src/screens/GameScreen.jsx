import { DialogBox } from '../components/DialogBox.jsx';
import { GameHUD } from '../components/GameHUD.jsx';

export function GameScreen({
  hudVisible,
  reader,
  readerRef,
  bulleRef,
  touchRefs,
  slots,
  activeSlot,
  slotRefs,
  trainingStatus,
  engine
}) {
  return (
    <>
      <GameHUD
        visible={hudVisible}
        onPause={() => engine.togglePause()}
        touchRefs={touchRefs}
        slots={slots}
        activeSlot={activeSlot}
        slotRefs={slotRefs}
        engine={engine}
      />
      {hudVisible && trainingStatus && !reader && (trainingStatus.radioText || trainingStatus.currentTip) ? (
        <div
          className={`training-radio speaker-${trainingStatus.radioSpeaker || 'general'}`}
          aria-live="polite"
        >
          {trainingStatus.radioText ? (
            <div>
              <span className="training-radio-speaker">
                {trainingStatus.radioSpeakerLabel || 'Général'}
              </span>
              <span>{trainingStatus.radioText}</span>
            </div>
          ) : null}
          {trainingStatus.currentTip ? (
            <span className="training-tip">{trainingStatus.currentTip}</span>
          ) : null}
        </div>
      ) : null}
      <DialogBox
        reader={reader}
        readerRef={readerRef}
        bulleRef={bulleRef}
        onAdvance={() => engine.advanceSign()}
      />
    </>
  );
}
