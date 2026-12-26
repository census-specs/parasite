import { TS } from '../../utils/constants.js';
import { boxHits } from '../world/WorldUtils.js';

export function findShape(x, y, shift, dx, dy, area) {
  const h0 = Math.sqrt(area);
  const shifts = shift ? [0, -3, 3, -6, 6] : [0];
  for (let i = 0; i <= 28; i++) {
    const ks = i === 0 ? [0] : [-i * 0.025, i * 0.025];
    for (const k of ks) {
      const h = h0 * Math.exp(k);
      const w = area / h;
      for (const s of shifts) {
        const nx = x + s;
        if (!boxHits(nx, y, w, h) && !boxHits(nx + dx * 10, y + dy * 10, w, h)) {
          return { k, w, h, x: nx };
        }
      }
    }
  }
  return null;
}

export function applyShape(sl, f, ev) {
  if (Math.abs(f.k - sl.k) > 0.12 && ev) ev('squeeze');
  sl.k = f.k;
  sl.w = f.w;
  sl.h = f.h;
}

export function stepX(S, sl, dx) {
  const sg = Math.sign(dx);
  let n = Math.abs(dx);
  while (n > 0) {
    const st = Math.min(1, n);
    const nx = sl.x + sg * st;
    if (!boxHits(nx, sl.y, sl.w, sl.h)) sl.x = nx;
    else {
      const f = findShape(nx, sl.y, false, sg, 0, sl.area);
      if (f) { applyShape(sl, f, S.ev); sl.x = nx; }
      else { sl.vx = 0; break; }
    }
    n -= st;
  }
}

export function stepY(S, sl, dy) {
  const sg = Math.sign(dy);
  let n = Math.abs(dy);
  while (n > 0) {
    const st = Math.min(1, n);
    const prevY = sl.y;
    const ny = prevY + sg * st;
    const hit = boxHits(sl.x, ny, sl.w, sl.h, sg > 0 ? { oneWay: true, prevY } : undefined);
    if (!hit) sl.y = ny;
    else {
      let f = null;
      if ((sg < 0 || sl.down) && boxHits(sl.x, ny, sl.w, sl.h)) {
        f = findShape(sl.x, ny, true, 0, sg, sl.area);
      }
      if (f) { applyShape(sl, f, S.ev); sl.x = f.x; sl.y = ny; }
      else {
        if (sg > 0) {
          const landY = Math.floor((ny - 0.001) / TS) * TS;
          if (prevY <= landY + 0.001 && !boxHits(sl.x, landY, sl.w, sl.h, { oneWay: true, prevY })) {
            sl.y = landY;
          }
          sl.onGround = true;
        }
        sl.vy = 0;
        break;
      }
    }
    n -= st;
  }
}

export function relax(sl) {
  if (sl.k === 0 || sl.duck) return;
  const kn = Math.abs(sl.k) < 0.04 ? 0 : sl.k - Math.sign(sl.k) * 0.04;
  const h = Math.sqrt(sl.area) * Math.exp(kn);
  const w = sl.area / h;
  if (!boxHits(sl.x, sl.y, w, h)) {
    sl.k = kn;
    sl.w = w;
    sl.h = h;
  }
}
