import { TS, WEAPONS } from '../../utils/constants.js';
import { hurt, immune, inBox } from '../systems/CombatSystem.js';
import { interactiveHitbox } from '../systems/InteractiveSystem.js';
import { tileBlocksEnemyShot, tileBlocksProjectile } from '../world/SurfaceClassification.js';
import { tileAt } from '../world/Tiles.js';
import { mouthOf } from '../world/WorldUtils.js';
import { hitbox } from './Enemies.js';

export function muzzle(sl, ax, ay) {
  return { x: sl.x + ax * (sl.w / 2 + 2), y: sl.y - sl.h / 2 + ay * (sl.h / 2 + 2) };
}

export function makeBullets(sl, wpn, ax, ay) {
  const w = WEAPONS[wpn];
  const n = w.n || 1;
  const a0 = Math.atan2(ay, ax);
  const m = muzzle(sl, ax, ay);
  const mtx = Math.floor(m.x / TS);
  const mty = Math.floor(m.y / TS);
  const from = tileBlocksProjectile(tileAt(mtx, mty), mtx, mty)
    ? { x: sl.x, y: sl.y - sl.h / 2 }
    : m;
  return Array.from({ length: n }, (_, i) => {
    const a = a0 + (i - (n - 1) / 2) * (w.spread || 0);
    return {
      x: from.x,
      y: from.y,
      vx: Math.cos(a) * w.spd,
      vy: Math.sin(a) * w.spd,
      w: wpn,
      age: 0,
      left: w.bounce || 0,
      seen: []
    };
  });
}

export function stepBullet(S, b) {
  const w = WEAPONS[b.w];
  b.age++;
  if (w.home && b.age > 5) {
    let best = null;
    let bd = 140;
    for (const e of S.enemies) {
      if (e.alive && !immune(e, b.w)) {
        const h = hitbox(e);
        const d = Math.hypot(h.x - b.x, h.y - b.y);
        if (d < bd) { bd = d; best = h; }
      }
    }
    if (best) {
      let a = Math.atan2(b.vy, b.vx);
      let t = Math.atan2(best.y - b.y, best.x - b.x) - a;
      t = Math.atan2(Math.sin(t), Math.cos(t));
      a += Math.max(-0.14, Math.min(0.14, t));
      b.vx = Math.cos(a) * w.spd;
      b.vy = Math.sin(a) * w.spd;
    }
  }
  const steps = Math.ceil(w.spd / 3);
  for (let i = 0; i < steps; i++) {
    const nx = b.x + b.vx / steps;
    const ny = b.y + b.vy / steps;
    const tx = Math.floor(nx / TS);
    const ty = Math.floor(ny / TS);
    const c = tileAt(tx, ty);
    if (tileBlocksProjectile(c, tx, ty)) {
      if (c === 'D') {
        b.hx = nx;
        b.hy = ny;
        return 'mur';
      }
      if (b.left <= 0) return 'mur';
      b.left--;
      const bty = Math.floor(b.y / TS);
      if (tileBlocksProjectile(tileAt(tx, bty), tx, bty)) b.vx = -b.vx;
      else b.vy = -b.vy;
      continue;
    }
    b.x = nx;
    b.y = ny;
    for (const e of S.enemies) {
      if (e.alive && !b.seen.includes(e) && !(e.weak === 'traqueur' && b.w !== 'traqueur') && inBox(b, hitbox(e), w.r)) {
        return e;
      }
    }
    if (S.interactives) {
      for (const it of S.interactives) {
        if (it.destructible && it.state !== 'destroyed' && !b.seen.includes(it) && inBox(b, interactiveHitbox(it), w.r)) {
          return it;
        }
      }
    }
  }
  return null;
}

export function updateShots(S) {
  const sl = S.sl;
  const m = mouthOf(sl);
  for (let i = S.shots.length - 1; i >= 0; i--) {
    const s = S.shots[i];
    s.age++;
    if (s.pull) {
      const dx = m.x - s.x;
      const dy = m.y - s.y;
      const d = Math.hypot(dx, dy);
      if (d < 7) { S.shots.splice(i, 1); S.ev('gulp', 2); continue; }
      s.x += dx / d * 3;
      s.y += dy / d * 3;
      continue;
    }
    if (s.kind === 'drop') s.vy = Math.min(3.6, s.vy + 0.07);
    if (s.kind === 'toxShot') s.vy = Math.min(3.8, s.vy + 0.085);
    s.x += s.vx;
    s.y += s.vy;
    const stx = Math.floor(s.x / TS);
    const sty = Math.floor(s.y / TS);
    const c = tileAt(stx, sty);
    if (tileBlocksEnemyShot(c, stx, sty) || c === '~' || c === 'a' || s.age > 260) {
      if (s.kind === 'drop') S.ev('drip', s.x, s.y);
      if (s.kind === 'toxShot' && S.gas.length < 10) S.gas.push({ x: s.x, y: s.y - 4, r: 7, age: 40 });
      S.shots.splice(i, 1);
      continue;
    }
    if (sl.abs > 0 && (s.kind === 'ab' || s.kind === 'spit') && Math.hypot(s.x - m.x, s.y - m.y) < 64) {
      s.pull = 1;
      S.ev('pulled');
      continue;
    }
    if (S.dead === 0 && !sl.ride && Math.abs(s.x - sl.x) < sl.w / 2 + 3 && s.y > sl.y - sl.h - 3 && s.y < sl.y + 2) {
      S.shots.splice(i, 1);
      if (s.kind === 'ab') { sl.slow = 200; S.ev('glued'); }
      else if (s.kind === 'markShot') { sl.marked = 240; S.ev('marked'); }
      else hurt(S, s.kind === 'spit' ? 'virus' : s.kind === 'toxShot' ? 'toxine' : s.kind === 'bossOrb' ? 'boss' : 'lysozyme', s.x);
    }
  }
}
