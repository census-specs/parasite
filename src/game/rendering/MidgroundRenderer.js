import midTissuesUrl from '../../assets/images/mid_tissues_overlay_1798171752549.jpg';
import { ROWS, TS } from '../../utils/constants.js';
import { viewport } from '../engine/Camera.js';
import { mod } from './DrawingUtils.js';

let midTile = null;
let midPatternCtx = null;
let midPattern = null;

function makeSeamlessMidgroundTile(img) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return null;

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  srcCtx.drawImage(img, 0, 0, w, h);

  const imgData = srcCtx.getImageData(0, 0, w, h);
  const src = imgData.data;

  // Suppression du fond chroma-key vert (#00FF00) et dé-spill doux sur les bordures
  for (let i = 0; i < src.length; i += 4) {
    const r = src[i];
    const g = src[i + 1];
    const b = src[i + 2];
    const m = r > b ? r : b;
    const excess = g - m;
    if (excess > 8) {
      const t = Math.min(1, (excess - 8) / 64);
      const a = Math.round(255 * (1 - t));
      if (a <= 0) {
        src[i] = 0;
        src[i + 1] = 0;
        src[i + 2] = 0;
        src[i + 3] = 0;
      } else {
        src[i + 1] = Math.min(g, Math.round(m * 0.92));
        src[i + 3] = a;
      }
    }
  }

  // Raccord horizontal sans couture par fondu cosinus en alpha prémultiplié
  const blend = Math.round(w * 0.12);
  const tileW = w - blend;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = tileW;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  const outImg = outCtx.createImageData(tileW, h);
  const out = outImg.data;

  for (let y = 0; y < h; y++) {
    const srcRow = y * w;
    const outRow = y * tileW;
    for (let x = 0; x < tileW; x++) {
      const iO = (outRow + x) * 4;
      const iL = (srcRow + x) * 4;
      if (x < blend) {
        const iR = (srcRow + tileW + x) * 4;
        const wRight = 0.5 * (1 + Math.cos((Math.PI * (x + 0.5)) / blend));
        const wLeft = 1 - wRight;
        const aL = src[iL + 3] / 255;
        const aR = src[iR + 3] / 255;
        const outA = aR * wRight + aL * wLeft;
        if (outA > 0.002) {
          out[iO] = Math.round((src[iR] * aR * wRight + src[iL] * aL * wLeft) / outA);
          out[iO + 1] = Math.round((src[iR + 1] * aR * wRight + src[iL + 1] * aL * wLeft) / outA);
          out[iO + 2] = Math.round((src[iR + 2] * aR * wRight + src[iL + 2] * aL * wLeft) / outA);
          out[iO + 3] = Math.round(outA * 255);
        }
      } else {
        out[iO] = src[iL];
        out[iO + 1] = src[iL + 1];
        out[iO + 2] = src[iL + 2];
        out[iO + 3] = src[iL + 3];
      }
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

if (typeof Image !== 'undefined') {
  const img = new Image();
  img.onload = () => {
    midTile = makeSeamlessMidgroundTile(img);
    midPattern = null;
    midPatternCtx = null;
  };
  img.src = midTissuesUrl;
  if (img.complete && img.naturalWidth > 0) {
    midTile = makeSeamlessMidgroundTile(img);
  }
}

export function drawMidBackground(ctx, cam) {
  if (!midTile) return false;
  const { VW, VH } = viewport;
  const px = 0.22;
  const py = 0.16;
  const maxCamY = Math.max(0, ROWS * TS - VH);
  const drawH = Math.max(VH + Math.ceil(maxCamY * py) + 2, 264);
  const scale = drawH / midTile.height;
  const drawW = midTile.width * scale;
  const ox = -mod(cam.x * px, drawW);
  const oy = -cam.y * py;

  if (midPatternCtx !== ctx || !midPattern) {
    midPatternCtx = ctx;
    midPattern = ctx.createPattern(midTile, 'repeat-x');
  }

  ctx.save();
  ctx.globalAlpha = 0.88;
  if (midPattern) {
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.fillStyle = midPattern;
    ctx.fillRect(0, 0, Math.ceil((VW + drawW) / scale), midTile.height);
  } else {
    for (let x = ox; x < VW; x += drawW) {
      ctx.drawImage(midTile, x, oy, drawW, drawH);
    }
  }
  ctx.restore();
  return true;
}
