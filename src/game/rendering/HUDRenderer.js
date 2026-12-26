import { FONT, GMAX, WEAPONS } from '../../utils/constants.js';
import { viewport } from '../engine/Camera.js';
import { SL } from '../entities/Slime.js';
import { rr } from './DrawingUtils.js';
import { drawBullet } from './EffectsRenderer.js';

export const hpUI = { v: 1, ghost: 1, flash: 0, orbs: [] };

export function resetHpUI() {
  hpUI.v = hpUI.ghost = 1;
  hpUI.flash = 0;
  hpUI.orbs.length = 0;
}

export function healOrb(x, y) {
  hpUI.orbs.push({ x, y, t: 0 });
}

export function drawHealth(ctx, S, t, x) {
  const { HUD_L, HUD_T } = viewport;
  const gx = x + 40;
  const gw = 66;
  const target = S.hp / 3;
  ctx.fillStyle = 'rgba(30,5,18,.55)';
  rr(ctx, x, 8, 112, 20, 10);
  ctx.fill();
  ctx.fillStyle = SL.mid;
  ctx.strokeStyle = SL.line;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 4, 24);
  ctx.bezierCurveTo(x + 3, 6, x + 21, 6, x + 20, 24);
  ctx.quadraticCurveTo(x + 12, 27, x + 4, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(x + 12 + s * 3.4, 17.5, 2.6, 3.1, 0, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = '#12286a';
    ctx.beginPath();
    ctx.arc(x + 12.4 + s * 3.4, 18, 1.7, 0, 6.3);
    ctx.fill();
  }
  ctx.fillStyle = '#fff0d8';
  ctx.font = `700 10px ${FONT}`;
  ctx.fillText('×' + S.lives, x + 23, 19);
  const flying = hpUI.orbs.length > 0;
  if (target < hpUI.v) hpUI.v += (target - hpUI.v) * 0.35;
  else if (!flying) hpUI.v += (target - hpUI.v) * 0.09;
  if (hpUI.ghost < hpUI.v) hpUI.ghost = hpUI.v;
  else hpUI.ghost += (hpUI.v - hpUI.ghost) * 0.04;
  ctx.fillStyle = 'rgba(255,240,216,.16)';
  rr(ctx, gx, 13, gw, 10, 5);
  ctx.fill();
  const bar = (v, col) => {
    if (v > 0.01) {
      ctx.fillStyle = col;
      rr(ctx, gx, 13, Math.max(8, gw * v), 10, 5);
      ctx.fill();
    }
  };
  bar(hpUI.ghost, 'rgba(255,255,255,.8)');
  const low = hpUI.v < 0.4;
  bar(hpUI.v, low ? (Math.floor(t / 14) % 2 ? '#ff5c6c' : '#ff9a9a') : hpUI.v < 0.75 ? '#ffc94a' : '#5fe38a');
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  if (hpUI.v > 0.1) {
    rr(ctx, gx + 3, 14.5, gw * hpUI.v - 6, 2.4, 1.2);
    ctx.fill();
  }
  if (hpUI.flash > 0.03) {
    hpUI.flash *= 0.92;
    ctx.strokeStyle = `rgba(190,255,200,${hpUI.flash})`;
    ctx.lineWidth = 1 + 3 * hpUI.flash;
    rr(ctx, gx - 1, 12, gw + 2, 12, 6);
    ctx.stroke();
  }
  for (let i = hpUI.orbs.length - 1; i >= 0; i--) {
    const o = hpUI.orbs[i];
    o.t += 1 / 45;
    const k = Math.min(1, Math.max(0, o.t - 0.45) / 0.55);
    const e = k * k * (3 - 2 * k);
    if (o.t >= 1) {
      hpUI.orbs.splice(i, 1);
      hpUI.flash = 1;
      continue;
    }
    if (k <= 0) continue;
    const ox = o.x - HUD_L + (gx + gw * target - (o.x - HUD_L)) * e;
    const oy = o.y - HUD_T + (18 - (o.y - HUD_T)) * e - Math.sin(e * 3.14) * 26;
    ctx.fillStyle = 'rgba(125,240,160,.4)';
    ctx.beginPath();
    ctx.arc(ox, oy, 7, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = '#e9ffe9';
    ctx.beginPath();
    ctx.arc(ox, oy, 3.4, 0, 6.3);
    ctx.fill();
  }
}

export function drawHUD(ctx, S, t, intro) {
  const { HUD_L, HUD_T, VW } = viewport;
  ctx.save();
  ctx.translate(HUD_L, HUD_T);
  {
    const w = WEAPONS[S.wpn];
    const txt = w.nom + (w.ammo ? ' · ' + S.ammo : ' · ∞');
    ctx.font = `700 10px ${FONT}`;
    ctx.textBaseline = 'middle';
    const bw = ctx.measureText(txt).width + 26;
    ctx.fillStyle = 'rgba(30,5,18,.6)';
    rr(ctx, 8, 46, bw, 17, 8.5);
    ctx.fill();
    drawBullet(ctx, 18, 54.5, 1, 0, S.wpn, t);
    ctx.fillStyle = '#fff0d8';
    ctx.fillText(txt, 27, 55);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.font = `700 11px ${FONT}`;
  ctx.textBaseline = 'middle';
  const label = `${S.got}/${S.total}`;
  const w = ctx.measureText(label).width + 30;
  ctx.fillStyle = 'rgba(30,5,18,.55)';
  rr(ctx, 8, 8, w, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#f2b84b';
  ctx.strokeStyle = '#8a5415';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 19);
  ctx.lineTo(17, 13);
  ctx.lineTo(23, 14);
  ctx.lineTo(24, 20);
  ctx.lineTo(18, 23);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff0d8';
  ctx.fillText(label, 29, 19);
  drawHealth(ctx, S, t, 8 + w + 6);
  {
    const sl = S.sl;
    const gv = Math.max(0, sl.gauge / GMAX);
    const show = gv < 0.995 || sl.floating;
    ctx.globalAlpha = show ? 1 : 0.4;
    ctx.fillStyle = 'rgba(30,5,18,.55)';
    rr(ctx, 8, 33, 74, 10, 5);
    ctx.fill();
    if (gv > 0) {
      ctx.fillStyle = gv < 0.25 ? '#ff9a9a' : '#e3f7ff';
      rr(ctx, 10, 35, Math.max(4, 70 * gv), 6, 3);
      ctx.fill();
    }
    ctx.fillStyle = '#fff0d8';
    ctx.font = `700 7px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.fillText('AIR', 87, 38.5);
    ctx.globalAlpha = 1;
  }
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
  if (intro > 0) {
    ctx.globalAlpha = Math.max(0, Math.min(1, intro / 40, (200 - intro) / 20));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd3df';
    ctx.font = `700 9px ${FONT}`;
    ctx.fillText('NIVEAU 1', VW / 2, 50);
    ctx.fillStyle = '#fff6ee';
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText('La Bouche', VW / 2, 76);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
}
