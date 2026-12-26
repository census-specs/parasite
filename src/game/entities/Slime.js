import { AREA, GMAX, H0, PAL, RN } from '../../utils/constants.js';
import { clamp, spr } from '../rendering/DrawingUtils.js';
import { boxHits, groundDist } from '../world/WorldUtils.js';

export const SL = { top: '#9af6ff', mid: '#34dcf0', bot: '#13a8d8', line: '#0b6aa6' };
export const SLIME = { top: '#b4fbff', mid: '#40e8f3', bot: '#19b6de', line: '#0b6aa6', navy: '#12286a' };

export function skin(w) {
  Object.assign(SLIME, PAL[w]);
  Object.assign(SL, PAL[w]);
}

export function newSlime(x, y) {
  return {
    x, y, vx: 0, vy: 0, k: 0, w: H0, h: H0, onGround: false, coyote: 0, buf: 0, face: 1, down: false,
    inWater: false, sq: 0, sqv: 0, spawn: 0,
    area: AREA, inf: 0, gauge: GMAX, floating: false, stick: null, cool: 0,
    abs: 0, absCool: 0, charge: 0, dnT: 0, inv: 0, stun: 0, tox: 0, ride: null, ductCool: 0, slow: 0, held: 0
  };
}

export function newRig() {
  return {
    t: 0, sq: 0, sqv: 0, sh: 0, shv: 0, trail: 0, trailv: 0, round: 0, roundv: 0,
    ring: new Float32Array(RN), ringv: new Float32Array(RN), gulps: [], snout: 0, snoutv: 0,
    ch: 0, chv: 0, shk: 0, pvx: 0, pvy: 0, idle: 0, wig: 90, hold: '', holdT: 0, marks: [], zT: 0,
    e: {
      ox: 0, oxv: 0, oy: 0, oyv: 0, gx: 0, gxv: 0, gy: 0, gyv: 0,
      open: 1, openv: 0, happy: 0, happyv: 0, chev: 0, chevv: 0, brow: 0, browv: 0,
      size: 1, sizev: 0, pup: 1, pupv: 0, mo: 0.2, mov: 0, mw: 1, mwv: 0, mc: 0.6, mcv: 0,
      blink: 0, next: 80, lookT: 0, lx: 0, ly: 0
    }
  };
}

let R = newRig();

export function getRig() {
  return R;
}

export function resetRig(nextRig) {
  R = nextRig || newRig();
  return R;
}

/* [ouverture, joie(+^ / -‿), chevrons ><, sourcils(-colère/+inquiet), taille yeux, pupille, bouche ouverte, largeur, courbe] */
export const MOODS = {
  idle: [1, 0, 0, 0, 1, 1, 0.22, 1, 0.7],
  calm: [0.85, 0, 0, 0.2, 1, 1, 0.1, 1, 0.8],
  determined: [0.9, 0, 0, -0.45, 1, 0.95, 0.1, 1, 0.5],
  angry: [0.85, 0, 0, -0.95, 1, 0.8, 0.18, 1, -0.4],
  scared: [1, 0, 0, 0.7, 1.3, 0.55, 0.95, 1.1, 0],
  surprise: [1, 0, 0, 0.25, 1.15, 0.8, 0.55, 0.9, 0.1],
  joy: [0.6, 1, 0, 0, 1.05, 1, 0.85, 1.2, 1],
  happy: [0.6, 1, 0, 0, 1.05, 1, 0.6, 1.2, 1],
  squeeze: [0.3, 0, 1, 0, 1, 1, 0.05, 0.8, -0.4],
  hurt: [0.3, 0, 1, 0.3, 1, 1, 0.25, 0.9, -0.7],
  worry: [1, 0, 0, 0.85, 1.1, 0.9, 0.12, 1, -0.6],
  sleep: [0, -1, 0, 0.1, 1, 1, 0.3, 0.7, 0],
  inhale: [0.85, 0, 0, -0.35, 1.05, 1, 1, 1.45, 0.3],
  gulp: [0.06, 0, 0, 0.3, 1, 1, 0, 0.85, 0.5],
  yum: [0.5, 1, 0, 0, 1.05, 1, 0.55, 1.2, 1],
  strain: [0.15, 0, 1, -0.5, 1, 1, 0, 0.85, -0.7],
  effort: [0.5, 0, 0, -0.6, 1, 0.9, 0.3, 1, -0.2],
  cling: [0.9, 0, 0, -0.2, 1, 1, 0.1, 1, 0.4]
};

function holdMark(name, n) { R.hold = name; R.holdT = n; }
function mark(k) { R.marks.push({ k, t: 0 }); }
function ringAll(v) { for (let i = 0; i < RN; i++) R.ringv[i] += v; }

export function animEvent(type, a, _b, S) {
  switch (type) {
    case 'jump': R.sq = 0.32; R.sqv = -0.15; mark('lines'); holdMark('surprise', 14); break;
    case 'land':
      R.sq += Math.min(0.55, a * 0.06);
      for (let i = 0; i < RN; i++) if (Math.cos(i / RN * 6.2832) < 0) R.ringv[i] += a * 0.13;
      if (a > 6.5) { holdMark('hurt', 14); mark('lines'); }
      else if (a > 3) holdMark('happy', 10);
      break;
    case 'bounce': R.sq = 0.4; R.sqv = -0.22; holdMark('happy', 45); mark('lines'); break;
    case 'crumb': holdMark('happy', 32); ringAll(0.55); break;
    case 'stomp': holdMark('happy', 36); R.sqv -= 0.1; break;
    case 'inflate': R.sq = 0.28; R.sqv = -0.13; ringAll(1.0); break;
    case 'deflate': ringAll(-1.3); holdMark('worry', 36); break;
    case 'stick': R.sq = 0.38; holdMark('surprise', 9); break;
    case 'peel': R.sq = -0.3; holdMark('surprise', 9); break;
    case 'squeeze': for (let i = 0; i < RN; i++) R.ringv[i] += (Math.random() - 0.5) * 1.8; break;
    case 'splash': ringAll(0.5); holdMark('surprise', 10); break;
    case 'checkpoint': holdMark('happy', 55); break;
    case 'respawn': R = newRig(); R.sq = 0.5; R.sqv = -0.2; holdMark('happy', 34); break;
    case 'inhale': R.sh = -S.sl.face * 2.4; R.sqv -= 0.09; ringAll(0.5); break;
    case 'inhaleEnd': ringAll(-0.5); R.sqv += 0.05; break;
    case 'pulled': R.sqv -= 0.03; break;
    case 'resist': holdMark('worry', 34); mark('lines'); for (let i = 0; i < RN; i++) R.ringv[i] += (Math.random() - 0.5) * 2.4; break;
    case 'gulp': R.gulps.push({ t: 0, k: a, size: a >= 2 ? 1.5 : 1 }); break;
    case 'coil': R.sqv += 0.08; break;
    case 'uncoil': R.sqv -= 0.05; break;
    case 'spring': R.ch = 1; R.chv = -0.5; R.sq = -0.45; R.sqv = 0; ringAll(1.8); mark('lines'); holdMark('joy', 46); break;
    case 'hurt':
      R.sq = 0.45; R.sqv = -0.2; ringAll(1.4);
      for (let i = 0; i < RN; i++) R.ringv[i] += (Math.random() - 0.5) * 2;
      holdMark('hurt', 34); mark('lines');
      break;
    case 'heal': R.glow = 1; holdMark('joy', 40); ringAll(0.8); mark('yum'); break;
    case 'toxic': holdMark('worry', 30); ringAll(0.5); break;
    case 'ductOut': R = newRig(); R.sq = -0.4; R.sqv = 0.12; ringAll(1.6); holdMark('joy', 40); mark('lines'); break;
    case 'glued': R.sq = 0.3; ringAll(-0.9); holdMark('worry', 40); break;
    case 'spit': R = newRig(); R.sq = -0.35; ringAll(2); holdMark('hurt', 26); mark('lines'); break;
    case 'slam': ringAll(0.9); holdMark('surprise', 18); break;
    case 'crushMacro': holdMark('joy', 80); break;
    case 'win': holdMark('joy', 400); break;
  }
}

export function animStep(S, inp) {
  const sl = S.sl;
  const e = R.e;
  R.t++;
  if (S.dead > 0) return;
  const ax = sl.vx - R.pvx;
  const ay = sl.vy - R.pvy;
  R.pvx = sl.vx;
  R.pvy = sl.vy;
  const speed = Math.abs(sl.vx);
  const g = sl.onGround;
  const st = sl.stick;
  const moving = inp && (inp.left || inp.right || inp.jump || inp.down);
  if (g && !moving && speed < 0.05) R.idle++;
  else R.idle = 0;
  if (R.holdT > 0) R.holdT--;

  let tsq = 0.05 + 0.025 * Math.sin(R.t * 0.055);
  let rnd = 0;
  if (sl.floating) { tsq = -0.04 + 0.03 * Math.sin(R.t * 0.12); rnd = 1; }
  else if (st) tsq = 0.12 + 0.02 * Math.sin(R.t * 0.07);
  else if (sl.inWater) tsq = 0.02 + 0.04 * Math.sin(R.t * 0.09);
  else if (!g) {
    tsq = clamp(-Math.abs(sl.vy) * 0.03, -0.3, 0.08);
    if (sl.vy > 2) {
      const d = groundDist(sl);
      if (d < 14) tsq = 0.12 * (1 - d / 14);
    }
  } else {
    const k = Math.min(1, speed / 2);
    tsq += 0.045 * k * Math.sin(R.t * 0.42) - 0.03 * k;
    if (R.idle > 420) tsq += 0.1;
  }
  spr(R, 'sq', tsq, 0.17, 0.13);
  R.sq = clamp(R.sq, -0.42, 0.6);
  spr(R, 'round', rnd, 0.12, 0.3);
  spr(R, 'snout', sl.abs > 0 ? 1 : 0, 0.22, 0.2);
  const cT = sl.charge > 0 ? 0.3 + 0.7 * sl.charge : 0.3 * clamp(sl.dnT / 22, 0, 1);
  spr(R, 'ch', cT, 0.25, 0.22);
  R.ch = clamp(R.ch, -0.3, 1.25);
  R.shk = R.ch > 0.45 ? Math.sin(R.t * 2.3) * (R.ch - 0.45) * 1.7 : 0;

  let gulping = false;
  for (let gi = R.gulps.length - 1; gi >= 0; gi--) {
    const gp = R.gulps[gi];
    gp.t++;
    const q = clamp(gp.t / 24, 0, 1);
    const cl = 0.05 - 0.75 * q * q * (3 - 2 * q);
    for (let i = 0; i < RN; i++) {
      const aa = i / RN * 6.2832;
      const d = (Math.cos(aa) - cl) / 0.4;
      R.ringv[i] += 0.3 * gp.size * Math.exp(-d * d) * Math.abs(Math.sin(aa));
    }
    if (gp.t === 24) { R.sqv += 0.09 * gp.size; ringAll(0.5 * gp.size); }
    if (gp.t < 26) gulping = true;
    if (gp.t > 36) { R.gulps.splice(gi, 1); holdMark('yum', 48); mark('yum'); }
  }

  const tsh = (g || st ? -ax * 5 : -ax * 3) + sl.vx * (g ? 1.0 : 0.7) + R.snout * sl.face * 2.6;
  spr(R, 'sh', clamp(tsh, -6, 6), 0.13, 0.1);
  spr(R, 'trail', g ? -sl.vx * 0.9 : 0, 0.12, 0.14);

  for (let i = 0; i < RN; i++) {
    const l = R.ring[(i + RN - 1) % RN];
    const r = R.ring[(i + 1) % RN];
    const x = R.ring[i];
    const a = i / RN * 6.2832;
    R.ringv[i] += -0.08 * x + 0.12 * (l + r - 2 * x) - ax * Math.sin(a) * 0.35 + ay * Math.cos(a) * 0.3;
    if (sl.inWater) R.ringv[i] += 0.04 * Math.sin(R.t * 0.15 + a * 3);
    R.ringv[i] *= 0.9;
  }
  for (let i = 0; i < RN; i++) R.ring[i] = clamp(R.ring[i] + R.ringv[i], -4, 4);
  if (--R.wig <= 0) {
    R.sh += (Math.random() < 0.5 ? -1 : 1) * 1.6;
    R.sqv += 0.05;
    R.ringv[Math.floor(Math.random() * RN)] += 1.4;
    R.wig = 90 + Math.random() * 140;
  }

  let near = null;
  let nd = 90;
  for (const en of S.enemies) {
    if (en.alive) {
      const d = Math.hypot(en.x - sl.x, en.y - (sl.y - sl.h / 2));
      if (d < nd) { nd = d; near = en; }
    }
  }
  let mood = 'idle';
  if (gulping) mood = 'gulp';
  else if (sl.abs > 0) mood = 'inhale';
  else if (R.ch > 0.45) mood = 'strain';
  else if (R.ch > 0.2 && sl.dnT > 12) mood = 'effort';
  else if (R.holdT > 0) mood = R.hold;
  else if (st) mood = inp && inp.up ? 'effort' : 'cling';
  else if (Math.abs(sl.k) > 0.12 && !sl.inWater) mood = 'squeeze';
  else if (sl.floating) mood = 'joy';
  else if (!g && sl.vy > 5.5) mood = 'scared';
  else if (!g && sl.vy < -3) mood = 'surprise';
  else if (sl.tox > 10) mood = 'hurt';
  else if (near) mood = 'angry';
  else if (S.hp === 1) mood = 'worry';
  else if (sl.inWater) mood = 'calm';
  else if (R.idle > 480) mood = 'sleep';
  else if (speed > 1.6) mood = 'determined';
  const M = MOODS[mood];
  if (mood === 'sleep' && R.t % 70 === 0) mark('z');
  let blinkF = 1;
  if (e.blink > 0) { blinkF = Math.abs(e.blink - 3.5) / 3.5; e.blink--; }
  else if (--e.next <= 0 && M[1] === 0 && M[2] === 0 && M[0] > 0.6) {
    e.blink = 7;
    e.next = Math.random() < 0.2 ? 14 : 90 + Math.random() * 190;
  }
  spr(e, 'open', M[0] * blinkF, 0.3, 0.3);
  spr(e, 'happy', M[1], 0.22, 0.25);
  spr(e, 'chev', M[2], 0.25, 0.25);
  spr(e, 'brow', M[3], 0.2, 0.25);
  spr(e, 'size', M[4], 0.22, 0.2);
  spr(e, 'pup', M[5], 0.2, 0.25);
  spr(e, 'mo', M[6], 0.22, 0.25);
  spr(e, 'mw', M[7], 0.22, 0.25);
  spr(e, 'mc', M[8], 0.22, 0.25);

  let tx = 0;
  let ty = 0;
  if (near) {
    tx = clamp((near.x - sl.x) / 40, -1, 1);
    ty = clamp((near.y - (sl.y - 6)) / 40, -1, 1);
  } else {
    let cr = null;
    let cd = 80;
    for (const c of S.crumbs) {
      if (!c.got) {
        const d = Math.hypot(c.x - sl.x, c.y - (sl.y - sl.h / 2));
        if (d < cd) { cd = d; cr = c; }
      }
    }
    if (cr) {
      tx = clamp((cr.x - sl.x) / 30, -1, 1);
      ty = clamp((cr.y - (sl.y - sl.h / 2)) / 30, -1, 1);
    } else if (g && R.idle > 60) {
      if (--e.lookT <= 0) {
        e.lx = (Math.random() - 0.5) * 1.8;
        e.ly = (Math.random() - 0.6) * 1.2;
        e.lookT = 50 + Math.random() * 90;
      }
      tx = e.lx;
      ty = e.ly;
    } else {
      tx = sl.face * (0.5 + 0.4 * Math.min(1, speed / 2));
      ty = clamp(sl.vy * 0.08, -0.7, 0.7);
    }
  }
  spr(e, 'gx', tx, 0.25, 0.3);
  spr(e, 'gy', ty, 0.25, 0.3);
  spr(e, 'ox', clamp(-ax * 2.2, -2.5, 2.5) + R.sh * 0.1, 0.1, 0.1);
  spr(e, 'oy', clamp(-ay * 0.8, -2, 2), 0.1, 0.1);
  for (let i = R.marks.length - 1; i >= 0; i--) {
    if (++R.marks[i].t > 40) R.marks.splice(i, 1);
  }
}
