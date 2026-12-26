import { COLS, FONT, GX, PAL, ROWS, SOLID, TS } from '../../utils/constants.js';
import { invalidateLevelCache, viewport } from '../engine/Camera.js';
import { THEME } from '../world/LevelData.js';
import { isDenseTile, isPassableMembraneTile } from '../world/SurfaceClassification.js';
import { getPools, isS, tileAt } from '../world/Tiles.js';
import { clamp, hash, lerp, mod, rr } from './DrawingUtils.js';
import { drawBullet } from './EffectsRenderer.js';
import {
  drawElasticPlatform,
  drawGroundPlatform,
  drawMucosaSurfaceStrip,
  drawSuspendedPlatform,
  hasPlatformSprite,
  onPlatformAssetsReady
} from './PlatformLibrary.js';
import {
  drawCeilingFleshStrip,
  drawDenseFleshBlock,
  drawPassableMembrane,
  drawWallFleshStrip,
  fillFleshInterior,
  onTissueAssetsReady
} from './TissueLibrary.js';

onPlatformAssetsReady(invalidateLevelCache);
onTissueAssetsReady(invalidateLevelCache);

function radiiFor(tx, ty, grow) {
  const n = isS(tx, ty - 1);
  const s = isS(tx, ty + 1);
  const w = isS(tx - 1, ty);
  const e = isS(tx + 1, ty);
  const R = 6 + grow;
  return [(!n && !w) ? R : 0, (!n && !e) ? R : 0, (!s && !e) ? R : 0, (!s && !w) ? R : 0];
}

function blobPath(c, cx, cy, rx, ry, tx, ty, k) {
  const n = 9;
  const P = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.2832;
    const r = 1 + (hash(tx, ty, k + i) - 0.5) * 0.16;
    P.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  c.beginPath();
  const m = mid(P[n - 1], P[0]);
  c.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) {
    const q = mid(P[i], P[(i + 1) % n]);
    c.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]);
  }
  c.closePath();
}

function cellFill(c, cx, cy, d) {
  const g = c.createRadialGradient(cx - 2.5, cy - 3, 1, cx, cy, 10);
  g.addColorStop(0, d.cyto[0]);
  g.addColorStop(1, d.cyto[1]);
  return g;
}

export function cils(c, col, x, y, ax, ay, tx, ty, flip) {
  c.strokeStyle = col;
  c.lineWidth = 1.1;
  c.lineCap = 'round';
  c.globalAlpha = 0.75;
  const nx = ay;
  const ny = ax;
  const dir = flip ? 1 : -1;
  for (let i = 0; i < 4; i++) {
    const o = 2 + i * 4 + hash(tx, ty, i) * 1.2;
    const ln = 1.6 + hash(tx, ty, i + 7) * 1.3;
    const bx = x + ax * o;
    const by = y + ay * o;
    c.beginPath();
    c.moveTo(bx, by);
    c.lineTo(bx + nx * dir * ln, by + ny * dir * ln);
    c.stroke();
  }
  c.globalAlpha = 1;
}

export function drawCell(c, ch, d, tx, ty, x, y) {
  const cx = x + TS / 2;
  const cy = y + TS / 2;
  if (d.style === 'epi') {
    // Tissu biologique continu BD Cartoon 2D (sans noyaux ni motifs circulaires répétitifs)
    rr(c, x - 0.4, y - 0.4, TS + 0.8, TS + 0.8, radiiFor(tx, ty, 0));
    c.fillStyle = cellFill(c, cx, cy, d);
    c.fill();

    // Encrage expressif uniquement sur les faces exposées vers l'extérieur
    c.strokeStyle = '#2d0718';
    c.lineWidth = 1.4;
    c.lineCap = 'round';
    if (!isS(tx, ty - 1)) {
      c.beginPath();
      c.moveTo(x - 0.3, y);
      c.lineTo(x + TS + 0.3, y);
      c.stroke();
    }
    if (!isS(tx, ty + 1)) {
      c.beginPath();
      c.moveTo(x - 0.3, y + TS);
      c.lineTo(x + TS + 0.3, y + TS);
      c.stroke();
    }
    if (!isS(tx - 1, ty)) {
      c.beginPath();
      c.moveTo(x, y - 0.3);
      c.lineTo(x, y + TS + 0.3);
      c.stroke();
    }
    if (!isS(tx + 1, ty)) {
      c.beginPath();
      c.moveTo(x + TS, y - 0.3);
      c.lineTo(x + TS, y + TS + 0.3);
      c.stroke();
    }

    // Stries organiques dessinées à la main
    c.strokeStyle = 'rgba(60, 8, 30, 0.25)';
    c.lineWidth = 1;
    const off = (hash(tx, ty, 11) - 0.5) * 4.5;
    c.beginPath();
    c.moveTo(cx - 5.2, cy + off);
    c.quadraticCurveTo(cx, cy + off - 2, cx + 5.2, cy + off + 0.8);
    c.stroke();

    if (!isS(tx, ty - 1)) {
      c.fillStyle = 'rgba(255, 255, 255, 0.22)';
      c.beginPath();
      c.ellipse(cx - 1.8, y + 3.2, 2.4, 1.1, -0.25, 0, 6.3);
      c.fill();
    }
  } else if (d.style === 'gras') {
    blobPath(c, cx, cy, d.rx, d.ry, tx, ty, 0);
    c.fillStyle = cellFill(c, cx, cy, d);
    c.fill();
    c.strokeStyle = d.mem;
    c.lineWidth = 1;
    c.stroke();
    c.fillStyle = 'rgba(255,250,228,.62)';
    c.beginPath();
    c.arc(cx - 0.8, cy + 0.4, 4.7, 0, 6.3);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath();
    c.arc(cx - 2.4, cy - 1.8, 1.2, 0, 6.3);
    c.fill();
    c.fillStyle = d.nuc;
    c.beginPath();
    c.ellipse(cx + 5.1, cy - 3, 1.7, 1.3, 0.6, 0, 6.3);
    c.fill();
  } else if (d.style === 'mineral') {
    rr(c, x - 0.3, y - 0.3, TS + 0.6, TS + 0.6, radiiFor(tx, ty, 0));
    c.fillStyle = cellFill(c, cx, cy, d);
    c.fill();
    c.strokeStyle = '#6b4d2b';
    c.lineWidth = 1.3;
    c.lineCap = 'round';
    if (!isS(tx, ty - 1)) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + TS, y);
      c.stroke();
    }
    if (!isS(tx, ty + 1)) {
      c.beginPath();
      c.moveTo(x, y + TS);
      c.lineTo(x + TS, y + TS);
      c.stroke();
    }
    if (!isS(tx - 1, ty)) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y + TS);
      c.stroke();
    }
    if (!isS(tx + 1, ty)) {
      c.beginPath();
      c.moveTo(x + TS, y);
      c.lineTo(x + TS, y + TS);
      c.stroke();
    }
    c.strokeStyle = 'rgba(180,145,98,.38)';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(cx - 3.5, cy + 4);
    c.lineTo(cx + 2.8, cy - 4.2);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath();
    c.ellipse(cx - 2.6, cy - 3.2, 2.1, 1.2, -0.5, 0, 6.3);
    c.fill();
  } else if (d.style === 'muscle') {
    for (let k = 0; k < 2; k++) {
      const fy = y + 0.8 + k * 7.6;
      rr(c, x - 0.3, fy, TS + 0.6, 6.8, 3.2);
      const g = c.createLinearGradient(0, fy, 0, fy + 6.8);
      g.addColorStop(0, d.cyto[0]);
      g.addColorStop(1, d.cyto[1]);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = d.mem;
      c.lineWidth = 0.9;
      c.stroke();
      c.strokeStyle = 'rgba(150,10,85,.28)';
      c.lineWidth = 0.9;
      for (let s = 2; s < TS; s += 3.2) {
        c.beginPath();
        c.moveTo(x + s, fy + 1.4);
        c.lineTo(x + s, fy + 5.4);
        c.stroke();
      }
      c.fillStyle = d.nuc;
      c.beginPath();
      c.ellipse(x + 3 + hash(tx, ty, 70 + k) * 10, fy + 3.4, 1.9, 1.1, 0, 0, 6.3);
      c.fill();
    }
    c.strokeStyle = '#fff';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.moveTo(x + 4, y + 11 - i * 4);
      c.lineTo(x + 8, y + 7 - i * 4);
      c.lineTo(x + 12, y + 11 - i * 4);
      c.stroke();
    }
  }
}

export function drawDanger(c, x, y, tx) {
  c.fillStyle = THEME.danger.corps;
  c.strokeStyle = '#1c0620';
  c.lineWidth = 1;
  c.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const bx = x + 1 + i * 5;
    const hh = 9 + hash(tx, i, 7) * 3;
    c.beginPath();
    c.moveTo(bx, y + TS);
    c.lineTo(bx + 2.6, y + TS - hh);
    c.lineTo(bx + 5.2, y + TS);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = THEME.danger.pointe;
    c.beginPath();
    c.arc(bx + 2.6, y + TS - hh + 1.6, 0.9, 0, 6.3);
    c.fill();
    c.fillStyle = THEME.danger.corps;
  }
  c.fillStyle = '#26092b';
  c.fillRect(x, y + TS - 3, TS, 3);
}

function useSuspendedSprite() {
  return hasPlatformSprite('suspendedShelf') && hasPlatformSprite('classicLeft') && hasPlatformSprite('classicMid') && hasPlatformSprite('classicRight');
}

function useElasticSprite() {
  return hasPlatformSprite('elasticCompact') && hasPlatformSprite('elasticWide');
}

function findCeilingDist(tx0, tx1, ty) {
  const midX = Math.floor((tx0 + tx1) * 0.5);
  for (let cy = ty - 1; cy >= 0; cy--) {
    if (isS(midX, cy)) return (ty - 1 - cy) * TS;
  }
  return 999;
}

function solidDepthAt(tx, ty) {
  let d = 0;
  while (ty + d < ROWS && (isS(tx, ty + d) || tileAt(tx, ty + d) === 'J')) d++;
  return d;
}

export function makeLevelCache(cs) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(COLS * TS * cs);
  cv.height = Math.ceil(ROWS * TS * cs);
  const c = cv.getContext('2d');
  c.setTransform(cs, 0, 0, cs, 0, 0);

  const spriteF = useSuspendedSprite();
  const spriteJ = useElasticSprite();
  const hasGroundSprites = hasPlatformSprite('classicMid');
  const drawnCoords = new Set();

  // 1. Grande plateforme horizontale principale (rangée 22..27) et massifs linguaux ('l')
  if (hasGroundSprites) {
    // A. Massifs linguaux surélevés ('l' au-dessus de la rangée 22, ex: butte 72..76)
    for (let ty = 4; ty < 22; ty++) {
      let tx = 0;
      while (tx < COLS) {
        if (tileAt(tx, ty) === 'l' && !isS(tx, ty - 1) && !drawnCoords.has(`${tx},${ty}`)) {
          let tx1 = tx;
          while (tx1 + 1 < COLS && tileAt(tx1 + 1, ty) === 'l' && !isS(tx1 + 1, ty - 1)) tx1++;
          let botY = ty;
          while (botY + 1 < 22 && tileAt(tx, botY + 1) === 'l') botY++;
          const runW = (tx1 - tx + 1) * TS;
          const runH = (botY - ty + 1) * TS;
          const gx = tx * TS;
          const gy = ty * TS;
          const hasLeftCap = !isS(tx - 1, ty);
          const hasRightCap = !isS(tx1 + 1, ty);

          c.save();
          c.beginPath();
          c.rect(gx - 2, gy - 2, runW + 4, runH + 4);
          c.clip();
          drawGroundPlatform(c, gx, gy, runW, Math.max(runH, 64), { hasLeftCap, hasRightCap });
          c.restore();
          drawMucosaSurfaceStrip(c, gx, gy, runW, 'tongue');

          for (let ix = tx; ix <= tx1; ix++) {
            for (let iy = ty; iy <= botY; iy++) {
              if (tileAt(ix, iy) === 'l') drawnCoords.add(`${ix},${iy}`);
            }
          }
          tx = tx1 + 1;
        } else {
          tx++;
        }
      }
    }

    // B. Grande plateforme horizontale principale (ty = 22..27), en respectant les galeries souterraines et fosses
    let tx = 0;
    while (tx < COLS) {
      const ch = tileAt(tx, 22);
      if (ch === 'l' || ch === 'J') {
        let tx1 = tx;
        while (tx1 + 1 < COLS && (tileAt(tx1 + 1, 22) === 'l' || tileAt(tx1 + 1, 22) === 'J')) {
          tx1++;
        }

        const gx = tx * TS;
        const gy = 22 * TS;
        const gw = (tx1 - tx + 1) * TS;
        let maxDepth = 0;
        for (let ix = tx; ix <= tx1; ix++) {
          maxDepth = Math.max(maxDepth, solidDepthAt(ix, 22));
        }
        const gh = maxDepth * TS;
        const hasLeftCap = tx > 0 && !isS(tx - 1, 22);
        const hasRightCap = tx1 < COLS - 1 && !isS(tx1 + 1, 22);

        // Clipping exact sur les tuiles solides contiguës du bloc pour ne jamais recouvrir les galeries/fosses
        c.save();
        c.beginPath();
        for (let ix = tx; ix <= tx1; ix++) {
          const dCol = solidDepthAt(ix, 22);
          if (dCol <= 0) continue;
          const rx = ix * TS - (ix === tx && hasLeftCap ? 2 : 0);
          const rw = TS + (ix === tx && hasLeftCap ? 2 : 0) + (ix === tx1 && hasRightCap ? 2 : 0);
          const rh = dCol * TS + 2;
          c.rect(rx, gy - 2, rw, rh);
        }
        c.clip();

        drawGroundPlatform(c, gx, gy, gw, gh, { hasLeftCap, hasRightCap });

        // Encrage propre du plafond des galeries souterraines (ex: tx=27..31 et tx=117..126)
        c.strokeStyle = '#2d0718';
        c.lineWidth = 1.6;
        for (let ix = tx; ix <= tx1; ix++) {
          const dCol = solidDepthAt(ix, 22);
          const botTy = 22 + dCol - 1;
          if (botTy < ROWS - 1 && tileAt(ix, botTy + 1) === '.') {
            c.beginPath();
            c.moveTo(ix * TS, (botTy + 1) * TS - 0.8);
            c.lineTo((ix + 1) * TS, (botTy + 1) * TS - 0.8);
            c.stroke();
          }
        }
        c.restore();

        // Bandeau organique de surface sur les segments marchables exposés ('l' sans tuile solide ni 'J' au-dessus)
        let sx = tx;
        while (sx <= tx1) {
          if (tileAt(sx, 22) === 'l' && !isS(sx, 21)) {
            let sx1 = sx;
            while (sx1 + 1 <= tx1 && tileAt(sx1 + 1, 22) === 'l' && !isS(sx1 + 1, 21)) sx1++;
            drawMucosaSurfaceStrip(c, sx * TS, gy, (sx1 - sx + 1) * TS, 'tongue');
            sx = sx1 + 1;
          } else {
            sx++;
          }
        }

        // Marque toutes les tuiles solides couvertes par ce massif pour éviter le rendu circulaire résiduel
        for (let ix = tx; ix <= tx1; ix++) {
          const dCol = solidDepthAt(ix, 22);
          for (let d = 0; d < dCol; d++) {
            const iy = 22 + d;
            if (tileAt(ix, iy) !== 'J') {
              drawnCoords.add(`${ix},${iy}`);
            }
          }
        }

        tx = tx1 + 1;
      } else {
        tx++;
      }
    }
  }

  // 2. Chair principale continue : palais ('p'), gencives et parois verticales ('g')
  {
    const fleshCoords = [];
    for (let ty = 0; ty < ROWS; ty++) {
      for (let tx = 0; tx < COLS; tx++) {
        const ch = tileAt(tx, ty);
        if ((ch === 'p' || ch === 'g') && !drawnCoords.has(`${tx},${ty}`)) {
          fleshCoords.push([tx, ty]);
          drawnCoords.add(`${tx},${ty}`);
        }
      }
    }
    if (fleshCoords.length > 0) {
      c.save();
      c.beginPath();
      for (const [tx, ty] of fleshCoords) {
        const rx = tx * TS - 0.5;
        const ry = ty * TS - 0.5;
        const r = radiiFor(tx, ty, 0);
        // Tracé direct dans le path combiné pour un remplissage continu sans coutures 16x16
        const x0 = rx, y0 = ry, w0 = TS + 1, h0 = TS + 1;
        c.moveTo(x0 + r[0], y0);
        c.lineTo(x0 + w0 - r[1], y0);
        if (r[1]) c.quadraticCurveTo(x0 + w0, y0, x0 + w0, y0 + r[1]);
        c.lineTo(x0 + w0, y0 + h0 - r[2]);
        if (r[2]) c.quadraticCurveTo(x0 + w0, y0 + h0, x0 + w0 - r[2], y0 + h0);
        c.lineTo(x0 + r[3], y0 + h0);
        if (r[3]) c.quadraticCurveTo(x0, y0 + h0, x0, y0 + h0 - r[3]);
        c.lineTo(x0, y0 + r[0]);
        if (r[0]) c.quadraticCurveTo(x0, y0, x0 + r[0], y0);
        c.closePath();
      }
      c.clip();
      fillFleshInterior(c, 0, 0, COLS * TS, ROWS * TS, 0.28);

      // Profondeur anatomique : plafond supérieur plus sombre vers le haut, soubassement plus sombre vers le bas
      const topShade = c.createLinearGradient(0, 0, 0, 64);
      topShade.addColorStop(0, 'rgba(26, 4, 16, 0.58)');
      topShade.addColorStop(1, 'rgba(26, 4, 16, 0)');
      c.fillStyle = topShade;
      c.fillRect(0, 0, COLS * TS, 64);

      const botShade = c.createLinearGradient(0, 22 * TS, 0, ROWS * TS);
      botShade.addColorStop(0, 'rgba(24, 3, 14, 0.12)');
      botShade.addColorStop(1, 'rgba(18, 2, 11, 0.65)');
      c.fillStyle = botShade;
      c.fillRect(0, 22 * TS, COLS * TS, (ROWS - 22) * TS);

      // Bordure pendante continue du plafond / palais sur les faces inférieures exposées
      for (let ty = 0; ty < ROWS - 1; ty++) {
        let tx = 0;
        while (tx < COLS) {
          const ch = tileAt(tx, ty);
          if ((ch === 'p' || ch === 'g') && !isS(tx, ty + 1) && tileAt(tx, ty + 1) !== 't') {
            let tx1 = tx;
            while (tx1 + 1 < COLS && (tileAt(tx1 + 1, ty) === 'p' || tileAt(tx1 + 1, ty) === 'g') && !isS(tx1 + 1, ty + 1) && tileAt(tx1 + 1, ty + 1) !== 't') {
              tx1++;
            }
            const spanW = (tx1 - tx + 1) * TS;
            drawCeilingFleshStrip(c, tx * TS, (ty + 1) * TS - 14, spanW, 14);
            tx = tx1 + 1;
          } else {
            tx++;
          }
        }
      }

      // Parois verticales continues sur les faces gauches et droites exposées des murs de chair
      for (let tx = 0; tx < COLS; tx++) {
        // Face droite exposée (vide à tx + 1)
        let ty = 0;
        while (ty < ROWS) {
          const ch = tileAt(tx, ty);
          if ((ch === 'g' || ch === 'p') && tx + 1 < COLS && !isS(tx + 1, ty)) {
            let ty1 = ty;
            while (ty1 + 1 < ROWS && (tileAt(tx, ty1 + 1) === 'g' || tileAt(tx, ty1 + 1) === 'p') && !isS(tx + 1, ty1 + 1)) {
              ty1++;
            }
            drawWallFleshStrip(c, (tx + 1) * TS - 13, ty * TS, (ty1 - ty + 1) * TS, 'right', 13);
            ty = ty1 + 1;
          } else {
            ty++;
          }
        }
        // Face gauche exposée (vide à tx - 1)
        ty = 0;
        while (ty < ROWS) {
          const ch = tileAt(tx, ty);
          if ((ch === 'g' || ch === 'p') && tx - 1 >= 0 && !isS(tx - 1, ty)) {
            let ty1 = ty;
            while (ty1 + 1 < ROWS && (tileAt(tx, ty1 + 1) === 'g' || tileAt(tx, ty1 + 1) === 'p') && !isS(tx - 1, ty1 + 1)) {
              ty1++;
            }
            drawWallFleshStrip(c, tx * TS, ty * TS, (ty1 - ty + 1) * TS, 'left', 13);
            ty = ty1 + 1;
          } else {
            ty++;
          }
        }
      }
      c.restore();

      // Encrage organique net uniquement sur les contours extérieurs exposés de la chair
      c.strokeStyle = '#2d0718';
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      for (const [tx, ty] of fleshCoords) {
        const x = tx * TS, y = ty * TS;
        if (!isS(tx, ty - 1)) { c.beginPath(); c.moveTo(x - 0.3, y); c.lineTo(x + TS + 0.3, y); c.stroke(); }
        if (!isS(tx, ty + 1)) { c.beginPath(); c.moveTo(x - 0.3, y + TS); c.lineTo(x + TS + 0.3, y + TS); c.stroke(); }
        if (!isS(tx - 1, ty)) { c.beginPath(); c.moveTo(x, y - 0.3); c.lineTo(x, y + TS + 0.3); c.stroke(); }
        if (!isS(tx + 1, ty)) { c.beginPath(); c.moveTo(x + TS, y - 0.3); c.lineTo(x + TS, y + TS + 0.3); c.stroke(); }
      }

      // Lustre humide & gouttelettes de salive collante sur les faces exposées des tissus ('g' et 'p')
      c.strokeStyle = 'rgba(255, 222, 236, 0.44)';
      c.lineWidth = 1.2;
      c.lineCap = 'round';
      for (const [tx, ty] of fleshCoords) {
        const x = tx * TS, y = ty * TS;
        if (!isS(tx - 1, ty)) {
          c.beginPath();
          c.moveTo(x + 1.8, y + 2);
          c.lineTo(x + 1.8, y + TS - 2);
          c.stroke();
        }
        if (!isS(tx + 1, ty)) {
          c.beginPath();
          c.moveTo(x + TS - 1.8, y + 2);
          c.lineTo(x + TS - 1.8, y + TS - 2);
          c.stroke();
        }
        if (!isS(tx, ty + 1) && tileAt(tx, ty + 1) !== 't') {
          c.beginPath();
          c.moveTo(x + 2, y + TS - 1.8);
          c.lineTo(x + TS - 2, y + TS - 1.8);
          c.stroke();
          if (hash(tx, ty, 90) > 0.62) {
            c.fillStyle = 'rgba(255, 220, 236, 0.62)';
            c.beginPath();
            c.ellipse(x + 4 + hash(tx, ty, 91) * 8, y + TS + 1.8, 1.3, 2, 0, 0, 6.3);
            c.fill();
          }
        }
      }
    }
  }

  // 3. Chair dense et résistante ('d') : massifs compacts et fibreux aux contours fermes
  for (let ty = 0; ty < ROWS; ty++) {
    let tx = 0;
    while (tx < COLS) {
      if (tileAt(tx, ty) === 'd' && !drawnCoords.has(`${tx},${ty}`)) {
        let tx1 = tx;
        while (tx1 + 1 < COLS && tileAt(tx1 + 1, ty) === 'd' && !drawnCoords.has(`${tx1 + 1},${ty}`)) tx1++;
        let ty1 = ty;
        outer: while (ty1 + 1 < ROWS) {
          for (let ix = tx; ix <= tx1; ix++) {
            if (tileAt(ix, ty1 + 1) !== 'd' || drawnCoords.has(`${ix},${ty1 + 1}`)) break outer;
          }
          ty1++;
        }
        const bw = (tx1 - tx + 1) * TS;
        const bh = (ty1 - ty + 1) * TS;
        drawDenseFleshBlock(c, tx * TS, ty * TS, bw, bh, 5);
        for (let iy = ty; iy <= ty1; iy++) {
          for (let ix = tx; ix <= tx1; ix++) {
            drawnCoords.add(`${ix},${iy}`);
          }
        }
        tx = tx1 + 1;
      } else {
        tx++;
      }
    }
  }

  const skipOutline = (ch, tx, ty) => ch === 'M' || (ch === 'f' && spriteF) || (ch === 'J' && spriteJ) || (isDenseTile(ch) && ch === 'd') || drawnCoords.has(`${tx},${ty}`);

  c.fillStyle = THEME.line;
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const ch = tileAt(tx, ty);
      if (isS(tx, ty) && ch !== 'D' && ch !== 'M' && !skipOutline(ch, tx, ty)) {
        rr(c, tx * TS - 1.6, ty * TS - 1.6, TS + 3.2, TS + 3.2, radiiFor(tx, ty, 1.6));
        c.fill();
      }
    }
  }
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const ch = tileAt(tx, ty);
      const x = tx * TS;
      const y = ty * TS;
      if (SOLID.has(ch) && ch !== 'D' && ch !== 'M' && !skipOutline(ch, tx, ty)) {
        const d = THEME.tissu[ch];
        c.fillStyle = d.gap;
        rr(c, x - 0.3, y - 0.3, TS + 0.6, TS + 0.6, radiiFor(tx, ty, 0));
        c.fill();
        drawCell(c, ch, d, tx, ty, x, y);
      } else if (ch === 'x') drawDanger(c, x, y, tx);
    }
  }

  // Bandeaux organiques de muqueuse collante sur les surfaces 'g' exposées à l'air libre
  if (hasPlatformSprite('mucosaSticky')) {
    for (let ty = 0; ty < ROWS; ty++) {
      let tx = 0;
      while (tx < COLS) {
        if (tileAt(tx, ty) === 'g' && tileAt(tx, ty - 1) === '.') {
          let tx1 = tx;
          while (tx1 + 1 < COLS && tileAt(tx1 + 1, ty) === 'g' && tileAt(tx1 + 1, ty - 1) === '.') tx1++;
          if (tx1 - tx + 1 >= 2) {
            drawMucosaSurfaceStrip(c, tx * TS, ty * TS, (tx1 - tx + 1) * TS, 'sticky');
          }
          tx = tx1 + 1;
        } else tx++;
      }
    }
  }

  // Plateformes suspendues ('f') en assemblage modulaire sans déformation
  if (spriteF) {
    for (let ty = 0; ty < ROWS; ty++) {
      let tx = 0;
      while (tx < COLS) {
        if (tileAt(tx, ty) === 'f') {
          let tx1 = tx;
          while (tx1 + 1 < COLS && tileAt(tx1 + 1, ty) === 'f') tx1++;
          drawSuspendedPlatform(c, tx * TS, ty * TS, (tx1 - tx + 1) * TS, TS, findCeilingDist(tx, tx1, ty));
          tx = tx1 + 1;
        } else tx++;
      }
    }
  }

  // Plateformes élastiques rebondissantes ('J')
  if (spriteJ) {
    for (let ty = 0; ty < ROWS; ty++) {
      let tx = 0;
      while (tx < COLS) {
        if (tileAt(tx, ty) === 'J') {
          let tx1 = tx;
          while (tx1 + 1 < COLS && tileAt(tx1 + 1, ty) === 'J') tx1++;
          drawElasticPlatform(c, tx * TS, ty * TS, (tx1 - tx + 1) * TS, TS);
          tx = tx1 + 1;
        } else tx++;
      }
    }
  }

  // Colliers gingivaux organiques à la racine des dents ('t') pour une continuité anatomique
  c.fillStyle = '#c2436c';
  c.strokeStyle = '#2d0718';
  c.lineWidth = 1.4;
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      if (tileAt(tx, ty) !== 't') continue;
      const x = tx * TS, y = ty * TS;
      const above = tileAt(tx, ty - 1);
      if (above === 'p' || above === 'g' || above === 'd') {
        c.beginPath();
        c.moveTo(x - 1, y - 1);
        c.quadraticCurveTo(x + TS * 0.5, y + 6, x + TS + 1, y - 1);
        c.closePath();
        c.fill();
        c.stroke();
      }
      const below = tileAt(tx, ty + 1);
      if (below === 'l' || below === 'g' || below === 'd') {
        c.beginPath();
        c.moveTo(x - 1, y + TS + 1);
        c.quadraticCurveTo(x + TS * 0.5, y + TS - 5, x + TS + 1, y + TS + 1);
        c.closePath();
        c.fill();
        c.stroke();
      }
    }
  }

  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const ch = tileAt(tx, ty);
      const d = THEME.tissu[ch];
      if (!d || !SOLID.has(ch) || ch === 'D' || ch === 'M' || skipOutline(ch, tx, ty)) continue;
      const x = tx * TS;
      const y = ty * TS;
      if (!isS(tx, ty - 1)) {
        if (d.papilles) {
          c.fillStyle = d.papilles;
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.arc(x + 2.8 + i * 5.2 + hash(tx, i, 3) * 1.6, y + 0.4, 1.7 + hash(tx, i, 4) * 0.5, Math.PI, 0);
            c.fill();
          }
        }
        if (d.cils) cils(c, d.cils, x, y, 1, 0, tx, ty);
      }
      if (d.colle) {
        c.strokeStyle = 'rgba(255,215,228,.5)';
        c.lineWidth = 1.3;
        c.lineCap = 'round';
        const seg = (x1, y1, x2, y2) => {
          c.beginPath();
          c.moveTo(x1, y1);
          c.lineTo(x2, y2);
          c.stroke();
        };
        if (!isS(tx, ty - 1)) seg(x + 2, y + 1.8, x + TS - 2, y + 1.8);
        if (!isS(tx - 1, ty)) seg(x + 1.8, y + 2, x + 1.8, y + TS - 2);
        if (!isS(tx + 1, ty)) seg(x + TS - 1.8, y + 2, x + TS - 1.8, y + TS - 2);
        if (!isS(tx, ty + 1)) {
          seg(x + 2, y + TS - 1.8, x + TS - 2, y + TS - 1.8);
          if (hash(tx, ty, 90) > 0.55) {
            c.fillStyle = 'rgba(255,215,228,.7)';
            c.beginPath();
            c.ellipse(x + 4 + hash(tx, ty, 91) * 8, y + TS + 1.8, 1.3, 2, 0, 0, 6.3);
            c.fill();
          }
        }
      }
      if (d.cils) {
        if (!isS(tx, ty + 1)) cils(c, d.cils, x, y + TS, 1, 0, tx, ty + 9, true);
        if (!isS(tx - 1, ty)) cils(c, d.cils, x, y, 0, 1, tx, ty + 3);
        if (!isS(tx + 1, ty)) cils(c, d.cils, x + TS, y, 0, 1, tx, ty + 5, true);
      }
    }
  }
  return cv;
}

export function drawAcid(ctx, cam, t) {
  const { VW } = viewport;
  const tx0 = Math.max(0, Math.floor(cam.x / TS) - 1);
  const tx1 = Math.min(COLS - 1, Math.ceil((cam.x + VW) / TS) + 1);
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      if (tileAt(tx, ty) === 'a') {
        const x = tx * TS - cam.x;
        const y = ty * TS - cam.y;
        const top = tileAt(tx, ty - 1) !== 'a';
        const wy = i => y + 5 + Math.sin(t * 0.1 + (tx * TS + i) * 0.19) * 1.8;
        ctx.fillStyle = 'rgba(150,200,30,.92)';
        ctx.beginPath();
        if (top) {
          ctx.moveTo(x, wy(0));
          for (let i = 4; i <= TS; i += 4) ctx.lineTo(x + i, wy(i));
          ctx.lineTo(x + TS + 0.3, y + TS + 0.3);
          ctx.lineTo(x, y + TS + 0.3);
          ctx.closePath();
        } else ctx.rect(x, y - 0.3, TS + 0.3, TS + 0.6);
        ctx.fill();
        if (top) {
          ctx.strokeStyle = '#f0ff8a';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let i = 0; i <= TS; i += 4) {
            if (i) ctx.lineTo(x + i, wy(i));
            else ctx.moveTo(x, wy(0));
          }
          ctx.stroke();
        }
        const k = (t * 0.6 + tx * 23 + ty * 11) % 40;
        ctx.strokeStyle = 'rgba(240,255,150,.85)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(x + 4 + (tx * 7) % 9, y + TS - k * 0.35, 1 + k * 0.04, 0, 6.3);
        ctx.stroke();
      }
    }
  }
}

export function drawWater(ctx, cam, t) {
  const { VW, VH } = viewport;
  const Lq = THEME.liquide;
  for (const p of getPools()) {
    const x = p.x1 * TS - cam.x;
    const y = p.y1 * TS - cam.y;
    const w = (p.x2 - p.x1 + 1) * TS;
    const h = (p.y2 - p.y1 + 1) * TS;
    if (x > VW || x + w < 0 || y > VH || y + h < 0) continue;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, `rgba(${Lq.haut},.50)`);
    g.addColorStop(1, `rgba(${Lq.bas},.62)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y + 3);
    for (let i = 0; i <= w; i += 4) ctx.lineTo(x + i, y + 2 + Math.sin(t * 0.07 + i * 0.12) * 1.6);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(${Lq.bord},.85)`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i <= w; i += 4) {
      const yy = y + 2 + Math.sin(t * 0.07 + i * 0.12) * 1.6;
      if (i) ctx.lineTo(x + i, yy);
      else ctx.moveTo(x, yy);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 7; i++) {
      const bx = x + mod(i * 97 + 13, w - 6) + 3;
      const by = y + h - mod(t * (0.3 + (i % 3) * 0.15) + i * 41, h);
      ctx.beginPath();
      ctx.arc(bx, by, 1 + (i % 3) * 0.6, 0, 6.3);
      ctx.fill();
    }
  }
}

export function drawCrumbs(ctx, S, cam, t) {
  const { VW, VH } = viewport;
  for (const c of S.crumbs) {
    if (!c.got) {
      const x = c.x - cam.x;
      const y = c.y - cam.y + Math.sin(t * 0.06 + c.x * 0.3) * 1.8;
      if (x < -10 || x > VW + 10 || y < -10 || y > VH + 10) continue;
      ctx.fillStyle = 'rgba(255,220,120,.18)';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#f2b84b';
      ctx.strokeStyle = '#8a5415';
      ctx.lineWidth = 1;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 4.5, y + 1);
      ctx.lineTo(x - 2, y - 4);
      ctx.lineTo(x + 3.5, y - 3);
      ctx.lineTo(x + 5, y + 2);
      ctx.lineTo(x, y + 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff0b8';
      ctx.beginPath();
      ctx.arc(x - 1.2, y - 1.5, 1.2, 0, 6.3);
      ctx.fill();
    }
  }
}

const checkpointBloom = new WeakMap();

export function drawCheckpoints(ctx, S, cam, t = 0) {
  const { VW } = viewport;
  for (const k of S.checkpoints) {
    const x = k.x - cam.x;
    const y = k.y - cam.y;
    if (x < -30 || x > VW + 30) continue;

    let bloom = checkpointBloom.get(k);
    if (bloom === undefined) bloom = k.on ? 0.35 : 0;
    const target = k.on ? 1 : 0;
    bloom = Math.abs(target - bloom) < 0.005 ? target : lerp(bloom, target, 0.14);
    checkpointBloom.set(k, bloom);

    const breathe = Math.sin(t * 0.06 + k.x * 0.12);
    const sway = Math.sin(t * 0.04 + k.x * 0.09) * (0.04 + bloom * 0.05);

    ctx.save();
    ctx.translate(x, y);

    // Ombre de contact douce au sol
    ctx.fillStyle = 'rgba(28, 6, 18, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 0.8, 10 + bloom * 3, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Halo bioluminescent lorsque le bourgeon est éveillé
    if (bloom > 0.02) {
      const auraR = 16 + bloom * 18 + breathe * 2;
      const g = ctx.createRadialGradient(0, -11, 2, 0, -11, auraR);
      g.addColorStop(0, `rgba(255, 240, 150, ${0.62 * bloom})`);
      g.addColorStop(0.5, `rgba(115, 248, 182, ${0.32 * bloom})`);
      g.addColorStop(1, 'rgba(90, 220, 160, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -11, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Petites racines charnues ancrées au sol
    ctx.fillStyle = '#5c1f3a';
    ctx.strokeStyle = '#2d0919';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-10.5, 0.5);
    ctx.quadraticCurveTo(-8.5, -5.5, -4.5, -5.8);
    ctx.lineTo(4.5, -5.8);
    ctx.quadraticCurveTo(8.5, -5.5, 10.5, 0.5);
    ctx.quadraticCurveTo(5, -1.2, 0, 0.6);
    ctx.quadraticCurveTo(-5, -1.2, -10.5, 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tête mobile du bourgeon (oscillation douce)
    ctx.save();
    ctx.translate(0, -4.5);
    ctx.rotate(sway);

    // Pétales arrière / intérieurs (se déploient avec bloom)
    const innerSpread = 0.09 + bloom * 0.52;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.rotate(s * innerSpread);
      const pg = ctx.createLinearGradient(0, -15, 0, 0);
      pg.addColorStop(0, bloom > 0.2 ? '#ffe59c' : '#d66e92');
      pg.addColorStop(0.55, bloom > 0.2 ? '#ff89a8' : '#b2436c');
      pg.addColorStop(1, '#752345');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#330b1e';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(s * 6.5, -3.5, s * 7.2, -11.5, s * (0.4 - bloom * 0.4), -14.5 - bloom * 1.5);
      ctx.bezierCurveTo(s * -2.8, -10, s * -3, -3.5, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Noyau bioluminescent interne (exposé à l'ouverture)
    const coreScale = 0.35 + bloom * 0.72 + breathe * 0.05 * bloom;
    const coreY = -6.5 - bloom * 4.5;
    if (bloom > 0.04) {
      // Pistil organique
      ctx.strokeStyle = '#48a878';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.quadraticCurveTo(breathe * 0.8, -4.5, 0, coreY);
      ctx.stroke();

      const cg = ctx.createRadialGradient(-1, coreY - 1.2, 0.4, 0, coreY, 6 * coreScale);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.42, '#fff08c');
      cg.addColorStop(0.8, '#62f5a9');
      cg.addColorStop(1, 'rgba(62, 220, 150, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, coreY, 6.2 * coreScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff9d6';
      ctx.strokeStyle = '#389968';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(0, coreY, 3.8 * coreScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-1.1 * coreScale, coreY - 1.1 * coreScale, 1.15 * coreScale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pétales avant / sépales enveloppants (s'ouvrent vers les côtés)
    const outerSpread = 0.05 + bloom * 1.05 + breathe * 0.03;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.rotate(s * outerSpread);
      const sg = ctx.createLinearGradient(0, -14, 0, 1);
      sg.addColorStop(0, bloom > 0.2 ? '#f56e98' : '#a8446c');
      sg.addColorStop(0.55, '#7e2a4e');
      sg.addColorStop(1, '#4b162e');
      ctx.fillStyle = sg;
      ctx.strokeStyle = '#2b0917';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(s * -1.8, 0.8);
      ctx.bezierCurveTo(s * -5.2, -4, s * -5.6, -11.2, s * 0.3, -13.2 + bloom * 0.8);
      ctx.bezierCurveTo(s * 6.4, -10.4, s * 6.6, -3.6, s * 2.2, 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Nervure claire BD
      ctx.strokeStyle = bloom > 0.2 ? 'rgba(255, 224, 180, 0.55)' : 'rgba(255, 190, 215, 0.35)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(s * 0.2, -1);
      ctx.quadraticCurveTo(s * 2.4, -6.5, s * 0.4, -10.5);
      ctx.stroke();
      ctx.restore();
    }

    // Calice central arrondi à la base du bourgeon
    ctx.fillStyle = '#6c2444';
    ctx.strokeStyle = '#2d0919';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(0, 0.4, 6.4, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 210, 228, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-1.6, -0.5, 2.2, 1.0, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Petit reflet de vie au sommet quand encore fermé
    if (bloom < 0.2) {
      ctx.fillStyle = `rgba(255, 232, 175, ${0.42 + breathe * 0.2})`;
      ctx.beginPath();
      ctx.arc(0, -14.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Fines spores flottantes autour du bourgeon actif
    if (bloom > 0.35) {
      for (let i = 0; i < 4; i++) {
        const ph = (t * 0.025 + i * 0.25 + k.x * 0.01) % 1;
        const sx = Math.sin(t * 0.05 + i * 2.1 + k.x) * (7 + i * 1.6);
        const sy = -9 - ph * 19;
        const sr = (1 - ph) * 1.7 + 0.4;
        ctx.globalAlpha = bloom * Math.sin(ph * Math.PI) * 0.9;
        ctx.fillStyle = i % 2 ? '#fff2a0' : '#85f7bc';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }
}

export function drawGoal(ctx, cam, t, goalX = GX, label = 'LA GORGE', isTraining = false) {
  const { VW } = viewport;
  const x = goalX * TS - cam.x;
  const y = 18 * TS - cam.y;
  const w = 4 * TS;
  const h = 4 * TS;
  if (x > VW + 10 || x + w + 40 < 0) return;

  if (isTraining) {
    // Portail d'extraction lumineux de la simulation biologique
    const pw = 2 * TS;
    const g = ctx.createRadialGradient(x + pw / 2, y + h / 2, 4, x + pw / 2, y + h / 2, 54);
    g.addColorStop(0, 'rgba(130, 255, 175, 0.92)');
    g.addColorStop(0.5, 'rgba(42, 186, 118, 0.45)');
    g.addColorStop(1, 'rgba(10, 48, 34, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 24, y - 24, pw + 48, h + 40);

    ctx.fillStyle = '#0f3024';
    ctx.strokeStyle = '#6cf7a4';
    ctx.lineWidth = 2.6;
    rr(ctx, x - 2, y - 6, pw + 4, h + 6, [18, 18, 0, 0]);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const pulse = 0.28 + 0.25 * Math.sin(t * 0.08 + i * 1.8);
      ctx.strokeStyle = `rgba(170, 255, 205, ${pulse})`;
      ctx.lineWidth = 1.6;
      const inset = 5 + i * 6;
      rr(ctx, x + inset, y + inset, Math.max(4, pw - inset * 2), h - inset, [12, 12, 0, 0]);
      ctx.stroke();
    }

    ctx.fillStyle = '#b9ffd4';
    ctx.font = `700 8px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(label || 'EXTRACTION', x + pw / 2, y - 14);
    ctx.textAlign = 'left';
    return;
  }

  const g = ctx.createRadialGradient(x + w, y + h / 2, 4, x + w, y + h / 2, 70);
  g.addColorStop(0, '#12020c');
  g.addColorStop(1, '#4a0f28');
  ctx.fillStyle = g;
  rr(ctx, x - 6, y - 14, w + 18, h + 14, [30, 0, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,150,180,.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const o = (t * 0.4 + i * 14) % 42;
    ctx.beginPath();
    ctx.arc(x + w, y + h / 2, 12 + o, 2.2, 4.1);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd3df';
  ctx.font = `700 9px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label || 'LA GORGE', x + w / 2 - 2, y - 20);
  ctx.textAlign = 'left';
}

export const DUCT_PALETTES = Object.freeze({
  vaisseau: {
    ink: '#290412',
    outer: '#66122a',
    mid: '#a62340',
    ridge: '#d6526c',
    deep: '#470a1c',
    crease: 'rgba(38, 4, 16, 0.48)',
    fiber: 'rgba(245, 160, 178, 0.28)',
    sheen: 'rgba(255, 212, 220, 0.36)',
    hole: '#1f030d',
    rim: '#c43e5a',
    lipHi: '#e3748a'
  },
  salive: {
    ink: '#290717',
    outer: '#691b3d',
    mid: '#a1335b',
    ridge: '#d16284',
    deep: '#4a1029',
    crease: 'rgba(42, 6, 22, 0.46)',
    fiber: 'rgba(250, 186, 208, 0.26)',
    sheen: 'rgba(255, 224, 236, 0.38)',
    hole: '#210412',
    rim: '#c44d73',
    lipHi: '#e688a6'
  },
  nerf: {
    ink: '#2c0a17',
    outer: '#6b223a',
    mid: '#a8425e',
    ridge: '#d97e91',
    deep: '#4c1428',
    crease: 'rgba(46, 8, 22, 0.46)',
    fiber: 'rgba(248, 204, 198, 0.32)',
    sheen: 'rgba(255, 230, 224, 0.35)',
    hole: '#240512',
    rim: '#c45e78',
    lipHi: '#eb9dad'
  }
});

export function getDuctPalette(kind) {
  return DUCT_PALETTES[kind] || DUCT_PALETTES.salive;
}

function sampleSmoothDuct(pts, cam, spacing = 5.5) {
  const world = pts.map(p => [p[0] - cam.x, p[1] - 8 - cam.y]);
  if (world.length < 2) return world.map(p => ({ x: p[0], y: p[1], tx: 1, ty: 0, nx: 0, ny: -1, dist: 0 }));

  // Subdivision Chaikin (2 passes) pour des courbes musculaires souples sans angles secs
  let poly = world;
  for (let pass = 0; pass < 2; pass++) {
    const next = [poly[0]];
    for (let i = 0; i < poly.length - 1; i++) {
      const a = poly[i];
      const b = poly[i + 1];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    next.push(poly[poly.length - 1]);
    poly = next;
  }

  // Longueur cumulée et rééchantillonnage régulier pour des stries musculaires uniformes
  const cum = [0];
  let total = 0;
  for (let i = 1; i < poly.length; i++) {
    total += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]);
    cum.push(total);
  }
  if (total < 1) total = 1;

  const samples = [];
  const count = Math.max(4, Math.ceil(total / spacing));
  let seg = 0;
  for (let i = 0; i <= count; i++) {
    const d = (i / count) * total;
    while (seg < cum.length - 2 && cum[seg + 1] < d) seg++;
    const segLen = Math.max(0.001, cum[seg + 1] - cum[seg]);
    const u = clamp((d - cum[seg]) / segLen, 0, 1);
    const x = lerp(poly[seg][0], poly[seg + 1][0], u);
    const y = lerp(poly[seg][1], poly[seg + 1][1], u);
    samples.push({ x, y, tx: 1, ty: 0, nx: 0, ny: -1, dist: d });
  }
  for (let i = 0; i < samples.length; i++) {
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const l = Math.hypot(dx, dy) || 1;
    samples[i].tx = dx / l;
    samples[i].ty = dy / l;
    samples[i].nx = -samples[i].ty;
    samples[i].ny = samples[i].tx;
  }
  return samples;
}

function traceSamples(ctx, samples, offX = 0, offY = 0) {
  ctx.beginPath();
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (i === 0) ctx.moveTo(s.x + offX, s.y + offY);
    else ctx.lineTo(s.x + offX, s.y + offY);
  }
}

function drawMuscularDuctSheath(ctx, samples, pal, t, phaseSeed, swellMul = 1, isVessel = false) {
  if (samples.length < 2) return;
  const breath = Math.sin(t * 0.055 + phaseSeed) * 0.55;
  const baseW = 20.5 + breath;

  // 1. Contour BD sombre de la masse musculaire
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  traceSamples(ctx, samples);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = (baseW + 4.2) * swellMul;
  ctx.stroke();

  // 2. Gaine externe de chair profonde
  traceSamples(ctx, samples);
  ctx.strokeStyle = pal.outer;
  ctx.lineWidth = baseW * swellMul;
  ctx.stroke();

  // 3. Corps musculaire principal
  traceSamples(ctx, samples);
  ctx.strokeStyle = pal.mid;
  ctx.lineWidth = (baseW - 4.2) * swellMul;
  ctx.stroke();

  // 4. Ombre inférieure volumique (séparation nette des faisceaux)
  traceSamples(ctx, samples, 0.9, 2.8);
  ctx.strokeStyle = pal.deep;
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = 4.6 * swellMul;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 5. Crête charnue éclairée sur le dessus
  traceSamples(ctx, samples, -0.8, -2.5);
  ctx.strokeStyle = pal.ridge;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 5.2 * swellMul;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 6. Fibres musculaires longitudinales continues (faisceaux de chair tendue)
  for (const offset of [-4.6, -1.6, 2.1, 5.0]) {
    ctx.beginPath();
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const wave = Math.sin(s.dist * 0.09 + offset * 1.4 + phaseSeed) * 0.6;
      const fx = s.x + s.nx * (offset + wave);
      const fy = s.y + s.ny * (offset + wave);
      if (i === 0) ctx.moveTo(fx, fy);
      else ctx.lineTo(fx, fy);
    }
    ctx.strokeStyle = offset < 0 ? pal.fiber : pal.crease;
    ctx.lineWidth = offset < 0 ? 1.15 : 1.05;
    ctx.stroke();
  }

  // 7. Anneaux et plis musculaires transversaux (aspect péristaltique vivant)
  const ringStep = 10.5;
  const hw = (baseW * 0.44) * swellMul;
  for (let i = 1; i < samples.length - 1; i++) {
    const s = samples[i];
    if (Math.floor(s.dist / ringStep) === Math.floor(samples[i - 1].dist / ringStep)) continue;
    const pulseW = isVessel
      ? Math.max(0, Math.sin(t * 0.14 - s.dist * 0.06)) * 1.45
      : Math.sin(t * 0.08 - s.dist * 0.05 + phaseSeed) * 0.65;
    const rh = hw + pulseW;

    // Creux d'anneau musculaire
    ctx.strokeStyle = pal.crease;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(s.x - s.nx * rh, s.y - s.ny * rh);
    ctx.quadraticCurveTo(
      s.x + s.tx * 2.8,
      s.y + s.ty * 2.8,
      s.x + s.nx * rh,
      s.y + s.ny * rh
    );
    ctx.stroke();

    // Bourrelet clair adjacent à chaque pli
    ctx.strokeStyle = pal.ridge;
    ctx.globalAlpha = 0.42 + (isVessel ? pulseW * 0.12 : 0);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(s.x - s.tx * 2.4 - s.nx * (rh * 0.72), s.y - s.ty * 2.4 - s.ny * (rh * 0.72));
    ctx.quadraticCurveTo(
      s.x - s.tx * 0.4,
      s.y - s.ty * 0.4,
      s.x - s.tx * 2.4 + s.nx * (rh * 0.45),
      s.y - s.ty * 2.4 + s.ny * (rh * 0.45)
    );
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 8. Reflet humide discontinu le long de la paroi de chair
  ctx.strokeStyle = pal.sheen;
  ctx.lineWidth = 1.6;
  for (let i = 1; i < samples.length - 1; i += 3) {
    const a = samples[i];
    const b = samples[Math.min(samples.length - 1, i + 1)];
    ctx.beginPath();
    ctx.moveTo(a.x - a.nx * 3.8, a.y - a.ny * 3.8);
    ctx.lineTo(b.x - b.nx * 3.8, b.y - b.ny * 3.8);
    ctx.stroke();
  }
}

function findTissueAnchor(worldX, worldY, outDirX, outDirY) {
  // 1. Teste dans la direction sortante du tuyau (ex: entrée qui plonge vers le sol ou mur)
  let sumX = 0;
  let sumY = 0;
  let hits = 0;
  for (const dist of [8, 16, 24]) {
    const sx = Math.floor((worldX + outDirX * dist) / TS);
    const sy = Math.floor((worldY + outDirY * dist) / TS);
    if (isS(sx, sy)) {
      sumX += outDirX;
      sumY += outDirY;
      hits++;
    }
  }
  // 2. Teste aussi un voisinage court tout autour (ex: sortie verticale émergeant du sommet d'une dent)
  for (const [ox, oy] of [
    [0, 8], [0, 16], [-12, 8], [12, 8],
    [-14, 0], [14, 0], [0, -10], [0, -18]
  ]) {
    const sx = Math.floor((worldX + ox) / TS);
    const sy = Math.floor((worldY + oy) / TS);
    if (isS(sx, sy)) {
      const l = Math.hypot(ox, oy) || 1;
      sumX += ox / l;
      sumY += oy / l;
      hits++;
    }
  }
  if (!hits) return null;
  const len = Math.hypot(sumX, sumY);
  if (len < 0.01) return { x: outDirX, y: outDirY };
  return { x: sumX / len, y: sumY / len };
}

/**
 * Dessine une ouverture (entrée ou sortie) greffée organiquement au décor.
 * outDirX / outDirY pointe vers l'extérieur du tuyau (vers le décor/chemin).
 */
function drawGraftedOpening(ctx, worldPt, outDirX, outDirY, pal, cam, t, isEntry, isNear) {
  const x = worldPt[0] - cam.x;
  const y = worldPt[1] - 8 - cam.y;
  const ang = Math.atan2(outDirY, outDirX);
  const anchor = findTissueAnchor(worldPt[0], worldPt[1] - 2, outDirX, outDirY);
  const pulse = Math.sin(t * 0.08 + worldPt[0] * 0.05) * 0.6;

  // Racines, tendons et embase évasée orientés directement vers le tissu solide porteur
  if (anchor) {
    const anchorAng = Math.atan2(anchor.y, anchor.x);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(anchorAng);

    // 1. Ombre d'incrustation sombre fusionnant la greffe dans le tissu porteur
    ctx.fillStyle = 'rgba(26, 4, 14, 0.42)';
    ctx.beginPath();
    ctx.ellipse(6.5, 0, 8.8, 22.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Tendons et racines charnues s'écartant largement pour agripper la paroi / le sol
    const roots = [-1, -0.5, 0.5, 1];
    for (const r of roots) {
      const sy = r * 11.5;
      const ey = r * 21.0 + (r < 0 ? -2.5 : 2.5);
      const ex = 8.2 + (Math.abs(r) > 0.7 ? 2.6 : 4.4);
      ctx.fillStyle = pal.outer;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.65;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-8.5, sy * 0.72);
      ctx.quadraticCurveTo(0, sy * 1.12, ex, ey);
      ctx.quadraticCurveTo(ex + 2.8, ey - r * 3.8, 3.8, sy * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Nerf / fibre claire le long de chaque attache musculaire
      ctx.strokeStyle = pal.ridge;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-5.8, sy * 0.68);
      ctx.quadraticCurveTo(1.2, sy * 0.96, ex - 1.6, ey - r * 1.8);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 3. Embase évasée en bourrelet de chair greffée
    ctx.fillStyle = pal.outer;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9.5, -11.5);
    ctx.bezierCurveTo(-3, -13.5, 3, -18.8 - pulse * 0.5, 8.8, -16.8 - pulse * 0.6);
    ctx.quadraticCurveTo(11.2, 0, 8.8, 16.8 + pulse * 0.6);
    ctx.bezierCurveTo(3, 18.8 + pulse * 0.5, -3, 13.5, -9.5, 11.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bourrelet musculaire intermédiaire
    ctx.fillStyle = pal.mid;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(4.0, 0, 6.4, 13.5 + pulse * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);

  if (!anchor) {
    // Embout glandulaire charnu suspendu (pas de racines flottantes dans le vide)
    ctx.fillStyle = pal.outer;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-9, -11.2);
    ctx.quadraticCurveTo(0, -13.2 - pulse * 0.5, 6.5, -10.8 - pulse * 0.4);
    ctx.quadraticCurveTo(9, 0, 6.5, 10.8 + pulse * 0.4);
    ctx.quadraticCurveTo(0, 13.2 + pulse * 0.5, -9, 11.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 4. Lèvre / sphincter charnu de l'ouverture
  const lipR = isEntry ? 11.2 + pulse * 0.55 : 9.8 + pulse * 0.4;
  ctx.fillStyle = pal.rim;
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(4.8, 0, 6.2, lipR, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Plis rayonnants autour du sphincter
  ctx.strokeStyle = pal.crease;
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 6; i++) {
    const pa = (i / 6) * Math.PI * 2 + 0.25;
    const ox = 4.8 + Math.cos(pa) * 3.8;
    const oy = Math.sin(pa) * (lipR * 0.62);
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(4.8 + Math.cos(pa) * 5.7, Math.sin(pa) * (lipR * 0.92));
    ctx.stroke();
  }

  // Orifice sombre (plus ouvert à l'entrée pour inviter clairement le joueur)
  ctx.fillStyle = pal.hole;
  ctx.beginPath();
  ctx.ellipse(5.5, 0, 3.3, isEntry ? 6.6 + pulse * 0.35 : 5.2 + pulse * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Reflet humide sur la lèvre supérieure
  ctx.strokeStyle = pal.lipHi;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(3.6, -lipR * 0.36, 2.2, 4.2, 0.2, Math.PI * 0.8, Math.PI * 1.95);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Léger halo d'invitation sur la bouche d'entrée si Slime est proche
  if (isEntry && isNear) {
    ctx.strokeStyle = 'rgba(255, 240, 244, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(5.2, 0, 7.6, lipR + 2.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBranchKnot(ctx, pt, pal, cam, t) {
  const x = pt[0] - cam.x;
  const y = pt[1] - 8 - cam.y;
  const pulse = Math.sin(t * 0.08 + pt[0] * 0.07) * 0.7;

  ctx.fillStyle = pal.outer;
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(x, y, 13.5 + pulse, 12.2 + pulse, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.ellipse(x - 0.8, y - 0.8, 9.8 + pulse * 0.7, 8.6 + pulse * 0.7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pal.crease;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(x, y, 6.2, -0.7, 1.3);
  ctx.stroke();

  ctx.fillStyle = pal.ridge;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.ellipse(x - 3.2, y - 3.6, 3.6, 2, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawEntrancePrompt(ctx, entryPt, sl, cam, t) {
  if (sl.ride) return;
  const x = entryPt[0] - cam.x;
  const y = entryPt[1] - 8 - cam.y;
  const near = Math.hypot(sl.x - entryPt[0], sl.y - entryPt[1]) < 46;
  const ay = y - (near ? 32 : 21) + Math.sin(t * 0.14) * 2;
  ctx.strokeStyle = near ? '#fff' : 'rgba(255, 240, 245, 0.68)';
  ctx.lineWidth = near ? 2.6 : 1.9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 5, ay + 4);
  ctx.lineTo(x, ay - 1);
  ctx.lineTo(x + 5, ay + 4);
  ctx.stroke();
}

export function drawVessel(ctx, S, d, cam, t) {
  const sl = S.sl;
  const pal = getDuctPalette('vaisseau');
  const beat = t % 36;
  const swell = beat < 16 ? 1 + Math.sin(beat / 16 * Math.PI) * 0.08 : 1;
  const samples = sampleSmoothDuct(d.pts, cam, 5.5);

  drawMuscularDuctSheath(ctx, samples, pal, t, d.pts[0][0] * 0.03, swell, true);

  const p0 = d.pts[0];
  const p1 = d.pts[1] || p0;
  const l0 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
  const pLast = d.pts[d.pts.length - 1];
  const pPrev = d.pts[Math.max(0, d.pts.length - 2)];
  const lEnd = Math.hypot(pLast[0] - pPrev[0], pLast[1] - pPrev[1]) || 1;
  const near = !sl.ride && Math.hypot(sl.x - p0[0], sl.y - p0[1]) < 46;

  drawGraftedOpening(ctx, pLast, (pLast[0] - pPrev[0]) / lEnd, (pLast[1] - pPrev[1]) / lEnd, pal, cam, t, false, false);
  drawGraftedOpening(ctx, p0, (p0[0] - p1[0]) / l0, (p0[1] - p1[1]) / l0, pal, cam, t, true, near);
  drawEntrancePrompt(ctx, p0, sl, cam, t);
}

export function drawSigns(ctx, S, cam, t, isReading) {
  const { VW } = viewport;
  ctx.textAlign = 'center';
  for (const g of S.signs) {
    const x = g.x - cam.x;
    const y = g.y - cam.y;
    if (x < -40 || x > VW + 40) continue;
    const near = S.near === g && !isReading;
    ctx.strokeStyle = '#8a5a2a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - 1);
    ctx.lineTo(x, y - 12);
    ctx.stroke();
    ctx.fillStyle = g.read ? '#e9d3ae' : '#fff1cf';
    ctx.strokeStyle = near ? '#fff' : '#7a4a1e';
    ctx.lineWidth = near ? 2 : 1.4;
    rr(ctx, x - 9, y - 25, 18, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3d0f23';
    ctx.font = `700 11px ${FONT}`;
    ctx.fillText(g.read ? 'i' : '!', x, y - 14);
    if (near) {
      const b = Math.sin(t * 0.14) * 2;
      ctx.font = `700 8px ${FONT}`;
      const w = ctx.measureText('TOUCHE').width + 10;
      ctx.fillStyle = '#5fe6f5';
      rr(ctx, x - w / 2, y - 41 + b, w, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#2a0a1d';
      ctx.fillText('TOUCHE', x, y - 32 + b);
    }
  }
  ctx.textAlign = 'left';
}

export function drawDucts(ctx, S, cam, t) {
  const sl = S.sl;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const d of S.ducts) {
    if (d.kind === 'vaisseau') {
      drawVessel(ctx, S, d, cam, t);
      continue;
    }
    const pal = getDuctPalette(d.kind);
    const mainSamples = sampleSmoothDuct(d.pts, cam, 5.5);
    const branchSamples = d.branch ? sampleSmoothDuct(d.branch.pts, cam, 5.5) : null;

    // 1. Gaines musculaires lisses (tronc principal puis embranchement)
    drawMuscularDuctSheath(ctx, mainSamples, pal, t, d.pts[0][0] * 0.03, 1, false);
    if (branchSamples) {
      drawMuscularDuctSheath(ctx, branchSamples, pal, t, d.branch.pts[0][0] * 0.05 + 1.4, 0.96, false);
      drawBranchKnot(ctx, d.branch.pts[0], pal, cam, t);
    }

    // 2. Sorties greffées (principale + branche éventuelle)
    const pLast = d.pts[d.pts.length - 1];
    const pPrev = d.pts[Math.max(0, d.pts.length - 2)];
    const lEnd = Math.hypot(pLast[0] - pPrev[0], pLast[1] - pPrev[1]) || 1;
    drawGraftedOpening(ctx, pLast, (pLast[0] - pPrev[0]) / lEnd, (pLast[1] - pPrev[1]) / lEnd, pal, cam, t, false, false);

    if (d.branch && d.branch.pts.length >= 2) {
      const bLast = d.branch.pts[d.branch.pts.length - 1];
      const bPrev = d.branch.pts[d.branch.pts.length - 2];
      const lB = Math.hypot(bLast[0] - bPrev[0], bLast[1] - bPrev[1]) || 1;
      drawGraftedOpening(ctx, bLast, (bLast[0] - bPrev[0]) / lB, (bLast[1] - bPrev[1]) / lB, pal, cam, t, false, false);
    }

    // 3. Bouche d'entrée greffée au sol / à la paroi
    const p0 = d.pts[0];
    const p1 = d.pts[1] || p0;
    const l0 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    const near = !sl.ride && Math.hypot(sl.x - p0[0], sl.y - p0[1]) < 46;
    drawGraftedOpening(ctx, p0, (p0[0] - p1[0]) / l0, (p0[1] - p1[1]) / l0, pal, cam, t, true, near);
    drawEntrancePrompt(ctx, p0, sl, cam, t);
  }
}

export function drawMembranes(ctx, cam, t) {
  const { VW } = viewport;
  const tx0 = Math.max(0, Math.floor(cam.x / TS) - 1);
  const tx1 = Math.min(COLS - 1, Math.ceil((cam.x + VW) / TS) + 1);
  for (let tx = tx0; tx <= tx1; tx++) {
    let ty = 0;
    while (ty < ROWS) {
      if (isPassableMembraneTile(tileAt(tx, ty))) {
        let ty1 = ty;
        while (ty1 + 1 < ROWS && isPassableMembraneTile(tileAt(tx, ty1 + 1))) ty1++;
        drawPassableMembrane(
          ctx,
          tx * TS - cam.x,
          ty * TS - cam.y,
          TS,
          (ty1 - ty + 1) * TS,
          t,
          tx * 1.7 + ty
        );
        ty = ty1 + 1;
      } else {
        ty++;
      }
    }
  }
}

export function drawCrushers(ctx, S, cam) {
  const { VW } = viewport;
  for (const k of S.crushers) {
    const x = k.x - cam.x + (k.state === 1 ? Math.sin(k.st * 2.2) * 2 : 0);
    const y = k.y - cam.y;
    const w = k.w;
    const h = k.h;
    if (x < -40 || x > VW + 40) continue;
    ctx.strokeStyle = '#c75a72';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x, 4 * TS - cam.y);
    ctx.lineTo(x, y + 4);
    ctx.stroke();
    ctx.fillStyle = '#fff6e2';
    ctx.strokeStyle = '#b89a6c';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + 4);
    ctx.quadraticCurveTo(x, y - 4, x + w / 2, y + 4);
    ctx.lineTo(x + w / 2 - 2, y + h * 0.6);
    ctx.lineTo(x + w * 0.22, y + h);
    ctx.lineTo(x, y + h * 0.72);
    ctx.lineTo(x - w * 0.22, y + h);
    ctx.lineTo(x - w / 2 + 2, y + h * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.fillRect(x - w * 0.32, y + 8, 4, h * 0.35);
    if (k.state === 1) {
      ctx.fillStyle = 'rgba(255,90,100,.35)';
      ctx.fillRect(x - w / 2, 22 * TS - cam.y - 3, w, 3);
    }
  }
}

export function drawDoors(ctx, S, cam, t) {
  const { VW } = viewport;
  for (const d of S.doors) {
    if (d.open) continue;
    const x = d.x * TS - cam.x;
    const y = d.y1 * TS - cam.y;
    const h = (d.y2 + 1 - d.y1) * TS;
    if (x < -48 || x > VW + 48) continue;
    const k = d.need === 'gardiens' ? 'traqueur'
      : d.need === 'objectifs' ? 'braise'
      : d.need === 'boss' ? 'traqueur'
      : d.need;
    const p = PAL[k] || PAL.plasma;
    const isSpecialLock = d.need === 'objectifs' || d.need === 'boss';
    const pulse = Math.sin(t * 0.055 + d.x * 0.2);
    const by = clamp(y + h * 0.52, y + 18, y + h - 18) + Math.sin(t * 0.07 + d.x) * 1.6;
    const cx = x + TS / 2;

    ctx.save();

    // 1. Barrière intérieure spécifique à l'arme ou au verrou requis
    ctx.save();
    rr(ctx, x - 0.5, y + 2, TS + 1, h - 4, 4);
    ctx.clip();

    if (d.need === 'eventail') {
      // Rideau épais de vapeurs roses/mousseuses à disperser à l'Éventail
      const bg = ctx.createLinearGradient(x, y, x + TS, y);
      bg.addColorStop(0, 'rgba(130, 26, 88, 0.72)');
      bg.addColorStop(0.5, 'rgba(255, 118, 200, 0.48)');
      bg.addColorStop(1, 'rgba(130, 26, 88, 0.72)');
      ctx.fillStyle = bg;
      ctx.fillRect(x - 1, y, TS + 2, h);
      for (let i = 0; i < h / 9; i++) {
        const yy = y + i * 9 + 4;
        const w = Math.sin(t * 0.045 + i * 1.7) * 3.4;
        ctx.fillStyle = i % 2 ? 'rgba(255, 146, 214, 0.62)' : 'rgba(196, 224, 92, 0.58)';
        ctx.beginPath();
        ctx.arc(cx + w, yy, 6.8 + Math.sin(t * 0.065 + i) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (d.need === 'aiguille') {
      // Membrane jaune tendue et fibres vibrantes à percer à l'Aiguille
      ctx.fillStyle = 'rgba(255, 226, 58, 0.25)';
      ctx.fillRect(x - 1, y, TS + 2, h);
      ctx.strokeStyle = p.top;
      ctx.lineWidth = 1.6;
      for (const o of [4.5, 8, 11.5]) {
        ctx.beginPath();
        for (let i = 0; i <= h; i += 7) {
          const wob = Math.sin(i * 0.14 + t * 0.09 + o) * 1.3;
          if (i === 0) ctx.moveTo(x + o + wob, y + i);
          else ctx.lineTo(x + o + wob, y + i);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = p.line;
      ctx.lineWidth = 1.2;
      for (let yy = y + 12; yy < y + h - 8; yy += 22) {
        ctx.beginPath();
        ctx.moveTo(x, yy);
        ctx.quadraticCurveTo(cx, yy + 3.5, x + TS, yy - 1);
        ctx.stroke();
      }
    } else if (d.need === 'braise') {
      // Plaques calcifiées fissurées parcourues de veines incandescentes
      ctx.fillStyle = '#4a2b16';
      ctx.fillRect(x - 1, y, TS + 2, h);
      for (let i = 0; i < Math.ceil(h / 11); i++) {
        const yy = y + i * 11 + 5;
        const o = (i * 37 % 5) - 2;
        ctx.fillStyle = i % 2 ? '#c49d5e' : '#dfbe7e';
        ctx.strokeStyle = '#573a15';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(cx + o * 0.6, yy, 9.2, 6.4, o * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 148, 36, ${0.72 + pulse * 0.2})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x + 2, yy - 1.5);
        ctx.lineTo(cx + o * 0.7, yy + 1.2);
        ctx.lineTo(x + TS - 2, yy - 0.8);
        ctx.stroke();
      }
    } else if (d.need === 'gluon') {
      // Clapet musculaire vert-grenat à activer au Gluon
      const gg = ctx.createLinearGradient(x, y, x + TS, y);
      gg.addColorStop(0, '#6a1c36');
      gg.addColorStop(0.5, '#c24e70');
      gg.addColorStop(1, '#6a1c36');
      ctx.fillStyle = gg;
      ctx.fillRect(x - 1, y, TS + 2, h);
      for (let yy = y + 14; yy < y + h - 8; yy += 24) {
        ctx.fillStyle = '#154d26';
        ctx.strokeStyle = '#2d0b18';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, yy, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = p.mid;
        ctx.beginPath();
        ctx.arc(cx, yy, 2.5 + Math.sin(t * 0.1 + yy * 0.2) * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Barrière violette de plasma traqueur avec treillis vibrant
      const tg = ctx.createLinearGradient(x, y, x + TS, y);
      tg.addColorStop(0, 'rgba(62, 24, 128, 0.76)');
      tg.addColorStop(0.5, 'rgba(176, 128, 255, 0.45)');
      tg.addColorStop(1, 'rgba(62, 24, 128, 0.76)');
      ctx.fillStyle = tg;
      ctx.fillRect(x - 1, y, TS + 2, h);
      ctx.strokeStyle = p.top;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = -t * 0.35;
      for (const o of [3.5, 8, 12.5]) {
        ctx.beginPath();
        ctx.moveTo(x + o, y);
        ctx.lineTo(x + o, y + h);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Léger reflet intérieur le long des piliers de l'arche
    ctx.strokeStyle = p.mid;
    ctx.globalAlpha = 0.28 + pulse * 0.1;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + 1, y);
    ctx.lineTo(x + 1, y + h);
    ctx.moveTo(x + TS - 1, y);
    ctx.lineTo(x + TS - 1, y + h);
    ctx.stroke();
    ctx.restore();

    // 2. Arche charnue épaisse encadrant le passage (piliers, linteau, socle)
    const archW = 6.2;
    const swell = pulse * 0.55;
    for (const s of [-1, 1]) {
      const px = s < 0 ? x - archW : x + TS;
      const pilGrad = ctx.createLinearGradient(px, y, px + archW, y);
      if (s < 0) {
        pilGrad.addColorStop(0, '#4f1228');
        pilGrad.addColorStop(0.55, '#8e284b');
        pilGrad.addColorStop(1, '#c44b71');
      } else {
        pilGrad.addColorStop(0, '#c44b71');
        pilGrad.addColorStop(0.45, '#8e284b');
        pilGrad.addColorStop(1, '#4f1228');
      }
      ctx.fillStyle = pilGrad;
      ctx.strokeStyle = '#2d0818';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (s < 0) {
        ctx.moveTo(x + 1.5, y - 2);
        ctx.quadraticCurveTo(x - archW - 2.2 - swell, y + h * 0.25, x - archW + 0.5, y + h * 0.5);
        ctx.quadraticCurveTo(x - archW - 2.4 - swell, y + h * 0.78, x + 1.5, y + h + 2);
        ctx.lineTo(x + 1.5, y - 2);
      } else {
        ctx.moveTo(x + TS - 1.5, y - 2);
        ctx.quadraticCurveTo(x + TS + archW + 2.2 + swell, y + h * 0.25, x + TS + archW - 0.5, y + h * 0.5);
        ctx.quadraticCurveTo(x + TS + archW + 2.4 + swell, y + h * 0.78, x + TS - 1.5, y + h + 2);
        ctx.lineTo(x + TS - 1.5, y - 2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Striations musculaires et nœuds charnus le long du pilier
      ctx.strokeStyle = 'rgba(42, 8, 22, 0.42)';
      ctx.lineWidth = 1.1;
      for (let yy = y + 12; yy < y + h - 10; yy += 16) {
        const bx = s < 0 ? x - 3.6 : x + TS + 3.6;
        ctx.beginPath();
        ctx.moveTo(bx - s * 2.2, yy - 1.8);
        ctx.quadraticCurveTo(bx, yy + 0.8, bx + s * 1.9, yy + 2.2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 198, 218, 0.25)';
      ctx.beginPath();
      ctx.ellipse(s < 0 ? x - 2.1 : x + TS + 2.1, y + h * 0.3, 1.3, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Linteau charnu supérieur (arche ancrée au plafond)
    const topGrad = ctx.createLinearGradient(0, y - 8, 0, y + 7);
    topGrad.addColorStop(0, '#4f1228');
    topGrad.addColorStop(0.55, '#9d2d53');
    topGrad.addColorStop(1, '#c95075');
    ctx.fillStyle = topGrad;
    ctx.strokeStyle = '#2d0818';
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(x - archW - 2.5, y + 5);
    ctx.quadraticCurveTo(cx, y - 10 - swell * 0.5, x + TS + archW + 2.5, y + 5);
    ctx.quadraticCurveTo(cx, y + 11, x - archW - 2.5, y + 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Seuil charnu inférieur (ancré au sol)
    ctx.fillStyle = '#6f1d3a';
    ctx.strokeStyle = '#2d0818';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - archW - 3, y + h + 1);
    ctx.quadraticCurveTo(cx, y + h - 8.5, x + TS + archW + 3, y + h + 1);
    ctx.quadraticCurveTo(cx, y + h + 5, x - archW - 3, y + h + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Sceau organique central du projectile requis (serti dans l'arche)
    const sealR = 11.5;
    const aura = ctx.createRadialGradient(cx, by, 3, cx, by, sealR + 10);
    aura.addColorStop(0, p.mid);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.36 + pulse * 0.14;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, by, sealR + 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Griffes / tendons charnus qui agrippent le médaillon aux piliers
    ctx.fillStyle = '#7c2142';
    ctx.strokeStyle = '#2d0818';
    ctx.lineWidth = 1.4;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 14.5, by - 5.2);
      ctx.quadraticCurveTo(cx + s * 11, by - 3.6, cx + s * 9.5, by - 8.2);
      ctx.quadraticCurveTo(cx + s * 10.5, by, cx + s * 9.5, by + 8.2);
      ctx.quadraticCurveTo(cx + s * 11, by + 3.6, cx + s * 14.5, by + 5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Anneau charnu du sceau
    ctx.fillStyle = '#681b37';
    ctx.strokeStyle = '#2d0818';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, by, sealR + 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bord lumineux coloré selon l'arme
    ctx.strokeStyle = p.mid;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, by, sealR - 0.1, 0, Math.PI * 2);
    ctx.stroke();

    // Fond crème contrasté du médaillon
    const sg = ctx.createRadialGradient(cx - 2, by - 3, 1, cx, by, sealR);
    sg.addColorStop(0, '#fffaf2');
    sg.addColorStop(0.75, '#f6e7dc');
    sg.addColorStop(1, p.top);
    ctx.fillStyle = sg;
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cx, by, sealR - 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Silhouette exacte du projectile requis ou sceau de verrouillage spécial
    ctx.save();
    ctx.translate(cx + 0.4, by);
    if (d.need === 'objectifs') {
      const rem = Math.max(0, (S.objTotal || 0) - (S.objDestroyed || 0));
      ctx.fillStyle = '#5c260a';
      ctx.strokeStyle = p.line;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -1, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5cc';
      ctx.font = `700 8px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(rem), 0, -0.5);
    } else if (d.need === 'boss') {
      ctx.fillStyle = '#3c1464';
      ctx.strokeStyle = p.line;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -1.5, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe59c';
      ctx.beginPath();
      ctx.arc(-1.8, -2, 1.2, 0, Math.PI * 2);
      ctx.arc(1.8, -2, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff6b96';
      ctx.fillRect(-2.2, 1.2, 4.4, 2.2);
    } else {
      ctx.scale(1.08, 1.08);
      drawBullet(ctx, 0, 0, 1, -0.45, k, t);
    }
    ctx.restore();

    ctx.restore();
  }
}

export function drawBonus(ctx, S, cam, t) {
  const { VW } = viewport;
  for (const b of S.bonus) {
    if (b.got) continue;
    const x = b.x - cam.x;
    const bob = Math.sin(t * 0.075 + b.x * 0.08) * 2.6;
    const y = b.y - cam.y + bob;
    if (x < -28 || x > VW + 28) continue;
    const p = PAL[b.w];
    const pulse = 0.5 + 0.5 * Math.sin(t * 0.1 + b.x * 0.05);
    const tilt = -0.22 + Math.sin(t * 0.045 + b.x * 0.09) * 0.08;

    ctx.save();
    ctx.translate(x, y);

    // Lueur externe douce de l'énergie interne
    const haloR = 15 + pulse * 3.5;
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, haloR);
    halo.addColorStop(0, p.mid);
    halo.addColorStop(0.55, p.top);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.34 + pulse * 0.14;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.rotate(tilt);

    const cw = 13.4;
    const ch = 20.5;
    const cr = cw / 2;

    // 1. Enveloppe translucide de la capsule biologique
    const glassGrad = ctx.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2);
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    glassGrad.addColorStop(0.32, p.top);
    glassGrad.addColorStop(0.7, p.mid);
    glassGrad.addColorStop(1, p.bot);
    ctx.fillStyle = glassGrad;
    ctx.globalAlpha = 0.78;
    rr(ctx, -cw / 2, -ch / 2, cw, ch, cr);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 2. Intérieur clippé : lueur centrale pulsante, micro-bulles et projectile
    ctx.save();
    rr(ctx, -cw / 2 + 1, -ch / 2 + 1, cw - 2, ch - 2, cr - 1);
    ctx.clip();

    const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 9.5);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.5, p.top);
    coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.45 + pulse * 0.25;
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Micro-bulles internes qui montent doucement
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 0.018 + i * 0.34 + b.x * 0.02) % 1);
      const bx = Math.sin(t * 0.07 + i * 2.2) * 3.1;
      const by = (ch / 2 - 3) - ph * (ch - 5);
      ctx.beginPath();
      ctx.arc(bx, by, 0.9 + (i === 1 ? 0.5 : 0.2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Projectile réel suspendu au centre de la capsule
    ctx.save();
    ctx.translate(0.3, 0);
    ctx.rotate(-tilt * 0.5);
    ctx.scale(0.95, 0.95);
    drawBullet(ctx, 0, 0, 1, -0.35, b.w, t);
    ctx.restore();

    // Ombre de fond courbée à droite de la capsule pour le volume
    ctx.fillStyle = p.line;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.ellipse(cw * 0.36, 1.5, 4.2, ch * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    // 3. Bouchons organiques charnus (haut & bas)
    for (const s of [-1, 1]) {
      const capY = s < 0 ? -ch / 2 - 1.2 : ch / 2 - 4.4;
      const capGrad = ctx.createLinearGradient(-cw / 2 - 1, capY, cw / 2 + 1, capY);
      capGrad.addColorStop(0, '#3a1326');
      capGrad.addColorStop(0.45, '#7c2e50');
      capGrad.addColorStop(1, '#4c1830');
      ctx.fillStyle = capGrad;
      ctx.strokeStyle = '#240816';
      ctx.lineWidth = 1.3;
      rr(ctx, -cw / 2 - 0.8, capY, cw + 1.6, 5.6, [s < 0 ? 4.5 : 1.8, s < 0 ? 4.5 : 1.8, s < 0 ? 1.8 : 4.5, s < 0 ? 1.8 : 4.5]);
      ctx.fill();
      ctx.stroke();

      // Fin liseré lumineux de scellage entre le verre et la capsule charnue
      ctx.strokeStyle = p.top;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      const seamY = s < 0 ? capY + 5.2 : capY + 0.4;
      ctx.moveTo(-cw / 2 + 1.6, seamY);
      ctx.lineTo(cw / 2 - 1.6, seamY);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 4. Contour BD net autour du corps translucide
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 1.5;
    rr(ctx, -cw / 2, -ch / 2, cw, ch, cr);
    ctx.stroke();

    // 5. Reflet spéculaire courbe sur le verre biologique
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-cw / 2 + 2.8, -ch / 2 + 6.5);
    ctx.quadraticCurveTo(-cw / 2 + 2.1, -1, -cw / 2 + 2.9, ch / 2 - 6.8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(-cw / 2 + 3.0, -ch / 2 + 3.5, 1.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export function drawNutrients(ctx, S, cam, t) {
  const { VW } = viewport;
  for (const n of S.nutrients) {
    if (!n.got) {
      const x = n.x - cam.x;
      const y = n.y - cam.y + Math.sin(t * 0.07 + n.x) * 2;
      if (x < -14 || x > VW + 14) continue;
      const vit = n.kind === 'vit';
      const pulse = 11 + Math.sin(t * 0.1) * 1.5;
      ctx.fillStyle = vit ? 'rgba(255,170,60,.25)' : 'rgba(125,240,160,.25)';
      ctx.beginPath();
      ctx.arc(x, y, pulse, 0, 6.3);
      ctx.fill();
      if (vit) {
        ctx.fillStyle = '#ff9f1c';
        ctx.beginPath();
        ctx.arc(x, y, 6.5, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = '#ffd56b';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 6.3);
        ctx.fill();
        ctx.strokeStyle = '#ff9f1c';
        ctx.lineWidth = 0.9;
        for (let i = 0; i < 3; i++) {
          const a = i * 1.047;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(a) * 5, y - Math.sin(a) * 5);
          ctx.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5);
          ctx.stroke();
        }
      } else {
        const p = [0, 1, 2].map(i => {
          const a = t * 0.03 + i * 2.094;
          return [x + Math.cos(a) * 5, y + Math.sin(a) * 5];
        });
        ctx.strokeStyle = '#d8ffe4';
        ctx.lineWidth = 1.6;
        for (const q of p) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(q[0], q[1]);
          ctx.stroke();
        }
        ctx.fillStyle = '#3ecf74';
        ctx.strokeStyle = '#146c38';
        ctx.lineWidth = 0.9;
        for (const q of [[x, y], ...p]) {
          ctx.beginPath();
          ctx.arc(q[0], q[1], 3, 0, 6.3);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 1, y - 12, 2, 5);
      ctx.fillRect(x - 2.5, y - 10.5, 5, 2);
    }
  }
}
