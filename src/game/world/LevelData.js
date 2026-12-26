export const THEME = {
  nom: 'La Bouche',
  bg: ['#2a0a1d', '#561432'],
  bgCell: '255,120,150',
  line: '#3d0f23',
  liquide: { haut: '150,235,255', bas: '40,120,210', bord: '235,255,255' },
  danger: { corps: '#3d1440', pointe: '#a24fb8' },
  tissu: {
    g: { colle: 1, style: 'epi', cyto: ['#d9698a', '#a63d60'], mem: '#7a2644', nuc: '#7d2048', gap: '#5e1835', rx: 7.4, ry: 7.2, cils: '#ff9db6' },
    p: { colle: 1, style: 'epi', cyto: ['#cf5f80', '#9c3659'], mem: '#74223f', nuc: '#761d43', gap: '#5a1632', rx: 7.4, ry: 7.2, cils: '#ff9db6' },
    l: { style: 'epi', cyto: ['#ffa6af', '#ec8591'], mem: '#c75a72', nuc: '#c24d6c', gap: '#c75a72', rx: 7.7, ry: 6.9, papilles: '#ffd1d1' },
    t: { style: 'mineral', cyto: ['#ffffff', '#f2e3c9'], mem: '#d3bb94', gap: '#d3bb94' },
    f: { style: 'gras', cyto: ['#f9dca0', '#e1a85a'], mem: '#a8712f', nuc: '#8a5420', gap: '#a8712f', rx: 7.5, ry: 7.3 },
    J: { style: 'muscle', cyto: ['#ff9bcd', '#ff4f9f'], mem: '#c22a78', nuc: '#9b1a62', gap: '#c22a78' }
  }
};

export const MAP_PAD = 260;

export const ORGANS = [
  { id: 'bouche', nom: 'La Bouche', x: 600, y: 450, txt: "Dents, langue et salive. La porte d'entrée.", pow: 'Faire tirer la langue au gamin', ico: '<path d="M7 9c3-3 6-3 9-1 3-2 6-2 9 1 2 3 0 7-2 11-1 3-2 6-3.5 6S18 20 16 20s-2 6-3.5 6S10 23 9 20C7 16 5 12 7 9Z"/>' },
  { id: 'oeso', nom: "L'Œsophage", x: 600, y: 690, txt: 'Un long toboggan qui serre par vagues.', pow: 'Glissade éclair', ico: '<path d="M11 4c0 6 4 6 4 12s-4 6-4 12M19 4c0 6 4 6 4 12s-4 6-4 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' },
  { id: 'estomac', nom: "L'Estomac", x: 815, y: 1040, txt: "Une cuve d'acide qui remue sans arrêt.", pow: 'Carapace anti-acide', ico: '<path d="M12 4h5v7c3 0 9 1 9 8 0 6-6 10-12 9-5 0-9-3-10-8 4 2 6-1 8-4z"/>' },
  { id: 'intestin', nom: 'Les Intestins', x: 600, y: 1275, txt: 'Un labyrinthe peuplé de milliards de bactéries.', pow: 'Se diviser en deux', ico: '<path d="M6 8h17a4 4 0 0 1 0 8H10a4 4 0 0 0 0 8h16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' },
  { id: 'foie', nom: 'Le Foie', x: 385, y: 1050, txt: "L'usine qui neutralise les toxines.", pow: 'Recracher les toxines', ico: '<path d="M4 12c3-6 14-7 24-3 0 7-6 9-10 9-3 3-5 8-9 8-4-1-7-8-5-14Z"/>' },
  { id: 'coeur', nom: 'Le Cœur', x: 800, y: 790, txt: 'Tout y bat en rythme. Ne le rate pas.', pow: 'Surfer sur le sang', ico: '<path d="M16 28C9 23 4 18 4 12c0-4 3-7 6-7s5 2 6 4c1-2 3-4 6-4s6 3 6 7c0 6-5 11-12 16Z"/>' },
  { id: 'poumon', nom: 'Les Poumons', x: 395, y: 800, txt: "Le vent souffle dans un sens, puis dans l'autre.", pow: "Planer sur les courants d'air", ico: '<path d="M14.5 4h3v9l3 3V9c6 1 8 11 8 17-4 2-9 2-11-1l-1.500-6-1.5 6c-2 3-7 3-11 1 0-6 2-16 8-17v7l3-3Z"/>' },
  { id: 'rein', nom: 'Les Reins', x: 835, y: 1335, txt: 'Deux filtres aux couloirs minuscules.', pow: 'Devenir ultra-fin', ico: '<path d="M19 4c6 0 9 5 9 12s-4 12-10 12c-5 0-7-4-4-7 2-2 2-8 0-10-3-3 0-7 5-7Z"/>' },
  { id: 'muscle', nom: 'Les Muscles', x: 455, y: 1640, txt: 'Des fibres élastiques qui se contractent.', pow: 'Faire bouger le garçon', ico: '<path d="M3 20c2-4 5-6 8-6 1-4 3-8 6-10l5 3-3 4c5 0 10 3 10 9-4 6-19 8-26 0Z"/>' },
  { id: 'cerveau', nom: 'Le Cerveau', x: 600, y: 205, txt: 'Le poste de commande. Le but du voyage.', pow: 'Contrôle total', ico: '<path d="M15 5c-3-2-7 0-7 3-4 1-5 6-2 8-2 4 1 8 4 7 0 4 4 5 5 3Zm2 0c3-2 7 0 7 3 4 1 5 6 2 8 2 4-1 8-4 7 0 4-4 5-5 3Z"/>' }
];

export const BONUS_SPAWNS = [
  ['eventail', 19, 21],
  ['aiguille', 32, 25],
  ['aiguille', 55, 21],
  ['braise', 75, 14],
  ['braise', 91, 21],
  ['gluon', 129, 21],
  ['gluon', 146, 4],
  ['eventail', 157, 21],
  ['traqueur', 168, 21],
  ['aiguille', 75, 25]
];

export const DOOR_DEFS = [
  [34, 4, 'eventail'],
  [60, 4, 'aiguille'],
  [96, 4, 'braise'],
  [132, 4, 'gluon'],
  [183, 10, 'gardiens']
];
