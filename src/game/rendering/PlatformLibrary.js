import classicLeftUrl from '../../assets/images/platforms/classic_left.png';
import classicMidUrl from '../../assets/images/platforms/classic_mid.png';
import classicMidVar1Url from '../../assets/images/platforms/classic_mid_var1.png';
import classicMidVar2Url from '../../assets/images/platforms/classic_mid_var2.png';
import classicRightUrl from '../../assets/images/platforms/classic_right.png';
import classicShortUrl from '../../assets/images/platforms/classic_short.png';
import elasticCompactUrl from '../../assets/images/platforms/elastic_compact.png';
import elasticWideUrl from '../../assets/images/platforms/elastic_wide.png';
import fragileCrackedUrl from '../../assets/images/platforms/fragile_cracked.png';
import fragileDamagedUrl from '../../assets/images/platforms/fragile_damaged.png';
import fragileDestroyedUrl from '../../assets/images/platforms/fragile_destroyed.png';
import fragileIntactUrl from '../../assets/images/platforms/fragile_intact.png';
import mucosaStickyUrl from '../../assets/images/platforms/mucosa_sticky.png';
import mucosaTongueUrl from '../../assets/images/platforms/mucosa_tongue.png';
import specialMovingUrl from '../../assets/images/platforms/special_moving.png';
import specialPhasingUrl from '../../assets/images/platforms/special_phasing.png';
import specialSlipperyUrl from '../../assets/images/platforms/special_slippery.png';
import specialStickyUrl from '../../assets/images/platforms/special_sticky.png';
import suspendedFibersUrl from '../../assets/images/platforms/suspended_fibers.png';
import suspendedShelfUrl from '../../assets/images/platforms/suspended_shelf.png';
import { drawSoftElasticPad, fillFleshInterior, hasTissueSprite } from './TissueLibrary.js';

export const PLATFORM_FAMILIES = {
  CLASSIC: 'classic',
  ELASTIC: 'elastic',
  FRAGILE: 'fragile',
  SUSPENDED: 'suspended',
  SPECIAL: 'special'
};

export const FRAGILE_STATES = {
  INTACT: 'intact',
  CRACKED: 'cracked',
  DAMAGED: 'damaged',
  DESTROYED: 'destroyed'
};

export const SPECIAL_TYPES = {
  STICKY: 'sticky',
  SLIPPERY: 'slippery',
  MOVING: 'moving',
  PHASING: 'phasing'
};

const ASSET_URLS = {
  classicShort: classicShortUrl,
  classicLeft: classicLeftUrl,
  classicMid: classicMidUrl,
  classicMidVar1: classicMidVar1Url,
  classicMidVar2: classicMidVar2Url,
  classicRight: classicRightUrl,
  elasticCompact: elasticCompactUrl,
  elasticWide: elasticWideUrl,
  fragileIntact: fragileIntactUrl,
  fragileCracked: fragileCrackedUrl,
  fragileDamaged: fragileDamagedUrl,
  fragileDestroyed: fragileDestroyedUrl,
  suspendedShelf: suspendedShelfUrl,
  suspendedFibers: suspendedFibersUrl,
  mucosaTongue: mucosaTongueUrl,
  mucosaSticky: mucosaStickyUrl,
  specialSticky: specialStickyUrl,
  specialSlippery: specialSlipperyUrl,
  specialMoving: specialMovingUrl,
  specialPhasing: specialPhasingUrl
};

const CAP_SEAM_TRIM_PX = 18;

const sprites = {};
const listeners = new Set();
let pendingNotify = false;

function notifyReady() {
  if (pendingNotify) return;
  pendingNotify = true;
  queueMicrotask(() => {
    pendingNotify = false;
    listeners.forEach(fn => fn());
  });
}

if (typeof Image !== 'undefined') {
  for (const [key, url] of Object.entries(ASSET_URLS)) {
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

export function onPlatformAssetsReady(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function hasPlatformSprite(key) {
  const img = sprites[key];
  return !!(img && img.naturalWidth > 0);
}

export function getPlatformSprite(key) {
  return hasPlatformSprite(key) ? sprites[key] : null;
}

function getClassicMidVariants() {
  return [
    getPlatformSprite('classicMid'),
    getPlatformSprite('classicMidVar1'),
    getPlatformSprite('classicMidVar2')
  ].filter(Boolean);
}

/**
 * Dessine une plateforme organique classique modulaire de largeur arbitraire.
 * Utilise les 3 variantes centrales pour éviter la répétition et coupe les traits de bord des embouts.
 * Conserve strictement la surface marchable alignée sur y (hitbox [x, y, w, h]).
 */
export function drawClassicPlatform(ctx, x, y, w, h, variant = 'auto') {
  const shortImg = getPlatformSprite('classicShort');
  const leftImg = getPlatformSprite('classicLeft');
  const rightImg = getPlatformSprite('classicRight');
  const midVariants = getClassicMidVariants();

  if (variant === 'short' || (variant === 'auto' && w <= h * 2.2)) {
    if (!shortImg) return false;
    ctx.drawImage(shortImg, x - 1, y - 1, w + 2, h + 3);
    return true;
  }

  if (!leftImg || midVariants.length === 0 || !rightImg) return false;

  const targetH = h + 3;
  const refMid = midVariants[0];
  const scale = targetH / refMid.height;
  const leftSrcFullW = Math.max(32, leftImg.width - CAP_SEAM_TRIM_PX);
  const rightSrcFullW = Math.max(32, rightImg.width - CAP_SEAM_TRIM_PX);

  const capLW = Math.min(w * 0.42, leftSrcFullW * scale);
  const capRW = Math.min(w * 0.42, rightSrcFullW * scale);
  const midSpan = Math.max(0, w - capLW - capRW);

  const srcCapLW = Math.min(leftSrcFullW, capLW / scale);
  ctx.drawImage(leftImg, 0, 0, srcCapLW, leftImg.height, x - 1, y - 1, capLW + 1.5, targetH);

  if (midSpan > 0.5) {
    let cx = x + capLW - 0.5;
    const endX = x + w - capRW + 0.5;
    let segIdx = Math.abs(Math.floor(x / 48));
    while (cx < endX) {
      const midImg = midVariants[segIdx % midVariants.length];
      const segW = Math.max(8, midImg.width * scale);
      const sliceW = Math.min(segW, endX - cx);
      const srcW = (sliceW / segW) * midImg.width;
      ctx.drawImage(midImg, 0, 0, srcW, midImg.height, cx, y - 1, sliceW + 0.5, targetH);
      cx += sliceW;
      segIdx++;
    }
  }

  const srcCapRW = Math.min(rightSrcFullW, capRW / scale);
  const srcRightX = rightImg.width - srcCapRW;
  ctx.drawImage(rightImg, srcRightX, 0, srcCapRW, rightImg.height, x + w - capRW - 0.5, y - 1, capRW + 1.5, targetH);
  return true;
}

/**
 * Dessine la grande plateforme horizontale principale ou un massif organique continu.
 * Conserve un ratio 1:1 sans étirement et alterne 3 variantes centrales sans raccord visible.
 */
export function drawGroundPlatform(ctx, x, y, w, h, opts = {}) {
  const leftImg = getPlatformSprite('classicLeft');
  const rightImg = getPlatformSprite('classicRight');
  const midVariants = getClassicMidVariants();

  if (midVariants.length === 0) return false;

  const hasLeftCap = opts.hasLeftCap !== false;
  const hasRightCap = opts.hasRightCap !== false;
  const drawH = Math.max(h, 24);
  const refMid = midVariants[0];
  const scale = drawH / refMid.height;

  // Masse biologique profonde sous la bordure ondulée pour combler toute la profondeur sans coupure
  const insetL = hasLeftCap ? Math.min(10, w * 0.15) : 0;
  const insetR = hasRightCap ? Math.min(10, w * 0.15) : 0;
  const underW = w - insetL - insetR;
  if (underW > 1 && drawH > 12) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + insetL, y + 8, underW, drawH - 8);
    ctx.clip();
    fillFleshInterior(ctx, x + insetL, y + 8, underW, drawH - 8, 0.28, 0.14);
    const bgGrad = ctx.createLinearGradient(0, y + 8, 0, y + drawH);
    bgGrad.addColorStop(0, 'rgba(110, 25, 59, 0.15)');
    bgGrad.addColorStop(1, 'rgba(24, 3, 14, 0.58)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x + insetL, y + 8, underW, drawH - 8);
    ctx.restore();
  }

  const leftSrcFullW = leftImg ? Math.max(32, leftImg.width - CAP_SEAM_TRIM_PX) : 0;
  const rightSrcFullW = rightImg ? Math.max(32, rightImg.width - CAP_SEAM_TRIM_PX) : 0;

  let capLW = 0;
  if (hasLeftCap && leftImg) {
    capLW = Math.min(w * 0.32, leftSrcFullW * scale);
    const srcCapLW = Math.min(leftSrcFullW, capLW / scale);
    ctx.drawImage(leftImg, 0, 0, srcCapLW, leftImg.height, x - 1, y - 1, capLW + 1.5, drawH + 1);
  }

  let capRW = 0;
  if (hasRightCap && rightImg) {
    capRW = Math.min(w * 0.32, rightSrcFullW * scale);
  }

  const midSpan = Math.max(0, w - capLW - capRW);
  if (midSpan > 0.5) {
    let cx = x + capLW;
    const endX = x + w - capRW;
    let segIdx = Math.abs(Math.floor(x / 64));
    while (cx < endX) {
      const midImg = midVariants[segIdx % midVariants.length];
      const segW = Math.max(16, midImg.width * scale);
      const sliceW = Math.min(segW, endX - cx);
      const srcW = (sliceW / segW) * midImg.width;
      ctx.drawImage(midImg, 0, 0, srcW, midImg.height, cx - 0.5, y - 1, sliceW + 1, drawH + 1);
      cx += sliceW;
      segIdx++;
    }
  }

  if (hasRightCap && rightImg && capRW > 0) {
    const srcCapRW = Math.min(rightSrcFullW, capRW / scale);
    const srcStartX = rightImg.width - srcCapRW;
    ctx.drawImage(rightImg, srcStartX, 0, srcCapRW, rightImg.height, x + w - capRW - 0.5, y - 1, capRW + 1.5, drawH + 1);
  }

  return true;
}

/**
 * Dessine une plateforme élastique molle et bombée (case rebondissante 'J').
 */
export function drawElasticPlatform(ctx, x, y, w, h) {
  if (hasTissueSprite('softElastic')) {
    return drawSoftElasticPad(ctx, x, y, w, h);
  }
  const img = w <= h * 1.4 ? getPlatformSprite('elasticCompact') : getPlatformSprite('elasticWide');
  if (!img) return false;
  // Légère crête bombée (+2.5px au-dessus) sans décaler la base physique
  ctx.drawImage(img, x - 1.5, y - 2.5, w + 3, h + 4.5);
  return true;
}

/**
 * Dessine une plateforme fragile selon son état exact de dégradation ('intact', 'cracked', 'damaged', 'destroyed').
 * Tous les états partagent strictement les mêmes dimensions et alignement.
 */
export function drawFragilePlatform(ctx, x, y, w, h, state = FRAGILE_STATES.INTACT) {
  const keyMap = {
    [FRAGILE_STATES.INTACT]: 'fragileIntact',
    [FRAGILE_STATES.CRACKED]: 'fragileCracked',
    [FRAGILE_STATES.DAMAGED]: 'fragileDamaged',
    [FRAGILE_STATES.DESTROYED]: 'fragileDestroyed'
  };
  const img = getPlatformSprite(keyMap[state] || 'fragileIntact');
  if (!img) return false;
  ctx.drawImage(img, x - 2, y - 1, w + 4, h + 4);
  return true;
}

/**
 * Dessine les fibres de suspension organiques au-dessus d'une plateforme suspendue.
 */
export function drawSuspensionFibers(ctx, anchorX, topY, bottomY, width = 8, fadeTop = false) {
  const fibers = getPlatformSprite('suspendedFibers');
  if (!fibers || bottomY <= topY + 2) return false;
  const h = bottomY - topY;
  ctx.save();
  if (fadeTop) {
    ctx.globalAlpha = 0.72;
  }
  ctx.drawImage(fibers, anchorX - width * 0.5, topY, width, h);
  ctx.restore();
  return true;
}

/**
 * Dessine une plateforme suspendue ('f') avec ses fibres d'attache vers le haut.
 */
export function drawSuspendedPlatform(ctx, x, y, w, h, ceilingDist = 999) {
  const shelfImg = getPlatformSprite('suspendedShelf');
  const fibersImg = getPlatformSprite('suspendedFibers');

  // Fibres de suspension crédibles aux extrémités sans obstruer la zone jouable
  if (fibersImg) {
    const attachToCeiling = ceilingDist > 4 && ceilingDist <= 145;
    const fiberH = attachToCeiling ? ceilingDist + 4 : 26;
    const topY = y - fiberH + 3;
    const leftX = x + Math.min(8, w * 0.16);
    const rightX = x + w - Math.min(8, w * 0.16);

    ctx.save();
    if (!attachToCeiling) {
      ctx.globalAlpha = 0.55;
    } else {
      ctx.globalAlpha = 0.85;
    }
    ctx.drawImage(fibersImg, leftX - 4.5, topY, 9, fiberH);
    ctx.drawImage(fibersImg, rightX - 4.5, topY, 9, fiberH);
    if (w >= 96 && attachToCeiling) {
      ctx.drawImage(fibersImg, x + w * 0.5 - 4, topY, 8, fiberH);
    }
    ctx.restore();
  }

  // Pour les plateformes suspendues compactes/moyennes (3-4 tuiles), on utilise le sprite suspendu complet
  // en recadrant la zone des sangles hautes pour aligner parfaitement la surface marchable sur y.
  if (shelfImg && w <= 76) {
    const sw = shelfImg.naturalWidth;
    const sh = shelfImg.naturalHeight;
    const sy = Math.round(sh * 0.40);
    const srcH = sh - sy;
    const padX = 3;
    ctx.drawImage(shelfImg, 0, sy, sw, srcH, x - padX, y - 1, w + padX * 2, h + 9);
    return true;
  }

  // Pour les plateformes suspendues longues (5+ tuiles), assemblage modulaire sans étirement
  return drawClassicPlatform(ctx, x, y, w, h, 'modular');
}

/**
 * Dessine une plateforme spéciale pour les extensions futures ('sticky', 'slippery', 'moving', 'phasing').
 */
export function drawSpecialPlatform(ctx, x, y, w, h, type = SPECIAL_TYPES.STICKY) {
  const keyMap = {
    [SPECIAL_TYPES.STICKY]: 'specialSticky',
    [SPECIAL_TYPES.SLIPPERY]: 'specialSlippery',
    [SPECIAL_TYPES.MOVING]: 'specialMoving',
    [SPECIAL_TYPES.PHASING]: 'specialPhasing'
  };
  const img = getPlatformSprite(keyMap[type] || 'specialSticky');
  if (!img) return false;
  ctx.drawImage(img, x - 1.5, y - 1, w + 3, h + 4);
  return true;
}

/**
 * Point d'entrée unifié de la bibliothèque de plateformes.
 */
export function drawPlatform(ctx, { family, x, y, w, h, state, specialType, variant, ceilingDist }) {
  switch (family) {
    case PLATFORM_FAMILIES.ELASTIC:
      return drawElasticPlatform(ctx, x, y, w, h);
    case PLATFORM_FAMILIES.FRAGILE:
      return drawFragilePlatform(ctx, x, y, w, h, state);
    case PLATFORM_FAMILIES.SUSPENDED:
      return drawSuspendedPlatform(ctx, x, y, w, h, ceilingDist);
    case PLATFORM_FAMILIES.SPECIAL:
      return drawSpecialPlatform(ctx, x, y, w, h, specialType);
    case PLATFORM_FAMILIES.CLASSIC:
    default:
      return drawClassicPlatform(ctx, x, y, w, h, variant);
  }
}

/**
 * Applique un bandeau organique sans couture sur la bordure supérieure des surfaces continues ('l', 'g').
 */
export function drawMucosaSurfaceStrip(ctx, x, y, w, kind = 'tongue', flipBottom = false) {
  const img = getPlatformSprite(kind === 'sticky' ? 'mucosaSticky' : 'mucosaTongue');
  if (!img || w <= 0) return false;

  const stripH = 6.5;
  const tileW = (stripH / img.height) * img.width;
  ctx.save();
  ctx.globalAlpha = kind === 'sticky' ? 0.72 : 0.78;
  if (flipBottom) {
    ctx.translate(0, y + stripH * 0.5);
    ctx.scale(1, -1);
    ctx.translate(0, -(y + stripH * 0.5));
  }
  let cx = x;
  const endX = x + w;
  while (cx < endX) {
    const sliceW = Math.min(tileW, endX - cx);
    const srcW = (sliceW / tileW) * img.width;
    ctx.drawImage(img, 0, 0, srcW, img.height, cx, y - 0.8, sliceW + 0.3, stripH);
    cx += sliceW;
  }
  ctx.restore();
  return true;
}
