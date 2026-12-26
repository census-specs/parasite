import farCavityUrl from '../../assets/images/far_cavity_panoramic_1798171564486.jpg';
import { ROWS, TS } from '../../utils/constants.js';
import { viewport } from '../engine/Camera.js';
import { THEME } from '../world/LevelData.js';
import { mod } from './DrawingUtils.js';

let farTile = null;
let farPatternCtx = null;
let farPattern = null;

function makeSeamlessHorizontalTile(img) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return null;
  const blend = Math.round(w * 0.14);
  const tileW = w - blend;
  const cv = document.createElement('canvas');
  cv.width = tileW;
  cv.height = h;
  const c = cv.getContext('2d');
  c.drawImage(img, 0, 0, tileW, h, 0, 0, tileW, h);
  for (let px = 0; px < blend; px++) {
    const k = (px + 0.5) / blend;
    c.globalAlpha = 0.5 * (1 + Math.cos(Math.PI * k));
    c.drawImage(img, tileW + px, 0, 1, h, px, 0, 1, h);
  }
  c.globalAlpha = 1;
  return cv;
}

if (typeof Image !== 'undefined') {
  const img = new Image();
  img.onload = () => {
    farTile = makeSeamlessHorizontalTile(img);
    farPattern = null;
    farPatternCtx = null;
  };
  img.src = farCavityUrl;
  if (img.complete && img.naturalWidth > 0) {
    farTile = makeSeamlessHorizontalTile(img);
  }
}

export function drawFarBackground(ctx, cam) {
  if (!farTile) return false;
  const { VW, VH } = viewport;
  const px = 0.055;
  const py = 0.055;
  const maxCamY = Math.max(0, ROWS * TS - VH);
  const drawH = Math.max(VH + Math.ceil(maxCamY * py) + 2, 242);
  const scale = drawH / farTile.height;
  const drawW = farTile.width * scale;
  const ox = -mod(cam.x * px, drawW);
  const oy = -cam.y * py;

  if (farPatternCtx !== ctx || !farPattern) {
    farPatternCtx = ctx;
    farPattern = ctx.createPattern(farTile, 'repeat-x');
  }

  if (farPattern) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.fillStyle = farPattern;
    ctx.fillRect(0, 0, Math.ceil((VW + drawW) / scale), farTile.height);
    ctx.restore();
  } else {
    for (let x = ox; x < VW; x += drawW) {
      ctx.drawImage(farTile, x, oy, drawW, drawH);
    }
  }

  // Voile atmosphérique subtil pour préserver la lisibilité du premier plan
  const haze = ctx.createLinearGradient(0, 0, 0, VH);
  haze.addColorStop(0, 'rgba(42,10,29,.30)');
  haze.addColorStop(1, 'rgba(86,20,50,.22)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, VW, VH);
  return true;
}

export function drawBackground(ctx, cam, t) {
  const { VW, VH } = viewport;
  if (!drawFarBackground(ctx, cam)) {
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, THEME.bg[0]);
    g.addColorStop(1, THEME.bg[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);
  }
  const L = [
    { p: 0.1, n: 7, s: 78, a: 0.11 },
    { p: 0.25, n: 9, s: 46, a: 0.1 },
    { p: 0.4, n: 8, s: 26, a: 0.08 }
  ];
  const col = THEME.bgCell;
  for (const l of L) {
    for (let i = 0; i < l.n; i++) {
      const span = VW + l.s * 2 + 120;
      const sx = mod(i * 211 + 40 + l.n * 17 - cam.x * l.p, span) - l.s - 60;
      const sy = mod(i * 97 + 25 + l.n * 31 - cam.y * l.p * 0.5, VH + l.s) - l.s * 0.4 + Math.sin(t * 0.008 + i + l.n) * 3;
      const r = l.s * (0.75 + 0.25 * Math.sin(i * 1.9 + l.n));
      const rg = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r);
      rg.addColorStop(0, `rgba(${col},${l.a * 0.5})`);
      rg.addColorStop(0.85, `rgba(${col},${l.a})`);
      rg.addColorStop(1, `rgba(${col},${l.a * 1.6})`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, 6.3);
      ctx.fill();
      ctx.strokeStyle = `rgba(${col},${l.a * 1.5})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      const nr = r * 0.34;
      const nx = sx + r * 0.22;
      const ny = sy - r * 0.12;
      ctx.fillStyle = `rgba(${col},${l.a * 1.4})`;
      ctx.beginPath();
      ctx.arc(nx, ny, nr, 0, 6.3);
      ctx.fill();
      ctx.strokeStyle = `rgba(${col},${l.a * 1.8})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  for (let i = 0; i < 14; i++) {
    const bx = mod(i * 131 - cam.x * 0.6, VW);
    const by = mod(VH - t * (0.18 + (i % 3) * 0.1) - i * 37, VH);
    ctx.strokeStyle = 'rgba(255,225,235,.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bx, by, 1.5 + (i % 4), 0, 6.3);
    ctx.stroke();
  }
}

export function drawVignette(ctx) {
  const { VW, VH } = viewport;
  const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, VW * 0.62);
  g.addColorStop(0, 'rgba(20,0,10,0)');
  g.addColorStop(1, 'rgba(20,0,10,.5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VW, VH);
}
