import { AbsorbIcon, DuckIcon, FireIcon, JoyArrowsIcon, JumpIcon } from './common/Icons.jsx';
import { PowerSlots } from './PowerSlots.jsx';

export function GameControls({ touchRefs, slots, activeSlot, slotRefs, engine }) {
  return (
    <div id="controls">
      <div id="joy" role="application" aria-label="Joystick" ref={el => { touchRefs.current.joy = el; }}>
        <div id="joyBase" ref={el => { touchRefs.current.joyBase = el; }}>
          <JoyArrowsIcon />
          <div id="knob" ref={el => { touchRefs.current.knob = el; }} />
        </div>
      </div>

      <PowerSlots slots={slots} activeSlot={activeSlot} slotRefs={slotRefs} engine={engine} />

      <div id="acts">
        <button id="bA" className="pad" aria-label="Avaler" ref={el => { touchRefs.current.bA = el; }}>
          <AbsorbIcon />
        </button>
        <button id="bF" className="pad" aria-label="Tirer" ref={el => { touchRefs.current.bF = el; }}>
          <FireIcon />
          <i id="aimDot" ref={el => { touchRefs.current.aimDot = el; }} />
        </button>
        <button id="bD" className="pad" aria-label="Se baisser" ref={el => { touchRefs.current.bD = el; }}>
          <DuckIcon />
        </button>
        <button id="bJ" className="pad" aria-label="Sauter" ref={el => { touchRefs.current.bJ = el; }}>
          <JumpIcon />
        </button>
      </div>
    </div>
  );
}
