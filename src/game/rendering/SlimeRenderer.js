import { FONT, PAL, RN, WEAPONS } from '../../utils/constants.js';
import { getRig, SLIME } from '../entities/Slime.js';
import { clamp, lerp, mixHex, spow } from './DrawingUtils.js';
import { getDuctPalette } from './EnvironmentRenderer.js';

const armAnim = new WeakMap();

function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

function buildArmCurves(ctx, sx, sy, ang, len, baseW, tipR, rootOverlap = 0) {
  const fx = Math.cos(ang);
  const fy = Math.sin(ang);
  const nx = -fy;
  const ny = fx;

  const fl = baseW * 1.12;
  const tx = sx + fx * len;
  const ty = sy + fy * len;

  const u0x = sx + nx * fl;
  const u0y = sy + ny * fl;
  const d0x = sx - nx * fl;
  const d0y = sy - ny * fl;

  const ucpx = sx + fx * (len * 0.48) + nx * (baseW * 0.72);
  const ucpy = sy + fy * (len * 0.48) + ny * (baseW * 0.72);
  const dcpx = sx + fx * (len * 0.48) - nx * (baseW * 0.72);
  const dcpy = sy + fy * (len * 0.48) - ny * (baseW * 0.72);

  const utx = tx + nx * tipR;
  const uty = ty + ny * tipR;

  ctx.beginPath();
  if (rootOverlap > 0) {
    ctx.moveTo(sx - fx * rootOverlap + nx * (fl * 1.05), sy - fy * rootOverlap + ny * (fl * 1.05));
    ctx.lineTo(u0x, u0y);
  } else {
    ctx.moveTo(u0x, u0y);
  }
  ctx.quadraticCurveTo(ucpx, ucpy, utx, uty);
  ctx.arc(tx, ty, tipR, ang + Math.PI / 2, ang - Math.PI / 2, true);
  ctx.quadraticCurveTo(dcpx, dcpy, d0x, d0y);
  if (rootOverlap > 0) {
    ctx.lineTo(sx - fx * rootOverlap - nx * (fl * 1.05), sy - fy * rootOverlap - ny * (fl * 1.05));
    ctx.closePath();
  }
  return { fx, fy, nx, ny, tx, ty };
}

function drawOrganicArm(ctx, gr, spec, opts) {
  const { sx, sy, ang, len, baseW, tipR, seamless, shade, muzzle, wpnPal, kick, blend } = spec;
  const { isBack } = opts || {};

  // Remplissage continu fusionné dans le corps (masque la jointure d'épaule sans trait de coupure)
  const overlap = seamless ? 2.6 : 1.5;
  buildArmCurves(ctx, sx, sy, ang, len, baseW, tipR, overlap);
  ctx.fillStyle = gr;
  ctx.globalAlpha = isBack ? (0.97 - 0.05 * blend) : 0.99;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Légère ombre organique sous le bras (et assombrissement discret pour le bras arrière en visée)
  if (shade > 0) {
    ctx.save();
    buildArmCurves(ctx, sx, sy, ang, len, baseW, tipR, overlap);
    ctx.clip();
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    const nx = -fy;
    const ny = fx;
    if (isBack) {
      ctx.fillStyle = `rgba(12, 48, 108, ${0.06 + 0.16 * blend})`;
      ctx.fillRect(sx - 22, sy - 22, 44, 44);
    } else {
      ctx.strokeStyle = 'rgba(8, 65, 145, 0.24)';
      ctx.lineWidth = Math.max(1.4, tipR * 0.75);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx + nx * (baseW * 0.8), sy + ny * (baseW * 0.8));
      ctx.lineTo(sx + fx * len + nx * (tipR * 0.6), sy + fy * len + ny * (tipR * 0.6));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Contour BD externe ouvert (aucun trait ne traverse l'épaule)
  const tip = buildArmCurves(ctx, sx, sy, ang, len, baseW, tipR, 0);
  ctx.strokeStyle = SLIME.line;
  ctx.lineWidth = isBack ? 1.45 : 1.65;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Petit reflet brillant arrondi sur la main/avant-bras
  ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
  const hx = sx + tip.fx * (len * 0.68) - tip.nx * (tipR * 0.36);
  const hy = sy + tip.fy * (len * 0.68) - tip.ny * (tipR * 0.36);
  ctx.beginPath();
  ctx.ellipse(hx, hy, Math.max(0.8, tipR * 0.42), Math.max(0.55, tipR * 0.22), ang, 0, Math.PI * 2);
  ctx.fill();

  // Paume en coupe lumineuse et éclair de tir uniquement sur le bras avant en visée
  if (muzzle && blend > 0.2 && wpnPal) {
    const mx = tip.tx + tip.fx * (tipR * 0.58);
    const my = tip.ty + tip.fy * (tipR * 0.58);
    const mScale = clamp((blend - 0.15) / 0.85, 0, 1);

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);

    ctx.fillStyle = wpnPal.line;
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.3 * mScale, 2.35 * mScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = wpnPal.top;
    ctx.globalAlpha = 0.85 * mScale;
    ctx.beginPath();
    ctx.ellipse(0.35, 0, 0.85 * mScale, 1.55 * mScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (kick > 0.45) {
      const fr = kick * 1.45;
      ctx.fillStyle = wpnPal.mid;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(2.5, 0, fr * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(2.2, 0, fr * 0.82, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function getArmState(sl, st, rot, opts) {
  const wantsAim = !!(opts.forceArmAim || sl.aim || (sl.fireCd || 0) > 0);
  const targetBlend = wantsAim ? 1 : 0;

  let rawAim = sl.aim || sl.lastAim;
  if (sl.aim) sl.lastAim = sl.aim;
  if (!rawAim) rawAim = [sl.face || 1, 0];

  // Conversion du vecteur de visée dans le repère local si Slime est collé à un mur ou plafond
  let lax = rawAim[0];
  let lay = rawAim[1];
  if (st && rot) {
    const cr = Math.cos(-rot);
    const sr = Math.sin(-rot);
    const nx = lax * cr - lay * sr;
    const ny = lax * sr + lay * cr;
    lax = nx;
    lay = ny;
  }
  const targetAng = Math.atan2(lay, lax);

  let mem = armAnim.get(sl);
  if (!mem) {
    mem = { blend: targetBlend, ang: targetAng };
    armAnim.set(sl, mem);
  } else if (opts.forceArmAim) {
    mem.blend = 1;
    mem.ang = targetAng;
  } else {
    mem.blend = lerp(mem.blend, targetBlend, targetBlend ? 0.3 : 0.16);
    if (Math.abs(targetBlend - mem.blend) < 0.01) mem.blend = targetBlend;
    if (targetBlend && mem.blend < 0.12) mem.ang = targetAng;
    else mem.ang = lerpAngle(mem.ang, targetAng, wantsAim ? 0.36 : 0.18);
  }
  return { blend: mem.blend, ang: mem.ang, wantsAim };
}

export function sm(ctx, pts) {
  const n = pts.length;
  const md = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  ctx.beginPath();
  const m = md(pts[n - 1], pts[0]);
  ctx.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) {
    const q = md(pts[i], pts[(i + 1) % n]);
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]);
  }
  ctx.closePath();
}

export function drawInhale(ctx, sl, cam, t) {
  const m = { x: sl.x + sl.face * sl.w * 0.2 - cam.x, y: sl.y - sl.h * 0.55 - cam.y };
  const f = sl.face;
  const fade = Math.min(1, sl.abs / 8);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const p = ((t * 1.8 + i * 20) % 60) / 60;
    const r = 66 * (1 - p) + 8;
    ctx.strokeStyle = `rgba(225,253,255,${0.55 * p * (1 - p) * 4 * fade})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(m.x, m.y, r, f > 0 ? -0.75 : Math.PI - 0.75, f > 0 ? 0.75 : Math.PI + 0.75);
    ctx.stroke();
  }
}

export function drawMarks(ctx, x, y, _t) {
  const R = getRig();
  for (const m of R.marks) {
    const k = m.t / 40;
    const a = 1 - k;
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#fff';
    ctx.lineCap = 'round';
    if (m.k === 'lines') {
      ctx.lineWidth = 1.6;
      for (let i = -1; i <= 1; i++) {
        const an = -1.57 + i * 0.6;
        const r0 = 9 + k * 4;
        const r1 = r0 + 5;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(an) * r0, y + 6 + Math.sin(an) * r0);
        ctx.lineTo(x + Math.cos(an) * r1, y + 6 + Math.sin(an) * r1);
        ctx.stroke();
      }
    } else if (m.k === 'yum') {
      const sx = x + 11;
      const sy = y + 4 - k * 8;
      const s = 3 + (1 - k) * 1.5;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy - s);
      ctx.lineTo(sx, sy + s);
      ctx.moveTo(sx - s, sy);
      ctx.lineTo(sx + s, sy);
      ctx.stroke();
    } else if (m.k === 'z') {
      ctx.font = `700 ${7 + k * 5}px ${FONT}`;
      ctx.fillText('Z', x + 8 + k * 6, y - 2 - k * 16);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawFace(ctx, sl, px, base, w, h, rot) {
  const R = getRig();
  const e = R.e;
  const nv = SLIME.navy;
  const gl = {
    x: e.gx * Math.cos(rot) + e.gy * Math.sin(rot),
    y: -e.gx * Math.sin(rot) + e.gy * Math.cos(rot)
  };
  const fx = px + (sl.stick ? 0 : R.sh * 0.55 + sl.face * R.snout * 1.8) + e.ox;
  const ey = base - h * 0.56 + e.oy;
  const ex = Math.max(3.4, w * 0.22);
  const rx = clamp(w * 0.17, 3, 6.4) * e.size;
  const ryF = Math.min(rx * 1.25, h * 0.3 * e.size);
  const ry = Math.max(0.5, ryF * e.open);
  const ao = clamp(1 - Math.abs(e.happy) - e.chev, 0, 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const cx = fx + s * ex;
    if (ao > 0.02) {
      ctx.globalAlpha = ao;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = nv;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(cx, ey, rx, ry, 0, 0, 6.3);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, ey, rx, ry, 0, 0, 6.3);
      ctx.clip();
      const pxx = cx + gl.x * rx * 0.32;
      const pyy = ey + gl.y * ryF * 0.32 * Math.min(1, e.open + 0.2);
      ctx.fillStyle = nv;
      ctx.beginPath();
      ctx.ellipse(pxx, pyy, rx * 0.82 * e.pup, ryF * 0.9 * e.pup, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(pxx - rx * 0.28, pyy - ryF * 0.3, rx * 0.3, 0, 6.3);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pxx + rx * 0.3, pyy + ryF * 0.32, rx * 0.14, 0, 6.3);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = nv;
    ctx.lineWidth = 1.7;
    if (Math.abs(e.happy) > 0.02) {
      ctx.globalAlpha = Math.abs(e.happy);
      ctx.beginPath();
      if (e.happy > 0) {
        ctx.moveTo(cx - rx, ey + ryF * 0.35);
        ctx.quadraticCurveTo(cx, ey - ryF * 1.25, cx + rx, ey + ryF * 0.35);
      } else {
        ctx.moveTo(cx - rx, ey - ryF * 0.15);
        ctx.quadraticCurveTo(cx, ey + ryF * 1.0, cx + rx, ey - ryF * 0.15);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (e.chev > 0.02) {
      ctx.globalAlpha = e.chev;
      ctx.beginPath();
      ctx.moveTo(cx - s * rx * 0.85, ey - ryF * 0.85);
      ctx.lineTo(cx + s * rx * 0.7, ey);
      ctx.lineTo(cx - s * rx * 0.85, ey + ryF * 0.85);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (Math.abs(e.brow) > 0.08 && ao > 0.3) {
      const inn = cx - s * rx * 0.9;
      const out = cx + s * rx * 0.9;
      const by = ey - ry - 1.6 - ryF * 0.15;
      ctx.globalAlpha = ao;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(inn, by - e.brow * ryF * 0.75);
      ctx.lineTo(out, by + e.brow * ryF * 0.45);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  const mx = fx + gl.x * 1.1;
  const my = Math.min(ey + ryF + 2.6, base - 2.4);
  const mwid = Math.max(2.2, w * 0.1) * e.mw * (1 + 0.5 * e.mo);
  const mh = 0.8 + 3.2 * e.mo;
  ctx.strokeStyle = nv;
  ctx.lineWidth = 1.3;
  if (e.mo < 0.13) {
    ctx.beginPath();
    ctx.moveTo(mx - mwid, my);
    ctx.quadraticCurveTo(mx, my + e.mc * mwid * 0.9, mx + mwid, my);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(mx - mwid, my);
    ctx.quadraticCurveTo(mx, my + e.mc * mwid * 0.6 - 0.3, mx + mwid, my);
    ctx.quadraticCurveTo(mx, my + mh * 2.1, mx - mwid, my);
    ctx.closePath();
    ctx.fillStyle = '#e8365f';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#ff8fa8';
    ctx.beginPath();
    ctx.ellipse(mx, my + mh * 1.5, mwid * 0.55, mh * 0.5, 0, 0, 6.3);
    ctx.fill();
    ctx.restore();
  }
}

export function drawSlime(ctx, S, cam, t, opts = {}) {
  const R = getRig();
  const sl = S.sl;
  if (S.dead > 0) return;
  const vis = sl.vis || (sl.vis = { w: sl.w, h: sl.h });
  vis.w += (sl.w - vis.w) * 0.3;
  vis.h += (sl.h - vis.h) * 0.3;
  let px = sl.x - cam.x;
  let base = sl.y - cam.y;
  const sp0 = sl.spawn;
  const ease = sp0 >= 1 ? 1 : 1 - Math.pow(1 - sp0, 3) * Math.cos(sp0 * 9) * 0.9;
  const es = Math.max(0.05, ease);
  const sx = 1 + R.sq;
  const sy = 1 / (1 + R.sq * 0.9);
  const pal = sl.inf || 0;
  const st = sl.stick;
  let w = vis.w * sx * es * (1 + 0.2 * R.ch);
  let h = vis.h * sy * es * (1 - 0.42 * R.ch);
  let rot = 0;
  if (sl.abs > 0 && !st) drawInhale(ctx, sl, cam, t);
  px += R.shk;
  if (st) {
    ctx.save();
    if (st === 'U') {
      ctx.translate(px, base - sl.h);
      rot = Math.PI;
    } else {
      const tw = w;
      w = h;
      h = tw;
      ctx.translate(px + (st === 'L' ? -sl.w / 2 : sl.w / 2), base - sl.h / 2);
      rot = st === 'L' ? Math.PI / 2 : -Math.PI / 2;
    }
    ctx.rotate(rot);
    px = 0;
    base = 0;
  }
  const lean = st ? 0 : R.sh;
  const trail = st ? 0 : R.trail;
  if (sl.onGround && !st) {
    ctx.fillStyle = 'rgba(30,10,70,.3)';
    ctx.beginPath();
    ctx.ellipse(px + trail * 0.3, base + 0.6, w * 0.6, 2.4, 0, 0, 6.3);
    ctx.fill();
  }
  if (sl.floating && !st) {
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(225,253,255,${0.6 - i * 0.17})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(px, base + 5 + i * 5 + Math.sin(t * 0.2 + i) * 1, w * (0.55 + i * 0.12), 1.8 + i * 0.5, 0, 0, 6.3);
      ctx.stroke();
    }
  }
  const cyc = base - h / 2;
  const pts = [];
  const sqz = clamp((Math.abs(sl.k) - 0.08) / 0.3, 0, 1) * (1 - R.round);
  const rd = R.round;
  const eT = lerp(0.92, 1, rd) - 0.3 * sqz;
  const eB = lerp(0.55, 1, rd) - 0.2 * sqz;
  const taper = (!st && !sl.onGround && !sl.floating) ? clamp(-R.sq * 1.6, 0, 0.4) : (sl.k > 0.1 ? 0.25 : 0);
  const flare = (sl.onGround || st ? 0.16 + Math.max(0, R.sq) * 0.35 : 0) * (1 - rd);
  for (let i = 0; i < RN; i++) {
    const a = i / RN * 6.2832;
    const s = Math.sin(a);
    const c = Math.cos(a);
    const e = c > 0 ? eT : eB;
    const m = 1 + 0.012 * Math.sin(t * 0.11 + a * 3);
    let dx = (w / 2) * spow(s, e) * m;
    let dy = (h / 2) * spow(c, e) * m;
    dx *= 1 + taper * c;
    if (!st && R.snout > 0.01) dx += sl.face * R.snout * 2.4 * Math.max(0, s * sl.face - 0.25) * (c > -0.5 ? 1 : 0.3);
    if (c < 0) {
      const f = Math.max(0, (-c - 0.25) / 0.75);
      dx *= 1 + flare * f;
      dx += trail * Math.pow(-c, 1.3);
    }
    const rrVal = R.ring[i];
    dx += s * rrVal;
    dy += c * rrVal;
    pts.push([px + dx + lean * Math.pow(clamp((dy + h / 2) / h, 0, 1.2), 1.3), cyc - dy]);
  }
  const gr = ctx.createLinearGradient(0, base - h, 0, base);
  gr.addColorStop(0, mixHex(SLIME.top, '#f4ffff', pal));
  gr.addColorStop(0.5, mixHex(SLIME.mid, '#c9f7fb', pal));
  gr.addColorStop(1, mixHex(SLIME.bot, '#8fdcf0', pal));

  // Calcul des petites mains arrondies intégrées (discrètes au repos, tendues en visée/tir)
  const wpnKey = S.wpn || 'plasma';
  const wpnDef = WEAPONS[wpnKey] || WEAPONS.plasma;
  const wpnPal = PAL[wpnKey] || PAL.plasma;
  const armSt = getArmState(sl, st, rot, opts);
  const b = armSt.blend;
  const aimAng = armSt.ang;
  const aimDx = Math.cos(aimAng);
  const aimDir = aimDx >= -0.05 ? 1 : -1;
  const kick = armSt.wantsAim ? Math.max(0, (sl.fireCd || 0) / wpnDef.rate - 0.45) * 3.8 : 0;
  const speedSwing = sl.onGround && !st ? Math.sin(t * 0.36) * clamp(Math.abs(sl.vx || 0) * 0.14, 0, 0.28) : 0;
  const idleBreathe = Math.sin(t * 0.085) * 0.08;

  // Position d'épaule/main pour chaque bras selon le côté visé
  const showArms = !sl.ride && !sl.held && es > 0.25 && sl.abs === 0;
  let frontArm = null;
  let backArm = null;

  if (showArms) {
    // Bras droit & gauche au repos : tout petits bourgeons ronds blottis contre les flancs
    const restAngF = aimDir > 0 ? 0.92 + idleBreathe - speedSwing : Math.PI - 0.92 - idleBreathe + speedSwing;
    const restAngB = aimDir > 0 ? Math.PI - 0.92 - idleBreathe + speedSwing : 0.92 + idleBreathe - speedSwing;

    // Épaules attachées solidement dans le flanc de Slime
    const fRestX = px + aimDir * (w * 0.41) + lean * 0.32;
    const fRestY = cyc + h * 0.12;
    const bRestX = px - aimDir * (w * 0.41) + lean * 0.32;
    const bRestY = cyc + h * 0.12;

    // Épaules et angles tendus vers la cible en mode visée/tir
    const fAimX = px + aimDir * (w * 0.34) + lean * 0.42;
    const fAimY = cyc + h * 0.06;
    const bAimX = px + aimDir * (w * 0.22) + lean * 0.38;
    const bAimY = cyc + h * 0.02;

    const supportAng = aimAng + (aimDir > 0 ? -0.14 : 0.14);

    backArm = {
      sx: lerp(bRestX, bAimX, b),
      sy: lerp(bRestY, bAimY, b),
      ang: lerpAngle(restAngB, supportAng, b),
      len: lerp(2.7, Math.max(3.6, 5.8 - kick * 0.45), b) * es,
      baseW: lerp(3.2, 3.8, b) * es,
      tipR: lerp(2.45, 2.95, b) * es,
      seamless: false,
      shade: 1,
      muzzle: false,
      wpnPal,
      kick,
      blend: b
    };

    frontArm = {
      sx: lerp(fRestX, fAimX, b),
      sy: lerp(fRestY, fAimY, b),
      ang: lerpAngle(restAngF, aimAng, b),
      len: lerp(2.9, Math.max(4.4, 7.6 - kick), b) * es,
      baseW: lerp(3.3, 4.15, b) * es,
      tipR: lerp(2.55, 3.45 + (kick > 0.4 ? 0.35 : 0), b) * es,
      seamless: true,
      shade: 1,
      muzzle: true,
      wpnPal,
      kick,
      blend: b
    };
  }

  // Bras arrière dessiné derrière la silhouette du corps
  if (backArm) drawOrganicArm(ctx, gr, backArm, { isBack: true });

  sm(ctx, pts);
  ctx.fillStyle = gr;
  ctx.globalAlpha = 0.97 - 0.12 * pal;
  ctx.fill();
  ctx.globalAlpha = 1;
  for (const gp of R.gulps) {
    const q = clamp(gp.t / 24, 0, 1);
    const cl = 0.05 - 0.75 * q * q * (3 - 2 * q);
    const rrVal = (2.6 + 1.6 * Math.sin(Math.min(1, gp.t / 24) * 3.1)) * gp.size * (1 - clamp((gp.t - 26) / 10, 0, 1));
    const lx = px + lean * 0.3 + (st ? 0 : sl.face * 1.2);
    const ly = cyc - cl * h * 0.5;
    ctx.fillStyle = ['', 'rgba(242,184,75,.95)', 'rgba(150,90,235,.92)', 'rgba(255,159,28,.97)', 'rgba(62,207,116,.97)'][gp.k];
    ctx.strokeStyle = 'rgba(60,40,40,.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(lx, ly, Math.max(0.1, rrVal), Math.max(0.1, rrVal * (1 + 0.35 * Math.sin(gp.t * 0.5))), 0, 0, 6.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath();
    ctx.arc(lx - rrVal * 0.3, ly - rrVal * 0.3, Math.max(0.1, rrVal * 0.28), 0, 6.3);
    ctx.fill();
  }
  ctx.save();
  sm(ctx, pts);
  ctx.clip();
  ctx.strokeStyle = 'rgba(215,255,255,.4)';
  ctx.lineWidth = 7;
  sm(ctx, pts);
  ctx.stroke();
  ctx.fillStyle = 'rgba(8,70,150,.22)';
  ctx.beginPath();
  ctx.ellipse(px + lean * 0.3, base + h * 0.05, w * 0.6, h * 0.3, 0, 0, 6.3);
  ctx.fill();
  ctx.restore();
  sm(ctx, pts);
  ctx.lineWidth = 1.7;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = SLIME.line;
  ctx.stroke();

  const hx = px - w * 0.2 + lean * 0.55;
  const hy = base - h * 0.74;
  ctx.strokeStyle = 'rgba(255,255,255,.75)';
  ctx.lineWidth = Math.max(1.4, w * 0.07);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(hx, hy + h * 0.1, w * 0.3, h * 0.24, 0, 3.5, 4.55);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath();
  ctx.ellipse(px + w * 0.28 + lean * 0.3, base - h * 0.28, Math.max(1, w * 0.05), Math.max(0.8, h * 0.035), -0.6, 0, 6.3);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px + w * 0.33 + lean * 0.3, base - h * 0.4, Math.max(0.7, w * 0.02), 0, 6.3);
  ctx.fill();
  if (R.ch > 0.9) {
    ctx.strokeStyle = `rgba(255,255,255,${0.45 + 0.4 * Math.sin(t * 0.5)})`;
    ctx.lineWidth = 1.2;
    sm(ctx, pts);
    ctx.stroke();
  }
  if (!st && R.ch > 0.3) {
    const kk = (R.ch - 0.3) * 6;
    const ys = cyc - 2;
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const x0 = px + s * (w / 2 + 5 + Math.sin(t * 0.4) * 1.2);
      ctx.beginPath();
      ctx.moveTo(x0 + s * 3.5, ys - kk * 0.7);
      ctx.lineTo(x0, ys);
      ctx.lineTo(x0 + s * 3.5, ys + kk * 0.7);
      ctx.stroke();
    }
  }
  if (!st && sl.vy < -8) {
    ctx.strokeStyle = 'rgba(235,255,255,.55)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const l = 8 + (-sl.vy - 8) * 3 + ((t + i * 5) % 7);
      ctx.beginPath();
      ctx.moveTo(px + i * w * 0.28, base + 3);
      ctx.lineTo(px + i * w * 0.28, base + 3 + l);
      ctx.stroke();
    }
  }
  if (sl.tox > 0) {
    sm(ctx, pts);
    ctx.fillStyle = `rgba(150,200,20,${Math.min(0.6, 0.2 + sl.tox / 120)})`;
    ctx.fill();
  }
  if (R.glow > 0.03) {
    R.glow *= 0.96;
    sm(ctx, pts);
    ctx.fillStyle = `rgba(150,255,180,${R.glow * 0.45})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(190,255,200,${R.glow})`;
    ctx.lineWidth = 1 + R.glow * 3;
    sm(ctx, pts);
    ctx.stroke();
    ctx.strokeStyle = `rgba(235,255,230,${R.glow})`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const x = px + (i - 1.5) * w * 0.42;
      const y = base - h * 0.5 - (1 - R.glow) * 30 - (i % 2) * 8;
      ctx.beginPath();
      ctx.moveTo(x - 2.5, y);
      ctx.lineTo(x + 2.5, y);
      ctx.moveTo(x, y - 2.5);
      ctx.lineTo(x, y + 2.5);
      ctx.stroke();
    }
  }
  // Bras avant fusionné sans couture sur la silhouette avant le visage (ne couvre jamais les yeux)
  if (frontArm) drawOrganicArm(ctx, gr, frontArm, { isBack: false });
  drawFace(ctx, sl, px, base, w, h, rot);
  for (let k = 0; k < 3; k++) {
    const an = t * 0.02 * (1 + k * 0.3) + k * 2.1;
    const r = w * 0.62 + 4 + Math.sin(t * 0.05 + k) * 2;
    const bx = px + Math.cos(an) * r;
    const by = cyc - Math.sin(an) * r * 0.9 - 2;
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.strokeStyle = 'rgba(190,250,255,.85)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(bx, by, 1.1 + k * 0.5, 0, 6.3);
    ctx.fill();
    ctx.stroke();
  }
  if (st) ctx.restore();
  else drawMarks(ctx, px, base - h, t);
}

export function drawRider(ctx, S, cam, t) {
  const sl = S.sl;
  const r = sl.ride;
  if (!r || !r.pts || r.pts.length < 2) return;

  const pal = getDuctPalette(r.d && r.d.kind);
  const a = r.pts[Math.min(r.i, r.pts.length - 1)];
  const b = r.pts[Math.min(r.i + 1, r.pts.length - 1)];
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const throb = Math.sin(t * 0.48) * 0.7;
  const rx = 25.5;       // longueur totale de la distension musculaire le long du tuyau
  const baseH = 10.2;    // demi-épaisseur raccordée exactement à la gaine (~10.25px)
  const peakH = 16.0 + throb; // demi-épaisseur au sommet du gonflement

  ctx.save();
  ctx.translate(sl.x - cam.x, sl.y - 8 - cam.y);
  ctx.rotate(an);

  // Silhouette en cloche tendue qui prolonge naturellement la paroi musculaire
  const traceBulge = (hBase, hPeak, len = rx) => {
    ctx.beginPath();
    ctx.moveTo(-len, -hBase);
    ctx.bezierCurveTo(-len * 0.48, -hBase, -len * 0.34, -hPeak, 0, -hPeak);
    ctx.bezierCurveTo(len * 0.34, -hPeak, len * 0.48, -hBase, len, -hBase);
    ctx.lineTo(len, hBase);
    ctx.bezierCurveTo(len * 0.48, hBase, len * 0.34, hPeak, 0, hPeak);
    ctx.bezierCurveTo(-len * 0.34, hPeak, -len * 0.48, hBase, -len, hBase);
    ctx.closePath();
  };

  // 1. Remplissage externe de chair sombre (fusion sans coupure aux extrémités)
  traceBulge(baseH + 1.9, peakH + 2.1, rx + 2);
  ctx.fillStyle = pal.outer;
  ctx.fill();

  // 2. Contour BD uniquement sur les flancs bombés (aligné sur le contour externe de la gaine)
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-rx, -baseH - 1.0);
  ctx.bezierCurveTo(-rx * 0.48, -baseH - 1.0, -rx * 0.34, -peakH - 1.2, 0, -peakH - 1.2);
  ctx.bezierCurveTo(rx * 0.34, -peakH - 1.2, rx * 0.48, -baseH - 1.0, rx, -baseH - 1.0);
  ctx.moveTo(-rx, baseH + 1.0);
  ctx.bezierCurveTo(-rx * 0.48, baseH + 1.0, -rx * 0.34, peakH + 1.2, 0, peakH + 1.2);
  ctx.bezierCurveTo(rx * 0.34, peakH + 1.2, rx * 0.48, baseH + 1.0, rx, baseH + 1.0);
  ctx.stroke();

  // 3. Masse musculaire interne gonflée
  traceBulge(baseH - 2.0, peakH - 0.9, rx);
  ctx.fillStyle = pal.mid;
  ctx.fill();

  // 4. Ombre inférieure & crête supérieure tendue (volume 3D BD Cartoon)
  ctx.save();
  traceBulge(baseH - 0.5, peakH - 0.5, rx);
  ctx.clip();

  ctx.fillStyle = pal.deep;
  ctx.globalAlpha = 0.36;
  ctx.beginPath();
  ctx.ellipse(0, peakH * 0.62, rx * 0.82, peakH * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  const ridgeGrad = ctx.createRadialGradient(-2, -peakH * 0.35, 2, 0, -peakH * 0.2, rx * 0.72);
  ridgeGrad.addColorStop(0, pal.lipHi);
  ridgeGrad.addColorStop(0.55, pal.ridge);
  ridgeGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ridgeGrad;
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.ellipse(0, -peakH * 0.32, rx * 0.74, peakH * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // 5. Fibres longitudinales écartées par la tension du passage
  for (const frac of [-0.62, -0.26, 0.22, 0.58]) {
    const yb = frac * baseH;
    const yp = frac * (peakH - 1.2);
    ctx.strokeStyle = frac < 0 ? pal.fiber : pal.crease;
    ctx.lineWidth = frac < 0 ? 1.2 : 1.05;
    ctx.beginPath();
    ctx.moveTo(-rx, yb);
    ctx.bezierCurveTo(-rx * 0.45, yb, -rx * 0.3, yp, 0, yp);
    ctx.bezierCurveTo(rx * 0.3, yp, rx * 0.45, yb, rx, yb);
    ctx.stroke();
  }

  // 6. Anneaux musculaires écartés et resserrés aux extrémités du gonflement
  for (const [ox, curve, width] of [
    [-14.5, -2.5, 1.5],
    [-8.2, -3.2, 1.35],
    [0, 0, 1.15],
    [8.2, 3.2, 1.35],
    [14.5, 2.5, 1.5]
  ]) {
    const u = Math.max(0, 1 - Math.abs(ox) / rx);
    const hy = baseH + (peakH - baseH) * u * u;
    ctx.strokeStyle = pal.crease;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(ox, -hy);
    ctx.quadraticCurveTo(ox + curve, 0, ox, hy);
    ctx.stroke();
  }

  // 7. Reflet humide sur le dôme de chair tendue
  ctx.strokeStyle = pal.sheen;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(0, -peakH * 0.34, rx * 0.42, peakH * 0.42, 0, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

export function drawCannon() {
  // Conservé pour compatibilité : le tir est désormais animé par les mains intégrées de Slime.
}
