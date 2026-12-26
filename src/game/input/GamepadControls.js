import { PADN } from '../../utils/constants.js';
import { unlockAudio } from '../audio/AudioManager.js';

export const pad = { held: {}, x: 0, y: 0, prev: [] };

export const padName = i => (i === undefined ? '—' : PADN[i] || 'Bouton ' + i);

export function readPad(binds, onPadCapture, onReadAdvance, onPress) {
  let p = null;
  try {
    p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected);
  } catch (e) {}
  if (!p) {
    if (pad.prev.length) {
      pad.held = {};
      pad.x = pad.y = 0;
      pad.prev = [];
    }
    return;
  }
  const on = p.buttons.map(b => b.pressed || b.value > 0.4);
  const dead = v => (Math.abs(v || 0) > 0.3 ? v : 0);
  const fresh = on.map((v, i) => v && !pad.prev[i]);
  pad.prev = on;
  pad.x = (on[15] ? 1 : 0) - (on[14] ? 1 : 0) || dead(p.axes[0]);
  pad.y = (on[13] ? 1 : 0) - (on[12] ? 1 : 0) || dead(p.axes[1]);
  pad.held = {};
  for (const a in binds.pad) if (on[binds.pad[a]]) pad.held[a] = true;
  const first = fresh.indexOf(true);
  if (first < 0) return;
  unlockAudio();
  if (onPadCapture && onPadCapture(first)) return;
  if (onReadAdvance && onReadAdvance()) return;
  for (const a in binds.pad) if (fresh[binds.pad[a]]) onPress(a);
}

export function assignPadBind(binds, a, value) {
  let lost = null;
  for (const k in binds.pad) {
    if (k !== a && binds.pad[k] === value) {
      delete binds.pad[k];
      lost = k;
    }
  }
  if (value === undefined) delete binds.pad[a];
  else binds.pad[a] = value;
  return lost;
}
