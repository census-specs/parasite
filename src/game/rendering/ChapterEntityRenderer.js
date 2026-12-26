import { FONT } from '../../utils/constants.js';
import { viewport } from '../engine/Camera.js';
import { eyes, lumpy } from './EnemyRenderer.js';
import { rr } from './DrawingUtils.js';

function drawRunner(ctx, e, x, y) {
  const dash = e.state === 2;
  const warn = e.state === 1;
  ctx.save();
  ctx.translate(x, y - 6);
  ctx.scale(dash ? 1.25 : 1, dash ? 0.78 : 1);
  ctx.fillStyle = warn ? '#ffe38a' : '#ff6b4a';
  ctx.strokeStyle = '#5c1808';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ff9c7a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-e.dir * 8, 0);
  ctx.lineTo(-e.dir * 14, Math.sin(e.t * 0.5) * 3);
  ctx.stroke();
  eyes(ctx, e.dir * 3, -1, 2.5, 1.9, e.dir, 1.1);
  ctx.restore();
}

function drawBrut(ctx, e, x, y) {
  const warn = e.state === 1;
  const cy = y - 10;
  ctx.fillStyle = warn ? '#ffbc70' : '#736d8f';
  ctx.strokeStyle = '#25213b';
  ctx.lineWidth = 1.9;
  lumpy(ctx, x, cy, 12.5, 10.5, e.t, warn ? 0.09 : 0.04);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4c4666';
  ctx.beginPath();
  ctx.ellipse(x, cy - 5, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  eyes(ctx, x + e.dir * 2, cy, 4, 2.3, e.dir, 1.6);
}

function drawSpitterTox(ctx, e, x, y) {
  const cy = y - 8;
  const puff = e.telegraph > 0 ? 1.2 : 1;
  ctx.save();
  ctx.translate(x, cy);
  ctx.scale(puff, puff);
  ctx.fillStyle = '#97c93d';
  ctx.strokeStyle = '#364f0b';
  ctx.lineWidth = 1.5;
  lumpy(ctx, 0, 0, 8.5, 7.5, e.t, 0.08);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dfff6a';
  ctx.beginPath();
  ctx.arc(e.dir * 5, -1, 3, 0, Math.PI * 2);
  ctx.fill();
  eyes(ctx, e.dir * 1, -3, 2.6, 1.8, e.dir, 0.9);
  ctx.restore();
}

function drawFlyer(ctx, e, x, y) {
  const cy = y - 7;
  const flap = Math.sin(e.t * 0.35) * 6;
  ctx.fillStyle = 'rgba(205, 255, 180, 0.65)';
  ctx.strokeStyle = '#2a5a3a';
  ctx.lineWidth = 1.1;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.quadraticCurveTo(x + s * 10, cy - 8 + flap, x + s * 14, cy + flap * 0.5);
    ctx.quadraticCurveTo(x + s * 8, cy + 4, x, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = e.state === 1 ? '#ffe07a' : '#58d68d';
  ctx.strokeStyle = '#1b4f32';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(x, cy, 7.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  eyes(ctx, x + e.dir, cy - 1, 2.6, 1.9, e.dir, 1.1);
}

function drawSpawner(ctx, e, x, y) {
  const pulse = 1 + 0.08 * Math.sin(e.t * 0.14);
  ctx.fillStyle = '#5c2c50';
  ctx.strokeStyle = '#260b20';
  ctx.lineWidth = 1.8;
  lumpy(ctx, x, y - 10, 12.5 * pulse, 11 * pulse, e.t, 0.09);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a8e642';
  for (const [dx, dy, r] of [[-5, -11, 3.2], [5, -12, 2.8], [0, -6, 3.5]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, r * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSniper(ctx, e, x, y) {
  const cy = y - 8;
  if (e.telegraph > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 78, 108, ${0.45 + 0.4 * Math.sin(e.t * 0.8)})`;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.lineTo(x + Math.cos(e.aimAngle) * 180, cy + Math.sin(e.aimAngle) * 180);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  ctx.fillStyle = '#8cc2ff';
  ctx.strokeStyle = '#1e3c6b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, cy, 8.5, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff4d6d';
  ctx.beginPath();
  ctx.arc(x + e.dir * 5, cy - 1, 2.6, 0, Math.PI * 2);
  ctx.fill();
  eyes(ctx, x - e.dir, cy - 1, 2.5, 1.9, e.dir, 1.2);
}

function drawMedic(ctx, e, x, y) {
  const cy = y - 8;
  if (e.telegraph > 0) {
    const r = (28 - e.telegraph) * 3.8;
    ctx.strokeStyle = `rgba(110, 255, 175, ${e.telegraph / 28})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8fff3';
  ctx.strokeStyle = '#1d7a4f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, cy, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38d483';
  ctx.fillRect(x - 1.6, cy - 4.5, 3.2, 9);
  ctx.fillRect(x - 4.5, cy - 1.6, 9, 3.2);
}

function drawMarker(ctx, e, x, y) {
  const cy = y - 9;
  ctx.strokeStyle = '#ffd15c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, cy, 10 + Math.sin(e.t * 0.14) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f28c38';
  ctx.strokeStyle = '#6b2c08';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, cy, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, cy, 2.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawMutant(ctx, e, x, y) {
  const cy = y - 7;
  ctx.fillStyle = '#34e0a1';
  ctx.strokeStyle = '#4c166b';
  ctx.lineWidth = 1.7;
  lumpy(ctx, x, cy, 9.2, 7.8, e.t, 0.11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(218, 86, 255, 0.55)';
  ctx.beginPath();
  ctx.arc(x - e.dir * 3, cy - 2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  eyes(ctx, x + e.dir * 2, cy - 1, 3, 2.2, e.dir, -0.5);
}

function drawObjectiveNode(ctx, e, x, y) {
  const cy = y - 14;
  const pulse = 1 + 0.08 * Math.sin(e.t * 0.15);
  const col = e.objTheme === 'immune' ? '#5cb8ff' : e.objTheme === 'anomaly' ? '#e26eff' : '#b2eb3b';
  const line = e.objTheme === 'immune' ? '#163f7a' : e.objTheme === 'anomaly' ? '#51126b' : '#3a5708';
  const g = ctx.createRadialGradient(x, cy, 2, x, cy, 24 * pulse);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, cy, 24 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#5c1f3a';
  ctx.strokeStyle = '#290818';
  ctx.lineWidth = 1.8;
  rr(ctx, x - 13, y - 8, 26, 8, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = col;
  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  lumpy(ctx, x, cy, 12.5 * pulse, 13.5 * pulse, e.t, 0.08);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.arc(x - 3, cy - 4, 3.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBossExec(ctx, e, x, y) {
  const cy = y - 20;
  const warn = e.telegraph > 0;
  // Bras articulés artificiels
  ctx.strokeStyle = '#263834';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 14, cy);
    ctx.lineTo(x + s * (23 + (warn ? 4 : Math.sin(e.t * 0.1) * 2)), cy + (e.state === 2 ? 4 : -4));
    ctx.stroke();
  }
  ctx.fillStyle = e.phase === 3 ? '#ff7466' : e.phase === 2 ? '#e6b84c' : '#58c9a5';
  ctx.strokeStyle = '#182b27';
  ctx.lineWidth = 2.4;
  rr(ctx, x - 17, y - 38, 34, 34, 9);
  ctx.fill();
  ctx.stroke();
  // Noyau faible central
  ctx.fillStyle = e.weakOpen ? '#fff280' : '#355c52';
  ctx.strokeStyle = '#182b27';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x + e.dir * 2, cy, 7.5 + (warn ? 1.5 : 0), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  eyes(ctx, x + e.dir * 2, cy - 11, 5.5, 2.8, e.dir, 1.5);
}

function drawBossColosse(ctx, e, x, y) {
  const cy = y - 21;
  const p = e.phase;
  const br = 1 + 0.05 * Math.sin(e.t * 0.1);
  // Trois masses fusionnées
  for (const [ox, oy, rx, ry, col] of [
    [-14, 4, 15, 13, '#7d9e2c'],
    [14, 4, 15, 13, '#7d9e2c'],
    [0, -6, 19, 17, p === 3 ? '#c9f042' : '#96bd36']
  ]) {
    ctx.fillStyle = col;
    ctx.strokeStyle = '#33450b';
    ctx.lineWidth = 2.2;
    lumpy(ctx, x + ox * br, cy + oy, rx * br, ry, e.t, p === 3 ? 0.12 : 0.07);
    ctx.fill();
    ctx.stroke();
  }
  // Kystes vulnérables visibles
  const spots = p === 3 ? [[-13, -1], [13, -1], [0, -13]] : [[0, -6]];
  for (const [sx, sy] of spots) {
    ctx.fillStyle = e.weakOpen ? '#ffe866' : '#556920';
    ctx.strokeStyle = '#33450b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x + sx, cy + sy, e.weakOpen ? 5.2 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  eyes(ctx, x + e.dir * 4, cy + 2, 6, 3.2, e.dir, 1.8);
}

function drawBossCommandant(ctx, e, x, y) {
  const cy = y - 20;
  // Couronne d'anticorps flottants
  for (let i = 0; i < 4; i++) {
    const a = e.t * (e.phase >= 2 ? 0.06 : 0.03) + i * Math.PI / 2;
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#634308';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 26, cy + Math.sin(a) * 20, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = e.phase === 3 ? '#ff8da1' : '#8ec5ff';
  ctx.strokeStyle = '#1b3563';
  ctx.lineWidth = 2.4;
  lumpy(ctx, x, cy, 19, 19, e.t, 0.06);
  ctx.fill();
  ctx.stroke();
  // Visière blindée
  ctx.fillStyle = '#182b52';
  rr(ctx, x - 12, cy - 8, 24, 9, 4);
  ctx.fill();
  ctx.fillStyle = e.telegraph > 0 ? '#ff4d6d' : '#6af3ff';
  rr(ctx, x - 8 + e.dir * 2, cy - 5.5, 16, 4, 2);
  ctx.fill();
}

function drawBossGardien(ctx, e, x, y) {
  const cy = y - 22;
  const p = e.phase;
  // Vrilles mutantes violettes en phase 2+
  if (p >= 2) {
    ctx.strokeStyle = '#b45eff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = e.t * 0.04 + i * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 14, cy + Math.sin(a) * 14);
      ctx.quadraticCurveTo(x + Math.cos(a + 0.5) * 28, cy + Math.sin(a + 0.5) * 28, x + Math.cos(a) * 34, cy + Math.sin(a) * 34);
      ctx.stroke();
    }
  }
  // Plaques boucliers rotatives (phase 1 & 2)
  if (p < 3) {
    ctx.strokeStyle = e.weakOpen ? 'rgba(130,255,230,0.4)' : '#5fe8ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, cy, 26, e.t * 0.03, e.t * 0.03 + Math.PI * 1.15);
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(x, cy, 3, x, cy, 22);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, p === 3 ? '#ff5fd2' : '#40f5d4');
  g.addColorStop(1, '#4c1878');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#25073d';
  ctx.lineWidth = 2.4;
  lumpy(ctx, x, cy, 21, 22, e.t, p === 3 ? 0.14 : 0.07);
  ctx.fill();
  ctx.stroke();
  eyes(ctx, x + e.dir * 2, cy - 3, 6.2, 3.2, e.dir, 1.4);
}

export function drawChapterEnemy(ctx, e, x, y) {
  if (e.flash > 4) ctx.globalAlpha = 0.72;
  switch (e.kind) {
    case 'runner': drawRunner(ctx, e, x, y); break;
    case 'brut': drawBrut(ctx, e, x, y); break;
    case 'spitter_tox': drawSpitterTox(ctx, e, x, y); break;
    case 'flyer': drawFlyer(ctx, e, x, y); break;
    case 'spawner': drawSpawner(ctx, e, x, y); break;
    case 'sniper': drawSniper(ctx, e, x, y); break;
    case 'medic': drawMedic(ctx, e, x, y); break;
    case 'marker': drawMarker(ctx, e, x, y); break;
    case 'mutant': drawMutant(ctx, e, x, y); break;
    case 'node_obj': drawObjectiveNode(ctx, e, x, y); break;
    case 'boss_exec': drawBossExec(ctx, e, x, y); break;
    case 'boss_colosse': drawBossColosse(ctx, e, x, y); break;
    case 'boss_commandant': drawBossCommandant(ctx, e, x, y); break;
    case 'boss_gardien': drawBossGardien(ctx, e, x, y); break;
  }
  ctx.globalAlpha = 1;
}

export function drawFragments(ctx, S, cam, t) {
  if (!S.fragments) return;
  const { VW } = viewport;
  for (const f of S.fragments) {
    if (f.got) continue;
    const x = f.x - cam.x;
    const y = f.y - cam.y + Math.sin(t * 0.08 + f.x) * 3;
    if (x < -20 || x > VW + 20) continue;
    const g = ctx.createRadialGradient(x, y, 1, x, y, 14);
    g.addColorStop(0, 'rgba(120, 255, 225, 0.75)');
    g.addColorStop(1, 'rgba(200, 90, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 6);
    ctx.quadraticCurveTo(x + 6, y, x - 4, y + 6);
    ctx.moveTo(x + 4, y - 6);
    ctx.quadraticCurveTo(x - 6, y, x + 4, y + 6);
    ctx.stroke();

    ctx.fillStyle = '#e56eff';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawZonesAndMarks(ctx, S, cam, t) {
  if (S.zones) {
    for (const z of S.zones) {
      const x = z.x - cam.x;
      const y = z.y - cam.y;
      ctx.save();
      if (!z.active) {
        ctx.strokeStyle = `rgba(255, 92, 124, ${0.4 + 0.3 * Math.sin(t * 0.3)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(x, y, z.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = 'rgba(255, 70, 110, 0.22)';
        ctx.strokeStyle = '#ff6b8b';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(x, y, z.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  if (S.sl && S.sl.marked > 0 && S.dead === 0) {
    const x = S.sl.x - cam.x;
    const y = S.sl.y - S.sl.h / 2 - cam.y;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 72, 102, ${0.65 + 0.3 * Math.sin(t * 0.35)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, 16 + Math.sin(t * 0.2) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawBossBar(ctx, S) {
  const { VW } = viewport;
  const boss = S.enemies.find(e => e.alive && e.activated && (
    e.kind === 'boss_exec' || e.kind === 'boss_colosse' || e.kind === 'boss_commandant' || e.kind === 'boss_gardien'
  ));
  if (!boss) return;
  const names = {
    boss_exec: "L'EXÉCUTEUR",
    boss_colosse: 'LE COLOSSE MICROBIEN',
    boss_commandant: 'LE COMMANDANT IMMUNITAIRE',
    boss_gardien: "LE GARDIEN DE L'ANOMALIE"
  };
  const bw = Math.min(180, VW - 80);
  const bx = (VW - bw) / 2;
  const by = 18;
  const q = Math.max(0, boss.hp / boss.max);

  ctx.save();
  ctx.fillStyle = 'rgba(18, 6, 16, 0.78)';
  rr(ctx, bx - 4, by - 12, bw + 8, 22, 6);
  ctx.fill();

  ctx.font = `700 8px ${FONT}`;
  ctx.fillStyle = '#ffe9f0';
  ctx.textAlign = 'center';
  ctx.fillText(`${names[boss.kind]} · P${boss.phase}`, VW / 2, by - 3);

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, bx, by, bw, 6, 3);
  ctx.fill();
  ctx.fillStyle = boss.phase === 3 ? '#ff4d79' : boss.phase === 2 ? '#ffc845' : '#5ef5a8';
  rr(ctx, bx, by, bw * q, 6, 3);
  ctx.fill();
  ctx.restore();
}
