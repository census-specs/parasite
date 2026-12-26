import { COLS, ROWS, TS } from '../../utils/constants.js';

export const viewport = {
  VW: 400,
  VH: 226,
  HUD_L: 0,
  HUD_T: 0,
  K: 1,
  cacheScale: 0
};

export const cam = { x: 0, y: 0 };

let cache = null;

export function getLevelCache() {
  return cache;
}

export function clearLevelCache() {
  cache = null;
  viewport.cacheScale = 0;
}

export function invalidateLevelCache() {
  cache = null;
}

export function ensureLevelCache(makeLevelCache) {
  if (!cache && viewport.cacheScale > 0) {
    cache = makeLevelCache(viewport.cacheScale);
  }
  return cache;
}

export function fitViewport(appEl, cvEl, saEl, makeLevelCache) {
  if (!appEl || !cvEl || !saEl) return;
  const W = appEl.clientWidth;
  const H = appEl.clientHeight;
  if (!W || !H) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const land = W >= H * 1.15;
  let sc = land ? H / 226 : W / 320;
  viewport.VW = W / sc;
  viewport.VH = H / sc;
  if (viewport.VW > 560) {
    sc = W / 560;
    viewport.VW = 560;
    viewport.VH = H / sc;
  }
  if (!land) {
    viewport.VH = Math.min(viewport.VH, 410, Math.max(280, (H - 250) / sc));
  }
  const cw = viewport.VW * sc;
  const ch = viewport.VH * sc;
  cvEl.style.width = cw + 'px';
  cvEl.style.height = ch + 'px';
  viewport.K = sc * dpr;
  cvEl.width = Math.round(cw * dpr);
  cvEl.height = Math.round(ch * dpr);
  const want = Math.max(1, Math.min(2.5, viewport.K));
  if (!cache || Math.abs(want - viewport.cacheScale) / viewport.cacheScale > 0.2) {
    viewport.cacheScale = want;
    cache = makeLevelCache(want);
  }
  const cs = getComputedStyle(saEl);
  viewport.HUD_L = (parseFloat(cs.paddingLeft) || 0) / sc;
  viewport.HUD_T = (parseFloat(cs.paddingTop) || 0) / sc;
}

export function updateCamera(S, state) {
  const sl = S.sl;
  const tx = sl.x + (sl.aim ? sl.aim[0] * 60 : sl.face * 36) - viewport.VW / 2;
  const ty = sl.y - viewport.VH * 0.62 + (sl.aim ? sl.aim[1] * 30 : 0);
  if (state === 'menu') {
    cam.x = 0;
    cam.y = ROWS * TS - viewport.VH;
  } else {
    const f = sl.ride ? 2.2 : 1;
    cam.x += (tx - cam.x) * 0.09 * f;
    cam.y += (ty - cam.y) * 0.1 * f;
  }
  const maxCols = S.levelCols || (S.isTraining ? 129 : COLS);
  cam.x = Math.max(0, Math.min(Math.max(0, maxCols * TS - viewport.VW), cam.x));
  cam.y = Math.max(0, Math.min(ROWS * TS - viewport.VH, cam.y));
}

export function snapCameraToPlayer(S) {
  const maxCols = S.levelCols || (S.isTraining ? 129 : COLS);
  cam.x = Math.max(0, Math.min(Math.max(0, maxCols * TS - viewport.VW), S.sl.x - viewport.VW / 2));
  cam.y = ROWS * TS - viewport.VH;
}
