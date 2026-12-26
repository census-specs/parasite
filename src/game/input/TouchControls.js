import { unlockAudio } from '../audio/AudioManager.js';

export const touch = {
  fire: false,
  duck: false,
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  abs: false
};

export const touchState = {
  mouseAim: false,
  fireVec: null,
  joyId: null,
  stickRaw: null,
  fireId: null
};

export function createTouchBinder(refs, inp, syncKeys) {
  const { joy, joyBase, knob, bA, bJ, bF, bD, aimDot } = refs;

  function readStick() {
    if (!touchState.stickRaw) return;
    const { dx, dy, R0 } = touchState.stickRaw;
    const walk = Math.hypot(dx, dy) > R0 * 0.22;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    touch.left = walk && dx < 0 && ax > ay * 0.42;
    touch.right = walk && dx > 0 && ax > ay * 0.42;
    touch.up = walk && dy < 0 && ay > ax * 0.9;
    touch.down = walk && dy > 0 && ay > ax * 0.9;
    syncKeys();
  }

  function moveStick(e) {
    if (!joyBase || !knob) return;
    const r = joyBase.getBoundingClientRect();
    const R0 = r.width / 2;
    const dx = e.clientX - (r.left + R0);
    const dy = e.clientY - (r.top + R0);
    const d = Math.hypot(dx, dy);
    const k = d > R0 * 0.62 ? R0 * 0.62 / d : 1;
    knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    touchState.stickRaw = { dx, dy, R0 };
    readStick();
  }

  function resetStick() {
    touchState.joyId = null;
    touchState.stickRaw = null;
    touch.left = touch.right = touch.up = touch.down = false;
    if (knob) knob.style.transform = '';
    if (joy) joy.classList.remove('on');
    syncKeys();
  }

  function resetHeld() {
    touch.fire = touch.duck = touch.jump = touch.abs = false;
    touchState.mouseAim = false;
    touchState.fireVec = null;
    if (aimDot) aimDot.style.opacity = 0;
    inp.firePressed = false;
    for (const el of [bA, bJ, bF, bD]) {
      if (el) el.classList.remove('on');
    }
    syncKeys();
  }

  function moveFire(e) {
    if (!bF || !aimDot) return;
    const r = bF.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d < 22) {
      touchState.fireVec = null;
      aimDot.style.opacity = 0;
    } else {
      let a = Math.atan2(dy, dx);
      const q = Math.round(a / (Math.PI / 4)) * (Math.PI / 4);
      if (Math.abs(a - q) < 0.13) a = q;
      touchState.fireVec = [Math.cos(a), Math.sin(a)];
      aimDot.style.opacity = 1;
      aimDot.style.transform = `translate(${touchState.fireVec[0] * 46}px, ${touchState.fireVec[1] * 46}px)`;
    }
    syncKeys();
  }

  function resetFire() {
    touchState.fireId = null;
    touchState.fireVec = null;
    touch.fire = false;
    if (bF) bF.classList.remove('on');
    if (aimDot) aimDot.style.opacity = 0;
    syncKeys();
  }

  const cleanups = [];

  if (joy) {
    const onDown = e => {
      e.preventDefault();
      unlockAudio();
      touchState.joyId = e.pointerId;
      try { joy.setPointerCapture(e.pointerId); } catch (x) {}
      joy.classList.add('on');
      moveStick(e);
    };
    const onMove = e => {
      if (e.pointerId === touchState.joyId) moveStick(e);
    };
    const onUp = e => {
      if (e.pointerId === touchState.joyId) resetStick();
      resetHeld();
    };
    joy.addEventListener('pointerdown', onDown);
    joy.addEventListener('pointermove', onMove);
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      joy.addEventListener(ev, onUp);
    }
    cleanups.push(() => {
      joy.removeEventListener('pointerdown', onDown);
      joy.removeEventListener('pointermove', onMove);
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        joy.removeEventListener(ev, onUp);
      }
    });
  }

  function hold(el, on, off) {
    if (!el) return;
    const onDown = e => {
      unlockAudio();
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      el.classList.add('on');
      on();
      syncKeys();
    };
    const up = () => {
      el.classList.remove('on');
      off();
      syncKeys();
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    cleanups.push(() => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    });
  }

  hold(bJ, () => { if (!touch.jump) inp.jumpPressed = true; touch.jump = true; }, () => { touch.jump = false; });
  hold(bA, () => { touch.abs = true; }, () => { touch.abs = false; });
  hold(bD, () => { touch.duck = true; }, () => { touch.duck = false; });

  if (bF) {
    const onDown = e => {
      e.preventDefault();
      unlockAudio();
      touchState.fireId = e.pointerId;
      try { bF.setPointerCapture(e.pointerId); } catch (x) {}
      bF.classList.add('on');
      touch.fire = true;
      inp.firePressed = true;
      moveFire(e);
    };
    const onMove = e => {
      if (e.pointerId === touchState.fireId) moveFire(e);
    };
    const onUp = e => {
      if (e.pointerId === touchState.fireId) resetFire();
    };
    bF.addEventListener('pointerdown', onDown);
    bF.addEventListener('pointermove', onMove);
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      bF.addEventListener(ev, onUp);
    }
    cleanups.push(() => {
      bF.removeEventListener('pointerdown', onDown);
      bF.removeEventListener('pointermove', onMove);
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        bF.removeEventListener(ev, onUp);
      }
    });
  }

  return {
    resetStick,
    resetHeld,
    resetFire,
    destroy: () => cleanups.forEach(fn => fn())
  };
}
