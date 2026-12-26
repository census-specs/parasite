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

export const MISSION4_GOAL_X = 181;

/**
 * Mission 04 : Riposte immunitaire (m04_immunite / 'immunite')
 * Objectif principal : neutraliser 3 centres de coordination immunitaire avant le Commandant.
 */
export function buildMission4Level() {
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
  const makeFoe = (kind, tx, row, extra = {}) => armFoe({
    kind,
    x: tx * TS + 8,
    y: row * TS,
    x0: tx * TS + 8,
    y0: row * TS,
    w: kind === 'lympho' ? 20 : 18,
    h: kind === 'lympho' ? 18 : 16,
    dir: -1,
    x1: (extra.tx1 !== undefined ? extra.tx1 : tx - 5) * TS + 8,
    x2: (extra.tx2 !== undefined ? extra.tx2 : tx + 5) * TS + 8,
    speed: 0.6,
    alive: true,
    t: (tx * 31) % 90,
    st: 0,
    vx: 0,
    vy: 0,
    ground: true,
    ...extra
  });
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

  // Enveloppe fortifiée de la barrière lymphatique
  fill(0, 0, COLS - 1, 3, 'p');
  fill(0, 0, 1, 27, 'g');
  fill(0, 4, 1, 21, 'd');
  fill(187, 0, COLS - 1, 27, 'g');
  fill(187, 4, COLS - 1, 21, 'd');
  fill(0, 22, COLS - 1, 23, 'l');
  fill(0, 24, COLS - 1, 27, 'g');
  fill(0, 26, COLS - 1, 27, 'd');

  // --- ZONE A : Périmètre d'alerte (2..35) ---
  plaque(6, 22, [
    "Barrière lymphatique · Riposte immunitaire.",
    "Les marqueurs te ciblent pour les snipers ! Détruis les 3 centres de coordination."
  ]);
  fill(12, 18, 17, 18, 'f');
  fill(21, 14, 27, 14, 'f');
  fill(30, 18, 34, 18, 'f');
  bonus.push({ w: 'aiguille', x: 14 * TS + 8, y: 17 * TS + 8, got: false, home: true, cool: 0 });
  enemies.push(makeChapterEnemy('sniper', 25, 14));
  enemies.push(makeChapterEnemy('marker', 32, 18));
  enemies.push(makeChapterEnemy('runner', 20, 22, { tx1: 15, tx2: 29 }));
  miettes([10, 21], [13, 17], [16, 17], [22, 13], [26, 13], [31, 17]);

  // --- ZONE B : Poste de tir & Centre 1 (36..71) ---
  dent(37);
  fill(41, 17, 42, 21, 'g');
  fill(44, 14, 51, 14, 'f');
  fill(54, 18, 60, 18, 'f');
  fill(63, 13, 69, 13, 'f');
  fill(51, 22, 53, 22, 'J');

  // Alcôve secrète en hauteur avec le Traqueur
  fill(44, 4, 44, 9, 'd');
  fill(44, 10, 52, 10, 'd');
  membrane('m4_mem_secret', 44, 6, 9);
  bonus.push({ w: 'traqueur', x: 48 * TS + 8, y: 9 * TS, got: false, home: true, cool: 0 });
  nutrients.push({ kind: 'vit', ...C(50, 8) });
  miettes([46, 8], [49, 8]);

  hazards.push(
    createHazard({
      id: 'm4_musc_1',
      kind: HAZARD_FAMILIES.MUSCULAR_CONTRACTION,
      orientation: 'vertical',
      x: 56 * TS + 8,
      y: 12 * TS,
      w: 22,
      h: 9 * TS,
      relaxedDur: 78,
      telegraphDur: 40,
      closedDur: 46
    }),
    createHazard({
      id: 'm4_spine_1',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      mount: 'floor',
      x: 61 * TS + 8,
      y: 22 * TS,
      w: 28,
      h: 16
    })
  );

  enemies.push(makeChapterEnemy('medic', 57, 13));
  enemies.push(makeChapterEnemy('brut', 62, 22, { tx1: 58, tx2: 68 }));
  enemies.push(makeChapterEnemy('sniper', 66, 13));
  enemies.push(makeChapterEnemy('node_obj', 68, 22, { hp: 12, objTheme: 'immune' }));
  miettes([46, 13], [50, 13], [56, 17], [59, 17], [65, 12]);

  // --- ZONE C : Bastion vertical & Centre 2 (72..108) ---
  dent(72);
  fill(76, 18, 81, 18, 'f');
  fill(84, 15, 85, 21, 'g');
  fill(87, 12, 94, 12, 'f');
  fill(96, 18, 102, 18, 'f');
  fill(79, 22, 82, 23, 'a');
  fill(82, 22, 83, 22, 'J');
  bonus.push({ w: 'gluon', x: 78 * TS + 8, y: 17 * TS + 8, got: false, home: true, cool: 0 });
  interactives.push(
    createInteractiveElement({
      id: 'm4_pouch_1',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      variant: 'gold',
      layer: INTERACTIVE_LAYERS.MID,
      x: 90 * TS + 8,
      y: 10 * TS + 8,
      w: 22,
      h: 22,
      substance: 'vitalite',
      anchorSide: 'bottom'
    })
  );

  hazards.push(
    createHazard({
      id: 'm4_jet_1',
      kind: HAZARD_FAMILIES.FLUID_JET,
      dir: 'down',
      jetKind: 'acid',
      x: 92 * TS + 8,
      y: 4 * TS,
      range: 17 * TS,
      idleDur: 80,
      telegraphDur: 38,
      activeDur: 42
    })
  );

  enemies.push(makeFoe('neutro', 89, 22, { tx1: 86, tx2: 96 }));
  enemies.push(makeChapterEnemy('marker', 90, 12));
  enemies.push(makeChapterEnemy('medic', 98, 12));
  enemies.push(makeChapterEnemy('runner', 99, 18, { tx1: 96, tx2: 102 }));
  enemies.push(makeChapterEnemy('node_obj', 105, 22, { hp: 12, objTheme: 'immune' }));
  miettes([77, 17], [88, 11], [93, 11], [97, 17], [101, 17]);

  // --- ZONE D : Ligne de défense finale & Centre 3 (109..140) ---
  dent(109);
  fill(113, 4, 113, 15, 'd');
  membrane('m4_mem_gate', 113, 16, 21);

  fill(118, 17, 123, 17, 'f');
  fill(126, 13, 132, 13, 'f');
  fill(124, 22, 125, 22, 'J');
  bonus.push({ w: 'eventail', x: 120 * TS + 8, y: 16 * TS + 8, got: false, home: true, cool: 0 });
  hazards.push(
    createHazard({
      id: 'm4_pouch_h1',
      kind: HAZARD_FAMILIES.PRESSURE_POUCH,
      mount: 'floor',
      x: 130 * TS + 8,
      y: 22 * TS,
      blastRadius: 40
    })
  );

  enemies.push(makeFoe('lympho', 123, 22, { tx1: 116, tx2: 134 }));
  enemies.push(makeChapterEnemy('sniper', 129, 13));
  enemies.push(makeChapterEnemy('marker', 121, 17));
  enemies.push(makeChapterEnemy('medic', 134, 15));
  enemies.push(makeChapterEnemy('node_obj', 138, 22, { hp: 12, objTheme: 'immune' }));
  nutrients.push({ kind: 'vit', ...C(128, 12) });
  miettes([119, 16], [122, 16], [127, 12], [131, 12]);

  // Porte verrouillée tant que les 3 centres ne sont pas neutralisés
  fill(142, 4, 142, 16, 'd');
  fill(142, 17, 142, 21, 'D');
  doors.push({ x: 142, y1: 17, y2: 21, need: 'objectifs', open: false });

  // --- ZONE E : Arène multi-étages du COMMANDANT IMMUNITAIRE (143..186) ---
  dent(145);
  bonus.push({ w: 'traqueur', x: 146 * TS + 8, y: 21 * TS + 8, got: false, home: true, cool: 0 });
  nutrients.push({ kind: 'vit', ...C(148, 21) });
  plaque(149, 22, [
    "Quartier général immunitaire · LE COMMANDANT.",
    "Change d'étage pour briser les zones de confinement et esquiver ses tirs guidés."
  ]);

  fill(152, 17, 157, 17, 'f');
  fill(168, 17, 173, 17, 'f');
  fill(159, 12, 166, 12, 'f');
  fill(150, 22, 151, 22, 'J');
  fill(174, 22, 175, 22, 'J');
  nutrients.push({ kind: 'vit', ...C(162, 11) });
  miettes([154, 16], [160, 11], [165, 11], [170, 16]);

  enemies.push(
    makeChapterEnemy('boss_commandant', 164, 14, {
      tx1: 151,
      tx2: 175,
      hp: 48
    })
  );

  // Sortie verrouillée par le Commandant
  fill(178, 4, 178, 16, 'd');
  fill(178, 17, 178, 21, 'D');
  doors.push({ x: 178, y1: 17, y2: 21, need: 'boss', open: false });
  fill(MISSION4_GOAL_X, 18, MISSION4_GOAL_X + 2, 21, 'G');

  applyFragileMembraneTiles(fragileList, fill);

  return {
    missionId: 'm04_immunite',
    levelId: 'immunite',
    isTraining: false,
    levelCols: COLS,
    goalX: MISSION4_GOAL_X,
    goalLabel: 'BASTION FRANCHI',
    themeTint: 'rgba(26, 22, 74, 0.28)',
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
      speaker: 'general',
      timer: 0,
      tip: 'Centres de coordination à couper'
    }
  };
}
