import { unlockAudio } from '../audio/AudioManager.js';
import { cam, viewport } from '../engine/Camera.js';
import { pad } from './GamepadControls.js';
import { keys, learnKey } from './KeyboardControls.js';
import { touch, touchState } from './TouchControls.js';

export function createInputState() {
  return {
    aimOn: false,
    ax: 1,
    ay: 0,
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    absorb: false,
    jumpPressed: false,
    firePressed: false,
    manualAim: false,
    show: false
  };
}

export function createInputManager(getCtx, inp) {
  let lockAim = null;
  let lockWait = 0;

  const has = a => {
    const { binds } = getCtx();
    return (binds.keys[a] || []).some(c => keys.has(c)) || !!pad.held[a];
  };

  const actionOf = code => {
    const { binds } = getCtx();
    return Object.keys(binds.keys).find(a => binds.keys[a].includes(code));
  };

  function lockedDirection() {
    const { S } = getCtx();
    let x = (has('R') ? 1 : 0) - (has('L') ? 1 : 0) || pad.x;
    let y = (has('D') ? 1 : 0) - (has('U') ? 1 : 0) || pad.y;
    if (!x && !y && (touch.left || touch.right || touch.up || touch.down)) {
      x = touch.right ? 1 : touch.left ? -1 : 0;
      y = touch.down ? 1 : touch.up ? -1 : 0;
    }
    if (!lockAim) lockAim = [S.sl.face, 0];
    if (!x && !y) { lockWait = 0; return lockAim; }
    const d = Math.hypot(x, y);
    const v = [x / d, y / d];
    const release = lockAim[0] && lockAim[1] && ((!v[0] && v[1] * lockAim[1] > 0) || (!v[1] && v[0] * lockAim[0] > 0));
    if (release && ++lockWait < 8) return lockAim;
    lockWait = 0;
    lockAim = v;
    return lockAim;
  }

  function syncKeys() {
    const { S } = getCtx();
    const aiming = has('V');
    inp.left = has('L') || pad.x < -0.4 || touch.left;
    inp.right = has('R') || pad.x > 0.4 || touch.right;
    inp.up = has('U') || pad.y < -0.6 || touch.up;
    inp.absorb = has('A') || touch.abs;
    inp.jump = has('J') || touch.jump;
    inp.down = has('D') || touch.duck || ((touch.down || pad.y > 0.6) && !!(S.sl.stick || S.sl.inWater));
    inp.aimOn = has('F') || touch.fire || touchState.mouseAim;
    inp.manualAim = !!(aiming || touchState.mouseAim || touchState.fireVec);
    let x = 0;
    let y = 0;
    if (aiming) {
      if (!touchState.mouseAim) [inp.ax, inp.ay] = lockedDirection();
      inp.left = inp.right = inp.up = inp.down = false;
      inp.show = true;
      return;
    }
    lockAim = null;
    if (touchState.mouseAim) {
      inp.show = true;
      return;
    }
    if (touchState.fireVec) [x, y] = touchState.fireVec;
    else if (has('F')) {
      x = inp.right ? 1 : inp.left ? -1 : 0;
      y = inp.up ? -1 : (has('D') || pad.y > 0.6) && !S.sl.onGround ? 1 : 0;
    }
    inp.show = inp.aimOn;
    if (!x && !y) x = inp.right ? 1 : inp.left ? -1 : S.sl.face;
    const d = Math.hypot(x, y);
    inp.ax = x / d;
    inp.ay = y / d;
  }

  function press(a) {
    const ctx = getCtx();
    if (a === 'P') {
      if (
        ctx.activeScreen !== 'settings' &&
        ctx.activeScreen !== 'binds' &&
        ctx.activeScreen !== 'missions'
      ) {
        ctx.togglePause();
      }
      return;
    }
    if (ctx.state !== 'play') return;
    if (a === 'J') inp.jumpPressed = true;
    if (a === 'F') inp.firePressed = true;
    if (a === 'S1' || a === 'S2' || a === 'S3') ctx.useSlot(+a[1] - 1);
    if (a === 'I') ctx.tryRead();
  }

  function aimAt(e, cvEl) {
    const { S } = getCtx();
    const r = cvEl.getBoundingClientRect();
    const sc = r.width / viewport.VW;
    const x = (e.clientX - r.left) / sc + cam.x - S.sl.x;
    const y = (e.clientY - r.top) / sc + cam.y - (S.sl.y - S.sl.h / 2);
    const d = Math.hypot(x, y) || 1;
    inp.ax = x / d;
    inp.ay = y / d;
  }

  function bindGlobalListeners(cvEl, onBlurReset) {
    const onKeyDownCapture = e => {
      const ctx = getCtx();
      if (!ctx.waiting) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      learnKey(e);
      if (e.code === 'Escape') {
        ctx.cancelWaitBind();
        return;
      }
      if (e.code === 'Delete' || e.code === 'Backspace') {
        ctx.assignBind(undefined);
        return;
      }
      if (ctx.waiting.i !== 'pad' && e.code) ctx.assignBind(e.code);
    };

    const onKeyDown = e => {
      const ctx = getCtx();
      learnKey(e);
      if (ctx.state === 'read') {
        e.preventDefault();
        if (e.code === 'Escape') ctx.closeSign();
        else if (!e.repeat) ctx.advanceSign();
        return;
      }
      if (e.code === 'Escape') {
        if (ctx.activeScreen === 'missions') return;
        if (ctx.activeScreen === 'binds') ctx.closeBinds();
        else if (ctx.activeScreen === 'settings') ctx.closeSettings();
        else if (ctx.activeScreen === 'arsenal') ctx.goHome();
        else ctx.togglePause();
        return;
      }
      const a = actionOf(e.code);
      if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
      if (a === 'P') {
        if (!e.repeat) press(a);
        return;
      }
      if (ctx.state !== 'play') return;
      e.preventDefault();
      unlockAudio();
      if (!e.repeat && !has(a)) {
        keys.add(e.code);
        press(a);
      } else keys.add(e.code);
      syncKeys();
    };

    const onKeyUp = e => {
      if (keys.delete(e.code)) syncKeys();
    };

    const onBlur = () => {
      const ctx = getCtx();
      keys.clear();
      onBlurReset();
      touch.jump = touch.abs = false;
      syncKeys();
      if (ctx.state === 'play') ctx.togglePause(true);
    };

    const onContextMenu = e => e.preventDefault();

    const onCanvasDown = e => {
      const ctx = getCtx();
      e.preventDefault();
      unlockAudio();
      if (ctx.state !== 'play') return;
      if (ctx.S.near) {
        ctx.tryRead();
        return;
      }
      if (e.pointerType === 'mouse') {
        touchState.mouseAim = true;
        try { cvEl.setPointerCapture(e.pointerId); } catch (x) {}
        aimAt(e, cvEl);
        syncKeys();
      }
    };

    const onCanvasMove = e => {
      if (touchState.mouseAim) aimAt(e, cvEl);
    };

    const onCanvasUp = () => {
      if (touchState.mouseAim) {
        touchState.mouseAim = false;
        syncKeys();
      }
    };

    window.addEventListener('keydown', onKeyDownCapture, true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('contextmenu', onContextMenu);
    if (cvEl) {
      cvEl.addEventListener('pointerdown', onCanvasDown);
      cvEl.addEventListener('pointermove', onCanvasMove);
      cvEl.addEventListener('pointerup', onCanvasUp);
      cvEl.addEventListener('pointercancel', onCanvasUp);
    }

    return () => {
      window.removeEventListener('keydown', onKeyDownCapture, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('contextmenu', onContextMenu);
      if (cvEl) {
        cvEl.removeEventListener('pointerdown', onCanvasDown);
        cvEl.removeEventListener('pointermove', onCanvasMove);
        cvEl.removeEventListener('pointerup', onCanvasUp);
        cvEl.removeEventListener('pointercancel', onCanvasUp);
      }
    };
  }

  return {
    has,
    actionOf,
    syncKeys,
    press,
    lockedDirection,
    aimAt,
    bindGlobalListeners
  };
}
