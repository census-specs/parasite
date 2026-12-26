import complexCeilingClusterUrl from '../../assets/images/organic-structures/complex_ceiling_cluster.png';
import complexWallClusterUrl from '../../assets/images/organic-structures/complex_wall_cluster.png';
import filamentArchUrl from '../../assets/images/organic-structures/filament_arch.png';
import filamentClusterUrl from '../../assets/images/organic-structures/filament_cluster.png';
import filamentStrandUrl from '../../assets/images/organic-structures/filament_strand.png';
import hookClawAppendageUrl from '../../assets/images/organic-structures/hook_claw_appendage.png';
import hookFleshyUrl from '../../assets/images/organic-structures/hook_fleshy.png';
import hookOutgrowthNoduleUrl from '../../assets/images/organic-structures/hook_outgrowth_nodule.png';
import membranePleatedDrapeUrl from '../../assets/images/organic-structures/membrane_pleated_drape.png';
import membranePouchUrl from '../../assets/images/organic-structures/membrane_pouch.png';
import membraneVeilTranslucentUrl from '../../assets/images/organic-structures/membrane_veil_translucent.png';
import muscleFiberBranchedUrl from '../../assets/images/organic-structures/muscle_fiber_branched.png';
import muscleFiberBundleUrl from '../../assets/images/organic-structures/muscle_fiber_bundle.png';
import muscleFiberCurvedUrl from '../../assets/images/organic-structures/muscle_fiber_curved.png';
import tentacleBranchedUrl from '../../assets/images/organic-structures/tentacle_branched.png';
import tentacleCurvedUrl from '../../assets/images/organic-structures/tentacle_curved.png';
import tentacleSpiralUrl from '../../assets/images/organic-structures/tentacle_spiral.png';
import { viewport } from '../engine/Camera.js';

export const ORGANIC_FAMILIES = {
  MUSCLES: 'muscles',
  FILAMENTS: 'filaments',
  HOOKS: 'hooks',
  MEMBRANES: 'membranes',
  TENTACLES: 'tentacles',
  COMPLEX: 'complex'
};

export const ORGANIC_LAYERS = {
  BACK: 'back',
  MID: 'mid',
  FRONT: 'front'
};

export const ORGANIC_ASSETS = {
  muscle_fiber_bundle: muscleFiberBundleUrl,
  muscle_fiber_curved: muscleFiberCurvedUrl,
  muscle_fiber_branched: muscleFiberBranchedUrl,
  filament_strand: filamentStrandUrl,
  filament_cluster: filamentClusterUrl,
  filament_arch: filamentArchUrl,
  hook_fleshy: hookFleshyUrl,
  hook_claw_appendage: hookClawAppendageUrl,
  hook_outgrowth_nodule: hookOutgrowthNoduleUrl,
  membrane_pouch: membranePouchUrl,
  membrane_veil_translucent: membraneVeilTranslucentUrl,
  membrane_pleated_drape: membranePleatedDrapeUrl,
  tentacle_spiral: tentacleSpiralUrl,
  tentacle_curved: tentacleCurvedUrl,
  tentacle_branched: tentacleBranchedUrl,
  complex_ceiling_cluster: complexCeilingClusterUrl,
  complex_wall_cluster: complexWallClusterUrl
};

export const ORGANIC_SPECS = {
  muscle_fiber_bundle: {
    family: ORGANIC_FAMILIES.MUSCLES,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 156,
    anim: 'sway',
    amp: 0.016,
    speed: 0.014
  },
  muscle_fiber_curved: {
    family: ORGANIC_FAMILIES.MUSCLES,
    anchorX: 0.06,
    anchorY: 0.24,
    defaultHeight: 108,
    anim: 'pulse',
    amp: 0.016,
    speed: 0.018
  },
  muscle_fiber_branched: {
    family: ORGANIC_FAMILIES.MUSCLES,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 150,
    anim: 'sway',
    amp: 0.015,
    speed: 0.013
  },
  filament_strand: {
    family: ORGANIC_FAMILIES.FILAMENTS,
    anchorX: 0.5,
    anchorY: 0.03,
    defaultHeight: 136,
    anim: 'sway',
    amp: 0.052,
    speed: 0.022
  },
  filament_cluster: {
    family: ORGANIC_FAMILIES.FILAMENTS,
    anchorX: 0.5,
    anchorY: 0.03,
    defaultHeight: 146,
    anim: 'sway',
    amp: 0.046,
    speed: 0.02
  },
  filament_arch: {
    family: ORGANIC_FAMILIES.FILAMENTS,
    anchorX: 0.5,
    anchorY: 0.14,
    defaultWidth: 138,
    anim: 'wave',
    amp: 0.022,
    speed: 0.018
  },
  hook_fleshy: {
    family: ORGANIC_FAMILIES.HOOKS,
    anchorX: 0.3,
    anchorY: 0.06,
    defaultHeight: 84,
    anim: 'pulse',
    amp: 0.014,
    speed: 0.016
  },
  hook_claw_appendage: {
    family: ORGANIC_FAMILIES.HOOKS,
    anchorX: 0.24,
    anchorY: 0.12,
    defaultHeight: 78,
    anim: 'sway',
    amp: 0.015,
    speed: 0.015
  },
  hook_outgrowth_nodule: {
    family: ORGANIC_FAMILIES.HOOKS,
    anchorX: 0.38,
    anchorY: 0.9,
    defaultHeight: 76,
    anim: 'pulse',
    amp: 0.015,
    speed: 0.017
  },
  membrane_pouch: {
    family: ORGANIC_FAMILIES.MEMBRANES,
    anchorX: 0.5,
    anchorY: 0.02,
    defaultHeight: 142,
    anim: 'sway',
    amp: 0.02,
    speed: 0.014
  },
  membrane_veil_translucent: {
    family: ORGANIC_FAMILIES.MEMBRANES,
    anchorX: 0.5,
    anchorY: 0.02,
    defaultHeight: 176,
    anim: 'wave',
    amp: 0.026,
    speed: 0.015
  },
  membrane_pleated_drape: {
    family: ORGANIC_FAMILIES.MEMBRANES,
    anchorX: 0.5,
    anchorY: 0.06,
    defaultWidth: 146,
    anim: 'wave',
    amp: 0.02,
    speed: 0.016
  },
  tentacle_spiral: {
    family: ORGANIC_FAMILIES.TENTACLES,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 96,
    anim: 'sway',
    amp: 0.025,
    speed: 0.017
  },
  tentacle_curved: {
    family: ORGANIC_FAMILIES.TENTACLES,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 102,
    anim: 'sway',
    amp: 0.036,
    speed: 0.021
  },
  tentacle_branched: {
    family: ORGANIC_FAMILIES.TENTACLES,
    anchorX: 0.5,
    anchorY: 0.96,
    defaultHeight: 94,
    anim: 'sway',
    amp: 0.022,
    speed: 0.016
  },
  complex_ceiling_cluster: {
    family: ORGANIC_FAMILIES.COMPLEX,
    anchorX: 0.5,
    anchorY: 0.04,
    defaultHeight: 162,
    anim: 'pulse',
    amp: 0.012,
    speed: 0.012
  },
  complex_wall_cluster: {
    family: ORGANIC_FAMILIES.COMPLEX,
    anchorX: 0.95,
    anchorY: 0.45,
    defaultHeight: 166,
    anim: 'pulse',
    amp: 0.01,
    speed: 0.013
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
  for (const [key, url] of Object.entries(ORGANIC_ASSETS)) {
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

export function onOrganicAssetsReady(fn) {
  readyListeners.add(fn);
  return () => readyListeners.delete(fn);
}

export function getOrganicSprite(type) {
  const img = sprites[type];
  return img && (img.naturalWidth || img.width) > 0 ? img : null;
}

export function getOrganicAssetStats() {
  const total = Object.keys(ORGANIC_ASSETS).length;
  const loaded = Object.keys(ORGANIC_ASSETS).filter(k => !!getOrganicSprite(k)).length;
  return { total, loaded, ready: loaded === total };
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

/**
 * Dessine une structure organique modulaire avec parallaxe, symétrie, rotation,
 * opacité et micro-animation purement décorative sans impact sur le gameplay.
 */
export function drawOrganicStructure(ctx, item, cam, t = 0) {
  const spec = ORGANIC_SPECS[item.type];
  const img = getOrganicSprite(item.type);
  if (!spec || !img) return false;

  const { w, h } = resolveDimensions(img, spec, item);
  if (w <= 0 || h <= 0) return false;

  const layer = item.layer || ORGANIC_LAYERS.MID;
  const defaultPx = layer === ORGANIC_LAYERS.BACK ? 0.92 : layer === ORGANIC_LAYERS.FRONT ? 1.07 : 1;
  const defaultPy = layer === ORGANIC_LAYERS.BACK ? 0.92 : layer === ORGANIC_LAYERS.FRONT ? 1.03 : 1;
  const px = item.parallaxX != null ? item.parallaxX : item.parallax != null ? item.parallax : defaultPx;
  const py = item.parallaxY != null ? item.parallaxY : item.parallax != null ? item.parallax : defaultPy;

  const sx = item.x - cam.x * px;
  const sy = item.y - cam.y * py;

  // Culling rapide hors écran avant toute transformation Canvas
  const cullPad = Math.max(w, h) + 24;
  const { VW, VH } = viewport;
  if (sx + cullPad < 0 || sx - cullPad > VW || sy + cullPad < 0 || sy - cullPad > VH) {
    return false;
  }

  const anim = item.anim || spec.anim || 'none';
  const amp = item.amp != null ? item.amp : spec.amp || 0;
  const speed = item.speed != null ? item.speed : spec.speed || 0.015;
  const phase = item.phase != null ? item.phase : (item.x * 0.017 + item.y * 0.011);
  const wave = Math.sin(t * speed + phase);

  let rot = item.rotation || 0;
  let scaleX = item.flipX ? -1 : 1;
  let scaleY = item.flipY ? -1 : 1;
  let alpha = item.opacity != null ? item.opacity : layer === ORGANIC_LAYERS.BACK ? 0.86 : layer === ORGANIC_LAYERS.FRONT ? 0.72 : 0.96;

  if (anim === 'sway') {
    rot += wave * amp * (item.flipY ? -1 : 1);
  } else if (anim === 'pulse') {
    const p = 1 + wave * amp;
    scaleX *= p;
    scaleY *= 1 - wave * amp * 0.55;
  } else if (anim === 'wave') {
    rot += wave * amp * 0.45;
    scaleY *= 1 + Math.cos(t * speed * 1.15 + phase) * amp * 0.8;
    if (item.type === 'membrane_veil_translucent') {
      alpha *= 0.92 + 0.08 * Math.sin(t * speed * 0.8 + phase);
    }
  }

  const anchorX = item.anchorX != null ? item.anchorX : spec.anchorX;
  const anchorY = item.anchorY != null ? item.anchorY : spec.anchorY;
  const drawX = -w * anchorX;
  const drawY = -h * anchorY;

  ctx.save();
  ctx.globalAlpha = Math.max(0.05, Math.min(1, alpha));
  ctx.translate(sx, sy);
  if (rot) ctx.rotate(rot);
  if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
  ctx.drawImage(img, drawX, drawY, w, h);
  ctx.restore();
  return true;
}

/**
 * Dessine toutes les structures d'une couche de profondeur donnée ('back' | 'mid' | 'front').
 */
export function drawOrganicLayer(ctx, placements, layer, cam, t = 0) {
  if (!placements || placements.length === 0) return 0;
  let drawn = 0;
  for (let i = 0; i < placements.length; i++) {
    const item = placements[i];
    if ((item.layer || ORGANIC_LAYERS.MID) !== layer) continue;
    if (drawOrganicStructure(ctx, item, cam, t)) {
      drawn++;
    }
  }
  return drawn;
}
