import { DROP_COLS, TS } from '../../utils/constants.js';
import { isFullSolidTile, isSupportTile } from '../world/SurfaceClassification.js';
import { tileAt } from '../world/Tiles.js';

export const parts = [];

export function clearParts() {
  parts.length = 0;
}

export function burst(x, y, n, col, o) {
  o = o || {};
  for (let i = 0; i < n; i++) {
    const a = (o.a0 !== undefined ? o.a0 : 0) + Math.random() * (o.spread !== undefined ? o.spread : 6.28);
    const s = (o.v || 2) * (0.4 + Math.random() * 0.8);
    parts.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0,
      max: (o.life || 36) * (0.7 + Math.random() * 0.6),
      r: (o.r || 2) * (0.6 + Math.random() * 0.7),
      col,
      g: o.g === undefined ? 0.15 : o.g
    });
  }
}

export function splatter(x, y, w, h) {
  parts.push({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0, max: 10, r: 6, col: '#e8ffc8', g: 0 });
  const n = 42;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.2832;
    const big = i < 7 ? 1 : (i < 20 ? 0.62 : 0.34);
    const sp = 1.2 + Math.random() * 4.2;
    parts.push({
      kind: 'drop',
      x: x + Math.cos(a) * w * 0.3 * Math.random(),
      y: y + Math.sin(a) * h * 0.3 * Math.random(),
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1.8,
      r: (1.3 + Math.random() * 1.2) + big * 2.6,
      life: 0,
      max: 130 + Math.random() * 40,
      col: DROP_COLS[i % DROP_COLS.length],
      stuck: false
    });
  }
}

export function reform(x, y) {
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * 6.2832;
    const d = 26 + Math.random() * 18;
    parts.push({
      kind: 'in',
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d,
      tx: x,
      ty: y,
      vx: 0,
      vy: 0,
      life: 0,
      max: 22,
      r: 1.6 + Math.random() * 1.6,
      col: DROP_COLS[i % 5],
      g: 0
    });
  }
}

export function airSuck(x, y, r) {
  const a = Math.random() * 6.28;
  const d = r + 14 + Math.random() * 10;
  parts.push({
    kind: 'in',
    x: x + Math.cos(a) * d,
    y: y + Math.sin(a) * d,
    tx: x,
    ty: y,
    vx: 0,
    vy: 0,
    life: 0,
    max: 14,
    r: 1.2 + Math.random() * 1.2,
    col: 'rgba(235,250,255,.9)',
    g: 0
  });
}

export function suckFX(sl) {
  const f = sl.face;
  const mx = sl.x + f * sl.w * 0.2;
  const my = sl.y - sl.h * 0.55;
  const d = 26 + Math.random() * 46;
  const an = (Math.random() - 0.5) * 1.4;
  parts.push({
    kind: 'in',
    x: mx + f * Math.cos(an) * d,
    y: my + Math.sin(an) * d,
    tx: mx,
    ty: my,
    vx: 0,
    vy: 0,
    life: 0,
    max: 14,
    r: 1 + Math.random() * 1.3,
    col: 'rgba(225,253,255,.9)',
    g: 0
  });
}

function stepDrop(p) {
  if (p.stuck) return;
  p.vy += 0.28;
  p.vx *= 0.995;
  let nx = p.x + p.vx;
  let ny = p.y + p.vy;
  if (isFullSolidTile(tileAt(Math.floor(nx / TS), Math.floor(p.y / TS)))) { p.vx *= -0.35; nx = p.x; }
  if (isSupportTile(tileAt(Math.floor(nx / TS), Math.floor(ny / TS)))) {
    if (p.vy > 0) {
      if (p.vy > 2.4) { p.vy *= -0.36; p.vx *= 0.7; ny = p.y; }
      else { p.stuck = true; ny = Math.floor(ny / TS) * TS - 0.2; p.vx = p.vy = 0; }
    } else { p.vy *= -0.3; ny = p.y; }
  }
  p.x = nx;
  p.y = ny;
}

export function updateParts() {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life++;
    if (p.kind === 'drop') stepDrop(p);
    else if (p.kind === 'in') { p.x += (p.tx - p.x) * 0.17; p.y += (p.ty - p.y) * 0.17; }
    else if (p.kind !== 'ring') { p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; }
    if (p.life >= p.max) parts.splice(i, 1);
  }
}
