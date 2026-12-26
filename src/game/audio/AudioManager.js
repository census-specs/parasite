let au = null;
let muted = false;

export function setMuted(val) {
  muted = !!val;
}

export function isMuted() {
  return muted;
}

export function beep(f, d, type, vol, slide) {
  if (muted || !au) return;
  try {
    const o = au.createOscillator();
    const g = au.createGain();
    const t = au.currentTime;
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(vol || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(au.destination);
    o.start(t);
    o.stop(t + d);
  } catch (e) {}
}

export function unlockAudio() {
  if (!au) {
    try {
      au = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  }
  if (au && au.state === 'suspended') au.resume();
}

export const sfx = {
  jump: () => beep(300, 0.14, 'sine', 0.09, 620),
  land: v => beep(120, 0.1, 'sine', Math.min(0.12, v * 0.012), 70),
  bounce: () => beep(180, 0.32, 'sine', 0.12, 900),
  crumb: () => { beep(880, 0.07, 'triangle', 0.07); setTimeout(() => beep(1320, 0.1, 'triangle', 0.07), 55); },
  die: () => beep(260, 0.4, 'sawtooth', 0.07, 60),
  squeeze: () => beep(420, 0.12, 'sine', 0.05, 200),
  splash: () => beep(500, 0.12, 'triangle', 0.05, 250),
  stomp: () => beep(200, 0.12, 'square', 0.06, 90),
  cp: () => { beep(660, 0.1, 'triangle', 0.08); setTimeout(() => beep(990, 0.18, 'triangle', 0.08), 90); },
  hurt: () => beep(240, 0.18, 'square', 0.07, 80),
  heal: () => {
    beep(520, 0.1, 'sine', 0.09);
    setTimeout(() => beep(780, 0.1, 'sine', 0.09), 80);
    setTimeout(() => beep(1040, 0.16, 'sine', 0.08), 160);
  },
  toxic: () => beep(130, 0.3, 'sawtooth', 0.05, 100),
  duct: k => beep(k === 'nerf' ? 500 : k === 'vaisseau' ? 90 : 250, 0.45, k === 'nerf' ? 'square' : 'sine', 0.05, k === 'nerf' ? 1800 : 700),
  ductOut: () => beep(700, 0.18, 'sine', 0.09, 250),
  alert: () => beep(600, 0.14, 'square', 0.05, 900),
  rumble: () => beep(70, 0.6, 'sawtooth', 0.08, 90),
  slam: () => beep(110, 0.35, 'square', 0.12, 40),
  inhale: () => beep(160, 0.5, 'sawtooth', 0.035, 520),
  pulled: () => beep(700, 0.06, 'triangle', 0.04, 900),
  gulp: () => {
    beep(330, 0.09, 'sine', 0.11, 130);
    setTimeout(() => beep(210, 0.13, 'sine', 0.11, 90), 120);
    setTimeout(() => beep(520, 0.12, 'triangle', 0.07, 760), 300);
  },
  resist: () => beep(140, 0.22, 'square', 0.05, 90),
  coil: () => beep(200, 0.2, 'triangle', 0.05, 320),
  spring: c => beep(150, 0.4, 'sine', 0.12, 500 + c * 700),
  inflate: () => beep(240, 0.28, 'sine', 0.07, 560),
  stick: () => beep(210, 0.09, 'triangle', 0.06, 110),
  peel: () => beep(320, 0.1, 'triangle', 0.05, 150),
  deflate: () => beep(420, 0.25, 'sine', 0.05, 160),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.22, 'triangle', 0.09), i * 120))
};
