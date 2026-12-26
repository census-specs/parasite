import denseHorizontalUrl from '../../assets/images/tissues/dense_horizontal.png';
import denseVerticalUrl from '../../assets/images/tissues/dense_vertical.png';
import fleshCeilingStripUrl from '../../assets/images/tissues/flesh_ceiling_strip.png';
import fleshInteriorTileUrl from '../../assets/images/tissues/flesh_interior_tile.png';
import fleshWallStripUrl from '../../assets/images/tissues/flesh_wall_strip.png';
import membranePartitionUrl from '../../assets/images/tissues/membrane_partition.png';
import softElasticPadUrl from '../../assets/images/tissues/soft_elastic_pad.png';
import { rr } from './DrawingUtils.js';

const TISSUE_URLS = {
  fleshInterior: fleshInteriorTileUrl,
  fleshCeiling: fleshCeilingStripUrl,
  fleshWall: fleshWallStripUrl,
  denseHorizontal: denseHorizontalUrl,
  denseVertical: denseVerticalUrl,
  softElastic: softElasticPadUrl,
  membranePartition: membranePartitionUrl
};

const sprites = {};
const listeners = new Set();
let pendingNotify = false;
let fleshPatternCtx = null;
let fleshPattern = null;

function notifyReady() {
  if (pendingNotify) return;
  pendingNotify = true;
  queueMicrotask(() => {
    pendingNotify = false;
    listeners.forEach(fn => fn());
  });
}

if (typeof Image !== 'undefined') {
  for (const [key, url] of Object.entries(TISSUE_URLS)) {
    const img = new Image();
    img.onload = () => {
      sprites[key] = img;
      if (key === 'fleshInterior') {
        fleshPattern = null;
        fleshPatternCtx = null;
      }
      notifyReady();
    };
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      sprites[key] = img;
    }
  }
}

export function onTissueAssetsReady(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function hasTissueSprite(key) {
  const img = sprites[key];
  return !!(img && (img.naturalWidth || img.width) > 0);
}

export function getTissueSprite(key) {
  return hasTissueSprite(key) ? sprites[key] : null;
}

/**
 * Remplit une région déjà découpée (`ctx.clip()`) avec la texture continue de chair musculaire.
 */
export function fillFleshInterior(ctx, x, y, w, h, scale = 0.28, darkShade = 0) {
  const img = getTissueSprite('fleshInterior');
  if (!img) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#9b2e55');
    g.addColorStop(1, '#4f122d');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    return false;
  }

  if (fleshPatternCtx !== ctx || !fleshPattern) {
    fleshPatternCtx = ctx;
    fleshPattern = ctx.createPattern(img, 'repeat');
  }

  ctx.save();
  if (fleshPattern) {
    ctx.scale(scale, scale);
    ctx.fillStyle = fleshPattern;
    ctx.fillRect(x / scale - 2, y / scale - 2, w / scale + 4, h / scale + 4);
  } else {
    const tw = img.width * scale;
    const th = img.height * scale;
    for (let yy = y; yy < y + h; yy += th) {
      for (let xx = x; xx < x + w; xx += tw) {
        ctx.drawImage(img, xx, yy, tw, th);
      }
    }
  }
  if (darkShade > 0) {
    ctx.fillStyle = `rgba(30, 4, 18, ${darkShade})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  return true;
}

/**
 * Dessine la bordure organique pendante du plafond / palais sur un segment horizontal exposé.
 */
export function drawCeilingFleshStrip(ctx, x, y, w, stripH = 14) {
  const img = getTissueSprite('fleshCeiling');
  if (!img || w <= 0) return false;

  const tileW = Math.max(18, (stripH / img.height) * img.width);
  ctx.save();
  let cx = x;
  const endX = x + w;
  while (cx < endX) {
    const sliceW = Math.min(tileW, endX - cx);
    const srcW = (sliceW / tileW) * img.width;
    ctx.drawImage(img, 0, 0, srcW, img.height, cx - 0.3, y, sliceW + 0.6, stripH);
    cx += sliceW;
  }
  ctx.restore();
  return true;
}

/**
 * Dessine une paroi verticale organique ondulante sur le bord gauche ou droit d'un mur charnu.
 * @param {'left'|'right'} exposedSide - Côté donnant sur le vide ('left' = air à gauche, 'right' = air à droite).
 */
export function drawWallFleshStrip(ctx, x, y, h, exposedSide = 'right', stripW = 14) {
  const img = getTissueSprite('fleshWall');
  if (!img || h <= 0) return false;

  const tileH = Math.max(18, (stripW / img.width) * img.height);
  ctx.save();
  if (exposedSide === 'left') {
    ctx.translate(x + stripW * 0.5, 0);
    ctx.scale(-1, 1);
    ctx.translate(-(x + stripW * 0.5), 0);
  }
  let cy = y;
  const endY = y + h;
  while (cy < endY) {
    const sliceH = Math.min(tileH, endY - cy);
    const srcH = (sliceH / tileH) * img.height;
    ctx.drawImage(img, 0, 0, img.width, srcH, x, cy - 0.3, stripW, sliceH + 0.6);
    cy += sliceH;
  }
  ctx.restore();
  return true;
}

/**
 * Dessine un massif ou pilier de CHAIR DENSE ET RÉSISTANTE (fibres serrées, contours fermes).
 */
export function drawDenseFleshBlock(ctx, x, y, w, h, radii = 5) {
  const horiz = getTissueSprite('denseHorizontal');
  const vert = getTissueSprite('denseVertical');
  const isTall = h > w * 1.15;
  const img = isTall ? (vert || horiz) : (horiz || vert);

  ctx.save();
  rr(ctx, x, y, w, h, radii);
  ctx.save();
  ctx.clip();

  // Fond fibreux sombre et compact
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#5a102c');
  grad.addColorStop(1, '#260413');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  if (img) {
    if (isTall) {
      const tileH = Math.max(24, (w / img.width) * img.height);
      for (let cy = y; cy < y + h; cy += tileH) {
        const sh = Math.min(tileH, y + h - cy);
        const srcH = (sh / tileH) * img.height;
        ctx.drawImage(img, 0, 0, img.width, srcH, x - 1, cy - 0.5, w + 2, sh + 1);
      }
    } else {
      const tileW = Math.max(24, (h / img.height) * img.width);
      for (let cx = x; cx < x + w; cx += tileW) {
        const sw = Math.min(tileW, x + w - cx);
        const srcW = (sw / tileW) * img.width;
        ctx.drawImage(img, 0, 0, srcW, img.height, cx - 0.5, y - 1, sw + 1, h + 2);
      }
    }
  }
  ctx.restore();

  // Contour ferme distinctif des tissus denses
  ctx.strokeStyle = '#1b030f';
  ctx.lineWidth = 2;
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radii);
  ctx.stroke();

  // Reflet tendineux ferme sur la crête supérieure
  ctx.strokeStyle = 'rgba(255, 206, 218, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 2);
  ctx.lineTo(x + w - 4, y + 2);
  ctx.stroke();
  ctx.restore();
  return true;
}

/**
 * Dessine une poche de CHAIR MOLLE & ÉLASTIQUE visiblement gonflée et déformable.
 */
export function drawSoftElasticPad(ctx, x, y, w, h) {
  const img = getTissueSprite('softElastic');
  if (!img) return false;

  ctx.save();
  // Collerette charnue sous le coussin pour l'enraciner dans la chair environnante
  ctx.fillStyle = '#70183c';
  ctx.strokeStyle = '#2d0718';
  ctx.lineWidth = 1.5;
  rr(ctx, x - 2, y + h * 0.45, w + 4, h * 0.65, 6);
  ctx.fill();
  ctx.stroke();

  ctx.drawImage(img, x - 2.5, y - 3.5, w + 5, h + 5.5);
  ctx.restore();
  return true;
}

/**
 * Dessine une MEMBRANE FINE TRAVERSABLE translucide et légèrement lumineuse.
 */
export function drawPassableMembrane(ctx, x, y, w, h, t = 0, seed = 0) {
  const img = getTissueSprite('membranePartition');
  const sway = Math.sin(t * 0.045 + seed) * 2.2;
  const shimmer = 0.72 + 0.14 * Math.sin(t * 0.06 + seed * 1.7);

  ctx.save();
  ctx.globalAlpha = shimmer;
  if (img) {
    const padX = Math.max(4, w * 0.35);
    ctx.translate(x + w * 0.5, y + h * 0.5);
    ctx.transform(1, 0, sway * 0.012, 1, 0, 0);
    ctx.drawImage(img, -(w + padX) * 0.5, -h * 0.5 - 3, w + padX, h + 6);
  } else {
    ctx.fillStyle = 'rgba(155, 240, 255, 0.32)';
    ctx.strokeStyle = 'rgba(220, 255, 255, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.fillRect(x + 3, y, Math.max(4, w - 6), h);
    ctx.strokeRect(x + 3, y, Math.max(4, w - 6), h);
  }
  ctx.restore();
  return true;
}
