import { COLS, ROWS } from '../../utils/constants.js';

/**
 * Classification explicite et extensible des structures anatomiques et physiques.
 * Le comportement physique est toujours déterminé par ces propriétés,
 * jamais par l'apparence visuelle d'un sprite.
 */
export const STRUCTURE_TYPES = {
  SOLID_FLESH: 'CHAIR_SOLIDE',
  DENSE_FLESH: 'CHAIR_DENSE',
  ELASTIC_FLESH: 'CHAIR_ELASTIQUE',
  ONE_WAY_PLATFORM: 'PLATEFORME_TRAVERSABLE',
  DECORATIVE: 'STRUCTURE_DECORATIVE',
  BIOLOGICAL_DUCT: 'CONDUIT_BIOLOGIQUE',
  PASSABLE_MEMBRANE: 'MEMBRANE_TRAVERSABLE'
};

const EMPTY_DEF = Object.freeze({
  category: STRUCTURE_TYPES.DECORATIVE,
  solidForCharacters: 'none',
  blocksProjectiles: false,
  blocksEnemyShots: false,
  sticky: false,
  bounce: false,
  isDense: false,
  isElastic: false,
  isMembrane: false
});

export const SURFACE_DEFS = {
  '.': EMPTY_DEF,
  '~': EMPTY_DEF,
  'a': EMPTY_DEF,
  'x': EMPTY_DEF,
  'G': EMPTY_DEF,
  l: {
    category: STRUCTURE_TYPES.SOLID_FLESH,
    solidForCharacters: 'full',
    blocksProjectiles: false,
    blocksEnemyShots: true,
    sticky: false,
    bounce: false,
    isDense: false,
    isElastic: false,
    isMembrane: false
  },
  g: {
    category: STRUCTURE_TYPES.SOLID_FLESH,
    solidForCharacters: 'full',
    blocksProjectiles: false,
    blocksEnemyShots: true,
    sticky: true,
    bounce: false,
    isDense: false,
    isElastic: false,
    isMembrane: false
  },
  p: {
    category: STRUCTURE_TYPES.SOLID_FLESH,
    solidForCharacters: 'full',
    blocksProjectiles: false,
    blocksEnemyShots: true,
    sticky: true,
    bounce: false,
    isDense: false,
    isElastic: false,
    isMembrane: false
  },
  d: {
    category: STRUCTURE_TYPES.DENSE_FLESH,
    solidForCharacters: 'full',
    blocksProjectiles: false,
    blocksEnemyShots: true,
    sticky: false,
    bounce: false,
    isDense: true,
    isElastic: false,
    isMembrane: false
  },
  t: {
    category: STRUCTURE_TYPES.DENSE_FLESH,
    solidForCharacters: 'full',
    blocksProjectiles: false,
    blocksEnemyShots: true,
    sticky: false,
    bounce: false,
    isDense: true,
    isElastic: false,
    isMembrane: false
  },
  J: {
    category: STRUCTURE_TYPES.ELASTIC_FLESH,
    solidForCharacters: 'full',
    blocksProjectiles: false,
    blocksEnemyShots: true,
    sticky: false,
    bounce: true,
    isDense: false,
    isElastic: true,
    isMembrane: false
  },
  f: {
    category: STRUCTURE_TYPES.ONE_WAY_PLATFORM,
    solidForCharacters: 'top',
    blocksProjectiles: false,
    blocksEnemyShots: true,
    sticky: false,
    bounce: false,
    isDense: false,
    isElastic: false,
    isMembrane: false
  },
  m: {
    category: STRUCTURE_TYPES.PASSABLE_MEMBRANE,
    solidForCharacters: 'none',
    blocksProjectiles: false,
    blocksEnemyShots: false,
    sticky: false,
    bounce: false,
    isDense: false,
    isElastic: false,
    isMembrane: true
  },
  D: {
    category: STRUCTURE_TYPES.DENSE_FLESH,
    solidForCharacters: 'full',
    blocksProjectiles: true,
    blocksEnemyShots: true,
    sticky: false,
    bounce: false,
    isDense: true,
    isElastic: false,
    isMembrane: false,
    isDoor: true,
    destructible: false,
    absorbable: false
  },
  M: {
    category: STRUCTURE_TYPES.PASSABLE_MEMBRANE,
    solidForCharacters: 'full',
    blocksProjectiles: false,
    blocksEnemyShots: true,
    sticky: false,
    bounce: false,
    isDense: false,
    isElastic: false,
    isMembrane: false,
    isFragileMembrane: true,
    destructible: true,
    absorbable: false
  }
};

export function registerSurfaceType(code, def) {
  SURFACE_DEFS[code] = { ...EMPTY_DEF, ...def };
}

export function getSurfaceProps(code) {
  return SURFACE_DEFS[code] || EMPTY_DEF;
}

export function getEntitySurfaceProps(entity) {
  if (!entity) return EMPTY_DEF;
  const base = SURFACE_DEFS[entity.tileCode || '.'] || EMPTY_DEF;
  return {
    ...base,
    category: entity.structureType || base.category,
    solidForCharacters: entity.solidForCharacters !== undefined ? entity.solidForCharacters : base.solidForCharacters,
    blocksProjectiles: entity.blocksProjectiles !== undefined ? !!entity.blocksProjectiles : base.blocksProjectiles,
    blocksEnemyShots: entity.blocksEnemyShots !== undefined ? !!entity.blocksEnemyShots : base.blocksEnemyShots,
    sticky: entity.sticky !== undefined ? !!entity.sticky : base.sticky,
    bounce: entity.bounce !== undefined ? !!entity.bounce : base.bounce,
    destructible: entity.destructible !== undefined ? !!entity.destructible : !!base.destructible,
    absorbable: entity.absorbable !== undefined ? !!entity.absorbable : !!base.absorbable
  };
}

export function isFullSolidTile(code) {
  return getSurfaceProps(code).solidForCharacters === 'full';
}

export function isOneWayTile(code) {
  return getSurfaceProps(code).solidForCharacters === 'top';
}

export function isSupportTile(code) {
  return getSurfaceProps(code).solidForCharacters !== 'none';
}

export function isStickyTile(code) {
  return getSurfaceProps(code).sticky === true;
}

export function isElasticTile(code) {
  return getSurfaceProps(code).bounce === true;
}

export function isDenseTile(code) {
  return getSurfaceProps(code).isDense === true;
}

export function isPassableMembraneTile(code) {
  return getSurfaceProps(code).isMembrane === true;
}

export function isFragileMembraneTile(code) {
  return getSurfaceProps(code).isFragileMembrane === true;
}

export function isWorldBound(tx, ty) {
  return tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS;
}

/**
 * Couche de collision : Projectile de Slime <-> Environnement.
 * Les structures biologiques ordinaires laissent passer les tirs (haut, bas, horizontal).
 * Seules les limites physiques du monde et les obstacles portant explicitement
 * `blocksProjectiles: true` (ex: portes/clapets 'D') bloquent un projectile.
 */
export function tileBlocksProjectile(code, tx, ty) {
  if (isWorldBound(tx, ty)) return true;
  return getSurfaceProps(code).blocksProjectiles === true;
}

/**
 * Couche de collision : Tir / goutte ennemie <-> Environnement.
 * Conserve le comportement existant (gouttes de lysozyme, crachats, anticorps).
 */
export function tileBlocksEnemyShot(code, tx, ty) {
  if (isWorldBound(tx, ty)) return true;
  return getSurfaceProps(code).blocksEnemyShots === true;
}
