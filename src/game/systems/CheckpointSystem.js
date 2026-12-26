import { persistSave } from '../../services/SaveManager.js';
import { idx } from '../../utils/helpers.js';

export function saveRun(save, S) {
  save.run = {
    level: S.levelId || 'bouche',
    missionId: S.missionId || 'm02_bouche',
    cp: { x: S.cp.x, y: S.cp.y },
    lives: S.lives,
    deaths: S.deaths,
    frames: S.frames,
    slots: S.slots.map(s => s && { ...s }),
    active: S.active,
    doors: idx(S.doors, d => d.open),
    brokenMembranes: idx(S.interactives || [], it => it.kind === 'fragile_membrane' && it.destroyed),
    absorbedPouches: idx(S.interactives || [], it => it.kind === 'absorbable_pouch' && it.absorbed),
    got: idx(S.crumbs, c => c.got),
    nut: idx(S.nutrients, n => n.got),
    cps: idx(S.checkpoints, k => k.on),
    signs: idx(S.signs, g => g.read),
    destroyedNodes: idx(S.enemies || [], e => e.kind === 'node_obj' && !e.alive),
    collectedFragments: idx(S.fragments || [], f => f.got),
    bossDefeated: !!S.bossDefeated
  };
  persistSave(save);
}

export function lifeLost(save, S) {
  if (!save.run) return;
  if (S.lives <= 0) save.run = null;
  else {
    save.run.lives = S.lives;
    save.run.deaths = S.deaths;
  }
  persistSave(save);
}
