export const TS = 16;
export const COLS = 190;
export const ROWS = 28;
export const GX = 185;
export const GMAX = 100;
export const AREA = 324;
export const H0 = 18;
export const SOLID = new Set(['p', 'g', 'd', 't', 'l', 'f', 'J', 'D']);
export const STICKY = new Set(['g', 'p']);

export const HP_MAX = 3;
export const LIVES = 3;
export const INV = 90;

export const SP_WAIT = 22;
export const SP_FULL = 55;

export const RN = 28;

export const FONT = "'Fredoka','Trebuchet MS',system-ui,sans-serif";

export const WEAPONS = {
  plasma:   { nom: 'Plasma',   col: '#40e8f3', rate: 11, dmg: 1, spd: 6,   r: 3,   life: 40,  ammo: 0,  txt: 'Tir de base, munitions sans fin.' },
  eventail: { nom: 'Éventail', col: '#ff5ec4', rate: 16, dmg: 1, spd: 5.6, r: 3,   life: 32,  ammo: 60, n: 3, spread: 0.24, txt: "Trois billes. Souffle les rideaux de gaz et les nuages toxiques." },
  braise:   { nom: 'Braise',   col: '#ff8a1f', rate: 28, dmg: 3, spd: 4.6, r: 4.6, life: 55,  ammo: 25, boom: 36, txt: "Explose. Fait sauter le tartre et les carapaces." },
  aiguille: { nom: 'Aiguille', col: '#ffe23a', rate: 9,  dmg: 2, spd: 9,   r: 2.4, life: 34,  ammo: 70, pierce: true, txt: "Traverse. Perce les membranes et les bactéries à capsule." },
  gluon:    { nom: 'Gluon',    col: '#62e85f', rate: 13, dmg: 1, spd: 5,   r: 3.6, life: 130, ammo: 60, bounce: 3, txt: "Rebondit et colle. Ouvre les clapets, immobilise, vient à bout des champignons." },
  traqueur: { nom: 'Traqueur', col: '#a978ff', rate: 14, dmg: 1, spd: 4.2, r: 3.4, life: 90,  ammo: 45, home: true, txt: "Cherche sa cible. Seul à toucher les virus camouflés." }
};

export const HP_FOE = { bact: 3, ging: 4, wbc: 3, drip: 3, saut: 3, tir: 3, neutro: 8, lympho: 6, macro: 20 };

export const PAL = {
  plasma:   { top: '#b4fbff', mid: '#40e8f3', bot: '#19b6de', line: '#0b6aa6' },
  eventail: { top: '#ffd0ef', mid: '#ff5ec4', bot: '#d9289a', line: '#8c135f' },
  braise:   { top: '#ffe0b0', mid: '#ff8a1f', bot: '#e0590b', line: '#8f3200' },
  aiguille: { top: '#fffac4', mid: '#ffe23a', bot: '#e8b400', line: '#8a6400' },
  gluon:    { top: '#d9ffc9', mid: '#62e85f', bot: '#28b73f', line: '#12702a' },
  traqueur: { top: '#e8d6ff', mid: '#a978ff', bot: '#7a45e0', line: '#41209a' }
};

export const DROP_COLS = ['#34dcf0', '#5fe9f8', '#9af6ff', '#1fc2e8', '#7aeeff'];

export const QUIPS = [
  'Splotch.',
  "Ça, c'était pas dans le plan.",
  'Je me sens... étalé.',
  'Un alien digne se reforme.',
  'Aïe. Enfin, plouf.',
  'Le gamin a dû éternuer.',
  'Je reviens. Plus liquide que jamais.'
];

export const DEF_KEYS = {
  L: ['ArrowLeft', 'KeyA'],
  R: ['ArrowRight', 'KeyD'],
  U: ['ArrowUp', 'KeyW'],
  D: ['ArrowDown', 'KeyS'],
  J: ['Space', 'KeyK'],
  F: ['KeyF', 'KeyJ'],
  V: ['ShiftLeft', 'ShiftRight'],
  A: ['KeyE', 'KeyX'],
  S1: ['Digit1', 'Numpad1'],
  S2: ['Digit2', 'Numpad2'],
  S3: ['Digit3', 'Numpad3'],
  I: ['Enter'],
  P: ['KeyP']
};

export const DEF_PAD = {
  J: 0, D: 1, A: 2, S2: 3, S1: 4, S3: 5, V: 6, F: 7, I: 8, P: 9
};

export const ACTIONS = [
  ['L', 'Gauche'],
  ['R', 'Droite'],
  ['U', 'Haut, grimper'],
  ['D', 'Se baisser'],
  ['J', 'Sauter'],
  ['F', 'Tirer'],
  ['V', 'Viser (maintenir)'],
  ['A', 'Avaler'],
  ['S1', 'Pouvoir 1'],
  ['S2', 'Pouvoir 2'],
  ['S3', 'Pouvoir 3'],
  ['I', 'Lire une plaque'],
  ['P', 'Pause']
];

export const MOVES = ['L', 'R', 'U'];

export const NAMES = {
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Space: 'Espace',
  Enter: 'Entrée',
  ShiftLeft: 'Maj g.',
  ShiftRight: 'Maj d.',
  ControlLeft: 'Ctrl g.',
  ControlRight: 'Ctrl d.',
  AltLeft: 'Alt',
  AltRight: 'Alt Gr',
  Tab: 'Tab'
};

export const PADN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3'];

export const SAVE_KEY = 'parasite-save';
export const CFG_KEY = 'parasite-cfg';
