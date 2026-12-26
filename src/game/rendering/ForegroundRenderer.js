import fgCanopyUrl from '../../assets/images/fg_mouth_canopy_v2.png';
import fgSidesUrl from '../../assets/images/fg_mouth_sides.png';
import { ROWS, TS } from '../../utils/constants.js';
import { viewport } from '../engine/Camera.js';
import { mod } from './DrawingUtils.js';

const TOP_SRC_H = 445;
const BOT_SRC_Y = 520;
const BOT_SRC_H = 248;
const SIDE_SLICE_W = 520;

let topTile = null;
let botTile = null;
let topPattern = null;
let botPattern = null;
let patternCtx = null;
let sidesImg = null;

function sliceCanopyLayers(img) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || h < BOT_SRC_Y + BOT_SRC_H) return;

  const tCv = document.createElement('canvas');
  tCv.width = w;
  tCv.height = TOP_SRC_H;
  tCv.getContext('2d').drawImage(img, 0, 0, w, TOP_SRC_H, 0, 0, w, TOP_SRC_H);
  topTile = tCv;

  const bCv = document.createElement('canvas');
  bCv.width = w;
  bCv.height = BOT_SRC_H;
  bCv.getContext('2d').drawImage(img, 0, BOT_SRC_Y, w, BOT_SRC_H, 0, 0, w, BOT_SRC_H);
  botTile = bCv;

  topPattern = null;
  botPattern = null;
  patternCtx = null;
}

if (typeof Image !== 'undefined') {
  const cImg = new Image();
  cImg.onload = () => sliceCanopyLayers(cImg);
  cImg.src = fgCanopyUrl;
  if (cImg.complete && cImg.naturalWidth > 0) {
    sliceCanopyLayers(cImg);
  }

  const sImg = new Image();
  sImg.onload = () => {
    sidesImg = sImg;
  };
  sImg.src = fgSidesUrl;
  if (sImg.complete && sImg.naturalWidth > 0) {
    sidesImg = sImg;
  }
}

const FILAMENTS = [
  { x: 118, len: 26, amp: 2.8, spd: 0.024, ph: 0.4, drop: true },
  { x: 254, len: 20, amp: 2.2, spd: 0.029, ph: 1.9, drop: false },
  { x: 392, len: 30, amp: 3.1, spd: 0.021, ph: 3.2, drop: true },
  { x: 526, len: 22, amp: 2.4, spd: 0.027, ph: 4.7, drop: false },
  { x: 648, len: 27, amp: 2.9, spd: 0.023, ph: 5.5, drop: true }
];
const FILAMENT_SPAN = 720;

function drawSwayingFilamentsAndDrops(ctx, cam, t, VW, VH, oxBase, dyScroll) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < FILAMENTS.length; i++) {
    const f = FILAMENTS[i];
    const x0 = mod(f.x - cam.x * 1.16 + oxBase, FILAMENT_SPAN) - 36;
    if (x0 < -16 || x0 > VW + 16) continue;

    const sway = Math.sin(t * f.spd + f.ph) * f.amp;
    const tipX = x0 + sway;
    const tipY = Math.max(8, f.len + dyScroll * 0.5);

    ctx.strokeStyle = 'rgba(26, 7, 18, 0.72)';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(x0, -2);
    ctx.quadraticCurveTo(x0 + sway * 0.35, tipY * 0.55, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(176, 62, 114, 0.76)';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(x0, -2);
    ctx.quadraticCurveTo(x0 + sway * 0.35, tipY * 0.55, tipX, tipY);
    ctx.stroke();

    if (f.drop) {
      const cycle = (t * 0.55 + i * 83) % 240;
      if (cycle < 155) {
        const grow = 0.65 + 0.55 * Math.min(1, cycle / 120);
        const r = 1.8 * grow;
        ctx.fillStyle = 'rgba(148, 242, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(tipX, tipY + r * 0.85, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(tipX - r * 0.3, tipY + r * 0.55, r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const fallP = (cycle - 155) / 85;
        const dropY = tipY + fallP * fallP * (VH * 0.42);
        const fade = Math.max(0, 1 - fallP * fallP);
        if (fade > 0.04) {
          ctx.fillStyle = `rgba(148, 242, 255, ${0.78 * fade})`;
          ctx.beginPath();
          ctx.ellipse(tipX, dropY, 1.5, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  ctx.restore();
}

export function drawForeground(ctx, cam, t) {
  if (!topTile && !sidesImg) return false;

  const { VW, VH } = viewport;
  const maxCamY = Math.max(0, ROWS * TS - VH);
  const dyScroll = Math.max(-8, Math.min(8, -(cam.y - maxCamY * 0.5) * 0.036));
  const membraneOscX = Math.sin(t * 0.015) * 1.6;
  const membraneOscY = Math.sin(t * 0.021) * 1.2;

  ctx.save();

  if (topTile && botTile) {
    if (patternCtx !== ctx || !topPattern || !botPattern) {
      patternCtx = ctx;
      topPattern = ctx.createPattern(topTile, 'repeat-x');
      botPattern = ctx.createPattern(botTile, 'repeat-x');
    }

    const px = 1.14;
    const scale = Math.max(0.32, Math.min(0.46, VH / 540));
    const drawW = topTile.width * scale;
    const ox = -mod(cam.x * px - membraneOscX, drawW);

    // 1. Plafond organique & membranes suspendues en haut
    const topY = -Math.round(TOP_SRC_H * scale * 0.68) + dyScroll + membraneOscY;
    ctx.globalAlpha = 0.92;
    if (topPattern) {
      ctx.save();
      ctx.translate(ox, topY);
      ctx.scale(scale, scale);
      ctx.fillStyle = topPattern;
      ctx.fillRect(0, 0, Math.ceil((VW + drawW) / scale), TOP_SRC_H);
      ctx.restore();
    } else {
      const topH = TOP_SRC_H * scale;
      for (let x = ox; x < VW; x += drawW) {
        ctx.drawImage(topTile, x, topY, drawW, topH);
      }
    }

    // 2. Replis charnus au tout premier plan en bas
    const botY = VH - Math.round(BOT_SRC_H * scale * 0.34) + dyScroll * 0.5 - membraneOscY * 0.4;
    ctx.globalAlpha = 0.92;
    if (botPattern) {
      ctx.save();
      ctx.translate(ox, botY);
      ctx.scale(scale, scale);
      ctx.fillStyle = botPattern;
      ctx.fillRect(0, 0, Math.ceil((VW + drawW) / scale), BOT_SRC_H);
      ctx.restore();
    } else {
      const botH = BOT_SRC_H * scale;
      for (let x = ox; x < VW; x += drawW) {
        ctx.drawImage(botTile, x, botY, drawW, botH);
      }
    }

    // 3. Filaments oscillants et gouttes occasionnelles
    drawSwayingFilamentsAndDrops(ctx, cam, t, VW, VH, membraneOscX, dyScroll);
  }

  // 4. Encadrement organique asymétrique sur les bords gauche et droit
  if (sidesImg) {
    const sw = sidesImg.naturalWidth || sidesImg.width;
    const sh = sidesImg.naturalHeight || sidesImg.height;
    if (sw > SIDE_SLICE_W * 2 && sh > 0) {
      const sideH = VH * 1.06;
      const sideScale = sideH / sh;
      const sideW = SIDE_SLICE_W * sideScale;
      const maxVisibleSide = Math.min(sideW * 0.44, VW * 0.17);
      const inset = sideW - maxVisibleSide;
      const sideY = -VH * 0.03 + dyScroll * 0.45;
      const swayL = Math.sin(t * 0.017) * 1.4 - Math.sin(cam.x * 0.011) * 2.2;
      const swayR = Math.cos(t * 0.015) * 1.4 + Math.sin(cam.x * 0.011) * 2.2;

      ctx.globalAlpha = 0.9;
      ctx.drawImage(sidesImg, 0, 0, SIDE_SLICE_W, sh, -inset + swayL, sideY, sideW, sideH);
      ctx.drawImage(sidesImg, sw - SIDE_SLICE_W, 0, SIDE_SLICE_W, sh, VW - sideW + inset + swayR, sideY, sideW, sideH);
    }
  }

  ctx.restore();
  return true;
}
