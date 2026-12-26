import { TS } from '../../utils/constants.js';
import { isFullSolidTile, isOneWayTile, isStickyTile } from './SurfaceClassification.js';
import { tileAt } from './Tiles.js';

/**
 * Teste la collision d'une boîte [x - w/2, y - h) .. [x + w/2, y) avec l'environnement.
 * Par défaut, seules les structures pleines (`solidForCharacters === 'full'`) bloquent.
 * Avec `opts.oneWay === true` et `opts.prevY !== undefined`, les plateformes traversables ('top')
 * bloquent uniquement lorsque l'entité descend depuis le dessus de leur surface supérieure.
 */
export function boxHits(x, y, w, h, opts) {
  const x0 = Math.floor((x - w / 2) / TS);
  const x1 = Math.floor((x + w / 2 - 0.001) / TS);
  const y0 = Math.floor((y - h) / TS);
  const y1 = Math.floor((y - 0.001) / TS);
  const checkOneWay = !!(opts && opts.oneWay && opts.prevY !== undefined);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const c = tileAt(tx, ty);
      if (isFullSolidTile(c)) return true;
      if (checkOneWay && isOneWayTile(c)) {
        const topY = ty * TS;
        if (opts.prevY <= topY + 0.05 && y > topY) return true;
      }
    }
  }
  return false;
}

export function lineClear(x0, y0, x1, y1) {
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    if (isFullSolidTile(tileAt(Math.floor((x0 + (x1 - x0) * t) / TS), Math.floor((y0 + (y1 - y0) * t) / TS)))) return false;
  }
  return true;
}

export const mouthOf = sl => ({ x: sl.x + sl.face * sl.w * 0.2, y: sl.y - sl.h * 0.55 });

export function adj(sl, side) {
  const out = [];
  if (side === 'U') {
    const ty = Math.floor((sl.y - sl.h - 1.05) / TS);
    for (const f of [0.15, 0.5, 0.85]) out.push(tileAt(Math.floor((sl.x - sl.w / 2 + sl.w * f) / TS), ty));
  } else {
    const tx = Math.floor((side === 'L' ? sl.x - sl.w / 2 - 1.05 : sl.x + sl.w / 2 + 1.05) / TS);
    for (const f of [0.1, 0.5, 0.9]) out.push(tileAt(tx, Math.floor((sl.y - sl.h + sl.h * f) / TS)));
  }
  return out;
}

export const touches = (sl, side) => adj(sl, side).some(c => isStickyTile(c));

export function groundDist(sl) {
  const checkOneWay = sl.vy >= 0;
  for (let d = 0; d <= 16; d += 2) {
    if (boxHits(sl.x, sl.y + d + 0.6, sl.w, sl.h, checkOneWay ? { oneWay: true, prevY: sl.y } : undefined)) return d;
  }
  return 99;
}
