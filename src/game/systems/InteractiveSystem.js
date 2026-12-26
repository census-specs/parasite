import { TS } from '../../utils/constants.js';
import { setTile } from '../world/Tiles.js';

export const INTERACTIVE_FAMILIES = Object.freeze({
  FRAGILE_MEMBRANE: 'fragile_membrane',
  ABSORBABLE_POUCH: 'absorbable_pouch',
  REACTIVE_TISSUE: 'reactive_tissue',
  PULSING_ORGAN: 'pulsing_organ'
});

export const MEMBRANE_STATES = Object.freeze({
  INTACT: 'intact',
  CRACKED: 'cracked',
  DAMAGED: 'damaged',
  DESTROYED: 'destroyed'
});

export const INTERACTIVE_LAYERS = Object.freeze({
  BACK: 'back',
  MID: 'mid'
});

export function getMembraneState(hp, maxHp) {
  if (hp <= 0) return MEMBRANE_STATES.DESTROYED;
  if (hp >= maxHp) return MEMBRANE_STATES.INTACT;
  if (hp <= Math.max(1, Math.floor(maxHp * 0.35))) return MEMBRANE_STATES.DAMAGED;
  return MEMBRANE_STATES.CRACKED;
}

export function createInteractiveElement(spec) {
  const base = {
    id: spec.id,
    kind: spec.kind,
    variant: spec.variant || 'default',
    layer: spec.layer || INTERACTIVE_LAYERS.MID,
    x: spec.x,
    y: spec.y,
    x0: spec.x,
    y0: spec.y,
    w: spec.w || 24,
    h: spec.h || 24,
    isInteractive: true,
    destructible: !!spec.destructible,
    absorbable: !!spec.absorbable,
    reactive: !!spec.reactive,
    decorative: !!spec.decorative,
    solidForCharacters: spec.solidForCharacters || 'none',
    blocksProjectiles: !!spec.blocksProjectiles,
    blocksEnemyShots: !!spec.blocksEnemyShots,
    flipX: !!spec.flipX,
    rotation: spec.rotation || 0,
    opacity: spec.opacity !== undefined ? spec.opacity : 1,
    flash: 0,
    shake: 0,
    rt: 0
  };

  if (spec.kind === INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE) {
    const maxHp = spec.maxHp || 3;
    return {
      ...base,
      destructible: true,
      absorbable: false,
      reactive: true,
      decorative: false,
      solidForCharacters: 'full',
      blocksProjectiles: true,
      blocksEnemyShots: true,
      tileX: spec.tileX,
      tileY1: spec.tileY1,
      tileY2: spec.tileY2,
      hp: maxHp,
      maxHp,
      state: MEMBRANE_STATES.INTACT,
      acceptedWeapons: spec.acceptedWeapons || ['plasma', 'aiguille', 'braise', 'eventail', 'traqueur'],
      destroyed: false,
      destroyAnim: 0
    };
  }

  if (spec.kind === INTERACTIVE_FAMILIES.ABSORBABLE_POUCH) {
    return {
      ...base,
      destructible: false,
      absorbable: spec.absorbable !== false,
      reactive: true,
      decorative: spec.absorbable === false && !!spec.decorative,
      solidForCharacters: 'none',
      blocksProjectiles: false,
      blocksEnemyShots: false,
      substance: spec.substance || 'energie',
      absorbed: false,
      pull: 0,
      pv: 0,
      sc: 1,
      absorbAnim: 0,
      anchorSide: spec.anchorSide || 'top'
    };
  }

  if (spec.kind === INTERACTIVE_FAMILIES.REACTIVE_TISSUE) {
    return {
      ...base,
      destructible: false,
      absorbable: false,
      reactive: true,
      decorative: false,
      solidForCharacters: 'none',
      blocksProjectiles: false,
      blocksEnemyShots: false,
      reactionMode: spec.reactionMode || 'contract',
      animVal: 0,
      animVel: 0,
      touching: false,
      triggerRadiusX: spec.triggerRadiusX || 36,
      triggerRadiusY: spec.triggerRadiusY || 22
    };
  }

  if (spec.kind === INTERACTIVE_FAMILIES.PULSING_ORGAN) {
    return {
      ...base,
      destructible: false,
      absorbable: false,
      reactive: true,
      decorative: false,
      solidForCharacters: 'none',
      blocksProjectiles: false,
      blocksEnemyShots: false,
      organKind: spec.organKind || 'vascular',
      pulsePhase: spec.pulsePhase || 0,
      pulseSpeed: spec.pulseSpeed || 0.032,
      pulseStrength: spec.pulseStrength || 0.12,
      pulseVal: 0,
      proxVal: 0,
      triggerRadiusX: spec.triggerRadiusX || 96
    };
  }

  return base;
}

export function interactiveHitbox(it) {
  return { x: it.x, y: it.y, hw: it.w * 0.5, hh: it.h * 0.5 };
}

export function openFragileMembrane(S, it) {
  if (!it || it.kind !== INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE) return;
  it.hp = 0;
  it.state = MEMBRANE_STATES.DESTROYED;
  it.destroyed = true;
  it.solidForCharacters = 'none';
  it.blocksProjectiles = false;
  it.blocksEnemyShots = false;
  if (it.tileX !== undefined && it.tileY1 !== undefined && it.tileY2 !== undefined) {
    for (let y = it.tileY1; y <= it.tileY2; y++) {
      setTile(it.tileX, y, '.');
    }
  }
}

export function damageInteractive(S, it, dmg, wpn) {
  if (!it || !it.destructible || it.state === MEMBRANE_STATES.DESTROYED) return false;
  const accepted = !it.acceptedWeapons || it.acceptedWeapons.includes(wpn);
  if (!accepted) {
    it.shake = 10;
    const hint = it.acceptedWeapons ? it.acceptedWeapons[0] : 'aiguille';
    S.ev('shield', it.x, it.y, hint);
    return false;
  }

  it.hp = Math.max(0, it.hp - Math.max(1, dmg || 1));
  it.flash = 9;
  it.shake = 10;
  const nextState = getMembraneState(it.hp, it.maxHp);
  it.state = nextState;

  if (nextState === MEMBRANE_STATES.DESTROYED) {
    openFragileMembrane(S, it);
    it.destroyAnim = 1;
    S.ev('membraneBreak', it.x, it.y, it.h);
  } else {
    S.ev('membraneHit', it.x, it.y, nextState);
  }
  return true;
}

export function updateInteractives(S) {
  const list = S.interactives;
  if (!list || list.length === 0) return;
  const sl = S.sl;
  const slCx = sl.x;
  const slCy = sl.y - sl.h * 0.5;
  const canSense = !S.dead && !sl.ride;

  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    if (it.flash > 0) it.flash--;
    if (it.shake > 0) it.shake--;
    if (it.rt > 0) it.rt--;
    if (it.destroyAnim > 0) it.destroyAnim = Math.max(0, it.destroyAnim - 0.045);
    if (it.absorbAnim > 0) it.absorbAnim = Math.max(0, it.absorbAnim - 0.06);

    if (it.kind === INTERACTIVE_FAMILIES.REACTIVE_TISSUE) {
      let triggered = false;
      if (canSense) {
        if (it.reactionMode === 'part') {
          triggered = Math.abs(slCx - it.x) < it.triggerRadiusX && Math.abs(slCy - it.y) < it.h * 0.65 + sl.h;
        } else {
          const dx = Math.abs(slCx - it.x);
          const padTop = it.y - it.h * 0.5;
          const padBot = it.y + it.h * 0.5;
          triggered = dx < it.w * 0.5 + sl.w * 0.45 && sl.y >= padTop - 6 && sl.y - sl.h <= padBot + 4;
        }
      }
      const target = triggered ? 1 : 0;
      const stiffness = it.reactionMode === 'part' ? 0.14 : 0.2;
      const damping = 0.72;
      it.animVel = (it.animVel + (target - it.animVal) * stiffness) * damping;
      it.animVal = Math.max(-0.15, Math.min(1.28, it.animVal + it.animVel));
      it.touching = triggered;
    } else if (it.kind === INTERACTIVE_FAMILIES.PULSING_ORGAN) {
      const ph = S.frames * it.pulseSpeed + it.pulsePhase;
      const systole = Math.pow(Math.max(0, Math.sin(ph)), 4);
      const diastole = 0.42 * Math.pow(Math.max(0, Math.sin(ph * 1.63 + 1.1)), 3);
      const targetProx = canSense && Math.hypot(slCx - it.x, slCy - it.y) < it.triggerRadiusX ? 1 : 0;
      it.proxVal += (targetProx - it.proxVal) * 0.06;
      const baseWave = systole + diastole + 0.14 * Math.sin(ph * 0.47);
      it.pulseVal = Math.min(1.35, baseWave * (0.68 + 0.42 * it.proxVal));
    }
  }
}

export function applyFragileMembraneTiles(interactives, fillFn) {
  if (!interactives) return;
  for (const it of interactives) {
    if (
      it.kind === INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE &&
      !it.destroyed &&
      it.tileX !== undefined &&
      it.tileY1 !== undefined &&
      it.tileY2 !== undefined
    ) {
      fillFn(it.tileX, it.tileY1, it.tileX, it.tileY2, 'M');
    }
  }
}

export function clearMembraneTileRange(tileX, tileY1, tileY2) {
  for (let y = tileY1; y <= tileY2; y++) {
    setTile(tileX, y, '.');
  }
}

export { TS };
