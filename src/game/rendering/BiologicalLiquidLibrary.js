import basinSalivaHollowUrl from '../../assets/images/liquids/basin_saliva_hollow.png';
import basinTealTroughUrl from '../../assets/images/liquids/basin_teal_trough.png';
import basinVioletPoolUrl from '../../assets/images/liquids/basin_violet_pool.png';
import dropAcidSlenderUrl from '../../assets/images/liquids/drop_acid_slender.png';
import dropMucosalDoubleUrl from '../../assets/images/liquids/drop_mucosal_double.png';
import dropSalivaHeavyUrl from '../../assets/images/liquids/drop_saliva_heavy.png';
import flowAmberDripUrl from '../../assets/images/liquids/flow_amber_drip.png';
import flowMucosalForkUrl from '../../assets/images/liquids/flow_mucosal_fork.png';
import flowSalivaThickUrl from '../../assets/images/liquids/flow_saliva_thick.png';
import mucusCrescentUrl from '../../assets/images/liquids/mucus_crescent.png';
import mucusPuddleBubbleUrl from '../../assets/images/liquids/mucus_puddle_bubble.png';
import mucusStreakUrl from '../../assets/images/liquids/mucus_streak.png';
import pouchAmberBlisterUrl from '../../assets/images/liquids/pouch_amber_blister.png';
import pouchCyanSacUrl from '../../assets/images/liquids/pouch_cyan_sac.png';
import pouchVioletCystUrl from '../../assets/images/liquids/pouch_violet_cyst.png';
import { viewport } from '../engine/Camera.js';

/**
 * Marqueur d'architecture explicite : tous les liquides de cette bibliothèque sont
 * strictement décoratifs et totalement distincts des futurs liquides interactifs.
 */
export const DECORATIVE_LIQUID_PHYSICS = Object.freeze({
  role: 'decorative',
  interactive: false,
  solidForCharacters: 'none',
  blocksProjectiles: false,
  blocksEnemyShots: false,
  damage: 0,
  speedMultiplier: 1,
  slippery: false
});

export const LIQUID_FAMILIES = Object.freeze({
  MUCUS_SOL: 'mucus_sol',
  ECOULEMENTS: 'ecoulements',
  GOUTTES: 'gouttes',
  POCHES: 'poches',
  BASSINS: 'bassins'
});

export const LIQUID_LAYERS = Object.freeze({
  BACK: 'back',
  MID: 'mid',
  FRONT: 'front'
});

export const LIQUID_ASSETS = {
  mucus_streak: mucusStreakUrl,
  mucus_puddle_bubble: mucusPuddleBubbleUrl,
  mucus_crescent: mucusCrescentUrl,
  flow_saliva_thick: flowSalivaThickUrl,
  flow_mucosal_fork: flowMucosalForkUrl,
  flow_amber_drip: flowAmberDripUrl,
  drop_saliva_heavy: dropSalivaHeavyUrl,
  drop_mucosal_double: dropMucosalDoubleUrl,
  drop_acid_slender: dropAcidSlenderUrl,
  pouch_cyan_sac: pouchCyanSacUrl,
  pouch_violet_cyst: pouchVioletCystUrl,
  pouch_amber_blister: pouchAmberBlisterUrl,
  basin_saliva_hollow: basinSalivaHollowUrl,
  basin_violet_pool: basinVioletPoolUrl,
  basin_teal_trough: basinTealTroughUrl
};

export const LIQUID_SPECS = {
  mucus_streak: {
    family: LIQUID_FAMILIES.MUCUS_SOL,
    anchorX: 0.5,
    anchorY: 0.62,
    defaultWidth: 52,
    anim: 'shimmer',
    glintCol: 'rgba(225, 252, 255, 0.58)',
    bubbleCol: 'rgba(200, 248, 255, 0.62)',
    speed: 0.028
  },
  mucus_puddle_bubble: {
    family: LIQUID_FAMILIES.MUCUS_SOL,
    anchorX: 0.5,
    anchorY: 0.66,
    defaultWidth: 42,
    anim: 'shimmer',
    glintCol: 'rgba(255, 232, 252, 0.6)',
    bubbleCol: 'rgba(180, 246, 255, 0.72)',
    bubbles: true,
    speed: 0.032
  },
  mucus_crescent: {
    family: LIQUID_FAMILIES.MUCUS_SOL,
    anchorX: 0.5,
    anchorY: 0.68,
    defaultWidth: 34,
    anim: 'shimmer',
    glintCol: 'rgba(220, 255, 244, 0.6)',
    bubbleCol: 'rgba(180, 255, 224, 0.65)',
    speed: 0.025
  },
  flow_saliva_thick: {
    family: LIQUID_FAMILIES.ECOULEMENTS,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 62,
    anim: 'trickle',
    glintCol: 'rgba(225, 252, 255, 0.68)',
    speed: 0.024
  },
  flow_mucosal_fork: {
    family: LIQUID_FAMILIES.ECOULEMENTS,
    anchorX: 0.5,
    anchorY: 0.06,
    defaultHeight: 68,
    anim: 'trickle',
    glintCol: 'rgba(255, 220, 240, 0.62)',
    speed: 0.02
  },
  flow_amber_drip: {
    family: LIQUID_FAMILIES.ECOULEMENTS,
    anchorX: 0.5,
    anchorY: 0.03,
    defaultHeight: 56,
    anim: 'trickle',
    glintCol: 'rgba(255, 252, 200, 0.68)',
    speed: 0.022
  },
  drop_saliva_heavy: {
    family: LIQUID_FAMILIES.GOUTTES,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 34,
    anim: 'swing',
    amp: 0.042,
    speed: 0.03
  },
  drop_mucosal_double: {
    family: LIQUID_FAMILIES.GOUTTES,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 30,
    anim: 'swing',
    amp: 0.036,
    speed: 0.027
  },
  drop_acid_slender: {
    family: LIQUID_FAMILIES.GOUTTES,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 32,
    anim: 'swing',
    amp: 0.048,
    speed: 0.034
  },
  pouch_cyan_sac: {
    family: LIQUID_FAMILIES.POCHES,
    anchorX: 0.5,
    anchorY: 0.5,
    defaultHeight: 38,
    anim: 'glow',
    glintCol: 'rgba(175, 252, 255, 0.45)',
    bubbleCol: 'rgba(225, 255, 255, 0.68)',
    bubbles: true,
    speed: 0.026
  },
  pouch_violet_cyst: {
    family: LIQUID_FAMILIES.POCHES,
    anchorX: 0.5,
    anchorY: 0.5,
    defaultHeight: 46,
    anim: 'glow',
    glintCol: 'rgba(255, 195, 255, 0.42)',
    bubbleCol: 'rgba(255, 232, 255, 0.68)',
    bubbles: true,
    speed: 0.022
  },
  pouch_amber_blister: {
    family: LIQUID_FAMILIES.POCHES,
    anchorX: 0.5,
    anchorY: 0.5,
    defaultHeight: 40,
    anim: 'glow',
    glintCol: 'rgba(255, 224, 195, 0.38)',
    speed: 0.024
  },
  basin_saliva_hollow: {
    family: LIQUID_FAMILIES.BASSINS,
    anchorX: 0.5,
    anchorY: 0.65,
    defaultWidth: 56,
    anim: 'ripple',
    glintCol: 'rgba(220, 252, 255, 0.62)',
    bubbleCol: 'rgba(210, 250, 255, 0.65)',
    bubbles: true,
    speed: 0.026
  },
  basin_violet_pool: {
    family: LIQUID_FAMILIES.BASSINS,
    anchorX: 0.5,
    anchorY: 0.65,
    defaultWidth: 48,
    anim: 'ripple',
    glintCol: 'rgba(255, 214, 244, 0.56)',
    bubbleCol: 'rgba(255, 220, 248, 0.68)',
    bubbles: true,
    speed: 0.022
  },
  basin_teal_trough: {
    family: LIQUID_FAMILIES.BASSINS,
    anchorX: 0.5,
    anchorY: 0.65,
    defaultWidth: 46,
    anim: 'ripple',
    glintCol: 'rgba(210, 255, 242, 0.6)',
    bubbleCol: 'rgba(200, 255, 238, 0.62)',
    bubbles: true,
    speed: 0.024
  }
};

const sprites = {};
const readyListeners = new Set();
let pendingNotify = false;

function notifyReady() {
  if (pendingNotify) return;
  pendingNotify = true;
  queueMicrotask(() => {
    pendingNotify = false;
    readyListeners.forEach(fn => fn());
  });
}

if (typeof Image !== 'undefined') {
  for (const [key, url] of Object.entries(LIQUID_ASSETS)) {
    const img = new Image();
    img.onload = () => {
      sprites[key] = img;
      notifyReady();
    };
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      sprites[key] = img;
    }
  }
}

export function onLiquidAssetsReady(fn) {
  readyListeners.add(fn);
  return () => readyListeners.delete(fn);
}

export function getLiquidSprite(type) {
  const img = sprites[type];
  return img && (img.naturalWidth || img.width) > 0 ? img : null;
}

export function getLiquidAssetStats() {
  const keys = Object.keys(LIQUID_ASSETS);
  const loaded = keys.filter(k => !!getLiquidSprite(k)).length;
  return { total: keys.length, loaded, ready: loaded === keys.length };
}

function resolveDimensions(img, spec, item) {
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  if (!nw || !nh) return { w: 0, h: 0 };

  if (item.width && item.height) {
    return { w: item.width, h: item.height };
  }
  if (item.width) {
    return { w: item.width, h: (item.width / nw) * nh };
  }
  if (item.height) {
    return { w: (item.height / nh) * nw, h: item.height };
  }
  const scale = item.scale || 1;
  if (spec.defaultWidth) {
    const w = spec.defaultWidth * scale;
    return { w, h: (w / nw) * nh };
  }
  const h = (spec.defaultHeight || nh) * scale;
  return { w: (h / nh) * nw, h };
}

function drawTinyBubbles(ctx, drawX, drawY, w, h, t, phase, col, count = 2) {
  ctx.fillStyle = col;
  for (let i = 0; i < count; i++) {
    const cycle = (t * 0.016 + phase * 0.7 + i * 0.47) % 1;
    // Apparition puis disparition douce en haut
    const alpha = cycle < 0.2 ? cycle * 5 : cycle > 0.78 ? (1 - cycle) / 0.22 : 1;
    if (alpha <= 0.04) continue;
    const bx = drawX + w * (0.3 + ((i * 0.37 + Math.sin(phase + i * 2.1) * 0.14 + 1) % 0.4));
    const by = drawY + h * (0.64 - cycle * 0.28);
    const br = (1.1 + (i % 2) * 0.65) * (0.7 + 0.45 * Math.sin(cycle * Math.PI));
    ctx.globalAlpha = alpha * 0.75;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, 6.2832);
    ctx.fill();
  }
}

/**
 * Dessine un élément liquide décoratif avec micro-animation économique pour mobile/Android.
 */
export function drawBiologicalLiquid(ctx, item, cam, t = 0) {
  const spec = LIQUID_SPECS[item.type];
  const img = getLiquidSprite(item.type);
  if (!spec || !img) return false;

  const { w, h } = resolveDimensions(img, spec, item);
  if (w <= 0 || h <= 0) return false;

  const layer = item.layer || LIQUID_LAYERS.MID;
  const defaultPx = layer === LIQUID_LAYERS.BACK ? 0.94 : layer === LIQUID_LAYERS.FRONT ? 1.05 : 1;
  const defaultPy = layer === LIQUID_LAYERS.BACK ? 0.96 : layer === LIQUID_LAYERS.FRONT ? 1.02 : 1;
  const px = item.parallaxX != null ? item.parallaxX : defaultPx;
  const py = item.parallaxY != null ? item.parallaxY : defaultPy;

  const sx = item.x - cam.x * px;
  const sy = item.y - cam.y * py;

  const cullPad = Math.max(w, h) + 20;
  const { VW, VH } = viewport;
  if (sx + cullPad < 0 || sx - cullPad > VW || sy + cullPad < 0 || sy - cullPad > VH) {
    return false;
  }

  const anim = item.anim || spec.anim || 'none';
  const speed = item.speed != null ? item.speed : spec.speed || 0.025;
  const phase = item.phase != null ? item.phase : (item.x * 0.021 + item.y * 0.013);
  const wave = Math.sin(t * speed + phase);

  let rot = item.rotation || 0;
  let scaleX = item.flipX ? -1 : 1;
  let scaleY = item.flipY ? -1 : 1;
  let alpha = item.opacity != null ? item.opacity : layer === LIQUID_LAYERS.BACK ? 0.86 : layer === LIQUID_LAYERS.FRONT ? 0.72 : 0.92;

  if (anim === 'swing') {
    const amp = item.amp != null ? item.amp : spec.amp || 0.04;
    rot += wave * amp;
    const stretch = 1 + Math.max(0, Math.sin(t * speed * 0.5 + phase)) * 0.055;
    scaleY *= stretch;
    scaleX *= 1 - (stretch - 1) * 0.35;
  } else if (anim === 'glow') {
    const pulse = 1 + wave * 0.022;
    scaleX *= pulse;
    scaleY *= 1 - wave * 0.016;
    alpha *= 0.94 + 0.06 * Math.cos(t * speed * 0.85 + phase);
  } else if (anim === 'trickle') {
    scaleY *= 1 + wave * 0.016;
  } else if (anim === 'ripple') {
    scaleX *= 1 + wave * 0.012;
  }

  const anchorX = item.anchorX != null ? item.anchorX : spec.anchorX;
  const anchorY = item.anchorY != null ? item.anchorY : spec.anchorY;
  const drawX = -w * anchorX;
  const drawY = -h * anchorY;

  ctx.save();
  ctx.globalAlpha = Math.max(0.08, Math.min(1, alpha));
  ctx.translate(sx, sy);
  if (rot) ctx.rotate(rot);
  if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
  ctx.drawImage(img, drawX, drawY, w, h);

  // Micro-effets vectoriels économiques (2-3 primitives légères)
  if (anim === 'shimmer' || anim === 'ripple') {
    const shift = Math.sin(t * speed * 1.15 + phase) * w * 0.14;
    ctx.strokeStyle = spec.glintCol || 'rgba(235, 255, 255, 0.55)';
    ctx.lineWidth = Math.max(1, Math.min(1.8, w * 0.032));
    ctx.lineCap = 'round';
    ctx.globalAlpha = alpha * (0.45 + 0.28 * Math.sin(t * speed * 1.7 + phase));
    ctx.beginPath();
    ctx.moveTo(drawX + w * 0.28 + shift, drawY + h * 0.38);
    ctx.quadraticCurveTo(drawX + w * 0.44 + shift, drawY + h * 0.34, drawX + w * 0.58 + shift, drawY + h * 0.4);
    ctx.stroke();

    if (anim === 'ripple') {
      ctx.globalAlpha = alpha * (0.35 + 0.25 * Math.cos(t * speed * 1.3 + phase));
      ctx.beginPath();
      ctx.moveTo(drawX + w * 0.36 - shift * 0.7, drawY + h * 0.5);
      ctx.quadraticCurveTo(drawX + w * 0.5 - shift * 0.7, drawY + h * 0.47, drawX + w * 0.64 - shift * 0.7, drawY + h * 0.51);
      ctx.stroke();
    }
  } else if (anim === 'trickle') {
    const prog = (t * 0.011 + (phase % 1)) % 1;
    const beadY = drawY + h * (0.14 + prog * 0.72);
    const beadAlpha = prog < 0.15 ? prog / 0.15 : prog > 0.8 ? (1 - prog) / 0.2 : 1;
    ctx.fillStyle = spec.glintCol || 'rgba(235, 255, 255, 0.65)';
    ctx.globalAlpha = alpha * beadAlpha * 0.85;
    ctx.beginPath();
    ctx.ellipse(drawX + w * 0.48, beadY, Math.max(0.9, w * 0.06), Math.max(2, h * 0.045), 0, 0, 6.2832);
    ctx.fill();
  }

  if ((item.bubbles != null ? item.bubbles : spec.bubbles) && spec.bubbleCol) {
    drawTinyBubbles(ctx, drawX, drawY, w, h, t, phase, spec.bubbleCol, 2);
  }

  ctx.restore();
  return true;
}

/**
 * Dessine tous les liquides biologiques d'une couche donnée ('back' | 'mid' | 'front').
 */
export function drawLiquidLayer(ctx, placements, layer, cam, t = 0) {
  if (!placements || placements.length === 0) return 0;
  let drawn = 0;
  for (let i = 0; i < placements.length; i++) {
    const item = placements[i];
    if ((item.layer || LIQUID_LAYERS.MID) !== layer) continue;
    if (drawBiologicalLiquid(ctx, item, cam, t)) {
      drawn++;
    }
  }
  return drawn;
}
