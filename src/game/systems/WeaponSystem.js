import { TS, WEAPONS } from '../../utils/constants.js';
import { cam, viewport } from '../engine/Camera.js';
import { hitbox } from '../entities/Enemies.js';
import { makeBullets, stepBullet } from '../entities/Projectiles.js';
import { tileBlocksProjectile } from '../world/SurfaceClassification.js';
import { setTile, tileAt } from '../world/Tiles.js';
import { damage, explode, immune } from './CombatSystem.js';
import { damageInteractive, interactiveHitbox } from './InteractiveSystem.js';

export function syncWeapon(S) {
  const s = S.slots[S.active];
  S.wpn = s ? s.w : 'plasma';
  S.ammo = s ? s.ammo : 0;
}

export function toggleSlot(S, i) {
  if (!S.slots[i]) return false;
  S.active = S.active === i ? -1 : i;
  syncWeapon(S);
  S.ev('weapon', S.wpn);
  return true;
}

export function takeBonus(S, b) {
  let i = S.slots.findIndex(s => s && s.w === b.w);
  if (i >= 0 && S.slots[i].ammo >= WEAPONS[b.w].ammo) return;
  if (i < 0) i = S.slots.indexOf(null);
  if (i < 0) i = 2;
  S.slots[i] = { w: b.w, ammo: WEAPONS[b.w].ammo };
  b.got = true;
  b.cool = 0;
  syncWeapon(S);
  S.ev('pickup', b.w, b.x, b.y);
}

export function openDoor(S, d) {
  d.open = true;
  for (let y = d.y1; y <= d.y2; y++) setTile(d.x, y, '.');
  S.ev('door', d.x * TS + 8, 19 * TS, d.need);
}

export function hitDoor(S, b) {
  const d = S.doors.find(o => !o.open && o.x === Math.floor(b.hx / TS));
  if (!d || b.hy < d.y1 * TS || b.hy >= (d.y2 + 1) * TS) return;
  if (d.need === b.w) openDoor(S, d);
  else {
    const col = d.need === 'gardiens' || d.need === 'boss'
      ? 'traqueur'
      : d.need === 'objectifs'
        ? 'braise'
        : (d.need || 'plasma');
    S.ev('shield', b.x, b.y, col);
  }
}

function hasClearShot(ox, oy, tx, ty) {
  const dx = tx - ox;
  const dy = ty - oy;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return true;
  const steps = Math.ceil(dist / 6);
  for (let i = 1; i < steps; i++) {
    const px = ox + (dx * i) / steps;
    const py = oy + (dy * i) / steps;
    const gx = Math.floor(px / TS);
    const gy = Math.floor(py / TS);
    if (tileBlocksProjectile(tileAt(gx, gy), gx, gy)) return false;
  }
  return true;
}

/**
 * Sélectionne la cible la plus facile à atteindre pour la visée automatique
 * (ligne de vue dégagée, portée de l'arme, vulnérabilité, proximité, face à Slime).
 */
export function findAutoAimTarget(sl, S, wpn) {
  const w = WEAPONS[wpn];
  if (!w) return null;
  const ox = sl.x;
  const oy = sl.y - sl.h / 2;
  const maxRange = Math.min(260, w.spd * w.life * 0.94);
  const viewL = cam.x - 24;
  const viewR = cam.x + viewport.VW + 24;
  const viewT = cam.y - 24;
  const viewB = cam.y + viewport.VH + 24;

  let best = null;
  let bestScore = Infinity;

  const evalCandidate = (h, isInteractive, e) => {
    const dx = h.x - ox;
    const dy = h.y - oy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRange || dist < 1) return;
    // Privilégie les cibles visibles à l'écran (évite de tirer à l'aveugle hors champ)
    if (h.x + h.hw < viewL || h.x - h.hw > viewR || h.y + h.hh < viewT || h.y - h.hh > viewB) return;

    const clear = hasClearShot(ox, oy, h.x, h.y);
    if (!clear && !w.bounce) return;

    let score = dist;
    if (!clear) score += 260;

    // Bonus naturel si la cible est devant Slime ou quasiment à hauteur de tir
    const ax = dx / dist;
    const dot = ax * (sl.face || 1);
    if (dot > 0.2) score -= 26;
    else if (dot < -0.25) score += 18;
    if (Math.abs(dy) < 26) score -= 14;

    if (isInteractive) {
      score += 42;
    } else if (e) {
      if (e.weakOpen === false) score += 190;
      if (e.stun > 0) score -= 16;
      if (e.hp !== undefined && e.hp <= w.dmg) score -= 18;
    }

    if (score < bestScore) {
      bestScore = score;
      best = {
        ax,
        ay: dy / dist,
        x: h.x,
        y: h.y,
        r: Math.max(h.hw, h.hh) + 3,
        clear,
        target: e || null
      };
    }
  };

  if (S.enemies) {
    for (const e of S.enemies) {
      if (!e.alive || immune(e, wpn)) continue;
      evalCandidate(hitbox(e), false, e);
    }
  }
  if (S.interactives) {
    for (const it of S.interactives) {
      if (!it.destructible || it.state === 'destroyed') continue;
      evalCandidate(interactiveHitbox(it), true, null);
    }
  }
  return best;
}

export function updateWeapons(S, sl, inp) {
  if (sl.fireCd > 0) sl.fireCd--;
  if (inp.firePressed) { sl.fireBuf = 12; inp.firePressed = false; }
  else if (sl.fireBuf > 0) sl.fireBuf--;
  const free = !sl.ride && !sl.held;
  const shoot = free && (inp.aimOn || sl.fireBuf > 0);
  const autoTarget = shoot && !inp.manualAim ? findAutoAimTarget(sl, S, S.wpn) : null;
  const aimX = autoTarget ? autoTarget.ax : inp.ax;
  const aimY = autoTarget ? autoTarget.ay : inp.ay;
  const tilted = aimX !== undefined && (inp.show || shoot);
  sl.aim = free && tilted ? [aimX, aimY] : null;
  sl.autoTarget = free && autoTarget ? { x: autoTarget.x, y: autoTarget.y, r: autoTarget.r } : null;
  if (shoot) {
    if (Math.abs(aimX) > 0.25) sl.face = Math.sign(aimX);
    if (!sl.fireCd) {
      sl.fireBuf = 0;
      const w = WEAPONS[S.wpn];
      sl.fireCd = w.rate;
      S.bul.push(...makeBullets(sl, S.wpn, aimX, aimY));
      S.ev('fire', S.wpn);
      const slot = S.slots[S.active];
      if (slot) {
        if (--slot.ammo <= 0) {
          S.slots[S.active] = null;
          S.active = -1;
          S.ev('empty');
        }
        syncWeapon(S);
      }
    }
  }
  for (let i = S.bul.length - 1; i >= 0; i--) {
    const b = S.bul[i];
    const w = WEAPONS[b.w];
    const hit = stepBullet(S, b);
    let dead = hit === 'mur' || b.age > w.life;
    for (let k = S.shots.length - 1; k >= 0; k--) {
      if (Math.hypot(S.shots[k].x - b.x, S.shots[k].y - b.y) < w.r + 5) {
        S.ev('hit', S.shots[k].x, S.shots[k].y);
        S.shots.splice(k, 1);
        if (!w.pierce) dead = true;
      }
    }
    if (hit && hit !== 'mur') {
      if (w.boom) dead = true;
      else {
        if (hit.isInteractive) damageInteractive(S, hit, w.dmg, b.w);
        else damage(S, hit, w.dmg, b.w);
        if (w.pierce) b.seen.push(hit);
        else dead = true;
      }
    }
    if (b.w === 'eventail') {
      for (let k = S.gas.length - 1; k >= 0; k--) {
        if (Math.hypot(S.gas[k].x - b.x, S.gas[k].y - b.y) < S.gas[k].r + 6) S.gas.splice(k, 1);
      }
    }
    if (hit === 'mur') hitDoor(S, b);
    if (dead) {
      if (w.boom) explode(S, b);
      else if (hit === 'mur') S.ev('spark', b.x, b.y, b.w);
      S.bul.splice(i, 1);
    }
  }
  for (const b of S.bonus) {
    if (b.got && b.home && !S.slots.some(s => s && s.w === b.w) && ++b.cool > 300) {
      b.got = false;
      b.cool = 0;
    }
  }
  for (const b of S.bonus) {
    if (!b.got && Math.abs(sl.x - b.x) < sl.w / 2 + 8 && Math.abs(sl.y - sl.h / 2 - b.y) < sl.h / 2 + 9) {
      takeBonus(S, b);
    }
  }
}
