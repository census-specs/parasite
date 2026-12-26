import { H0, PAL, WEAPONS } from '../../utils/constants.js';
import { ensureLevelCache, viewport } from '../engine/Camera.js';
import { skin } from '../entities/Slime.js';
import { drawBackground, drawVignette } from './BackgroundRenderer.js';
import { drawAim, drawBubble, drawBullet, drawBullets, drawGas, drawParts, drawShots } from './EffectsRenderer.js';
import { drawBars, drawEnemies, drawWeakness } from './EnemyRenderer.js';
import {
  drawAcid,
  drawBonus,
  drawCheckpoints,
  drawCrumbs,
  drawCrushers,
  drawDoors,
  drawDucts,
  drawGoal,
  drawMembranes,
  drawNutrients,
  drawSigns,
  drawWater,
  makeLevelCache
} from './EnvironmentRenderer.js';
import { drawForeground } from './ForegroundRenderer.js';
import { LEVEL1_LIQUIDS } from '../world/Level1Liquids.js';
import { LEVEL1_ORGANIC_STRUCTURES } from '../world/OrganicDecorations.js';
import { drawLiquidLayer, LIQUID_LAYERS } from './BiologicalLiquidLibrary.js';
import { drawHazardLayer } from './HazardLibrary.js';
import { drawInteractiveLayer } from './InteractiveLibrary.js';
import { INTERACTIVE_LAYERS } from '../systems/InteractiveSystem.js';
import { drawBossBar, drawFragments, drawZonesAndMarks } from './ChapterEntityRenderer.js';
import { drawHUD } from './HUDRenderer.js';
import { drawMidBackground } from './MidgroundRenderer.js';
import { drawOrganicLayer, ORGANIC_LAYERS } from './OrganicStructureLibrary.js';
import { drawRider, drawSlime } from './SlimeRenderer.js';

function makePreviewSlime(S, extra = {}) {
  return {
    ...S.sl,
    spawn: 1,
    onGround: true,
    stick: null,
    floating: false,
    ride: null,
    held: 0,
    abs: 0,
    tox: 0,
    inv: 0,
    k: 0,
    vx: 0,
    vy: 0,
    w: H0,
    h: H0,
    vis: { w: H0, h: H0 },
    face: 1,
    aim: null,
    lastAim: [1, 0],
    fireCd: 0,
    ...extra
  };
}

export function drawMascot(el, S, tick, zoom) {
  if (!el) return;
  const w = el.clientWidth;
  const h = el.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (el.width !== W || el.height !== H) {
    el.width = W;
    el.height = H;
  }
  const c = el.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  c.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
  const previewS = { ...S, dead: 0, wpn: 'plasma', sl: makePreviewSlime(S) };
  drawSlime(c, previewS, { x: previewS.sl.x - w / zoom / 2, y: previewS.sl.y - h / zoom + 5 }, tick);
}

export function drawMenus(S, tick, activeScreen, menuRefs) {
  skin('plasma');
  if (activeScreen === 'arsenal') {
    Object.keys(WEAPONS).forEach((k, i) => {
      const el = menuRefs.gunCanvases[k];
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const Wpx = Math.round(w * dpr);
      const Hpx = Math.round(h * dpr);
      if (el.width !== Wpx || el.height !== Hpx) {
        el.width = Wpx;
        el.height = Hpx;
      }
      const c = el.getContext('2d');
      const z = 2.2;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, el.width, el.height);
      c.setTransform(dpr * z, 0, 0, dpr * z, 0, 0);
      const W = w / z;
      const H = h / z;
      const baseOff = 5;
      const sy = H - baseOff - H0 * 0.44;
      skin(k);
      const previewS = {
        ...S,
        dead: 0,
        wpn: k,
        sl: makePreviewSlime(S, {
          aim: [1, 0],
          lastAim: [1, 0],
          fireCd: WEAPONS[k].rate - (tick % WEAPONS[k].rate)
        })
      };
      const cam0 = { x: previewS.sl.x - 19, y: previewS.sl.y - H + baseOff };
      drawSlime(c, previewS, cam0, tick + i * 9, { forceArmAim: true });
      const n = WEAPONS[k].n || 1;
      const gap = k === 'braise' ? 40 : 24;
      const muzzleX = 34;
      for (let j = 0; j < 4; j++) {
        const d = muzzleX + ((tick * 1.2) % gap) + j * gap;
        if (d > W - 4) continue;
        for (let q = 0; q < n; q++) {
          const a = (q - (n - 1) / 2) * 0.24;
          drawBullet(
            c,
            d,
            sy + Math.sin(a) * (d - muzzleX) + (k === 'gluon' ? -Math.abs(Math.sin(d * 0.07)) * 7 + 3 : k === 'traqueur' ? Math.sin(d * 0.08) * 5 : 0),
            1,
            Math.sin(a),
            k,
            tick
          );
        }
      }
    });
    skin('plasma');
  }
  if (activeScreen === 'menu' && menuRefs.hero) {
    drawMascot(menuRefs.hero, S, tick, menuRefs.hero.clientHeight / 30);
  }
}

export function drawFrame(ctx, cv, S, cam, tick, state, intro, shake, activeScreen, menuRefs, onColorChange) {
  const { VW, VH, K, cacheScale } = viewport;
  const t = tick;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.setTransform(K, 0, 0, K, 0, 0);
  let nextShake = shake;
  if (nextShake > 0) {
    nextShake--;
    ctx.translate((Math.random() - 0.5) * nextShake * 0.5, (Math.random() - 0.5) * nextShake * 0.5);
  }
  drawBackground(ctx, cam, t);
  drawMidBackground(ctx, cam);
  if (state === 'menu') {
    drawVignette(ctx);
    drawMenus(S, t, activeScreen, menuRefs);
    return nextShake;
  }
  if (S.isTraining && state !== 'menu') {
    ctx.fillStyle = 'rgba(8, 34, 24, 0.56)';
    ctx.fillRect(0, 0, VW, VH);
    const step = 32;
    const gx0 = -(cam.x * 0.35 % step);
    const gy0 = -(cam.y * 0.35 % step);
    ctx.strokeStyle = 'rgba(110, 245, 165, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = gx0; x < VW; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, VH);
    }
    for (let y = gy0; y < VH; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(VW, y);
    }
    ctx.stroke();
  } else if (S.themeTint && state !== 'menu') {
    ctx.fillStyle = S.themeTint;
    ctx.fillRect(0, 0, VW, VH);
  }
  const isBouche = S.levelId === 'bouche';
  if (isBouche) {
    drawOrganicLayer(ctx, LEVEL1_ORGANIC_STRUCTURES, ORGANIC_LAYERS.BACK, cam, t);
    drawLiquidLayer(ctx, LEVEL1_LIQUIDS, LIQUID_LAYERS.BACK, cam, t);
  }
  drawInteractiveLayer(ctx, S, INTERACTIVE_LAYERS.BACK, cam, t);
  const cache = ensureLevelCache(makeLevelCache);
  if (cache) ctx.drawImage(cache, cam.x * cacheScale, cam.y * cacheScale, VW * cacheScale, VH * cacheScale, 0, 0, VW, VH);
  if (isBouche) {
    drawOrganicLayer(ctx, LEVEL1_ORGANIC_STRUCTURES, ORGANIC_LAYERS.MID, cam, t);
    drawLiquidLayer(ctx, LEVEL1_LIQUIDS, LIQUID_LAYERS.MID, cam, t);
  }
  const isReading = state === 'read';
  drawDucts(ctx, S, cam, t);
  drawGoal(ctx, cam, t, S.goalX, S.goalLabel, S.isTraining);
  drawCheckpoints(ctx, S, cam, t);
  drawSigns(ctx, S, cam, t, isReading);
  drawCrumbs(ctx, S, cam, t);
  drawFragments(ctx, S, cam, t);
  drawBonus(ctx, S, cam, t);
  drawNutrients(ctx, S, cam, t);
  drawEnemies(ctx, S, cam, t);
  drawCrushers(ctx, S, cam);
  drawDoors(ctx, S, cam, t);
  drawInteractiveLayer(ctx, S, INTERACTIVE_LAYERS.MID, cam, t);
  drawHazardLayer(ctx, S, cam, t);
  drawZonesAndMarks(ctx, S, cam, t);
  drawWeakness(ctx, S, cam, t);
  drawBars(ctx, S, cam);
  skin(S.wpn);
  if (onColorChange) onColorChange(PAL[S.wpn].mid);
  if (S.sl.ride) drawRider(ctx, S, cam, t);
  else if (!S.sl.held && !(S.sl.inv > 0 && S.sl.stun === 0 && (t & 7) < 3)) {
    drawSlime(ctx, S, cam, t);
  }
  drawBullets(ctx, S, cam, t);
  drawAim(ctx, S, cam, t);
  drawMembranes(ctx, cam, t);
  drawParts(ctx, cam);
  drawWater(ctx, cam, t);
  drawAcid(ctx, cam, t);
  drawGas(ctx, S, cam, t);
  drawShots(ctx, S, cam, t);
  drawBubble(ctx, S, cam);
  if (isBouche) {
    drawOrganicLayer(ctx, LEVEL1_ORGANIC_STRUCTURES, ORGANIC_LAYERS.FRONT, cam, t);
    drawLiquidLayer(ctx, LEVEL1_LIQUIDS, LIQUID_LAYERS.FRONT, cam, t);
    drawForeground(ctx, cam, t);
  }
  drawVignette(ctx);
  drawBossBar(ctx, S);
  drawHUD(ctx, S, t, intro);
  return nextShake;
}
