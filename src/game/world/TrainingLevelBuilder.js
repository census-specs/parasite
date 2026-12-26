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

export const TRAINING_GOAL_X = 123;
export const TRAINING_LEVEL_COLS = 129;

export function createInitialTrainingProgress() {
  return {
    moved: false,
    jumped: false,
    absorbed: false,
    shot: false,
    killed: false,
    membraneBroken: false,
    stuckOrBounced: false,
    squeezed: false,
    bossDefeated: false,
    reachedExit: false,
    currentTip: "Déplace-toi et saute sur les plateformes d'exercice.",
    radioText: "C'est parti, recrue. Avance et montre-moi que tu tiens encore debout.",
    radioSpeaker: 'general',
    radioTimer: 260,
    seenRadio: { start: true }
  };
}

/**
 * Construit le niveau indépendant de la Mission 01 : Simulation d'entraînement.
 * Conserve les zones tutorielles 1 à 4 et ajoute un parcours combiné + arène de L'EXÉCUTEUR.
 * Ne modifie aucunement LevelBuilder.js (« La Bouche »).
 */
export function buildTrainingLevel() {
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

  const miettes = (...pts) => pts.forEach(p => crumbs.push(C(p[0], p[1])));
  const dent = (x, row = 22) => checkpoints.push({ x: x * TS + 8, y: row * TS, on: false });
  const plaque = (x, row, pages, auto = false) => signs.push({ x: x * TS + 8, y: row * TS, pages, auto, read: false });

  // Cadre fermé de la salle de simulation biologique (x: 0..128)
  fill(0, 0, COLS - 1, 3, 'p');
  fill(0, 0, 1, 27, 'g');
  fill(0, 4, 1, 21, 'd');
  fill(127, 0, COLS - 1, 27, 'g');
  fill(127, 4, COLS - 1, 21, 'd');
  fill(0, 22, COLS - 1, 23, 'l');
  fill(0, 24, COLS - 1, 27, 'g');
  fill(0, 26, COLS - 1, 27, 'd');

  // --- ZONE 1 : Déplacement & saut (2..20) ---
  plaque(6, 22, [
    "Module A · Déplacement et saut.",
    "Avance avec les flèches ou le joystick. Utilise Saut pour franchir les plateformes."
  ], false);
  fill(10, 20, 13, 20, 'f');
  fill(16, 18, 19, 18, 'f');
  miettes([8, 21], [11, 19], [12, 19], [17, 17], [18, 17]);

  // --- ZONE 2 : Absorption de ressources (21..28) ---
  plaque(22, 22, [
    "Module A · Absorption.",
    "Maintiens Avaler près des miettes ou de la poche énergétique suspendue."
  ], false);
  miettes([23, 21], [24, 21], [25, 21]);
  interactives.push(
    createInteractiveElement({
      id: 'tr_pouch_1',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      variant: 'cyan',
      layer: INTERACTIVE_LAYERS.MID,
      x: 24 * TS + 8,
      y: 19 * TS + 6,
      w: 22,
      h: 22,
      substance: 'energie',
      anchorSide: 'bottom'
    })
  );

  // --- ZONE 3 : Combat, arme bonus & rupture de membrane (29..43) ---
  dent(28);
  plaque(30, 22, [
    "Module A · Combat et armes.",
    "Touche Tirer pour éliminer la cible simulée. Ramasse la capsule jaune pour équiper l'Aiguille."
  ], false);
  bonus.push({ w: 'aiguille', x: 31 * TS + 8, y: 21 * TS + 8, got: false, home: true, cool: 0 });
  const target1 = armFoe({
    x: 36 * TS + 8,
    y: 22 * TS,
    w: 14,
    h: 12,
    dir: -1,
    x1: 33 * TS + 8,
    x2: 39 * TS + 8,
    speed: 0.45,
    alive: true,
    t: 0
  });
  target1.hp = target1.max = 2;
  enemies.push(target1);
  miettes([35, 21], [37, 21]);

  // Cloison supérieure encadrant la membrane fragile (tir Plasma ou Aiguille pour percer)
  fill(41, 4, 42, 17, 'd');
  const membrane = createInteractiveElement({
    id: 'tr_membrane_1',
    kind: INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE,
    variant: 'wall',
    layer: INTERACTIVE_LAYERS.MID,
    x: 41 * TS + 8,
    y: 20 * TS,
    w: 24,
    h: 4 * TS,
    tileX: 41,
    tileY1: 18,
    tileY2: 21,
    maxHp: 3,
    acceptedWeapons: ['plasma', 'aiguille', 'braise', 'eventail', 'traqueur']
  });
  interactives.push(membrane);
  applyFragileMembraneTiles([membrane], fill);
  plaque(40, 22, [
    "Membrane de test détectée.",
    "Tire dessus avec le Plasma ou l'Aiguille pour ouvrir le passage."
  ], false);

  // --- ZONE 4 : Adhérence, rebond élastique & passage étroit (45..66) ---
  dent(45);
  plaque(46, 22, [
    "Module A · Capacités biologiques.",
    "Colle-toi contre le pilier de gencive et maintiens Haut pour grimper."
  ], false);
  fill(48, 17, 49, 21, 'g');
  miettes([47, 20], [47, 18], [48.5, 16]);

  // Tremplin élastique menant vers une passerelle haute optionnelle
  fill(53, 22, 55, 22, 'J');
  fill(57, 17, 61, 17, 'f');
  miettes([54, 19], [58, 16], [59, 16], [60, 16]);

  // Galerie étroite souterraine : Se baisser pour couler sous le plafond bas
  fill(58, 22, 58, 23, '.');
  fill(57, 24, 64, 25, '.');
  fill(64, 22, 64, 23, '.');
  grid[26][64] = 'J';
  miettes([59, 25], [61, 25], [63, 25]);
  nutrients.push({ kind: 'vit', ...C(62, 24) });
  plaque(56, 22, [
    "Passage bas à droite.",
    "Utilise Se baisser pour y couler, ou bondis par le tremplin élastique."
  ], false);

  // --- ZONE 5 : Parcours d'obstacles combiné (67..87) ---
  dent(67);
  plaque(68, 22, [
    "Module B · Parcours combiné.",
    "Enchaîne sauts, parois collantes, épines et cibles avant l'épreuve finale."
  ], false);
  fill(71, 22, 72, 22, 'J');
  fill(74, 18, 77, 18, 'f');
  fill(79, 15, 80, 21, 'g'); // pilier d'adhérence
  fill(82, 16, 86, 16, 'f');
  hazards.push(
    createHazard({
      id: 'tr_spine_1',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      mount: 'floor',
      x: 76 * TS + 8,
      y: 22 * TS,
      w: 28,
      h: 16
    })
  );
  const target2 = armFoe({
    x: 75 * TS + 8,
    y: 18 * TS,
    w: 14,
    h: 12,
    dir: -1,
    x1: 74 * TS + 8,
    x2: 77 * TS + 8,
    speed: 0.45,
    alive: true,
    t: 0
  });
  target2.hp = target2.max = 2;
  enemies.push(target2);
  enemies.push(makeChapterEnemy('runner', 84, 22, { tx1: 81, tx2: 87, hp: 2 }));
  miettes([75, 17], [76, 17], [83, 15], [84, 15], [85, 15]);
  nutrients.push({ kind: 'vit', ...C(86, 15) });

  // --- ZONE 6 : Arène finale de L'EXÉCUTEUR (88..126) ---
  dent(88);
  bonus.push({ w: 'eventail', x: 89 * TS + 8, y: 21 * TS + 8, got: false, home: true, cool: 0 });
  plaque(90, 22, [
    "Épreuve finale · L'EXÉCUTEUR.",
    "Évite ses charges et ses orbes. Utilise les plateformes pour reprendre la hauteur."
  ], false);

  // Plateformes tactiques latérales pour le duel contre L'EXÉCUTEUR
  fill(96, 17, 100, 17, 'f');
  fill(110, 17, 114, 17, 'f');
  fill(103, 13, 107, 13, 'f');
  miettes([98, 16], [105, 12], [112, 16]);
  nutrients.push({ kind: 'vit', ...C(105, 12) });

  enemies.push(
    makeChapterEnemy('boss_exec', 109, 22, {
      tx1: 94,
      tx2: 118,
      hp: 26
    })
  );

  // Porte verrouillée tant que L'EXÉCUTEUR n'est pas vaincu
  fill(120, 4, 120, 16, 'd');
  fill(120, 17, 120, 21, 'D');
  doors.push({ x: 120, y1: 17, y2: 21, need: 'boss', open: false });

  // Portail d'extraction ('G')
  fill(TRAINING_GOAL_X, 18, TRAINING_GOAL_X + 1, 21, 'G');

  const talks = [];
  const zones = [];
  const fragments = [];

  return {
    missionId: 'm01_training',
    levelId: 'training',
    isTraining: true,
    levelCols: TRAINING_LEVEL_COLS,
    goalX: TRAINING_GOAL_X,
    goalLabel: 'EXTRACTION',
    themeTint: null,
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
    talks,
    interactives,
    hazards,
    zones,
    fragments,
    fragGot: 0,
    bossDefeated: false,
    training: createInitialTrainingProgress()
  };
}
