import { HP_MAX, INV, TS, WEAPONS } from '../../utils/constants.js';
import { isBossKind } from '../entities/ChapterEntities.js';
import { hitbox } from '../entities/Enemies.js';
import { newSlime } from '../entities/Slime.js';
import { resetHazards } from './HazardSystem.js';
import { damageInteractive, interactiveHitbox } from './InteractiveSystem.js';
import { openDoor, syncWeapon } from './WeaponSystem.js';

export const inBox = (b, h, r) => Math.abs(b.x - h.x) < h.hw + r && Math.abs(b.y - h.y) < h.hh + r;

export const immune = (e, w) => !!e.weak && e.weak !== w;

export function damage(S, e, dmg, wpn) {
  const h = hitbox(e);
  if (immune(e, wpn) || e.weakOpen === false) {
    e.ting = 26;
    S.ev('shield', h.x, h.y, e.weak || 'plasma');
    return;
  }
  e.hp -= dmg;
  e.flash = 8;
  if (wpn === 'gluon' && e.kind !== 'macro' && e.kind !== 'lympho' && e.kind !== 'node_obj' && !isBossKind(e.kind)) e.stun = 150;
  if (e.hp > 0) {
    S.ev('hit', h.x, h.y);
    return;
  }
  e.alive = false;
  S.kills++;
  S.ev('kill', h.x, h.y, e.kind || 'bact');
  if (e.kind === 'node_obj') {
    S.objDestroyed = (S.objDestroyed || 0) + 1;
    S.ev('objDestroyed', S.objDestroyed, S.objTotal || 3, e.objTheme || 'contamine');
    if (S.objTotal && S.objDestroyed >= S.objTotal) {
      for (const d of S.doors) {
        if (!d.open && d.need === 'objectifs') openDoor(S, d);
      }
    }
    return;
  }
  if (isBossKind(e.kind)) {
    S.bossDefeated = true;
    S.ev('bossDefeated', e.kind, h.x, h.y);
    for (const d of S.doors) {
      if (!d.open && d.need === 'boss') openDoor(S, d);
    }
    return;
  }
  const y = Math.min(h.y, 21 * TS + 8);
  if (S.kills % 7 === 0) S.nutrients.push({ kind: 'vit', x: h.x, y, got: false });
  else if (S.kills % 6 === 0) S.bonus.push({ x: h.x, y, w: Object.keys(WEAPONS)[1 + (S.kills / 6 | 0) % 5], got: false });
  if (e.guard) {
    for (const d of S.doors) {
      if (!d.open && d.need === 'gardiens' && !S.enemies.some(o => o.alive && o.guard)) openDoor(S, d);
    }
  }
}

export function explode(S, b) {
  const R0 = WEAPONS[b.w].boom;
  S.ev('boom', b.x, b.y, R0);
  for (const e of S.enemies) {
    if (e.alive && inBox(b, hitbox(e), R0)) damage(S, e, WEAPONS[b.w].dmg, b.w);
  }
  if (S.interactives) {
    for (const it of S.interactives) {
      if (it.destructible && it.state !== 'destroyed' && inBox(b, interactiveHitbox(it), R0)) {
        damageInteractive(S, it, WEAPONS[b.w].dmg, b.w);
      }
    }
  }
}

export function die(S, cause) {
  if (S.dead > 0 || S.won || S.over) return;
  S.dead = 75;
  S.deaths++;
  S.hp = 0;
  S.lives--;
  S.sl.vx = 0;
  S.ev('die', cause);
}

export function hurt(S, cause, fromX) {
  const sl = S.sl;
  if (S.dead > 0 || S.won || S.over || sl.inv > 0) return;
  if (--S.hp <= 0) { die(S, cause); return; }
  const away = sl.x >= fromX ? 1 : -1;
  sl.inv = INV;
  sl.stun = 14;
  sl.stick = null;
  sl.cool = 20;
  sl.floating = false;
  sl.charge = 0;
  sl.dnT = 0;
  sl.bounce = true;
  sl.vx = away * 2.6;
  sl.vy = -4.2;
  sl.onGround = false;
  sl.coyote = 0;
  sl.buf = 0;
  S.ev('hurt', S.hp, cause);
}

export function respawn(S) {
  S.shots.length = 0;
  S.gas.length = 0;
  S.bul.length = 0;
  if (S.zones) S.zones.length = 0;
  S.active = -1;
  syncWeapon(S);
  for (const e of S.enemies) {
    if (e.x0 !== undefined) {
      e.x = e.x0;
      if (e.kind === 'saut' || e.kind === 'tir') {
        e.y = e.y0;
        e.vx = e.vy = 0;
        e.ground = true;
      }
      e.state = 0;
      e.st = 0;
      e.cd = 60;
    }
  }
  if (S.lives <= 0) { S.over = true; S.ev('gameover'); return; }
  S.hp = HP_MAX;
  S.sl = newSlime(S.cp.x, S.cp.y);
  S.sl.spawn = 0;
  S.sl.inv = INV;
  resetHazards(S);
  S.ev('respawn');
}
