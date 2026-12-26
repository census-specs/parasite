import contractionRelaxedUrl from '../../assets/images/hazards/contraction_relaxed.png';
import contractionTenseUrl from '../../assets/images/hazards/contraction_tense.png';
import digestivePatchAUrl from '../../assets/images/hazards/digestive_patch_a.png';
import digestivePatchBUrl from '../../assets/images/hazards/digestive_patch_b.png';
import orificeAcidUrl from '../../assets/images/hazards/orifice_acid.png';
import orificeMucusUrl from '../../assets/images/hazards/orifice_mucus.png';
import pouchCriticalUrl from '../../assets/images/hazards/pouch_critical.png';
import pouchSwellingUrl from '../../assets/images/hazards/pouch_swelling.png';
import spineClusterUrl from '../../assets/images/hazards/spine_cluster.png';
import spineTallUrl from '../../assets/images/hazards/spine_tall.png';
import spineTwinUrl from '../../assets/images/hazards/spine_twin.png';
import { viewport } from '../engine/Camera.js';
import { HAZARD_FAMILIES } from '../systems/HazardSystem.js';

export const HAZARD_ASSETS = Object.freeze({
  spine_cluster: spineClusterUrl,
  spine_twin: spineTwinUrl,
  spine_tall: spineTallUrl,
  contraction_relaxed: contractionRelaxedUrl,
  contraction_tense: contractionTenseUrl,
  orifice_acid: orificeAcidUrl,
  orifice_mucus: orificeMucusUrl,
  pouch_swelling: pouchSwellingUrl,
  pouch_critical: pouchCriticalUrl,
  digestive_patch_a: digestivePatchAUrl,
  digestive_patch_b: digestivePatchBUrl
});

const loadedImages = new Map();
const readyCallbacks = new Set();
let assetsLoaded = false;

function notifyReady() {
  for (const cb of readyCallbacks) {
    try {
      cb();
    } catch {
      // Ignore callback error
    }
  }
}

function ensurePreloaded() {
  if (loadedImages.size > 0 || typeof Image === 'undefined') return;
  const entries = Object.entries(HAZARD_ASSETS);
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

export function onHazardAssetsReady(cb) {
  readyCallbacks.add(cb);
  if (assetsLoaded) cb();
  return () => readyCallbacks.delete(cb);
}

export function getHazardSprite(key) {
  ensurePreloaded();
  const img = loadedImages.get(key);
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  return img;
}

function drawFleshySpines(ctx, h, cam) {
  const sx = h.x - cam.x;
  const sy = h.y - cam.y;
  const spriteKey =
    h.variant === 'twin'
      ? 'spine_twin'
      : h.variant === 'tall'
        ? 'spine_tall'
        : 'spine_cluster';
  const img = getHazardSprite(spriteKey);

  const scaleY = 1 + h.pulseVal * h.pulseAmp;
  const scaleX = 1 - h.pulseVal * h.pulseAmp * 0.5;

  ctx.save();
  ctx.translate(sx, sy);
  if (h.mount === 'ceiling') ctx.scale(1, -1);
  else if (h.mount === 'wall_left') ctx.rotate(Math.PI * 0.5);
  else if (h.mount === 'wall_right') ctx.rotate(-Math.PI * 0.5);
  ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = h.opacity;

  if (img) {
    ctx.drawImage(img, -h.w * 0.5, -h.h + 2, h.w, h.h);
  } else {
    ctx.fillStyle = '#e04f7a';
    ctx.strokeStyle = '#2d0718';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-h.w * 0.45, 0);
    ctx.lineTo(0, -h.h);
    ctx.lineTo(h.w * 0.45, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawMuscularContraction(ctx, h, cam, t) {
  const sx = h.x - cam.x;
  const sy = h.y - cam.y;
  const relaxedImg = getHazardSprite('contraction_relaxed');
  const tenseImg = getHazardSprite('contraction_tense');

  const jitter = h.phase === 'telegraph' ? Math.sin(t * 1.9) * 1.8 : 0;
  const span = h.orientation === 'horizontal' ? h.w : h.h;
  const thick = h.orientation === 'horizontal' ? h.h : h.w;
  const drawW = thick * (1.28 - h.closure * 0.34);

  ctx.save();
  ctx.translate(sx + jitter, sy);
  if (h.orientation === 'horizontal') ctx.rotate(Math.PI * 0.5);

  if (h.phase === 'telegraph') {
    ctx.globalAlpha = 0.25 + h.warningPulse * 0.38;
    ctx.fillStyle = '#ff4b7d';
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.65, span * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = h.opacity;
  if (h.closure < 0.55) {
    if (relaxedImg) {
      ctx.drawImage(relaxedImg, -drawW * 0.5, -span * 0.5, drawW, span);
    } else {
      ctx.fillStyle = '#b93b68';
      ctx.fillRect(-drawW * 0.4, -span * 0.5, drawW * 0.8, span);
    }
    if (h.closure > 0.1 && tenseImg) {
      ctx.globalAlpha = h.closure * 1.2 * h.opacity;
      ctx.drawImage(tenseImg, -drawW * 0.45, -span * 0.5, drawW * 0.9, span);
    }
  } else {
    if (tenseImg) {
      ctx.drawImage(tenseImg, -drawW * 0.5, -span * 0.5, drawW, span);
    } else {
      ctx.fillStyle = '#d91f5a';
      ctx.fillRect(-drawW * 0.45, -span * 0.5, drawW * 0.9, span);
    }
  }

  if (h.phase === 'telegraph') {
    ctx.globalAlpha = 0.45 + h.warningPulse * 0.45;
    ctx.strokeStyle = '#ffd66b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -span * 0.38);
    ctx.lineTo(0, span * 0.38);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFluidJet(ctx, h, cam, t) {
  const sx = h.x - cam.x;
  const sy = h.y - cam.y;
  const isAcid = h.jetKind === 'acid';
  const img = getHazardSprite(isAcid ? 'orifice_acid' : 'orifice_mucus');

  const angle =
    h.dir === 'down'
      ? Math.PI * 0.5
      : h.dir === 'left'
        ? Math.PI
        : h.dir === 'up'
          ? -Math.PI * 0.5
          : 0;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);

  // Stream behind orifice rim
  if (h.streamRatio > 0.04) {
    const len = h.range * h.streamRatio;
    const halfT = h.thickness * 0.5;
    const wave = Math.sin(t * 0.45 + h.x) * 1.5;

    ctx.save();
    ctx.globalAlpha = isAcid ? 0.88 : 0.82;
    ctx.fillStyle = isAcid ? '#bce823' : '#5ef2ea';
    ctx.strokeStyle = '#2d0718';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(4, -halfT * 0.72);
    ctx.quadraticCurveTo(len * 0.5, -halfT + wave, len, -halfT * 0.55);
    ctx.arc(len, 0, halfT * 0.55, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.quadraticCurveTo(len * 0.5, halfT + wave, 4, halfT * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright fluid core
    ctx.fillStyle = isAcid ? '#ecff7a' : '#d6ffff';
    ctx.beginPath();
    ctx.moveTo(6, -halfT * 0.25);
    ctx.lineTo(len - 4, -halfT * 0.18 + wave * 0.6);
    ctx.lineTo(len - 4, halfT * 0.18 + wave * 0.6);
    ctx.lineTo(6, halfT * 0.25);
    ctx.closePath();
    ctx.fill();

    // Spray droplets near stream tip
    for (let d = 0; d < 3; d++) {
      const dt = ((t * 0.2 + d * 0.33) % 1);
      const dx = 10 + dt * (len - 8);
      const dy = Math.sin(t * 0.5 + d * 2.1) * (halfT * 0.8);
      ctx.fillStyle = isAcid ? '#e8ff6b' : '#b5fffc';
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Telegraph glow & droplet warning
  if (h.phase === 'telegraph') {
    const pulse = h.warningPulse;
    ctx.globalAlpha = 0.35 + pulse * 0.45;
    ctx.fillStyle = isAcid ? '#d8ff3b' : '#6cfaff';
    ctx.beginPath();
    ctx.arc(9, 0, 7 + pulse * 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orifice gland sprite
  const swell =
    h.phase === 'telegraph'
      ? 1 + h.warningPulse * 0.16
      : h.phase === 'active'
        ? 1.08 + Math.sin(t * 0.6) * 0.04
        : 1 + Math.sin(t * 0.05 + h.x) * 0.03;
  const jitter = h.phase === 'telegraph' ? Math.sin(t * 2.0) * 1.4 : 0;

  ctx.translate(jitter, 0);
  ctx.scale(swell, 2 - swell * 0.94);
  ctx.globalAlpha = h.opacity;
  if (img) {
    ctx.drawImage(img, -h.w * 0.42, -h.h * 0.5, h.w, h.h);
  } else {
    ctx.fillStyle = isAcid ? '#8f305b' : '#4a8e9c';
    ctx.beginPath();
    ctx.arc(0, 0, h.w * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPressurePouch(ctx, h, cam, t) {
  const sx = h.x - cam.x;
  const sy = h.y - cam.y;

  if (h.phase === 'bursting') {
    const p = h.burstProgress;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.85;
    ctx.strokeStyle = '#ff9d2e';
    ctx.lineWidth = 3.2 * (1 - p * 0.6);
    ctx.beginPath();
    ctx.arc(sx, sy, 8 + p * h.blastRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 130, 50, 0.35)';
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + p * (h.blastRadius * 0.72), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const isWarn = h.phase === 'warning';
  const img = getHazardSprite(isWarn ? 'pouch_critical' : 'pouch_swelling');
  const scale = 0.68 + h.swell * 0.48;
  const jitterX = isWarn ? Math.sin(t * 2.3) * 2.1 : 0;
  const jitterY = isWarn ? Math.cos(t * 1.9) * 1.4 : 0;

  ctx.save();
  ctx.translate(sx + jitterX, sy + jitterY);
  if (h.mount === 'ceiling') ctx.scale(1, -1);
  else if (h.mount === 'wall_left') ctx.rotate(Math.PI * 0.5);
  else if (h.mount === 'wall_right') ctx.rotate(-Math.PI * 0.5);

  if (isWarn) {
    ctx.globalAlpha = 0.22 + h.warningPulse * 0.34;
    ctx.fillStyle = '#ff4b2b';
    ctx.beginPath();
    ctx.arc(0, 0, h.blastRadius * 0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.35 + h.warningPulse * 0.3;
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, h.blastRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.scale(scale, scale);
  ctx.globalAlpha = h.opacity;
  if (img) {
    ctx.drawImage(img, -h.w * 0.5, -h.h * 0.5, h.w, h.h);
  } else {
    ctx.fillStyle = isWarn ? '#ff4626' : '#e0587e';
    ctx.beginPath();
    ctx.arc(0, 0, h.w * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDigestiveZone(ctx, h, cam, t) {
  const sx = h.x - cam.x;
  const sy = h.y - cam.y;
  const img = getHazardSprite(h.variant === 'b' ? 'digestive_patch_b' : 'digestive_patch_a');
  const throb = 1 + Math.sin(t * 0.09 + h.bubblePhase) * 0.07;

  ctx.save();
  ctx.translate(sx, sy);
  if (h.mount === 'ceiling') ctx.scale(1, -1);

  // Subtle enzymatic glow along surface
  ctx.globalAlpha = 0.28 + 0.1 * Math.sin(t * 0.1 + h.bubblePhase);
  ctx.fillStyle = '#b4ff29';
  ctx.beginPath();
  ctx.ellipse(0, -h.h * 0.45, h.w * 0.52, h.h * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(1, throb);
  ctx.globalAlpha = h.opacity;
  if (img) {
    ctx.drawImage(img, -h.w * 0.5, -h.h - 2, h.w, h.h + 4);
  } else {
    ctx.fillStyle = '#a8e822';
    ctx.strokeStyle = '#2d0718';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-h.w * 0.5, -h.h, h.w, h.h);
    ctx.strokeRect(-h.w * 0.5, -h.h, h.w, h.h);
  }

  // Rising active enzymatic bubbles
  for (let i = 0; i < 4; i++) {
    const bt = ((t * 0.03 + i * 0.27 + h.bubblePhase) % 1);
    const bx = ((i - 1.5) / 2) * (h.w * 0.42) + Math.sin(t * 0.06 + i) * 3;
    const by = -h.h * 0.5 - bt * 12;
    ctx.globalAlpha = (1 - bt) * 0.85;
    ctx.fillStyle = i % 2 === 0 ? '#d8ff4d' : '#b762ff';
    ctx.beginPath();
    ctx.arc(bx, by, 1.8 + (1 - bt) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHazardLayer(ctx, S, cam, t) {
  const list = S && S.hazards;
  if (!list || list.length === 0) return;
  const { VW, VH } = viewport;

  for (let i = 0; i < list.length; i++) {
    const h = list[i];
    const sx = h.x - cam.x;
    const sy = h.y - cam.y;
    const pad = Math.max(h.w, h.h, h.range || 0, h.blastRadius || 0) + 32;
    if (sx < -pad || sx > VW + pad || sy < -pad || sy > VH + pad) continue;

    switch (h.kind) {
      case HAZARD_FAMILIES.FLESHY_SPINES:
        drawFleshySpines(ctx, h, cam);
        break;
      case HAZARD_FAMILIES.MUSCULAR_CONTRACTION:
        drawMuscularContraction(ctx, h, cam, t);
        break;
      case HAZARD_FAMILIES.FLUID_JET:
        drawFluidJet(ctx, h, cam, t);
        break;
      case HAZARD_FAMILIES.PRESSURE_POUCH:
        drawPressurePouch(ctx, h, cam, t);
        break;
      case HAZARD_FAMILIES.DIGESTIVE_ZONE:
        drawDigestiveZone(ctx, h, cam, t);
        break;
    }
  }
}
