import { FONT, PAL } from '../../utils/constants.js';
import { viewport } from '../engine/Camera.js';
import { isBossKind, isChapterKind } from '../entities/ChapterEntities.js';
import { hitbox } from '../entities/Enemies.js';
import { drawChapterEnemy } from './ChapterEntityRenderer.js';
import { rr } from './DrawingUtils.js';

export function eyes(ctx, x, y, dx, r, look, angry) {
  for (const s of [-1, 1]) {
    const ex = x + s * dx;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ex, y, r, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = '#1a0b33';
    ctx.beginPath();
    ctx.arc(ex + look * r * 0.35, y + 0.3, r * 0.52, 0, 6.3);
    ctx.fill();
    if (angry) {
      ctx.strokeStyle = '#2a1055';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(ex - r, y - r - 0.6 - s * angry);
      ctx.lineTo(ex + r, y - r - 0.6 + s * angry);
      ctx.stroke();
    }
  }
}

export function lumpy(ctx, cx, cy, rx, ry, t, amp) {
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = i / 24 * 6.2832;
    const m = 1 + amp * Math.sin(a * 5 + t * 0.12) + amp * 0.6 * Math.sin(a * 3 - t * 0.08);
    const x = cx + Math.cos(a) * rx * m;
    const y = cy + Math.sin(a) * ry * m;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

export function yShape(ctx, x, y, a, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.lineCap = 'round';
  for (const [col, w] of [['#5a3d00', 3.6 * s], ['#ffe066', 2 * s]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(0, 5 * s);
    ctx.lineTo(0, 0);
    ctx.lineTo(-4 * s, -4.5 * s);
    ctx.moveTo(0, 0);
    ctx.lineTo(4 * s, -4.5 * s);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWBC(ctx, e, x, y, cam, _t) {
  const y0 = e.y0 - cam.y;
  ctx.strokeStyle = 'rgba(255,230,240,.28)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([2, 3]);
  ctx.beginPath();
  ctx.moveTo(x, y0 - e.amp);
  ctx.lineTo(x, y0 + e.amp);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#f6f1ff';
  ctx.strokeStyle = '#6a5aa8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = i / 24 * 6.2832;
    const r = 8 + Math.sin(a * 5 + e.t * 0.12) * 0.9;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9b84e0';
  for (const [dx, dy] of [[-3, -3.5], [2.6, -2.6], [-0.5, 2.4]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy + 1, 2.6, 0, 6.3);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#2a1055';
  ctx.lineWidth = 1;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(x + s * 3.2, y + 1.5, 1.9, 0, 6.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1a0b33';
    ctx.beginPath();
    ctx.arc(x + s * 3.2, y + 1.8, 0.9, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(x + s * 3.2 - 2.2, y - 1.6 + s * 0.9);
    ctx.lineTo(x + s * 3.2 + 2.2, y - 1.6 - s * 0.9);
    ctx.stroke();
  }
}

export function drawGing(ctx, e, x, y) {
  const p = e.t % 210;
  const sw = p > 160 && p < 190 ? (p - 160) / 30 : 0;
  const sc = (e.pull ? e.sc : 1) * (1 + 0.35 * sw);
  const sh = sw ? Math.sin(p * 2.2) * sw * 1.5 : 0;
  ctx.save();
  ctx.translate(x + sh, y - 6);
  ctx.scale(sc, sc);
  ctx.fillStyle = sw > 0.5 ? '#c7e04a' : '#8a9a3b';
  ctx.strokeStyle = '#3f4a12';
  ctx.lineWidth = 1.4;
  rr(ctx, -10, -6, 20, 12, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.3)';
  rr(ctx, -7, -4.5, 8, 2.4, 1.2);
  ctx.fill();
  ctx.fillStyle = '#5c6b1f';
  for (const b of [[-6, 3], [5, -3], [7, 2]]) {
    ctx.beginPath();
    ctx.arc(b[0], b[1], 1.2, 0, 6.3);
    ctx.fill();
  }
  for (const s of [-1, 1]) {
    const ex = s * 3.2 + e.dir * 1.5;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ex, -1, 2.3, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = '#1d2406';
    ctx.beginPath();
    ctx.arc(ex + e.dir * 0.6, -0.6, 1.1, 0, 6.3);
    ctx.fill();
    ctx.strokeStyle = '#2c3508';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(ex - 2.2, -4.6 + s * 0.9);
    ctx.lineTo(ex + 2.2, -4.6 - s * 0.9);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(e.dir * 1.5, 3.8, sw ? 1.8 : 1.1, 0, 6.3);
  ctx.stroke();
  ctx.restore();
}

export function drawDripper(ctx, e, x, y) {
  const k = (e.t % 120) / 120;
  ctx.fillStyle = '#d98a2b';
  ctx.strokeStyle = '#7a4410';
  ctx.lineWidth = 1.2;
  lumpy(ctx, x, y - 4, 9, 6, e.t, 0.08);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd36b';
  ctx.beginPath();
  ctx.ellipse(x, y + 2 + k * 3, 1.5 + k * 3, 2 + k * 4, 0, 0, 6.3);
  ctx.fill();
  ctx.stroke();
  eyes(ctx, x, y - 5, 3, 2, 0, -0.9);
}

export function drawNeutro(ctx, e, x, y) {
  const tired = e.state === 3;
  const alert = e.state === 1;
  const sc = e.pull ? e.sc : 1;
  const sh = alert ? Math.sin(e.st * 1.8) * 1.5 : 0;
  ctx.save();
  ctx.translate(x + sh, y);
  ctx.scale(sc, sc);
  if (e.state === 2) {
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-e.dir * 13, -14 + i * 5);
      ctx.lineTo(-e.dir * 23, -14 + i * 5);
      ctx.stroke();
    }
  }
  const ry = tired ? 7.5 : 10;
  ctx.fillStyle = alert ? '#ffd9d9' : '#eef0ff';
  ctx.strokeStyle = '#6a5a9c';
  ctx.lineWidth = 1.5;
  lumpy(ctx, 0, -ry, 11, ry, e.t, e.state === 2 ? 0.1 : 0.05);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(130,100,190,.75)';
  for (const l of [[-5, -ry - 3], [1, -ry - 5], [5.5, -ry - 1]]) {
    ctx.beginPath();
    ctx.ellipse(l[0], l[1], 3.4, 2.7, l[0] * 0.2, 0, 6.3);
    ctx.fill();
  }
  if (tired) {
    ctx.strokeStyle = '#1a0b33';
    ctx.lineWidth = 1.3;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 4 - 2, -ry + 1);
      ctx.lineTo(s * 4 + 2, -ry + 1);
      ctx.stroke();
    }
    ctx.fillStyle = '#8fd4ff';
    ctx.beginPath();
    ctx.ellipse(10, -ry - 6 + (e.st % 20) * 0.2, 1.5, 2.4, 0, 0, 6.3);
    ctx.fill();
  } else eyes(ctx, e.dir * 2, -ry + 1, 4, 2.6, e.dir, 1.3);
  ctx.fillStyle = '#1a0b33';
  ctx.beginPath();
  ctx.ellipse(e.dir * 2, -ry + 6, tired ? 1.6 : 2.4, alert || tired ? 1.8 : 0.9, 0, 0, 6.3);
  ctx.fill();
  ctx.restore();
  if (alert) {
    ctx.fillStyle = '#ffe27a';
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText('!', x - 2, y - 26);
  }
}

export function drawLympho(ctx, e, x, y) {
  const charge = Math.max(0, (e.st - 100) / 40);
  const cy = y - 9;
  for (let i = 0; i < 4; i++) {
    const a = i * 1.571 + e.t * 0.02;
    yShape(ctx, x + Math.cos(a) * 14, cy + Math.sin(a) * 14, a + 1.571, 0.7);
  }
  ctx.fillStyle = '#bfe3ff';
  ctx.strokeStyle = '#2d5a8c';
  ctx.lineWidth = 1.5;
  lumpy(ctx, x, cy, 10 + charge * 2, 10 + charge * 2, e.t, 0.03);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5a6fd0';
  ctx.beginPath();
  ctx.arc(x - e.dir * 1.5, cy, 7, 0, 6.3);
  ctx.fill();
  eyes(ctx, x + e.dir * 1.5, cy - 1, 3.6, 2.5, e.dir, 1);
  if (charge > 0) yShape(ctx, x + e.dir * 13, cy, e.dir * 1.571, 0.6 + charge * 0.6);
}

export function drawMacro(ctx, S, e, x, y) {
  const held = S.sl.held > 0;
  const cy = y - 16;
  const br = 1 + 0.04 * Math.sin(e.t * 0.08);
  ctx.strokeStyle = '#7a3f74';
  ctx.lineCap = 'round';
  for (const [w, col] of [[9, '#7a3f74'], [6, '#d9a3cf']]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    for (let i = 0; i < 4; i++) {
      const s = i < 2 ? -1 : 1;
      const up = i % 2 ? 6 : -8;
      const reach = 26 + Math.sin(e.t * 0.09 + i * 2) * 5 + (s === e.dir ? 7 : 0);
      ctx.beginPath();
      ctx.moveTo(x + s * 10, cy + up);
      ctx.quadraticCurveTo(x + s * 22, cy + up - 8, x + s * reach, cy + up + Math.sin(e.t * 0.12 + i) * 6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#d9a3cf';
  ctx.strokeStyle = '#7a3f74';
  ctx.lineWidth = 2;
  lumpy(ctx, x, cy, 20 * br, 17 / br, e.t, 0.07);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(120,60,115,.5)';
  ctx.beginPath();
  ctx.ellipse(x - e.dir * 8, cy + 4, 7, 5.5, 0.4, 0, 6.3);
  ctx.fill();
  eyes(ctx, x + e.dir * 5, cy - 6, 5.5, 3.6, e.dir, held ? -1 : 1.8);
  if (held) {
    ctx.fillStyle = 'rgba(64,232,243,.85)';
    ctx.beginPath();
    ctx.ellipse(x + e.dir * 3, cy + 6 + Math.sin(e.t * 0.5) * 2, 8, 6, 0, 0, 6.3);
    ctx.fill();
    ctx.strokeStyle = '#12286a';
    ctx.lineWidth = 1.2;
    for (const s of [-1, 1]) {
      const ex = x + e.dir * 3 + s * 3;
      const ey = cy + 5 + Math.sin(e.t * 0.5) * 2;
      ctx.beginPath();
      ctx.moveTo(ex - 1.5, ey - 1.5);
      ctx.lineTo(ex + 1.5, ey + 1.5);
      ctx.moveTo(ex + 1.5, ey - 1.5);
      ctx.lineTo(ex - 1.5, ey + 1.5);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#3d1240';
    ctx.beginPath();
    ctx.ellipse(x + e.dir * 6, cy + 5, 6, 2.5 + Math.abs(Math.sin(e.t * 0.06)) * 3, 0, 0, 6.3);
    ctx.fill();
  }
}

export function drawHopper(ctx, e, x, y) {
  const sq = e.ground ? Math.max(0, (e.st - 45) / 25) : -0.6;
  const sc = e.pull ? e.sc : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc * (1 + sq * 0.25), sc * (1 - sq * 0.22));
  ctx.fillStyle = '#f4b731';
  ctx.strokeStyle = '#8a5a05';
  ctx.lineWidth = 1.2;
  for (const c of [[-5, -4, 4.2], [5, -4, 4.2], [0, -9, 4.6], [-4, -9, 3], [4, -10, 3], [0, -4.5, 5]]) {
    ctx.beginPath();
    ctx.arc(c[0], c[1], c[2], 0, 6.3);
    ctx.fill();
    ctx.stroke();
  }
  eyes(ctx, e.dir, -6, 2.8, 2, e.dir, 1);
  ctx.restore();
}

export function drawTurret(ctx, e, x, y) {
  const hot = e.st > 75;
  const cy = y - 7;
  ctx.strokeStyle = '#2f6b4a';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283 + e.t * 0.02;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 6, cy + Math.sin(a) * 6);
    ctx.lineTo(x + Math.cos(a) * 10, cy + Math.sin(a) * 10);
    ctx.stroke();
    ctx.fillStyle = hot ? '#ff6b73' : '#9ff0b8';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 10.5, cy + Math.sin(a) * 10.5, 1.8, 0, 6.3);
    ctx.fill();
  }
  ctx.fillStyle = hot ? '#e8485c' : '#4fbf7e';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(x, cy, 7, 0, 6.3);
  ctx.fill();
  ctx.stroke();
  eyes(ctx, x + e.dir, cy - 1, 2.7, 2.1, e.dir, 1.1);
}

export function drawEnemies(ctx, S, cam, t) {
  const { VW } = viewport;
  for (const e of S.enemies) {
    if (e.alive) {
      const x = e.x - cam.x;
      const y = e.y - cam.y;
      if (x < -56 || x > VW + 56) continue;
      if (isChapterKind(e.kind)) { drawChapterEnemy(ctx, e, x, y); continue; }
      if (e.kind === 'drip') { drawDripper(ctx, e, x, y); continue; }
      if (e.kind === 'saut') { drawHopper(ctx, e, x, y); continue; }
      if (e.kind === 'tir') {
        ctx.globalAlpha = e.weak === 'traqueur' ? 0.3 + 0.1 * Math.sin(e.t * 0.08) : 1;
        drawTurret(ctx, e, x, y);
        ctx.globalAlpha = 1;
        continue;
      }
      if (e.kind === 'neutro') { drawNeutro(ctx, e, x, y); continue; }
      if (e.kind === 'lympho') { drawLympho(ctx, e, x, y); continue; }
      if (e.kind === 'macro') { drawMacro(ctx, S, e, x, y); continue; }
      if (e.kind === 'wbc') { drawWBC(ctx, e, x, y, cam, t); continue; }
      if (e.kind === 'ging') { drawGing(ctx, e, x, y); continue; }
      if (e.pull) {
        ctx.save();
        ctx.translate(x, y - 6);
        ctx.scale(e.sc, e.sc);
        ctx.translate(-x, -(y - 6));
      }
      const bob = Math.abs(Math.sin(e.t * 0.12)) * 1.6;
      const d = e.dir;
      ctx.strokeStyle = '#4b2a85';
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - d * 7, y - 6 - bob);
      for (let i = 1; i <= 4; i++) ctx.lineTo(x - d * (7 + i * 2.2), y - 6 - bob + Math.sin(e.t * 0.2 + i * 1.6) * 2.2);
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * 4, y - 1);
        ctx.lineTo(x + i * 4 + Math.sin(e.t * 0.3 + i) * 1.5, y + 0.8);
        ctx.stroke();
      }
      ctx.fillStyle = '#a36cf0';
      ctx.strokeStyle = '#4b2a85';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, y - 6 - bob, 8, 6.4, 0, 0, 6.3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      ctx.beginPath();
      ctx.ellipse(x - 2.5, y - 9 - bob, 2.6, 1.3, -0.4, 0, 6.3);
      ctx.fill();
      for (const s of [-1, 1]) {
        const ex = x + s * 3 + d * 1.5;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(ex, y - 7 - bob, 2.1, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = '#1a0b33';
        ctx.beginPath();
        ctx.arc(ex + d * 0.7, y - 6.8 - bob, 1.1, 0, 6.3);
        ctx.fill();
        ctx.strokeStyle = '#2a1055';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ex - 2.2, y - 10.2 - bob + s * d * 0.8);
        ctx.lineTo(ex + 2.2, y - 9.2 - bob - s * d * 0.8);
        ctx.stroke();
      }
      ctx.strokeStyle = '#2a1055';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x - 2 + d * 1.5, y - 3 - bob);
      ctx.lineTo(x + 2 + d * 1.5, y - 3 - bob);
      ctx.stroke();
      if (e.pull) ctx.restore();
    }
  }
}

export function drawBars(ctx, S, cam) {
  const { VW } = viewport;
  for (const e of S.enemies) {
    if (e.alive && !e.pull && !isBossKind(e.kind)) {
      const h = hitbox(e);
      const x = h.x - cam.x;
      const y = h.y - h.hh - 9 - cam.y;
      if (x < -30 || x > VW + 30) continue;
      const w = Math.min(40, Math.max(15, e.max * 4));
      const q = e.hp / e.max;
      ctx.fillStyle = 'rgba(20,3,12,.75)';
      ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 4.5);
      ctx.fillStyle = q > 0.66 ? '#5fe38a' : q > 0.34 ? '#ffc94a' : '#ff5c6c';
      ctx.fillRect(x - w / 2, y, w * Math.max(0, q), 2.5);
      if (e.max <= 10) {
        ctx.fillStyle = 'rgba(20,3,12,.75)';
        for (let i = 1; i < e.max; i++) ctx.fillRect(x - w / 2 + w * i / e.max - 0.4, y, 0.8, 2.5);
      }
      if (e.flash > 4) {
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(x, h.y - cam.y, h.hw + 2, h.hh + 2, 0, 0, 6.3);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }
}

export function drawWeakness(ctx, S, cam, t) {
  const { VW } = viewport;
  for (const e of S.enemies) {
    if (e.alive && !e.pull) {
      const h = hitbox(e);
      const x = h.x - cam.x;
      const y = h.y - cam.y;
      if (x < -30 || x > VW + 30) continue;
      if (e.stun > 0) {
        ctx.fillStyle = 'rgba(98,232,95,.45)';
        ctx.beginPath();
        ctx.ellipse(x, y + 2, h.hw + 5, h.hh + 3, 0, 0, 6.3);
        ctx.fill();
      }
      if (!e.weak) continue;
      const p = PAL[e.weak];
      const r = Math.max(h.hw, h.hh) + 7 + (e.ting > 0 ? Math.sin(e.ting) * 2 : 0);
      ctx.strokeStyle = p.mid;
      ctx.lineWidth = e.ting > 0 ? 3 : 1.6;
      ctx.setLineDash([5, 3]);
      ctx.lineDashOffset = -t * 0.25;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.3);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}
