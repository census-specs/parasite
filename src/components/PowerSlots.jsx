import { useMemo } from 'react';
import { PAL, WEAPONS } from '../utils/constants.js';

export function PowerSlots({ slots, activeSlot, slotRefs, engine }) {
  const canvasRefCallbacks = useMemo(
    () => [0, 1, 2].map(i => el => {
      slotRefs.current[i] = el;
      engine.setSlotCanvas(i, el);
    }),
    [engine, slotRefs]
  );

  return (
    <div id="slots" role="group" aria-label="Pouvoirs">
      {[0, 1, 2].map(i => {
        const s = slots[i];
        const on = activeSlot === i;
        const color = s ? PAL[s.w].mid : 'rgba(255,244,234,.35)';
        const label = s
          ? `Emplacement ${i + 1} : ${WEAPONS[s.w].nom}, ${s.ammo} tirs${on ? ', actif' : ''}`
          : `Emplacement ${i + 1} : vide`;
        return (
          <button
            key={i}
            className={`slot${s ? ' full' : ''}${on ? ' on' : ''}`}
            data-i={i}
            aria-pressed={on}
            aria-label={label}
            style={{ '--c': color }}
            onPointerDown={e => {
              e.preventDefault();
              engine.unlockAudio();
              engine.useSlot(i);
            }}
            onClick={e => {
              if (e.detail === 0) engine.useSlot(i);
            }}
          >
            <canvas
              width="88"
              height="64"
              aria-hidden="true"
              ref={canvasRefCallbacks[i]}
            />
            <small>{s ? WEAPONS[s.w].nom : 'vide'}</small>
            <b>{s ? s.ammo : ''}</b>
          </button>
        );
      })}
    </div>
  );
}
