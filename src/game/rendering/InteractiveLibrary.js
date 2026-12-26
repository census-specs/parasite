import membraneCrackedUrl from '../../assets/images/interactive/membrane_cracked.png';
import membraneDamagedUrl from '../../assets/images/interactive/membrane_damaged.png';
import membraneIntactUrl from '../../assets/images/interactive/membrane_intact.png';
import organGlandularUrl from '../../assets/images/interactive/organ_glandular.png';
import organMuscularUrl from '../../assets/images/interactive/organ_muscular.png';
import organVascularUrl from '../../assets/images/interactive/organ_vascular.png';
import pouchAmberAbsorbableUrl from '../../assets/images/interactive/pouch_amber_absorbable.png';
import pouchArmoredInertUrl from '../../assets/images/interactive/pouch_armored_inert.png';
import pouchCyanAbsorbableUrl from '../../assets/images/interactive/pouch_cyan_absorbable.png';
import reactiveContractPadUrl from '../../assets/images/interactive/reactive_contract_pad.png';
import reactiveCurtainFoldUrl from '../../assets/images/interactive/reactive_curtain_fold.png';
import reactiveSwellBulgeUrl from '../../assets/images/interactive/reactive_swell_bulge.png';
import { viewport } from '../engine/Camera.js';
import {
  INTERACTIVE_FAMILIES,
  MEMBRANE_STATES
} from '../systems/InteractiveSystem.js';
import { mouthOf } from '../world/WorldUtils.js';

export const INTERACTIVE_ASSETS = Object.freeze({
  membrane_intact: membraneIntactUrl,
  membrane_cracked: membraneCrackedUrl,
  membrane_damaged: membraneDamagedUrl,
  pouch_cyan_absorbable: pouchCyanAbsorbableUrl,
  pouch_amber_absorbable: pouchAmberAbsorbableUrl,
  pouch_armored_inert: pouchArmoredInertUrl,
  reactive_contract_pad: reactiveContractPadUrl,
  reactive_swell_bulge: reactiveSwellBulgeUrl,
  reactive_curtain_fold: reactiveCurtainFoldUrl,
  organ_vascular: organVascularUrl,
  organ_glandular: organGlandularUrl,
  organ_muscular: organMuscularUrl
});

const loadedImages = new Map();
const readyCallbacks = new Set();
let assetsLoaded = false;

function notifyReady() {
  for (const cb of readyCallbacks) {
    try {
      cb();
    } catch {
      // Ignore callback errors during asset preload
    }
  }
}

function ensurePreloaded() {
  if (loadedImages.size > 0 || typeof Image === 'undefined') return;
  const entries = Object.entries(INTERACTIVE_ASSETS);
  let remaining = entries.length;
  for (const [key, src] of entries) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      remaining--;
      if (remaining <= 0) assetsLoaded = true;
      notifyReady();
    };
    img.onerror = () => {
      remaining--;
      if (remaining <= 0) assetsLoaded = true;
    };
    img.src = src;
    loadedImages.set(key, img);
  }
}

ensurePreloaded();

export function onInteractiveAssetsReady(cb) {
  readyCallbacks.add(cb);
  if (assetsLoaded) cb();
  return () => readyCallbacks.delete(cb);
}

export function getInteractiveSprite(key) {
  ensurePreloaded();
  const img = loadedImages.get(key);
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  return img;
}

export function getInteractiveAssetStats() {
  const keys = Object.keys(INTERACTIVE_ASSETS);
  let ready = 0;
  for (const k of keys) {
    if (getInteractiveSprite(k)) ready++;
  }
  return { total: keys.length, ready, allReady: ready === keys.length };
}

function drawFragileMembrane(ctx, it, cam, t) {
  const sx = it.x - cam.x;
  const sy = it.y - cam.y;

  if (it.state === MEMBRANE_STATES.DESTROYED) {
    if (it.destroyAnim <= 0) return;
    const img = getInteractiveSprite('membrane_damaged');
    const p = 1 - it.destroyAnim;
    const spread = p * 22;
    const drawW = Math.max(it.w + 22, 46);
    ctx.save();
    ctx.globalAlpha = it.destroyAnim * 0.92;
    if (img) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const halfIw = iw * 0.5;
      const halfDw = drawW * 0.5;
      ctx.save();
      ctx.translate(sx - spread, sy);
      ctx.rotate(-p * 0.24);
      ctx.drawImage(img, 0, 0, halfIw, ih, -halfDw, -it.h * 0.5, halfDw, it.h);
      ctx.restore();

      ctx.save();
      ctx.translate(sx + spread, sy);
      ctx.rotate(p * 0.24);
      ctx.drawImage(img, halfIw, 0, halfIw, ih, 0, -it.h * 0.5, halfDw, it.h);
      ctx.restore();
    } else {
      ctx.fillStyle = '#ff98be';
      ctx.fillRect(sx - 10 - spread, sy - it.h * 0.4, 8, it.h * 0.8);
      ctx.fillRect(sx + 2 + spread, sy - it.h * 0.4, 8, it.h * 0.8);
    }
    ctx.restore();
    return;
  }

  const spriteKey =
    it.state === MEMBRANE_STATES.DAMAGED
      ? 'membrane_damaged'
      : it.state === MEMBRANE_STATES.CRACKED
        ? 'membrane_cracked'
        : 'membrane_intact';
  const img = getInteractiveSprite(spriteKey);
  const jitter = it.shake > 0 ? Math.sin(it.shake * 2.2) * 2.2 : 0;
  const breath = 1 + Math.sin(t * 0.05 + it.x * 0.03) * 0.014;
  const reinforced = it.acceptedWeapons && !it.acceptedWeapons.includes('plasma');

  ctx.save();
  ctx.translate(sx + jitter, sy);
  ctx.scale(breath, 1);

  if (img) {
    const drawW = Math.max(it.w + 22, Math.min(64, Math.round(it.h * (img.naturalWidth / img.naturalHeight) * 0.56)));
    ctx.globalAlpha = it.opacity;
    ctx.drawImage(img, -drawW * 0.5, -it.h * 0.5 - 2, drawW, it.h + 4);
  } else {
    ctx.fillStyle = it.state === MEMBRANE_STATES.DAMAGED ? 'rgba(255,140,170,0.55)' : 'rgba(255,180,210,0.75)';
    ctx.strokeStyle = '#4a0d27';
    ctx.lineWidth = 2;
    ctx.fillRect(-it.w * 0.5, -it.h * 0.5, it.w, it.h);
    ctx.strokeRect(-it.w * 0.5, -it.h * 0.5, it.w, it.h);
  }

  if (reinforced) {
    ctx.globalAlpha = 0.28 + 0.1 * Math.sin(t * 0.09);
    ctx.strokeStyle = '#ffd55e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -it.h * 0.32);
    ctx.lineTo(4, -it.h * 0.12);
    ctx.lineTo(-4, it.h * 0.12);
    ctx.lineTo(4, it.h * 0.32);
    ctx.stroke();
  }

  if (it.flash > 0) {
    ctx.globalAlpha = Math.min(0.65, it.flash * 0.07);
    ctx.fillStyle = '#fff3f8';
    ctx.fillRect(-it.w * 0.7, -it.h * 0.5, it.w * 1.4, it.h);
  }
  ctx.restore();
}

function drawAbsorbablePouch(ctx, S, it, cam, t) {
  const sx = it.x - cam.x;
  const sy = it.y - cam.y;

  if (it.absorbed) {
    if (it.absorbAnim <= 0) return;
    const p = 1 - it.absorbAnim;
    ctx.save();
    ctx.globalAlpha = it.absorbAnim * 0.7;
    ctx.strokeStyle = it.substance === 'vitalite' ? '#ffc459' : '#6af3ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + p * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const spriteKey = !it.absorbable
    ? 'pouch_armored_inert'
    : it.substance === 'vitalite'
      ? 'pouch_amber_absorbable'
      : 'pouch_cyan_absorbable';
  const img = getInteractiveSprite(spriteKey);

  const sway = Math.sin(t * 0.045 + it.x0 * 0.05) * (it.absorbable ? 0.045 : 0.015);
  const pulse = it.absorbable ? 1 + Math.sin(t * 0.08 + it.x0 * 0.04) * 0.045 : 1;
  const resistJit = it.rt > 0 ? Math.sin(it.rt * 1.8) * 1.6 : 0;

  ctx.save();
  ctx.translate(sx + resistJit, sy);

  if (it.pull && S.sl) {
    const m = mouthOf(S.sl);
    const a = Math.atan2(m.y - it.y, m.x - it.x);
    ctx.rotate(a);
    ctx.scale(it.sc * 1.18, it.sc * 0.84);
    ctx.rotate(-a);
  } else {
    ctx.rotate(sway);
    ctx.scale(pulse, 2 - pulse);
  }

  if (it.absorbable) {
    ctx.globalAlpha = 0.22 + 0.09 * Math.sin(t * 0.09 + it.x0);
    ctx.fillStyle = it.substance === 'vitalite' ? '#ffbc47' : '#58f0ff';
    ctx.beginPath();
    ctx.ellipse(0, 2, it.w * 0.52, it.h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = it.opacity;
  if (img) {
    const drawW = it.w;
    const drawH = it.h;
    ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  } else {
    ctx.fillStyle = !it.absorbable ? '#6a4b63' : it.substance === 'vitalite' ? '#ffba42' : '#4cefff';
    ctx.beginPath();
    ctx.ellipse(0, 0, it.w * 0.42, it.h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawReactiveTissue(ctx, it, cam, t) {
  const sx = it.x - cam.x;
  const sy = it.y - cam.y;
  const v = it.animVal;

  if (it.reactionMode === 'part') {
    const img = getInteractiveSprite('reactive_curtain_fold');
    const split = Math.max(0, v) * (it.w * 0.42);
    const rot = v * 0.14;
    const breath = Math.sin(t * 0.04 + it.x0 * 0.03) * 0.8;

    ctx.save();
    ctx.globalAlpha = it.opacity;
    if (img) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const halfIw = iw * 0.5;
      const halfW = it.w * 0.5;

      ctx.save();
      ctx.translate(sx - split + breath, sy - it.h * 0.5);
      ctx.rotate(rot);
      ctx.drawImage(img, 0, 0, halfIw, ih, -halfW, 0, halfW, it.h);
      ctx.restore();

      ctx.save();
      ctx.translate(sx + split - breath, sy - it.h * 0.5);
      ctx.rotate(-rot);
      ctx.drawImage(img, halfIw, 0, halfIw, ih, 0, 0, halfW, it.h);
      ctx.restore();
    } else {
      ctx.fillStyle = '#d95f85';
      ctx.fillRect(sx - it.w * 0.5 - split, sy - it.h * 0.5, it.w * 0.45, it.h);
      ctx.fillRect(sx + it.w * 0.05 + split, sy - it.h * 0.5, it.w * 0.45, it.h);
    }
    ctx.restore();
    return;
  }

  const isSwell = it.reactionMode === 'swell';
  const img = getInteractiveSprite(isSwell ? 'reactive_swell_bulge' : 'reactive_contract_pad');
  const scaleX = isSwell ? 1 + v * 0.14 : 1 + v * 0.22;
  const scaleY = isSwell ? 1 + v * 0.34 : 1 - v * 0.32;
  const anchorY = sy + it.h * 0.5;

  ctx.save();
  ctx.translate(sx, anchorY);
  ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = it.opacity;

  if (img) {
    ctx.drawImage(img, -it.w * 0.5, -it.h, it.w, it.h);
  } else {
    ctx.fillStyle = isSwell ? '#ef6fa0' : '#d75c84';
    ctx.beginPath();
    ctx.ellipse(0, -it.h * 0.42, it.w * 0.48, it.h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (v > 0.05) {
    ctx.globalAlpha = Math.min(0.28, v * 0.22);
    ctx.fillStyle = isSwell ? '#ffd6eb' : '#ff9bc0';
    ctx.beginPath();
    ctx.ellipse(0, -it.h * 0.46, it.w * 0.34, it.h * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPulsingOrgan(ctx, it, cam) {
  const sx = it.x - cam.x;
  const sy = it.y - cam.y;
  const spriteKey =
    it.organKind === 'glandular'
      ? 'organ_glandular'
      : it.organKind === 'muscular'
        ? 'organ_muscular'
        : 'organ_vascular';
  const img = getInteractiveSprite(spriteKey);

  const p = it.pulseVal;
  const scaleX = 1 + p * it.pulseStrength;
  const scaleY = 1 + p * it.pulseStrength * 0.86;

  ctx.save();
  ctx.translate(sx, sy);
  if (it.rotation) ctx.rotate(it.rotation);
  if (it.flipX) ctx.scale(-1, 1);

  const glowAlpha = Math.min(0.32, 0.07 + p * 0.16 + it.proxVal * 0.08);
  ctx.globalAlpha = glowAlpha;
  ctx.fillStyle = it.organKind === 'glandular' ? '#ff9d5c' : '#ff5588';
  ctx.beginPath();
  ctx.ellipse(0, 0, it.w * 0.46 * scaleX, it.h * 0.44 * scaleY, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = it.opacity;
  if (img) {
    ctx.drawImage(img, -it.w * 0.5, -it.h * 0.5, it.w, it.h);
  } else {
    ctx.fillStyle = '#c8426f';
    ctx.beginPath();
    ctx.ellipse(0, 0, it.w * 0.4, it.h * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (p > 0.35 || it.proxVal > 0.1) {
    ctx.globalAlpha = Math.min(0.24, p * 0.14 + it.proxVal * 0.08);
    ctx.fillStyle = it.organKind === 'glandular' ? '#ffcf87' : '#ff99bb';
    ctx.beginPath();
    ctx.ellipse(-it.w * 0.08, -it.h * 0.08, it.w * 0.22, it.h * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawInteractiveLayer(ctx, S, layer, cam, t) {
  const list = S && S.interactives;
  if (!list || list.length === 0) return;
  const { VW, VH } = viewport;

  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    if (it.layer !== layer) continue;
    const sx = it.x - cam.x;
    const sy = it.y - cam.y;
    const pad = Math.max(it.w, it.h) + 32;
    if (sx < -pad || sx > VW + pad || sy < -pad || sy > VH + pad) continue;

    switch (it.kind) {
      case INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE:
        drawFragileMembrane(ctx, it, cam, t);
        break;
      case INTERACTIVE_FAMILIES.ABSORBABLE_POUCH:
        drawAbsorbablePouch(ctx, S, it, cam, t);
        break;
      case INTERACTIVE_FAMILIES.REACTIVE_TISSUE:
        drawReactiveTissue(ctx, it, cam, t);
        break;
      case INTERACTIVE_FAMILIES.PULSING_ORGAN:
        drawPulsingOrgan(ctx, it, cam);
        break;
    }
  }
}
