import { AREA, GMAX, H0, INV, ROWS, SP_FULL, SP_WAIT, TS } from '../../utils/constants.js';
import { takeNutrient } from '../entities/Bonuses.js';
import { isBossKind, updateChapterZones } from '../entities/ChapterEntities.js';
import { updateCrushers, updateEnemies } from '../entities/Enemies.js';
import { updateShots } from '../entities/Projectiles.js';
import { absorbMove, absorbPull } from '../systems/AbsorptionSystem.js';
import { die, hurt, damage, respawn } from '../systems/CombatSystem.js';
import { updateHazards } from '../systems/HazardSystem.js';
import { updateInteractives } from '../systems/InteractiveSystem.js';
import { updateWeapons } from '../systems/WeaponSystem.js';
import { tileAt } from '../world/Tiles.js';
import { boxHits } from '../world/WorldUtils.js';
import { applyShape, findShape } from './Collision.js';
import { freeStep, stuckStep, updateInflation } from './Movement.js';

export function startRide(S, sl, d) {
  sl.ride = { d, pts: d.pts, i: 0, t: 0, out: d.out, branched: false, age: 0 };
  sl.x = d.pts[0][0];
  sl.y = d.pts[0][1];
  sl.vx = sl.vy = 0;
  sl.floating = false;
  sl.stick = null;
  sl.charge = 0;
  sl.dnT = 0;
  sl.abs = 0;
  sl.buf = 0;
  sl.onGround = false;
  S.ev('ductIn', d.kind);
}

export function rideStep(S, sl, inp) {
  const r = sl.ride;
  let left = r.d.speed;
  if (r.d.kind === 'vaisseau') {
    const beat = r.age++ % 36;
    if (beat === 0) S.ev('beat');
    left *= beat < 16 ? 0.35 + 1.5 * Math.sin(beat / 16 * Math.PI) : 0.25;
  }
  while (left > 0) {
    if (r.i >= r.pts.length - 1) {
      sl.ride = null;
      sl.ductCool = 45;
      sl.k = 0;
      sl.area = AREA;
      sl.inf = 0;
      sl.w = sl.h = H0;
      sl.vx = r.out[0];
      sl.vy = r.out[1];
      sl.bounce = true;
      sl.cool = 20;
      sl.inv = Math.max(sl.inv, 40);
      if (boxHits(sl.x, sl.y, sl.w, sl.h)) {
        const f = findShape(sl.x, sl.y, true, 0, 0, sl.area);
        if (f) { applyShape(sl, f); sl.x = f.x; }
      }
      S.ev('ductOut', r.d.kind);
      return;
    }
    const a = r.pts[r.i];
    const b = r.pts[r.i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const step = Math.min(left, len * (1 - r.t));
    r.t += step / len;
    left -= step;
    sl.x = a[0] + (b[0] - a[0]) * r.t;
    sl.y = a[1] + (b[1] - a[1]) * r.t;
    if (r.t >= 0.999) {
      r.i++;
      r.t = 0;
      const br = r.d.branch;
      if (br && !r.branched && r.i === br.at && inp.up) {
        r.pts = br.pts;
        r.i = 0;
        r.out = br.out;
        r.branched = true;
        S.ev('pulled');
      }
    }
  }
}

export function toxins(S, sl) {
  for (let i = S.gas.length - 1; i >= 0; i--) {
    const g = S.gas[i];
    g.age++;
    g.y -= 0.12;
    g.r = 8 + 22 * Math.min(1, g.age / 70);
    if (g.age > 200) S.gas.splice(i, 1);
  }
  const inGas = S.gas.some(g => g.age < 170 && Math.hypot(g.x - sl.x, g.y - (sl.y - sl.h / 2)) < g.r + 3);
  if (inGas) { if (sl.tox === 0) S.ev('toxic'); sl.tox++; }
  else sl.tox = Math.max(0, sl.tox - 2);
  if (sl.tox >= 60) {
    sl.tox = 1;
    if (--S.hp <= 0) die(S, 'gaz');
    else S.ev('hurt', S.hp, 'gaz');
  }
}

export function update(S, inp) {
  S.frames++;
  updateEnemies(S);
  updateInteractives(S);
  if (S.won || S.over) return;
  if (S.dead > 0) {
    if (--S.dead === 0) respawn(S);
    return;
  }
  const sl = S.sl;
  if (sl.spawn < 1) sl.spawn = Math.min(1, sl.spawn + 0.06);
  if (sl.cool > 0) sl.cool--;
  if (sl.ride) { rideStep(S, sl, inp); inp.jumpPressed = false; return; }
  if (sl.slow > 0) sl.slow--;
  if (sl.marked > 0) sl.marked--;
  if (sl.held > 0) {
    const m = S.enemies.find(e => e.kind === 'macro');
    inp.jumpPressed = false;
    sl.x = m.x;
    sl.y = m.y - 6;
    sl.vx = sl.vy = 0;
    if (--sl.held === 0 || !m.alive) {
      sl.held = 0;
      const d = m.x > m.x1 + 50 ? -1 : 1;
      sl.y = m.y - m.h - 2;
      sl.vx = d * 3.2;
      sl.vy = -7;
      sl.bounce = true;
      sl.stun = 16;
      sl.inv = INV;
      m.cd = 90;
      S.ev('spit');
    }
    return;
  }
  if (sl.ductCool > 0) sl.ductCool--;
  else if (inp.up) {
    for (const d of S.ducts) {
      if (Math.abs(sl.x - d.pts[0][0]) < 13 && Math.abs(sl.y - d.pts[0][1]) < 14) {
        startRide(S, sl, d);
        return;
      }
    }
  }
  const was = sl.inWater;
  sl.inWater = tileAt(Math.floor(sl.x / TS), Math.floor((sl.y - sl.h * 0.5) / TS)) === '~';
  if (sl.inWater !== was) S.ev('splash', Math.abs(sl.vy));
  if (sl.inWater) { sl.floating = false; sl.stick = null; sl.gauge = Math.min(GMAX, sl.gauge + 1); }
  if (sl.inv > 0) sl.inv--;
  let dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  if (sl.stun > 0) { sl.stun--; dir = 0; }
  if (dir) sl.face = dir;
  sl.down = !!inp.down;
  let edge = false;
  if (inp.jumpPressed) { sl.buf = 7; edge = true; inp.jumpPressed = false; }
  else if (sl.buf > 0) sl.buf--;
  if (sl.onGround) sl.coyote = 6;
  else if (sl.coyote > 0) sl.coyote--;

  // --- RESSORT
  if (!sl.stick) {
    if (inp.down && sl.onGround && !sl.inWater && !dir && !inp.aimOn && !(edge && sl.charge > 0.12)) {
      sl.dnT++;
      const ch = Math.max(0, Math.min(1, (sl.dnT - SP_WAIT) / SP_FULL));
      if (ch > 0 && sl.charge === 0) S.ev('coil');
      sl.charge = ch;
    } else {
      if (sl.charge > 0.12 && sl.onGround && !dir && !inp.aimOn && (!inp.down || edge)) {
        sl.vy = -(7.8 + 6.6 * sl.charge);
        sl.bounce = true;
        sl.onGround = false;
        sl.coyote = 0;
        sl.buf = 0;
        edge = false;
        S.ev('spring', sl.charge);
      } else if (sl.charge > 0) S.ev('uncoil');
      sl.charge = 0;
      sl.dnT = 0;
    }
  } else {
    sl.charge = 0;
    sl.dnT = 0;
  }

  // --- ABSORPTION
  if (sl.absCool > 0) sl.absCool--;
  if (sl.abs === 0 && inp.absorb && sl.absCool === 0 && sl.charge === 0) {
    sl.abs = 42;
    S.ev('inhale');
  }
  if (sl.abs > 0) {
    absorbPull(S, sl);
    if (--sl.abs === 0) { sl.absCool = 14; S.ev('inhaleEnd'); }
  }
  absorbMove(S, sl);

  if (sl.stick) stuckStep(S, sl, inp, dir, edge);
  else freeStep(S, sl, inp, dir, edge);

  sl.gauge = Math.max(0, Math.min(GMAX, sl.gauge));
  updateInflation(sl);
  updateWeapons(S, sl, inp);
  updateShots(S);
  updateCrushers(S);
  toxins(S, sl);
  updateHazards(S);
  updateChapterZones(S);
  if (S.dead > 0) return;

  // monde
  const cx = sl.x;
  const cy = sl.y - sl.h / 2;
  for (const c of S.crumbs) {
    if (!c.got && !c.pull && Math.abs(cx - c.x) < sl.w / 2 + 6 && Math.abs(cy - c.y) < sl.h / 2 + 6) {
      c.got = true;
      S.got++;
      S.ev('crumb', c.x, c.y);
    }
  }
  for (const n of S.nutrients) {
    if (!n.got && !n.pull && Math.abs(cx - n.x) < sl.w / 2 + 7 && Math.abs(cy - n.y) < sl.h / 2 + 7) {
      takeNutrient(S, n);
    }
  }
  if (S.fragments) {
    for (const f of S.fragments) {
      if (!f.got && Math.abs(cx - f.x) < sl.w / 2 + 10 && Math.abs(cy - f.y) < sl.h / 2 + 10) {
        f.got = true;
        S.fragGot = (S.fragGot || 0) + 1;
        S.ev('fragment', S.fragGot, S.fragments.length, f.x);
      }
    }
  }
  for (const k of S.checkpoints) {
    if (!k.on && Math.abs(cx - k.x) < sl.w / 2 + 8 && sl.y > k.y - 30 && sl.y < k.y + 4) {
      k.on = true;
      S.cp = { x: k.x, y: k.y };
      S.ev('checkpoint', k.x, k.y);
    }
  }
  S.near = null;
  for (const g of S.signs) {
    if (Math.abs(cx - g.x) < 26 && Math.abs(sl.y - g.y) < 22) {
      S.near = g;
      if (g.auto && !g.read && sl.onGround) { g.read = true; S.ev('sign', g); }
      break;
    }
  }
  S.talks.forEach(t => {
    if (!t.done && cx / TS >= t.x1 && cx / TS <= t.x2 + 1) { t.done = true; S.ev('talk', t.text); }
  });
  const tx0 = Math.floor((sl.x - sl.w / 2) / TS);
  const tx1 = Math.floor((sl.x + sl.w / 2) / TS);
  const ty0 = Math.floor((sl.y - sl.h) / TS);
  const ty1 = Math.floor(sl.y / TS);
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      if (tileAt(tx, ty) === 'x') {
        const hx = tx * TS + 2;
        const hy = ty * TS + 7;
        if (sl.x + sl.w / 2 > hx && sl.x - sl.w / 2 < hx + 12 && sl.y > hy && sl.y - sl.h < hy + 9) die(S, 'carie');
      }
    }
  }
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      if (tileAt(tx, ty) === 'a' && sl.y > ty * TS + 7) die(S, 'acide');
    }
  }
  for (const e of S.enemies) {
    if (e.alive && S.dead === 0 && !e.pull && e.kind !== 'drip') {
      if (e.kind === 'macro') {
        if (Math.abs(sl.x - e.x) < (sl.w + e.w) / 2 - 5 && sl.y > e.y - e.h + 4 && sl.y - sl.h < e.y && sl.inv === 0) {
          hurt(S, 'macrophage', e.x);
          if (S.dead === 0) { sl.held = 50; S.ev('engulf'); }
          break;
        }
        continue;
      }
      if (e.kind === 'neutro' && e.state !== 3) {
        if (Math.abs(sl.x - e.x) < (sl.w + e.w) / 2 - 2 && sl.y > e.y - e.h && sl.y - sl.h < e.y) hurt(S, 'neutrophile', e.x);
        continue;
      }
      if (e.kind === 'wbc') {
        if (Math.abs(sl.x - e.x) < sl.w / 2 + 7 && sl.y > e.y - 7 && sl.y - sl.h < e.y + 7) hurt(S, 'globule', e.x);
        continue;
      }
      if (e.kind === 'node_obj') continue;
      if (Math.abs(sl.x - e.x) < (sl.w + e.w) / 2 && sl.y > e.y - e.h && sl.y - sl.h < e.y) {
        if (!isBossKind(e.kind) && sl.vy > 0.3 && sl.y - sl.vy <= e.y - e.h * 0.4) {
          damage(S, e, 3);
          sl.vy = inp.jump ? -8.5 : -5.5;
          sl.bounce = true;
          sl.stick = null;
          S.ev('stomp', e.x, e.y - 6);
        } else hurt(S, isBossKind(e.kind) ? e.kind : 'bactérie', e.x);
      }
    }
  }
  if (sl.y > (ROWS + 4) * TS) die(S, 'vide');
  if (tileAt(Math.floor(cx / TS), Math.floor(cy / TS)) === 'G') { S.won = true; S.ev('win'); }
}
