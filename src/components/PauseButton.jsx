import { PauseIcon } from './common/Icons.jsx';

export function PauseButton({ onPause }) {
  return (
    <button id="pauseBtn" className="pad" aria-label="Pause" onClick={onPause}>
      <PauseIcon />
    </button>
  );
}
