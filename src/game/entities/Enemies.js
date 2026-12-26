import { HP_FOE, TS } from '../../utils/constants.js';
import { die } from '../systems/CombatSystem.js';
import { isSupportTile } from '../world/SurfaceClassification.js';
import { tileAt } from '../world/Tiles.js';
import { boxHits } from '../world/WorldUtils.js';
import { chapterHitbox, isChapterKind, updateChapterEnemy } from './ChapterEntities.js';

export function armFoe(e) {
  e.hp = e.max = HP_FOE[e.kind || 'bact'];
  e.flash = 0;
  return e;
}

export function hitbox(e) {
  if (isChapterKind(e.kind)) return chapterHitbox(e);
  if (e.kind === 'wbc') return { x: e.x, y: e.y, hw: 7, hh: 7 };
  if (e.kind === 'drip') return { x: e.x, y: e.y - 3, hw: 8, hh: 7 };
  return { x: e.x, y: e.y - e.h / 2, hw: e.w / 2, hh: e.h / 2 };
}

export function populate(enemies) {
  const add = (kind, x, row, extra) => enemies.push({
    kind,
    x: x * TS + 8,
    y: row * TS,
    x0: x * TS + 8,
    y0: row * TS,
    w: 14,
    h: kind === 'tir' ? 14 : 12,
    dir: -1,
    alive: true,
    t: (x * 37) % 100,
    st: (x * 13) % 50,
    vx: 0,
    vy: 0,
    ground: true,
    ...extra
  });

  for (const [x, row] of [[54, 12], [60, 22], [78, 22], [87, 22], [95, 22], [105, 22], [116, 22], [129, 22], [159, 22], [171, 22], [175, 22], [181, 22]]) {
    add('saut', x, row);
  }
  for (const [x, row] of [[23, 17], [43, 20], [49, 20], [63, 13], [74, 16], [82, 12], [99, 15], [125, 9], [135, 8]]) {
    add('tir', x, row);
  }
  for (const [x, row] of [[30, 15], [47, 14], [67, 11], [92, 15], [112, 13], [128, 14], [142, 12], [151, 14], [166, 13], [176, 11]]) {
    add('tir', x, row, { fly: true });
  }
  const weak = (x, row, w) => enemies.filter(e => e.x === x * TS + 8 && e.y === row * TS).forEach(e => { e.weak = w; });
  weak(87, 22, 'aiguille');
  weak(74, 16, 'aiguille');
  weak(105, 22, 'braise');
  weak(99, 15, 'braise');
  weak(135, 8, 'gluon');
  weak(159, 22, 'gluon');
  weak(171, 22, 'gluon');
  weak(166, 13, 'traqueur');
  for (const [x, row] of [[177, 14], [180, 18]]) {
    add('tir', x, row, { fly: true, weak: 'traqueur', guard: true });
  }
}

export function hopper(S, e) {
  const sl = S.sl;
  const dx = sl.x - e.x;
  const near = S.dead === 0 && !sl.ride && Math.abs(dx) < 150 && Math.abs(sl.y - e.y) < 90;
  if (e.ground) {
    e.dir = dx < 0 ? -1 : 1;
    if (near && ++e.st >= 70) {
      const vx = e.dir * Math.min(2.2, Math.abs(dx) / 32);
      const safe = isSupportTile(tileAt(Math.floor((e.x + vx * 34) / TS), Math.floor((e.y + 1) / TS)));
      e.st = 0;
      e.vy = -6;
      e.vx = safe ? vx : 0;
      e.ground = false;
      S.ev('hop', e.x, e.y);
    }
  }
  if (!e.ground) {
    e.vy = Math.min(7, e.vy + 0.35);
    if (boxHits(e.x + e.vx, e.y, e.w, e.h)) e.vx = 0;
    else e.x += e.vx;
    const sg = Math.sign(e.vy);
    for (let n = Math.abs(e.vy); n > 0; n--) {
      const prevY = e.y;
      const ny = prevY + sg * Math.min(1, n);
      if (boxHits(e.x, ny, e.w, e.h, sg > 0 ? { oneWay: true, prevY } : undefined)) {
        if (sg > 0) { e.ground = true; e.vx = 0; }
        e.vy = 0;
        break;
      }
      e.y = ny;
    }
  }
}

export function turret(S, e) {
  const sl = S.sl;
  const ox = e.x;
  const oy = e.y - 7;
  const dx = sl.x - ox;
  const dy = sl.y - sl.h / 2 - oy;
  const d = Math.hypot(dx, dy) || 1;
  e.dir = dx < 0 ? -1 : 1;
  if (e.fly) e.y = e.y0 + Math.sin(e.t * 0.04) * 10;
  if (S.dead === 0 && !sl.ride && d < 180 && Math.abs(dx) < 150) {
    if (++e.st >= 110) {
      e.st = 0;
      S.shots.push({ kind: 'spit', x: ox, y: oy, vx: dx / d * 1.7, vy: dy / d * 1.7, age: 0 });
      S.ev('shoot');
    }
  } else e.st = 0;
}

export function mobAI(S, e) {
  const sl = S.sl;
  const dx = sl.x - e.x;
  const live = S.dead === 0 && !sl.ride && !sl.held;
  if (e.kind === 'drip') {
    if (e.t % 120 === 0) S.shots.push({ kind: 'drop', x: e.x, y: e.y + 4, vx: 0, vy: 0.6, age: 0 });
    return;
  }
  if (e.kind === 'lympho') {
    e.y += Math.sin(e.t * 0.04) * 0.3;
    e.dir = dx < 0 ? -1 : 1;
    if (live && Math.hypot(dx, sl.y - e.y) < 170) {
      if (++e.st >= 140) {
        e.st = 0;
        const ex = sl.x - e.x;
        const ey = sl.y - 9 - (e.y - 9);
        const d = Math.hypot(ex, ey) || 1;
        S.shots.push({ kind: 'ab', x: e.x, y: e.y - 9, vx: ex / d * 1.4, vy: ey / d * 1.4, age: 0 });
        S.ev('shoot');
      }
    } else e.st = 0;
    return;
  }
  if (e.kind === 'neutro') {
    e.st++;
    if (e.state === 0) {
      e.x += e.dir * 0.5;
      if (live && Math.abs(dx) < 90 && Math.abs(sl.y - e.y) < 34) {
        e.state = 1;
        e.st = 0;
        e.dir = dx < 0 ? -1 : 1;
        S.ev('alert', e.x, e.y - 20);
      }
    } else if (e.state === 1) {
      if (e.st > 34) { e.state = 2; e.st = 0; }
    } else if (e.state === 2) {
      e.x += e.dir * 2.4;
      if (e.st > 55 || e.x <= e.x1 || e.x >= e.x2) { e.state = 3; e.st = 0; }
    } else if (e.st > 100) {
      e.state = 0;
      e.st = 0;
    }
    if (e.x <= e.x1) { e.x = e.x1; e.dir = 1; }
    else if (e.x >= e.x2) { e.x = e.x2; e.dir = -1; }
    return;
  }
  if (e.cd > 0) { e.cd--; return; }
  if (live && sl.x > e.x1 - 60) {
    e.dir = dx < 0 ? -1 : 1;
    if (Math.abs(dx) > 4) e.x = Math.max(e.x1, Math.min(e.x2, e.x + e.dir * 0.55));
  }
}

export function updateCrushers(S) {
  const sl = S.sl;
  for (const k of S.crushers) {
    k.st++;
    const under = (x, w) => Math.abs(x - k.x) < (w + k.w) / 2 - 6;
    if (k.state === 0) {
      if (!sl.held && S.dead === 0 && under(sl.x, sl.w)) { k.state = 1; k.st = 0; S.ev('rumble'); }
    } else if (k.state === 1) {
      if (k.st > 40) { k.state = 2; k.vy = 1; }
    } else if (k.state === 2) {
      k.vy += 0.8;
      k.y += k.vy;
      for (const e of S.enemies) {
        if (e.alive && e.kind === 'macro' && under(e.x, e.w) && k.y + k.h > e.y - e.h) {
          e.alive = false;
          S.ev('crushMacro', e.x, e.y - 14);
        }
      }
      if (S.dead === 0 && !sl.ride && under(sl.x, sl.w) && k.y + k.h > sl.y - sl.h + 3 && k.y < sl.y) {
        die(S, 'dent');
      }
      if (k.y + k.h >= 22 * TS) { k.y = 22 * TS - k.h; k.state = 3; k.st = 0; S.ev('slam', k.x, 22 * TS); }
    } else if (k.state === 3) {
      if (k.st > 70) k.state = 4;
    } else {
      k.y -= 1.2;
      if (k.y <= k.y0) { k.y = k.y0; k.state = 0; k.st = 0; }
    }
  }
}

export function updateEnemies(S) {
  for (const e of S.enemies) {
    if (!e.alive) continue;
    e.t++;
    if (e.flash > 0) e.flash--;
    if (e.ting > 0) e.ting--;
    if (e.pull) continue;
    if (e.stun > 0) { e.stun--; continue; }
    if (isChapterKind(e.kind)) { updateChapterEnemy(S, e); continue; }
    if (e.kind === 'saut') { hopper(S, e); continue; }
    if (e.kind === 'tir') { turret(S, e); continue; }
    if (e.kind === 'drip' || e.kind === 'lympho' || e.kind === 'neutro' || e.kind === 'macro') { mobAI(S, e); continue; }
    if (e.kind === 'wbc') { e.y = e.y0 + Math.sin(e.t * 6.2832 / e.per) * e.amp; continue; }
    if (e.kind === 'ging') {
      const p = e.t % 210;
      if (p > 160) {
        if (p === 190) S.gas.push({ x: e.x, y: e.y - 10, r: 8, age: 0 });
        continue;
      }
    }
    e.x += e.dir * e.speed;
    if (e.x < e.x1) { e.x = e.x1; e.dir = 1; }
    else if (e.x > e.x2) { e.x = e.x2; e.dir = -1; }
  }
}
