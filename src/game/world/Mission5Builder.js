import { COLS, ROWS, TS } from '../../utils/constants.js';
import { makeChapterEnemy } from '../entities/ChapterEntities.js';
import { createHazard, HAZARD_FAMILIES } from '../systems/HazardSystem.js';
import {
  applyFragileMembraneTiles,
  createInteractiveElement,
  INTERACTIVE_FAMILIES,
  INTERACTIVE_LAYERS
} from '../systems/InteractiveSystem.js';
import { setGrid } from './Tiles.js';

export const MISSION5_GOAL_X = 181;

/**
 * Mission 05 : L'Anomalie (m05_noyau / 'anomalie')
 * Objectif : collecter 5 fragments de données génétiques et vaincre Le Gardien de l'Anomalie.
 */
export function buildMission5Level() {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
  setGrid(grid);

  const fill = (x1, y1, x2, y2, c) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        if (y >= 0 && y < ROWS && x >= 0 && x < COLS) grid[y][x] = c;
      }
    }
  };
  const C = (x, y) => ({ x: x * TS + 8, y: y * TS + 8, got: false });
  const frag = (tx, row) => ({ x: tx * TS + 8, y: row * TS - 8, got: false });

  const crumbs = [];
  const enemies = [];
  const checkpoints = [];
  const nutrients = [];
  const signs = [];
  const ducts = [];
  const crushers = [];
  const doors = [];
  const bonus = [];
  const hazards = [];
  const interactives = [];
  const fragileList = [];
  const fragments = [];

  const miettes = (...pts) => pts.forEach(p => crumbs.push(C(p[0], p[1])));
  const dent = (x, row = 22) => checkpoints.push({ x: x * TS + 8, y: row * TS, on: false });
  const plaque = (x, row, pages) => signs.push({ x: x * TS + 8, y: row * TS, pages, auto: false, read: false });
  const membrane = (id, tx, y1, y2, weapons = ['plasma', 'aiguille', 'braise', 'eventail', 'traqueur']) => {
    const m = createInteractiveElement({
      id,
      kind: INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE,
      variant: 'wall',
      layer: INTERACTIVE_LAYERS.MID,
      x: tx * TS + 8,
      y: (y2 - (y2 - y1) / 2) * TS + 8,
      w: 24,
      h: (y2 - y1 + 1) * TS,
      tileX: tx,
      tileY1: y1,
      tileY2: y2,
      maxHp: 4,
      acceptedWeapons: weapons
    });
    interactives.push(m);
    fragileList.push(m);
    return m;
  };

  // Enveloppe altérée de la zone de l'Anomalie
  fill(0, 0, COLS - 1, 3, 'p');
  fill(0, 0, 1, 27, 'g');
  fill(0, 4, 1, 21, 'd');
  fill(187, 0, COLS - 1, 27, 'g');
  fill(187, 4, COLS - 1, 21, 'd');
  fill(0, 22, COLS - 1, 23, 'l');
  fill(0, 24, COLS - 1, 27, 'g');
  fill(0, 26, COLS - 1, 27, 'd');

  // --- ZONE A : Seuil de l'Anomalie & Fragment 1 (2..35) ---
  plaque(6, 22, [
    "Zone altérée · L'Anomalie.",
    "Récupère les 5 fragments génétiques disséminés dans les cavités avant d'affronter le Gardien."
  ]);
  fill(11, 18, 16, 18, 'f');
  fill(20, 14, 25, 14, 'f');
  fill(28, 18, 33, 18, 'f');
  bonus.push({ w: 'traqueur', x: 13 * TS + 8, y: 17 * TS + 8, got: false, home: true, cool: 0 });
  enemies.push(makeChapterEnemy('mutant', 22, 22, { tx1: 14, tx2: 30 }));
  enemies.push(makeChapterEnemy('flyer', 27, 11));
  fragments.push(frag(22, 13));
  miettes([9, 21], [12, 17], [15, 17], [21, 13], [24, 13], [29, 17]);

  // --- ZONE B : Cavités instables & Fragment 2 caché derrière une membrane (36..72) ---
  dent(36);
  fill(41, 15, 42, 21, 'g');
  fill(45, 13, 52, 13, 'f');
  fill(56, 18, 63, 18, 'f');
  fill(48, 22, 50, 22, 'J');
  fill(54, 22, 57, 23, 'a');

  // Alcôve cachée du Fragment 2
  fill(46, 4, 46, 9, 'd');
  fill(46, 10, 54, 10, 'd');
  membrane('m5_frag_mem', 46, 6, 9);
  fragments.push(frag(51, 9));
  nutrients.push({ kind: 'vit', ...C(49, 8) });

  hazards.push(
    createHazard({
      id: 'm5_pouch_1',
      kind: HAZARD_FAMILIES.PRESSURE_POUCH,
      mount: 'floor',
      x: 61 * TS + 8,
      y: 22 * TS,
      blastRadius: 42
    }),
    createHazard({
      id: 'm5_musc_1',
      kind: HAZARD_FAMILIES.MUSCULAR_CONTRACTION,
      orientation: 'vertical',
      x: 66 * TS + 8,
      y: 14 * TS,
      w: 22,
      h: 11 * TS,
      relaxedDur: 72,
      telegraphDur: 38,
      closedDur: 44
    })
  );

  enemies.push(makeChapterEnemy('mutant', 59, 18, { tx1: 56, tx2: 63 }));
  enemies.push(makeChapterEnemy('spitter_tox', 68, 22));
  enemies.push(makeChapterEnemy('sniper', 49, 13));
  miettes([47, 12], [51, 12], [57, 17], [62, 17]);

  // --- ZONE C : Faille mutante & Fragment 3 (73..108) ---
  dent(73);
  bonus.push({ w: 'braise', x: 75 * TS + 8, y: 21 * TS + 8, got: false, home: true, cool: 0 });
  fill(78, 17, 84, 17, 'f');
  fill(87, 13, 94, 13, 'f');
  fill(97, 17, 103, 17, 'f');
  fill(85, 22, 86, 22, 'J');
  fill(94, 22, 96, 23, 'a');

  hazards.push(
    createHazard({
      id: 'm5_jet_1',
      kind: HAZARD_FAMILIES.FLUID_JET,
      dir: 'down',
      jetKind: 'acid',
      x: 90 * TS + 8,
      y: 4 * TS,
      range: 17 * TS,
      idleDur: 72,
      telegraphDur: 36,
      activeDur: 40
    }),
    createHazard({
      id: 'm5_spine_1',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      mount: 'floor',
      x: 82 * TS + 8,
      y: 22 * TS,
      w: 28,
      h: 16
    })
  );

  enemies.push(makeChapterEnemy('marker', 81, 17));
  enemies.push(makeChapterEnemy('mutant', 90, 13, { tx1: 87, tx2: 94 }));
  enemies.push(makeChapterEnemy('brut', 100, 22, { tx1: 93, tx2: 106 }));
  enemies.push(makeChapterEnemy('medic', 98, 11));
  fragments.push(frag(101, 16));
  miettes([79, 16], [83, 16], [88, 12], [93, 12], [98, 16]);

  // --- ZONE D : Mémoire enfouie & Fragments 4–5 (109..141) ---
  dent(109);
  fill(113, 18, 119, 18, 'f');
  fill(121, 14, 127, 14, 'f');
  fill(129, 10, 135, 10, 'f');
  fill(120, 22, 121, 22, 'J');
  fill(128, 18, 136, 18, 'f');
  fill(137, 15, 138, 21, 'g');
  bonus.push({ w: 'aiguille', x: 115 * TS + 8, y: 17 * TS + 8, got: false, home: true, cool: 0 });
  interactives.push(
    createInteractiveElement({
      id: 'm5_pouch_1',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      variant: 'gold',
      layer: INTERACTIVE_LAYERS.MID,
      x: 124 * TS + 8,
      y: 12 * TS + 8,
      w: 22,
      h: 22,
      substance: 'vitalite',
      anchorSide: 'bottom'
    })
  );

  // Fragment 4 en hauteur, Fragment 5 dans le couloir bas scellé par une membrane
  fragments.push(frag(132, 9));
  fill(130, 19, 130, 21, 'd');
  membrane('m5_frag_low', 129, 19, 21);
  fragments.push(frag(134, 21));

  enemies.push(makeChapterEnemy('mutant', 117, 22, { tx1: 111, tx2: 124 }));
  enemies.push(makeChapterEnemy('flyer', 125, 9));
  enemies.push(makeChapterEnemy('sniper', 133, 18));
  enemies.push(makeChapterEnemy('spawner', 135, 18));
  miettes([114, 17], [118, 17], [122, 13], [126, 13], [130, 9], [134, 9]);

  // --- ZONE E : Le Cœur de l'Anomalie · LE GARDIEN (142..186) ---
  dent(144);
  bonus.push({ w: 'traqueur', x: 145 * TS + 8, y: 21 * TS + 8, got: false, home: true, cool: 0 });
  nutrients.push({ kind: 'vit', ...C(147, 21) });
  plaque(149, 22, [
    "Cœur de l'Anomalie · LE GARDIEN.",
    "Dernier rempart avant l'archive du Projet PARASITE. Esquive ses spirales et vise son noyau."
  ]);

  fill(152, 17, 157, 17, 'f');
  fill(168, 17, 173, 17, 'f');
  fill(159, 12, 166, 12, 'f');
  fill(150, 22, 151, 22, 'J');
  fill(174, 22, 175, 22, 'J');
  nutrients.push({ kind: 'vit', ...C(162, 11) });
  miettes([154, 16], [160, 11], [165, 11], [170, 16]);

  enemies.push(
    makeChapterEnemy('boss_gardien', 164, 15, {
      tx1: 151,
      tx2: 175,
      hp: 56
    })
  );

  // Archive finale verrouillée par Le Gardien
  fill(178, 4, 178, 16, 'd');
  fill(178, 17, 178, 21, 'D');
  doors.push({ x: 178, y1: 17, y2: 21, need: 'boss', open: false });
  fill(MISSION5_GOAL_X, 18, MISSION5_GOAL_X + 2, 21, 'G');

  applyFragileMembraneTiles(fragileList, fill);

  return {
    missionId: 'm05_noyau',
    levelId: 'anomalie',
    isTraining: false,
    levelCols: COLS,
    goalX: MISSION5_GOAL_X,
    goalLabel: 'ARCHIVE',
    themeTint: 'rgba(42, 10, 68, 0.30)',
    objTotal: 0,
    objDestroyed: 0,
    crumbs,
    enemies,
    checkpoints,
    nutrients,
    signs,
    ducts,
    crushers,
    doors,
    bonus,
    talks: [],
    interactives,
    hazards,
    zones: [],
    fragments,
    fragGot: 0,
    bossDefeated: false,
    missionRadio: {
      seen: { start: false },
      text: '',
      speaker: 'slime',
      timer: 0,
      tip: 'Fragments génétiques à récupérer'
    }
  };
}
