import { COLS, GX, ROWS, TS } from '../../utils/constants.js';
import { armFoe, populate } from '../entities/Enemies.js';
import { applyFragileMembraneTiles } from '../systems/InteractiveSystem.js';
import { buildLevel1Hazards } from './Level1Hazards.js';
import { buildLevel1Interactives } from './Level1Interactives.js';
import { DOOR_DEFS } from './LevelData.js';
import { setGrid } from './Tiles.js';

export function buildLevel() {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
  setGrid(grid);

  const fill = (x1, y1, x2, y2, c) => {
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) grid[y][x] = c;
  };
  const C = (x, y) => ({ x: x * TS + 8, y: y * TS + 8, got: false });
  const crumbs = [];
  const enemies = [];
  const checkpoints = [];
  const nutrients = [];
  const signs = [];
  const ducts = [];
  const crushers = [];
  const miettes = (...a) => a.forEach(p => crumbs.push(C(p[0], p[1])));
  const soin = (kind, x, y) => nutrients.push({ kind, ...C(x, y) });
  const dent = (x, row = 22) => checkpoints.push({ x: x * TS + 8, y: row * TS, on: false });
  const plaque = (x, row, pages, auto) => signs.push({ x: x * TS + 8, y: row * TS, pages, auto: !!auto, read: false });
  const P = a => a.map(p => [p[0] * TS, p[1] * TS]);
  const mob = o => {
    const e = { alive: true, t: 0, state: 0, st: 0, cd: 60, dir: -1, x0: o.x, ...o };
    enemies.push(e);
    return e;
  };
  const bact = (x, row, a, b, speed) => enemies.push({ x: x * TS + 8, y: row * TS, w: 14, h: 12, dir: -1, x1: a * TS + 8, x2: b * TS + 8, speed, alive: true, t: 0 });
  const ging = (x, row, a, b) => enemies.push({ kind: 'ging', x: x * TS + 8, y: row * TS, w: 16, h: 11, dir: 1, x1: a * TS, x2: b * TS, speed: 0.3, alive: true, t: 0 });
  const globule = (x, row, amp, per) => enemies.push({ kind: 'wbc', x: x * TS + 8, y0: row * TS, y: row * TS, amp, per, w: 14, h: 14, alive: true, t: 0 });
  const goutte = (x, t) => enemies.push({ kind: 'drip', x: x * TS + 8, y: 4 * TS + 6, w: 12, h: 10, alive: true, t });
  const machoire = x => crushers.push({ x: x * TS, y0: 236, y: 236, w: 30, h: 44, state: 0, st: 0, vy: 0 });
  const galerie = (entree, sortie, haut, bas) => {
    fill(entree, 22, entree, haut - 1, '.');
    fill(entree - 1, haut, sortie, bas, '.');
    fill(sortie, 22, sortie, haut - 1, '.');
    grid[bas + 1][sortie] = 'J';
  };

  // cadre : palais (p), lèvres et joues (g), plancher de la bouche (l) sur la chair (g) et soubassement dense (d)
  fill(0, 0, COLS - 1, 3, 'p');
  fill(0, 0, 1, 27, 'g');
  fill(COLS - 2, 0, COLS - 1, 27, 'g');
  fill(0, 4, 1, 21, 'd');
  fill(COLS - 2, 4, COLS - 1, 21, 'd');
  fill(0, 22, COLS - 1, 23, 'l');
  fill(0, 24, COLS - 1, 27, 'g');
  fill(0, 26, 26, 27, 'd');
  fill(55, 26, 116, 27, 'd');
  fill(129, 26, COLS - 1, 27, 'd');

  /* 1. LÈVRES ET GENCIVES (2-33) : marcher, avaler, sauter, coller, couler */
  plaque(7, 22, [
    "Psst ! Les petites plaques se lisent. Touche l'écran pour faire avancer le texte.",
    "Le joystick déplace. Le bouton à double flèche saute, la flèche vers le bas te baisse.",
    "Bouton cible : un tap tire devant toi. Maintiens-le et glisse le pouce pour viser.",
    "Devant une autre plaque, touche l'écran pour l'ouvrir."
  ], true);
  plaque(11, 22, [
    "Le bouton Avaler aspire les miettes, les bonus et les ennemis presque vaincus.",
    "Elles restent coincées entre les dents du gamin. Tant mieux pour toi."
  ]);
  miettes([9, 21], [10, 21]);
  fill(13, 4, 14, 5, 'd');
  fill(13, 6, 14, 8, 't');
  fill(13, 20, 14, 21, 't');
  fill(15, 4, 15, 21, 'm');
  fill(17, 4, 18, 5, 'd');
  fill(17, 6, 18, 9, 't');
  fill(17, 19, 18, 21, 't');
  miettes([13, 17], [14, 17], [17, 16], [18, 16]);
  plaque(20, 22, [
    "La gencive est humide et gluante : pousse contre elle et tu colles.",
    "Joystick HAUT pour grimper. SAUT pour bondir loin de la paroi.",
    "L'émail des dents, lui, glisse : impossible de s'y coller."
  ]);
  fill(22, 17, 24, 21, 'g');
  miettes([21, 20], [21, 18], [23, 15]);
  plaque(26, 22, [
    "Une fente entre la dent et la gencive : la poche gingivale. Bouton SE BAISSER pour y couler.",
    "Porphyromonas gingivalis adore s'y cacher. Son gaz soufré pique : avale-la vite !",
    "Au fond, un ligament élastique te renverra dehors."
  ]);
  galerie(28, 32, 24, 25);
  miettes([28, 25], [30, 25], [32, 20]);
  soin('vit', 31, 24);
  ging(30, 26, 29, 32);

  /* 2. LE LAC DE SALIVE (34-55) : nager, éviter le lysozyme, canal salivaire vers la voie haute */
  dent(35);
  plaque(31, 22, [
    "Un rideau de gaz soufré. Aucun passage... sauf si tu le souffles.",
    "Les capsules remplissent les trois carrés en bas de l'écran. Touche un carré pour activer son pouvoir, retouche-le pour revenir au Plasma.",
    "La capsule rose, derrière toi près de la première gencive, contient l'Éventail : il disperse les gaz."
  ]);
  plaque(36, 22, [
    "Le lac de salive. Un adulte en fabrique environ un litre par jour.",
    "Dans l'eau : SAUT pour monter, bouton SE BAISSER pour plonger. Près de la surface, SAUT te fait sortir.",
    "Le lysozyme qui goutte du palais est une enzyme qui détruit les intrus. Attends ton tour !"
  ]);
  fill(37, 4, 37, 21, 'm');
  fill(38, 22, 53, 26, '~');
  fill(41, 20, 43, 20, 'f');
  fill(48, 20, 50, 20, 'f');
  goutte(42, 0);
  goutte(49, 60);
  miettes([39, 25], [42, 18], [46, 24], [49, 18], [52, 25]);
  plaque(42, 20, [
    "Au fond du lac s'ouvre le canal d'une glande salivaire.",
    "Plonge et pousse le joystick vers le HAUT à l'entrée : il te recrache sur l'étagère là-haut."
  ]);
  ducts.push({ kind: 'salive', speed: 5, pts: P([[45.5, 27], [46.3, 25.5], [46.5, 20], [46.3, 13], [47.3, 10.5], [49, 10]]), out: [2, -3.5] });
  fill(51, 12, 57, 12, 'f');
  fill(61, 13, 64, 13, 'f');
  miettes([52, 11], [54, 11], [62, 12], [63, 12]);
  soin('aa', 56, 10);

  /* 3. LA LANGUE (56-92) : rebondir, ressort, bactéries de la mauvaise haleine */
  dent(56);
  plaque(58, 22, [
    "La langue : un muscle très agile, couvert de papilles.",
    "Les papilles abritent des milliers de bourgeons du goût. Ne t'en vante pas auprès du gamin.",
    "Cette membrane résiste à tout, sauf à une pointe : l'Aiguille jaune, juste derrière toi.",
    "Un anneau de couleur autour d'un ennemi montre le seul tir qui le blesse."
  ]);
  bact(63, 22, 61, 64, 0.5);
  plaque(65, 22, [
    "Les fibres roses sont élastiques : marche dessus pour rebondir.",
    "Garde le joystick vers la droite pendant le vol."
  ]);
  fill(68, 22, 69, 22, 'J');
  fill(72, 16, 76, 21, 'l');
  fill(77, 4, 77, 21, 'm');
  miettes([68, 18], [69, 16], [71, 14], [73, 15], [75, 15]);
  plaque(79, 22, [
    "Trop haut ? Immobile, maintiens SE BAISSER : tu te rétractes comme un ressort.",
    "Attends d'être bien tassé, puis relâche !"
  ]);
  fill(80, 12, 83, 12, 'f');
  miettes([81, 17], [81, 14]);
  soin('vit', 82, 11);
  plaque(85, 22, [
    "La mauvaise haleine vient souvent des bactéries de la langue, qui dégagent des gaz soufrés.",
    "Avale celle-ci avant qu'elle gonfle, ou passe sans traîner."
  ]);
  fill(88, 4, 91, 5, 'd');
  ging(89, 22, 87, 91);
  miettes([88, 20], [90, 20]);

  /* 4. LES DENTS (93-128) : sillon, acide de plaque, dent qui pend, nerf ou racine */
  dent(93);
  plaque(95, 22, [
    "L'émail est le tissu le plus dur du corps humain. Tu ne t'y colleras pas.",
    "Sous la couronne, entre les racines d'une molaire, il reste un passage. Fonce : tu t'aplatis tout seul.",
    "Devant toi, du tartre : de la plaque durcie par le calcium. Seule la Braise orange le fait sauter."
  ]);
  fill(97, 15, 104, 20, 't');
  fill(98, 4, 103, 5, 'd');
  fill(98, 6, 103, 8, 't');
  miettes([99, 21], [101, 21], [103, 21], [98, 13], [103, 13]);
  bact(101, 15, 98, 103, 0.5);
  soin('aa', 101, 12);
  plaque(106, 22, [
    "Streptococcus mutans transforme le sucre en acide : c'est lui qui creuse les caries.",
    "Cette mare verte dissout tout. Saute par-dessus !"
  ]);
  fill(107, 4, 107, 21, 'm');
  fill(108, 22, 110, 23, 'a');
  miettes([108, 19], [109, 18], [110, 19]);
  plaque(112, 22, [
    "Une dent qui ne tient qu'à un fil... Les dents de lait finissent toutes par tomber.",
    "Elle tremble avant de tomber : ne t'arrête pas dessous !"
  ]);
  machoire(115);
  miettes([114, 20], [115, 20]);
  dent(117);
  plaque(116, 22, [
    "Chaque dent cache une pulpe avec un nerf. Une vraie autoroute : joystick HAUT à l'entrée.",
    "Au carrefour, garde HAUT pour sortir au sommet. Sinon tu ressors de l'autre côté.",
    "Tu préfères les petits chemins ? La fente juste après passe sous la dent."
  ]);
  fill(121, 9, 125, 21, 't');
  galerie(118, 127, 25, 25);
  miettes([120, 25], [123, 25], [126, 25], [122, 7], [124, 7]);
  soin('vit', 123, 6);
  ducts.push({
    kind: 'nerf',
    speed: 7,
    pts: P([[120, 22], [121.6, 20.5], [123, 19], [123, 15], [123.5, 12.5], [124.6, 14], [125, 19], [126.6, 20.5], [129.5, 22]]),
    out: [0, -3],
    branch: { at: 4, pts: P([[123.5, 12.5], [122.8, 10.5], [123.3, 9]]), out: [0, -3] }
  });

  /* 5. LE PALAIS (129-160) : grimper, ramper au plafond ou voyager par le sang */
  dent(130);
  plaque(130, 22, [
    "Le palais est le toit de la bouche. Sa muqueuse colle : grimpe ce pli, puis saute pour t'accrocher au plafond.",
    "SE BAISSER pour te décoller.",
    "Ce clapet n'obéit qu'au Gluon vert, qui s'accroche à son récepteur. Le Gluon immobilise aussi les ennemis."
  ]);
  fill(134, 8, 136, 21, 'g');
  plaque(134, 8, [
    "Des artères parcourent le palais. Joystick HAUT à l'entrée : voyage au rythme du cœur.",
    "Ou rampe au plafond : il y a plus de miettes."
  ]);
  ducts.push({ kind: 'vaisseau', speed: 4, pts: P([[136, 8], [137, 5], [139, 2.2], [146, 1.6], [153, 2.2], [156, 5], [156.5, 9]]), out: [1.2, 1] });
  fill(141, 5, 141, 21, 'm');
  fill(137, 22, 153, 23, 'a');
  miettes([140, 4], [142, 4], [144, 4], [146, 4], [148, 4], [150, 4], [152, 4]);
  globule(145, 16, 44, 190);
  dent(156);
  soin('aa', 158, 20);
  plaque(158, 22, [
    "Le neutrophile, un globule blanc, est souvent le premier arrivé sur une infection.",
    "Il charge dès qu'il te voit. Quand il est essoufflé, saute-lui dessus."
  ]);
  mob({ kind: 'neutro', x: 165 * TS, y: 22 * TS, w: 20, h: 18, x1: 161 * TS, x2: 167 * TS });
  miettes([162, 19], [165, 18]);

  /* 6. LES AMYGDALES (168-184) : tout combiner, puis la gorge */
  dent(169);
  plaque(170, 22, [
    "Les amygdales sont des sentinelles : des lymphocytes y préparent des anticorps.",
    "Aspire les anticorps avant qu'ils te collent.",
    "Le macrophage avale les intrus. Attire-le sous la grosse dent qui pend !",
    "La gorge est gardée par deux virus camouflés. Les tirs les traversent... sauf le Traqueur violet."
  ]);
  fill(171, 4, 171, 21, 'm');
  fill(172, 4, 173, 5, 'd');
  fill(172, 6, 173, 9, 'g');
  fill(182, 4, 183, 5, 'd');
  fill(182, 6, 183, 9, 'g');
  soin('vit', 174, 8);
  miettes([175, 14], [177, 14], [181, 19]);
  mob({ kind: 'lympho', x: 173 * TS, y: 16 * TS, w: 18, h: 18 });
  mob({ kind: 'macro', x: 180 * TS, y: 22 * TS, w: 36, h: 32, x1: 172 * TS, x2: 182 * TS });
  machoire(177);
  fill(GX, 18, GX + 1, 21, 'G');

  populate(enemies);
  enemies.forEach(armFoe);

  const doors = DOOR_DEFS.map(([x, y1, need]) => {
    fill(x, y1, x, 21, 'D');
    return { x, y1, y2: 21, need, open: false };
  });
  const interactives = buildLevel1Interactives();
  applyFragileMembraneTiles(interactives, (x1, y1, x2, y2, c) => fill(x1, y1, x2, y2, c));
  const hazards = buildLevel1Hazards();
  const talks = [{ x1: 3, x2: 6, text: 'Atterrissage réussi. Dans une bouche. Ça sent la menthe.', done: false }];

  // =========================================================================
  // REFONTE EXPLORATION NIVEAU 1 (géométrie optionnelle & indices ajoutés en fin de liste
  // pour préserver à 100 % la compatibilité avec les sauvegardes existantes)
  // =========================================================================

  // Zone A — Découverte : balcon d'observation optionnel + alcôve secrète derrière mem_gum_curtain
  fill(8, 18, 11, 18, 'f');
  miettes([9, 17], [10, 17]);
  plaque(9, 18, [
    "D'ici, on distingue les plis du palais. L'air est tiède et sucré.",
    "Les recoins en hauteur cachent souvent des miettes oubliées."
  ]);
  fill(25, 13, 27, 13, 'f');
  miettes([25, 12], [27, 12]);
  plaque(26, 13, [
    "Fragment biologique : cette fine membrane cicatrise les micro-lésions de la gencive.",
    "Au loin, le lac de salive miroite déjà."
  ]);

  // Zone B — Exploration : récompense abyssale du lac + corniche haute du canal salivaire
  fill(38, 10, 41, 10, 'f');
  miettes([39, 9], [40, 9]);
  plaque(40, 10, [
    "Fragment biologique : la glande salivaire tapisse toute la voûte d'enzymes protectrices.",
    "Reste attentif au rythme des gouttes avant de replonger."
  ]);
  miettes([44, 25], [51, 25], [52, 24]);
  soin('vit', 51, 25);

  // Zone C — Épreuve : galerie sub-linguale secrète (risque/récompense) + passerelle haute + checkpoint médian
  galerie(71, 78, 24, 25);
  miettes([72, 25], [74, 25], [76, 25]);
  plaque(73, 26, [
    "Sous la langue courent des vaisseaux sombres. Le gamin ne se doute pas que tu es là.",
    "Le ligament élastique au bout te propulsera directement vers la zone suivante."
  ]);
  fill(77, 14, 78, 14, 'f');
  miettes([77, 13], [78, 13]);
  dent(83);

  // Zone D — Découverte : pont supérieur au-dessus de l'acide + balcon de raccourci derrière mem_molar_alcove + lore secret
  fill(106, 16, 111, 16, 'f');
  miettes([107, 15], [109, 15], [111, 15]);
  fill(118, 9, 120, 9, 'f');
  miettes([119, 8], [120, 8]);
  plaque(124, 9, [
    "Fragment biologique : la pulpe dentaire abrite les nerfs les plus rapides de la bouche.",
    "La membrane à gauche ouvre un raccourci direct vers la dent qui pend."
  ]);
  plaque(124, 26, [
    "Sous les racines, le silence est presque total.",
    "Quelque chose bat plus profondément… bien au-delà de la gorge."
  ]);

  // Zone E — Progression finale : îlot central au-dessus de l'acide + perchoirs tactiques avant le neutrophile + transition
  fill(148, 16, 150, 16, 'f');
  miettes([148, 15], [150, 15]);
  fill(159, 16, 161, 16, 'f');
  fill(162, 13, 164, 13, 'f');
  miettes([160, 15], [163, 12]);
  soin('vit', 163, 12);
  plaque(184, 22, [
    "Le passage vers l'œsophage s'ouvre devant toi.",
    "Ce n'est que la porte d'entrée d'un organisme gigantesque."
  ]);

  return { crumbs, enemies, checkpoints, talks, nutrients, ducts, crushers, signs, doors, interactives, hazards };
}
