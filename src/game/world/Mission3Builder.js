import { COLS, ROWS, TS } from '../../utils/constants.js';
import { makeChapterEnemy } from '../entities/ChapterEntities.js';
import { armFoe } from '../entities/Enemies.js';
import { createHazard, HAZARD_FAMILIES } from '../systems/HazardSystem.js';
import {
  applyFragileMembraneTiles,
  createInteractiveElement,
  INTERACTIVE_FAMILIES,
  INTERACTIVE_LAYERS
} from '../systems/InteractiveSystem.js';
import { setGrid } from './Tiles.js';

export const MISSION3_GOAL_X = 181;

/**
 * Mission 03 : Territoire contaminé (m03_oesophage / 'contamine')
 * Objectif principal : détruire 3 foyers de contamination pour ouvrir la porte du Colosse Microbien.
 */
export function buildMission3Level() {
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

  const miettes = (...pts) => pts.forEach(p => crumbs.push(C(p[0], p[1])));
  const dent = (x, row = 22) => checkpoints.push({ x: x * TS + 8, y: row * TS, on: false });
  const plaque = (x, row, pages) => signs.push({ x: x * TS + 8, y: row * TS, pages, auto: false, read: false });
  const makeFoe = (kind, tx, row, extra = {}) => {
    const e = armFoe({
      kind,
      x: tx * TS + 8,
      y: row * TS,
      x0: tx * TS + 8,
      y0: row * TS,
      w: 14,
      h: kind === 'tir' ? 14 : 12,
      dir: -1,
      x1: (extra.tx1 !== undefined ? extra.tx1 : tx - 4) * TS + 8,
      x2: (extra.tx2 !== undefined ? extra.tx2 : tx + 4) * TS + 8,
      speed: 0.55,
      alive: true,
      t: (tx * 23) % 80,
      st: 0,
      vx: 0,
      vy: 0,
      ground: true,
      ...extra
    });
    return e;
  };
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

  // Enveloppe du conduit contaminé
  fill(0, 0, COLS - 1, 3, 'p');
  fill(0, 0, 1, 27, 'g');
  fill(0, 4, 1, 21, 'd');
  fill(187, 0, COLS - 1, 27, 'g');
  fill(187, 4, COLS - 1, 21, 'd');
  fill(0, 22, COLS - 1, 23, 'l');
  fill(0, 24, COLS - 1, 27, 'g');
  fill(0, 26, COLS - 1, 27, 'd');

  // --- ZONE A : Entrée contaminée (2..36) ---
  plaque(6, 22, [
    "Secteur digestif · Territoire contaminé.",
    "Détruis les 3 foyers de contamination verts pour ouvrir l'antre du Colosse Microbien."
  ]);
  fill(11, 18, 15, 18, 'f');
  fill(19, 15, 24, 15, 'f');
  fill(28, 18, 33, 18, 'f');
  fill(16, 22, 18, 23, 'a'); // petite flaque acide
  fill(14, 22, 15, 22, 'J');
  bonus.push({ w: 'aiguille', x: 13 * TS + 8, y: 17 * TS + 8, got: false, home: true, cool: 0 });

  enemies.push(makeChapterEnemy('runner', 21, 22, { tx1: 19, tx2: 29 }));
  enemies.push(makeChapterEnemy('spitter_tox', 22, 15));
  enemies.push(makeChapterEnemy('flyer', 30, 12));
  miettes([9, 21], [12, 17], [14, 17], [20, 14], [23, 14], [29, 17], [32, 17]);

  // --- ZONE B : Colonie inférieure & Foyer 1 (37..72) ---
  dent(38);
  fill(42, 4, 42, 15, 'd');
  membrane('m3_mem_1', 42, 16, 21);

  // Voie haute (raccourci / attaque plongeante) et voie basse (Foyer 1)
  fill(46, 17, 52, 17, 'f');
  fill(56, 14, 63, 14, 'f');
  fill(49, 22, 50, 22, 'J');
  fill(64, 18, 69, 18, 'f');
  hazards.push(
    createHazard({
      id: 'm3_jet_1',
      kind: HAZARD_FAMILIES.FLUID_JET,
      dir: 'down',
      jetKind: 'acid',
      x: 54 * TS + 8,
      y: 4 * TS,
      range: 17 * TS,
      idleDur: 90,
      telegraphDur: 44,
      activeDur: 44
    }),
    createHazard({
      id: 'm3_spine_1',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      mount: 'floor',
      x: 61 * TS + 8,
      y: 22 * TS,
      w: 28,
      h: 16
    })
  );

  // Alcôve secrète en hauteur avec la Braise
  fill(55, 4, 55, 9, 'd');
  fill(55, 10, 62, 10, 'd');
  fill(55, 10, 55, 13, 'd');
  membrane('m3_mem_secret', 55, 6, 9);
  bonus.push({ w: 'braise', x: 59 * TS + 8, y: 9 * TS, got: false, home: true, cool: 0 });
  nutrients.push({ kind: 'vit', ...C(61, 8) });
  miettes([57, 8], [58, 8], [60, 8]);

  // Foyer de contamination 1
  enemies.push(makeChapterEnemy('node_obj', 66, 22, { hp: 10, objTheme: 'contamine' }));
  enemies.push(makeChapterEnemy('brut', 59, 22, { tx1: 55, tx2: 65 }));
  enemies.push(makeChapterEnemy('runner', 49, 17, { tx1: 46, tx2: 52 }));
  enemies.push(makeFoe('tir', 67, 18, { tx1: 64, tx2: 69 }));
  interactives.push(
    createInteractiveElement({
      id: 'm3_pouch_1',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      variant: 'cyan',
      layer: INTERACTIVE_LAYERS.MID,
      x: 47 * TS + 8,
      y: 19 * TS + 8,
      w: 22,
      h: 22,
      substance: 'energie',
      anchorSide: 'bottom'
    })
  );
  miettes([47, 16], [51, 16], [58, 13], [60, 13], [66, 17]);

  // --- ZONE C : Cavités toxiques & Foyer 2 (73..108) ---
  dent(73);
  plaque(75, 22, [
    "Cavités toxiques.",
    "Les poches sous pression gonflent avant d'éclater. Détruis le nid pondeur pour stopper les renforts."
  ]);
  fill(78, 16, 79, 21, 'g'); // pilier collant
  fill(81, 15, 86, 15, 'f');
  fill(89, 19, 95, 19, 'f');
  fill(97, 13, 104, 13, 'f');
  fill(84, 22, 87, 23, 'a');
  fill(82, 22, 83, 22, 'J');
  bonus.push({ w: 'eventail', x: 83 * TS + 8, y: 14 * TS + 8, got: false, home: true, cool: 0 });

  hazards.push(
    createHazard({
      id: 'm3_pouch_h1',
      kind: HAZARD_FAMILIES.PRESSURE_POUCH,
      mount: 'floor',
      x: 91 * TS + 8,
      y: 22 * TS,
      blastRadius: 38
    }),
    createHazard({
      id: 'm3_musc_1',
      kind: HAZARD_FAMILIES.MUSCULAR_CONTRACTION,
      orientation: 'vertical',
      x: 96 * TS + 8,
      y: 16 * TS,
      w: 22,
      h: 10 * TS,
      relaxedDur: 85,
      telegraphDur: 45,
      closedDur: 48
    })
  );

  enemies.push(makeChapterEnemy('spawner', 93, 19));
  enemies.push(makeChapterEnemy('spitter_tox', 100, 13));
  enemies.push(makeChapterEnemy('flyer', 87, 10));
  enemies.push(makeChapterEnemy('node_obj', 103, 22, { hp: 10, objTheme: 'contamine' }));
  nutrients.push({ kind: 'vit', ...C(101, 12) });
  miettes([82, 14], [85, 14], [90, 18], [94, 18], [98, 12], [102, 12]);

  // --- ZONE D : Galerie bactérienne & Foyer 3 (109..141) ---
  dent(109);
  fill(113, 18, 118, 18, 'f');
  fill(121, 15, 128, 15, 'f');
  fill(131, 19, 136, 19, 'f');
  fill(119, 22, 120, 22, 'J');
  bonus.push({ w: 'gluon', x: 115 * TS + 8, y: 17 * TS + 8, got: false, home: true, cool: 0 });

  hazards.push(
    createHazard({
      id: 'm3_jet_2',
      kind: HAZARD_FAMILIES.FLUID_JET,
      dir: 'up',
      jetKind: 'mucus',
      x: 129 * TS + 8,
      y: 22 * TS,
      range: 10 * TS,
      idleDur: 70,
      telegraphDur: 36,
      activeDur: 54
    }),
    createHazard({
      id: 'm3_spine_2',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      mount: 'ceiling',
      x: 124 * TS + 8,
      y: 4 * TS,
      w: 32,
      h: 16
    })
  );

  enemies.push(makeChapterEnemy('brut', 124, 22, { tx1: 116, tx2: 132 }));
  enemies.push(makeChapterEnemy('runner', 125, 15, { tx1: 121, tx2: 128 }));
  enemies.push(makeChapterEnemy('flyer', 133, 12));
  enemies.push(makeChapterEnemy('spawner', 134, 19));
  enemies.push(makeChapterEnemy('node_obj', 138, 22, { hp: 10, objTheme: 'contamine' }));
  miettes([114, 17], [117, 17], [122, 14], [127, 14], [132, 18], [136, 18]);

  // Porte verrouillée tant que les 3 foyers ne sont pas détruits
  fill(142, 4, 142, 16, 'd');
  fill(142, 17, 142, 21, 'D');
  doors.push({ x: 142, y1: 17, y2: 21, need: 'objectifs', open: false });

  // --- ZONE E : Arène du COLOSSE MICROBIEN (143..186) ---
  dent(145);
  bonus.push({ w: 'braise', x: 146 * TS + 8, y: 21 * TS + 8, got: false, home: true, cool: 0 });
  nutrients.push({ kind: 'vit', ...C(148, 21) });
  plaque(149, 22, [
    "Centre de reproduction · LE COLOSSE MICROBIEN.",
    "Attends que ses kystes jaunes s'ouvrent, puis frappe fort en utilisant les plateformes hautes."
  ]);

  fill(153, 17, 158, 17, 'f');
  fill(167, 17, 172, 17, 'f');
  fill(160, 12, 165, 12, 'f');
  nutrients.push({ kind: 'vit', ...C(162, 11) });
  miettes([155, 16], [161, 11], [164, 11], [169, 16]);

  enemies.push(
    makeChapterEnemy('boss_colosse', 168, 22, {
      tx1: 151,
      tx2: 176,
      hp: 42
    })
  );

  // Sortie verrouillée par le boss
  fill(178, 4, 178, 16, 'd');
  fill(178, 17, 178, 21, 'D');
  doors.push({ x: 178, y1: 17, y2: 21, need: 'boss', open: false });
  fill(MISSION3_GOAL_X, 18, MISSION3_GOAL_X + 2, 21, 'G');

  applyFragileMembraneTiles(fragileList, fill);

  return {
    missionId: 'm03_oesophage',
    levelId: 'contamine',
    isTraining: false,
    levelCols: COLS,
    goalX: MISSION3_GOAL_X,
    goalLabel: 'CONDUIT PURGÉ',
    themeTint: 'rgba(62, 54, 10, 0.24)',
    objTotal: 3,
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
    fragments: [],
    fragGot: 0,
    bossDefeated: false,
    missionRadio: {
      seen: { start: false },
      text: '',
      speaker: 'slime',
      timer: 0,
      tip: 'Foyers de contamination à détruire'
    }
  };
}
