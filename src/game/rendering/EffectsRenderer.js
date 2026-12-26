import { FONT, PAL, WEAPONS } from '../../utils/constants.js';
import { viewport } from '../engine/Camera.js';
import { parts } from '../entities/Particles.js';
import { makeBullets, stepBullet } from '../entities/Projectiles.js';
import { SL } from '../entities/Slime.js';
import { rr } from './DrawingUtils.js';
import { yShape } from './EnemyRenderer.js';

export const bubble = { text: '', t: 0, max: 200, lines: [] };

export function say(text, dur) {
  bubble.text = text;
  bubble.t = dur || 200;
  bubble.max = bubble.t;
  bubble.lines = null;
}

export function resetBubble() {
  bubble.t = 0;
}

export function drawBubble(ctx, S, cam) {
  const { VW } = viewport;
  if (bubble.t <= 0) return;
  bubble.t--;
  ctx.font = `600 9.5px ${FONT}`;
  if (!bubble.lines) {
    const words = bubble.text.split(' ');
    let line = '';
    bubble.lines = [];
    for (const wd of words) {
      const tst = line ? line + ' ' + wd : wd;
      if (ctx.measureText(tst).width > 120 && line) {
        bubble.lines.push(line);
        line = wd;
      } else line = tst;
    }
    bubble.lines.push(line);
  }
  const lh = 11.5;
  const bw = Math.max(...bubble.lines.map(l => ctx.measureText(l).width)) + 14;
  const bh = bubble.lines.length * lh + 9;
  const a = Math.min(1, bubble.t / 20, (bubble.max - bubble.t) / 8);
  let bx = S.sl.x - cam.x - bw / 2;
  let by = S.sl.y - cam.y - S.sl.h - 26 - bh;
  bx = Math.max(6, Math.min(VW - bw - 6, bx));
  by = Math.max(6, by);
  ctx.globalAlpha = a;
  ctx.fillStyle = '#fff6ee';
  ctx.strokeStyle = '#3d0f23';
  ctx.lineWidth = 1.5;
  rr(ctx, bx, by, bw, bh, 7);
  ctx.fill();
  ctx.stroke();
  const tx = Math.max(bx + 10, Math.min(bx + bw - 10, S.sl.x - cam.x));
  ctx.beginPath();
  ctx.moveTo(tx - 4, by + bh - 0.5);
  ctx.lineTo(tx, by + bh + 6);
  ctx.lineTo(tx + 4, by + bh - 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6ee';
  ctx.fillRect(tx - 3, by + bh - 2, 6, 3);
  ctx.fillStyle = '#3d0f23';
  ctx.textBaseline = 'top';
  bubble.lines.forEach((l, i) => ctx.fillText(l, bx + 7, by + 5 + i * lh));
  ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 1;
}

export function drawParts(ctx, cam) {
  for (const p of parts) {
    const k = 1 - p.life / p.max;
    const x = p.x - cam.x;
    const y = p.y - cam.y;
    if (p.kind === 'ring') {
      ctx.globalAlpha = k;
      ctx.strokeStyle = p.col;
      ctx.lineWidth = 3 * k + 1;
      ctx.beginPath();
      ctx.arc(x, y, 6 + p.life * 3.2, 0, 6.3);
      ctx.stroke();
      continue;
    }
    if (p.kind === 'drop') {
      ctx.globalAlpha = Math.min(1, k * 4);
      if (p.stuck) {
        const ry = p.r * 0.5;
        ctx.fillStyle = p.col;
        ctx.strokeStyle = SL.line;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(x, y - ry * 0.7, p.r * 1.5, ry, 0, 0, 6.3);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = p.col;
        ctx.strokeStyle = SL.line;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, 6.3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.65)';
        ctx.beginPath();
        ctx.arc(x - p.r * 0.3, y - p.r * 0.35, Math.max(0.6, p.r * 0.28), 0, 6.3);
        ctx.fill();
      }
      continue;
    }
    ctx.globalAlpha = Math.min(1, k * 1.6);
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(x, y, p.r * (0.5 + 0.5 * k), 0, 6.3);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawGas(ctx, S, cam, t) {
  for (const g of S.gas) {
    const a = Math.min(1, g.age / 15) * Math.min(1, (200 - g.age) / 50);
    for (let i = 0; i < 6; i++) {
      const an = i * 1.047 + t * 0.012 * (i % 2 ? 1 : -1);
      const d = i ? g.r * 0.5 : 0;
      const x = g.x - cam.x + Math.cos(an) * d;
      const y = g.y - cam.y + Math.sin(an) * d * 0.7;
      const r = g.r * (i ? 0.62 : 0.85);
      const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, `rgba(190,225,60,${0.62 * a})`);
      gr.addColorStop(1, 'rgba(150,190,30,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.3);
      ctx.fill();
    }
  }
}

export function drawShots(ctx, S, cam, t) {
  for (const s of S.shots) {
    if (s.kind === 'spit') {
      const x = s.x - cam.x;
      const y = s.y - cam.y;
      ctx.fillStyle = 'rgba(255,80,100,.35)';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#ff4d63';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, 6.3);
      ctx.fill();
      ctx.stroke();
    }
  }
  for (const s of S.shots) {
    const x = s.x - cam.x;
    const y = s.y - cam.y;
    if (s.kind === 'ab') yShape(ctx, x, y, t * 0.12, 1);
    else if (s.kind === 'drop') {
      ctx.fillStyle = '#ffd36b';
      ctx.strokeStyle = '#8a5415';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.quadraticCurveTo(x + 5, y, x, y + 2.5);
      ctx.quadraticCurveTo(x - 5, y, x, y - 8);
      ctx.fill();
      ctx.stroke();
    } else if (s.kind === 'toxShot') {
      ctx.fillStyle = 'rgba(175, 240, 48, 0.36)';
      ctx.beginPath();
      ctx.arc(x, y, 6.2, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#a8e832';
      ctx.strokeStyle = '#334d08';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0, 6.3);
      ctx.fill();
      ctx.stroke();
    } else if (s.kind === 'markShot') {
      ctx.strokeStyle = '#ff4f73';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 6.3);
      ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, 6.3);
      ctx.fill();
    } else if (s.kind === 'bossOrb') {
      ctx.fillStyle = 'rgba(218, 92, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, 7.2, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#f26bff';
      ctx.strokeStyle = '#3b0952';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x, y, 4.1, 0, 6.3);
      ctx.fill();
      ctx.stroke();
    }
  }
  if (S.sl.slow > 0 && !S.sl.ride && !S.sl.held) {
    for (let i = 0; i < 3; i++) {
      yShape(ctx, S.sl.x - cam.x + (i - 1) * S.sl.w * 0.42, S.sl.y - cam.y - (i === 1 ? S.sl.h + 1 : S.sl.h * 0.45), (i - 1) * 1.1, 0.75);
    }
  }
}

export function drawBullet(ctx, x, y, vx, vy, wpn, t) {
  const w = WEAPONS[wpn];
  const p = PAL[wpn];
  const a = Math.atan2(vy, vx);
  const r = w.r;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = p.mid;
  ctx.beginPath();
  ctx.ellipse(-r * 1.6, 0, r * 2.6, r * 0.8, 0, 0, 6.3);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.mid;
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (wpn === 'aiguille') {
    ctx.moveTo(7, 0);
    ctx.lineTo(-2, -2.4);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-2, 2.4);
    ctx.closePath();
  } else if (wpn === 'braise') {
    for (let i = 0; i < 10; i++) {
      const k = i / 10 * 6.283 + t * 0.3;
      const rr2 = i % 2 ? r : r * 1.45;
      ctx.lineTo(Math.cos(k) * rr2, Math.sin(k) * rr2);
    }
    ctx.closePath();
  } else if (wpn === 'traqueur') {
    ctx.moveTo(r + 2, 0);
    ctx.lineTo(-r, -r);
    ctx.lineTo(-r * 0.3, 0);
    ctx.lineTo(-r, r);
    ctx.closePath();
  } else ctx.ellipse(0, 0, r * (wpn === 'gluon' ? 1 + Math.sin(t * 0.5) * 0.18 : 1.25), r, 0, 0, 6.3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = p.top;
  ctx.beginPath();
  ctx.arc(r * 0.25, -r * 0.25, r * 0.42, 0, 6.3);
  ctx.fill();
  ctx.restore();
}

export function drawBullets(ctx, S, cam, t) {
  for (const b of S.bul) drawBullet(ctx, b.x - cam.x, b.y - cam.y, b.vx, b.vy, b.w, t);
}

export function drawAim(ctx, S, cam, t) {
  const sl = S.sl;
  if (!sl.aim || S.dead > 0) return;
  const col = PAL[S.wpn].mid;
  makeBullets(sl, S.wpn, sl.aim[0], sl.aim[1]).forEach((b, k, all) => {
    const side = all.length > 1 && k !== 1;
    const pts = [[b.x, b.y]];
    let end = null;
    for (let i = 0; i < 90 && i <= WEAPONS[S.wpn].life; i++) {
      end = stepBullet(S, b);
      pts.push([b.x, b.y]);
      if (end) break;
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 0.9;
    ctx.globalAlpha = side ? 0.35 : 0.8;
    ctx.setLineDash([3, 4]);
    ctx.lineDashOffset = -t * 0.5;
    ctx.beginPath();
    pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0] - cam.x, p[1] - cam.y));
    ctx.stroke();
    ctx.setLineDash([]);
    if (!side) {
      const p = pts[pts.length - 1];
      const x = p[0] - cam.x;
      const y = p[1] - cam.y;
      ctx.strokeStyle = end && end !== 'mur' ? '#fff' : col;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(x, y, end && end !== 'mur' ? 5 : 2.5, 0, 6.3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  if (sl.autoTarget) {
    const tx = sl.autoTarget.x - cam.x;
    const ty = sl.autoTarget.y - cam.y;
    const rr = Math.max(8, sl.autoTarget.r + Math.sin(t * 0.25) * 1.2);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) + 0.28;
      const a1 = (i + 1) * (Math.PI / 2) - 0.28;
      ctx.beginPath();
      ctx.arc(0, 0, rr, a0, a1);
      ctx.stroke();
    }
    ctx.restore();
  }
}
