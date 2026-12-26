import { AREA, GMAX, TS } from '../../utils/constants.js';
import { isElasticTile } from '../world/SurfaceClassification.js';
import { tileAt } from '../world/Tiles.js';
import { boxHits, touches } from '../world/WorldUtils.js';
import { relax, stepX, stepY } from './Collision.js';

export function startStick(S, sl, side) {
  sl.stick = side;
  sl.vx = sl.vy = 0;
  sl.floating = false;
  sl.coyote = 0;
  sl.buf = 0;
  sl.onGround = false;
  S.ev('stick', side);
}

export function updateInflation(sl) {
  const target = sl.floating ? 1 : 0;
  const d = target - sl.inf;
  const ninf = Math.abs(d) < 0.01 ? target : sl.inf + d * 0.12;
  const area = AREA * (1 + 0.9 * ninf);
  const h = Math.sqrt(area) * Math.exp(sl.k);
  const w = area / h;
  if (ninf > sl.inf && boxHits(sl.x, sl.y, w, h)) return;
  sl.inf = ninf;
  sl.area = area;
  sl.w = w;
  sl.h = h;
}

export function stuckStep(S, sl, inp, dir, edge) {
  const side = sl.stick;
  sl.vx = 0;
  sl.vy = 0;
  sl.floating = false;
  sl.onGround = false;
  if (!touches(sl, side)) {
    if (side !== 'U' && inp.up) { sl.vy = -3.2; sl.vx = side === 'L' ? -1.8 : 1.8; sl.cool = 10; }
    sl.stick = null;
    return;
  }
  sl.gauge = Math.min(GMAX, sl.gauge + 0.6);
  if (edge) {
    sl.stick = null;
    sl.buf = 0;
    sl.cool = 14;
    if (side === 'U') sl.vy = 1.5;
    else { sl.vy = -6.8; sl.vx = side === 'L' ? 2.4 : -2.4; sl.face = side === 'L' ? 1 : -1; S.ev('jump'); }
    return;
  }
  if (side === 'U') {
    if (inp.down) { sl.stick = null; sl.vy = 1; sl.cool = 18; S.ev('peel'); return; }
    if (dir) { sl.face = dir; stepX(S, sl, dir * 1.3); }
  } else {
    if (side === 'L' ? dir > 0 : dir < 0) { sl.stick = null; sl.vx = dir * 1.4; sl.vy = -1; sl.cool = 14; S.ev('peel'); return; }
    if (inp.up) {
      const y0 = sl.y;
      stepY(S, sl, -1.3);
      if (Math.abs(sl.y - y0) < 0.4 && touches(sl, 'U')) sl.stick = 'U';
    } else if (inp.down) {
      stepY(S, sl, 1.5);
      if (sl.onGround) { sl.stick = null; sl.cool = 8; }
    }
  }
}

export function freeStep(S, sl, inp, dir, edge) {
  if (edge && !sl.onGround && sl.coyote === 0 && !sl.inWater && sl.gauge > 8 && !sl.floating) {
    sl.floating = true;
    sl.buf = 0;
    S.ev('inflate');
  }
  if (sl.floating && (sl.onGround || sl.gauge <= 0)) {
    if (sl.gauge <= 0) S.ev('deflate');
    sl.floating = false;
  }
  const flat = sl.k < -0.2;
  const maxV = (sl.inWater ? 1.3 : (sl.floating ? 1.7 : (flat ? 1.4 : 2.1))) * (sl.abs > 0 ? 0.6 : 1) * (sl.slow > 0 ? 0.55 : 1);
  const acc = sl.inWater ? 0.12 : (sl.onGround ? 0.30 : 0.20);
  if (dir) {
    let a = acc;
    if (sl.vx * dir < 0) a *= 2.6;
    if (sl.vx === 0) sl.vx = dir * 0.7;
    sl.vx = Math.max(-maxV, Math.min(maxV, sl.vx + dir * a));
  } else {
    const fr = sl.inWater ? 0.03 : (sl.onGround ? 0.25 : 0.03);
    sl.vx = Math.abs(sl.vx) <= fr ? 0 : sl.vx - Math.sign(sl.vx) * fr;
  }
  if (sl.inWater) {
    sl.vy += 0.09;
    if (inp.jump) sl.vy -= 0.24;
    if (inp.down) sl.vy += 0.2;
    sl.vy = Math.max(-1.9, Math.min(1.5, sl.vy));
    const surface = tileAt(Math.floor(sl.x / TS), Math.floor((sl.y - sl.h - 2) / TS)) !== '~';
    if (sl.buf > 0 && surface) { sl.vy = -6.4; sl.buf = 0; S.ev('jump'); }
  } else if (sl.floating) {
    if (inp.jump) { sl.vy += sl.vy > -1.7 ? -0.22 : 0.35; sl.gauge -= 0.9; }
    else if (!inp.down) { sl.vy = sl.vy < 0 ? sl.vy + 0.35 : Math.min(sl.vy + 0.07, 0.9); sl.gauge -= 0.25; }
    sl.bounce = false;
  } else {
    if (sl.buf > 0 && sl.coyote > 0) {
      sl.vy = sl.slow > 0 ? -6.2 : -7.4;
      sl.buf = 0;
      sl.coyote = 0;
      sl.onGround = false;
      sl.sqv += 0.07;
      S.ev('jump');
    }
    if (sl.vy >= 0) sl.bounce = false;
    const g = (sl.vy < 0 && !inp.jump && !sl.bounce) ? 1.15 : 0.5;
    sl.vy = Math.min(sl.vy + g, 9);
  }
  if (inp.down && !sl.onGround && !sl.inWater && sl.vy > -2) {
    sl.vy = sl.floating ? Math.min(sl.vy + 0.6, 4.5) : Math.min(sl.vy + 0.9, 11);
    sl.bounce = false;
  }
  const pvy = sl.vy;
  sl.onGround = false;
  stepX(S, sl, sl.vx);
  stepY(S, sl, sl.vy);
  sl.duck = sl.down && sl.onGround && !sl.inWater && !sl.floating;
  if (sl.duck) {
    const k = Math.max(-0.45, sl.k - 0.09);
    const h = Math.sqrt(sl.area) * Math.exp(k);
    const w = sl.area / h;
    if (sl.k > -0.45 && !boxHits(sl.x, sl.y, w, h)) { sl.k = k; sl.w = w; sl.h = h; }
  }
  relax(sl);
  if (sl.onGround) {
    if (pvy > 2.5) S.ev('land', pvy);
    sl.gauge = Math.min(GMAX, sl.gauge + 1.6);
    const ty = Math.floor((sl.y + 0.5) / TS);
    for (let tx = Math.floor((sl.x - sl.w / 2) / TS); tx <= Math.floor((sl.x + sl.w / 2 - 0.001) / TS); tx++) {
      if (isElasticTile(tileAt(tx, ty)) && Math.abs(sl.x - (tx * TS + 8)) < 8) {
        sl.vy = -11.2;
        sl.bounce = true;
        sl.onGround = false;
        sl.sqv -= 0.12;
        S.ev('bounce', tx * TS + 8, ty * TS);
        break;
      }
    }
  }
  const target = sl.onGround ? 0 : Math.max(-0.28, Math.min(0.1, -Math.abs(sl.vy) * 0.03));
  if (sl.onGround && pvy > 2.5) sl.sqv += Math.min(0.5, pvy * 0.055);
  sl.sqv += (target - sl.sq) * 0.2;
  sl.sqv *= 0.82;
  sl.sq += sl.sqv;
  sl.sq = Math.max(-0.4, Math.min(0.5, sl.sq));
  if (!sl.inWater && !sl.bounce && sl.cool <= 0 && Math.abs(sl.k) < 0.1) {
    if (dir && touches(sl, dir < 0 ? 'L' : 'R')) startStick(S, sl, dir < 0 ? 'L' : 'R');
    else if (pvy < -0.3 && touches(sl, 'U')) startStick(S, sl, 'U');
  }
}
