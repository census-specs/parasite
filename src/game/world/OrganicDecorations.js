import { TS } from '../../utils/constants.js';
import { ORGANIC_LAYERS } from '../rendering/OrganicStructureLibrary.js';

const C = tx => tx * TS;

/**
 * Placements décoratifs modulaires du Niveau 1 (Bouche).
 * Regroupe les 6 familles de structures biologiques suspendues réparties sur
 * les 3 plans de profondeur ('back', 'mid', 'front') sans affecter les hitboxes,
 * la lisibilité de Slime, des ennemis, des miettes ou des plaques.
 */
export const LEVEL1_ORGANIC_STRUCTURES = [
  // =========================================================================
  // ZONE 1 : LÈVRES & GENCIVES (tuiles 2 .. 33)
  // =========================================================================
  {
    type: 'complex_wall_cluster',
    layer: ORGANIC_LAYERS.BACK,
    x: C(2) + 2,
    y: C(10) + 8,
    height: 185,
    flipX: true,
    anchorX: 0.95,
    anchorY: 0.45,
    parallaxX: 1,
    parallaxY: 1,
    opacity: 0.94
  },
  {
    type: 'muscle_fiber_curved',
    layer: ORGANIC_LAYERS.MID,
    x: C(2) - 2,
    y: C(5) + 4,
    height: 92,
    opacity: 0.95
  },
  {
    type: 'muscle_fiber_bundle',
    layer: ORGANIC_LAYERS.BACK,
    x: C(6.5),
    y: 56,
    height: 215,
    parallaxX: 0.93,
    parallaxY: 0.96,
    opacity: 0.85
  },
  {
    type: 'membrane_veil_translucent',
    layer: ORGANIC_LAYERS.BACK,
    x: C(9.8),
    y: 56,
    height: 220,
    parallaxX: 0.9,
    parallaxY: 0.95,
    opacity: 0.78
  },
  {
    type: 'hook_fleshy',
    layer: ORGANIC_LAYERS.MID,
    x: C(11.4),
    y: 61,
    height: 68
  },
  {
    type: 'filament_arch',
    layer: ORGANIC_LAYERS.MID,
    x: C(15.9),
    y: 63,
    width: 48,
    opacity: 0.92
  },
  {
    type: 'filament_strand',
    layer: ORGANIC_LAYERS.BACK,
    x: C(15.8),
    y: 64,
    height: 182,
    parallaxX: 0.95,
    parallaxY: 1,
    opacity: 0.88
  },
  {
    type: 'hook_claw_appendage',
    layer: ORGANIC_LAYERS.MID,
    x: C(19.6),
    y: 61,
    height: 76
  },
  {
    type: 'muscle_fiber_curved',
    layer: ORGANIC_LAYERS.BACK,
    x: C(24) + 12,
    y: C(17) + 10,
    height: 96,
    parallaxX: 1,
    parallaxY: 1,
    opacity: 0.9
  },
  {
    type: 'complex_ceiling_cluster',
    layer: ORGANIC_LAYERS.BACK,
    x: C(26.5),
    y: 56,
    height: 215,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.86
  },
  {
    type: 'tentacle_curved',
    layer: ORGANIC_LAYERS.MID,
    x: C(29.8),
    y: 61,
    height: 96
  },
  {
    type: 'muscle_fiber_branched',
    layer: ORGANIC_LAYERS.BACK,
    x: C(33.2),
    y: 58,
    height: 205,
    parallaxX: 0.91,
    parallaxY: 0.96,
    opacity: 0.84
  },

  // =========================================================================
  // ZONE 2 : LAC DE SALIVE & VOIE HAUTE (tuiles 35 .. 57)
  // (Gouttes lysozyme en x=42 et x=49 laissées bien dégagées)
  // =========================================================================
  {
    type: 'filament_strand',
    layer: ORGANIC_LAYERS.MID,
    x: C(37.5),
    y: 61,
    height: 118
  },
  {
    type: 'membrane_pleated_drape',
    layer: ORGANIC_LAYERS.BACK,
    x: C(40.2),
    y: 58,
    width: 158,
    parallaxX: 0.9,
    parallaxY: 0.96,
    opacity: 0.82
  },
  {
    type: 'membrane_veil_translucent',
    layer: ORGANIC_LAYERS.BACK,
    x: C(45.5),
    y: 56,
    height: 235,
    parallaxX: 0.88,
    parallaxY: 0.95,
    opacity: 0.8
  },
  {
    type: 'filament_cluster',
    layer: ORGANIC_LAYERS.BACK,
    x: C(46.8),
    y: 58,
    height: 215,
    parallaxX: 0.94,
    parallaxY: 0.97,
    opacity: 0.88
  },
  {
    type: 'filament_arch',
    layer: ORGANIC_LAYERS.BACK,
    x: C(53.2),
    y: 60,
    width: 132,
    parallaxX: 0.94,
    parallaxY: 1,
    opacity: 0.86
  },
  {
    type: 'tentacle_spiral',
    layer: ORGANIC_LAYERS.MID,
    x: C(56.8),
    y: 61,
    height: 88,
    flipX: true
  },

  // =========================================================================
  // ZONE 3 : LA LANGUE (tuiles 59 .. 92)
  // =========================================================================
  {
    type: 'muscle_fiber_curved',
    layer: ORGANIC_LAYERS.BACK,
    x: C(60.5),
    y: 56,
    height: 120,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.84
  },
  {
    type: 'membrane_pouch',
    layer: ORGANIC_LAYERS.BACK,
    x: C(66.5),
    y: 56,
    height: 210,
    parallaxX: 0.91,
    parallaxY: 0.95,
    opacity: 0.84
  },
  {
    type: 'filament_arch',
    layer: ORGANIC_LAYERS.MID,
    x: C(71.5),
    y: 62,
    width: 112
  },
  {
    type: 'tentacle_branched',
    layer: ORGANIC_LAYERS.MID,
    x: C(76.2),
    y: 61,
    height: 86,
    flipY: true
  },
  {
    type: 'membrane_pleated_drape',
    layer: ORGANIC_LAYERS.BACK,
    x: C(81.5),
    y: 56,
    width: 146,
    parallaxX: 0.91,
    parallaxY: 0.95,
    opacity: 0.8
  },
  {
    type: 'hook_fleshy',
    layer: ORGANIC_LAYERS.MID,
    x: C(86.2),
    y: 61,
    height: 76,
    flipX: true
  },
  {
    type: 'filament_cluster',
    layer: ORGANIC_LAYERS.BACK,
    x: C(89.5),
    y: 56,
    height: 225,
    parallaxX: 0.93,
    parallaxY: 0.96,
    opacity: 0.86
  },
  {
    type: 'tentacle_curved',
    layer: ORGANIC_LAYERS.MID,
    x: C(92.4),
    y: 61,
    height: 92,
    flipX: true
  },

  // =========================================================================
  // ZONE 4 : LES DENTS & NERF (tuiles 94 .. 128)
  // (Molaire 98..103, dent qui tombe en x=115, dent nerveuse 121..125 respectées)
  // =========================================================================
  {
    type: 'hook_claw_appendage',
    layer: ORGANIC_LAYERS.MID,
    x: C(96.6),
    y: 61,
    height: 74
  },
  {
    type: 'hook_outgrowth_nodule',
    layer: ORGANIC_LAYERS.MID,
    x: C(104.8),
    y: 61,
    height: 72,
    flipX: true,
    flipY: true
  },
  {
    type: 'muscle_fiber_bundle',
    layer: ORGANIC_LAYERS.BACK,
    x: C(107.6),
    y: 56,
    height: 218,
    flipX: true,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.85
  },
  {
    type: 'membrane_veil_translucent',
    layer: ORGANIC_LAYERS.BACK,
    x: C(111.4),
    y: 56,
    height: 230,
    flipX: true,
    parallaxX: 0.89,
    parallaxY: 0.95,
    opacity: 0.78
  },
  {
    type: 'complex_ceiling_cluster',
    layer: ORGANIC_LAYERS.BACK,
    x: C(118.6),
    y: 56,
    height: 212,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.85
  },
  {
    type: 'hook_claw_appendage',
    layer: ORGANIC_LAYERS.MID,
    x: C(126.4),
    y: 61,
    height: 76,
    flipX: true
  },
  {
    type: 'tentacle_spiral',
    layer: ORGANIC_LAYERS.BACK,
    x: C(128.8),
    y: 58,
    height: 165,
    parallaxX: 0.94,
    parallaxY: 0.97,
    opacity: 0.86
  },

  // =========================================================================
  // ZONE 5 : LE PALAIS & VAISSEAUX SANGUINS (tuiles 130 .. 167)
  // (Gencive verticale 134..136, miettes plafond 140..152 laissées dégagées)
  // =========================================================================
  {
    type: 'complex_wall_cluster',
    layer: ORGANIC_LAYERS.BACK,
    x: C(134) + 6,
    y: C(15),
    height: 196,
    anchorX: 0.95,
    anchorY: 0.48,
    parallaxX: 1,
    parallaxY: 1,
    opacity: 0.94
  },
  {
    type: 'muscle_fiber_curved',
    layer: ORGANIC_LAYERS.BACK,
    x: C(136) + 10,
    y: C(12),
    height: 108,
    parallaxX: 1,
    parallaxY: 1,
    opacity: 0.92
  },
  {
    type: 'membrane_pleated_drape',
    layer: ORGANIC_LAYERS.BACK,
    x: C(143.5),
    y: 56,
    width: 164,
    parallaxX: 0.88,
    parallaxY: 0.95,
    opacity: 0.72
  },
  {
    type: 'membrane_veil_translucent',
    layer: ORGANIC_LAYERS.BACK,
    x: C(150.5),
    y: 56,
    height: 235,
    parallaxX: 0.88,
    parallaxY: 0.95,
    opacity: 0.72
  },
  {
    type: 'complex_ceiling_cluster',
    layer: ORGANIC_LAYERS.MID,
    x: C(160.2),
    y: 60,
    height: 146
  },
  {
    type: 'membrane_pouch',
    layer: ORGANIC_LAYERS.BACK,
    x: C(164.5),
    y: 56,
    height: 215,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.84
  },
  {
    type: 'filament_strand',
    layer: ORGANIC_LAYERS.MID,
    x: C(166.8),
    y: 61,
    height: 122,
    flipX: true
  },

  // =========================================================================
  // ZONE 6 : LES AMYGDALES & GORGE (tuiles 168 .. 188)
  // =========================================================================
  {
    type: 'complex_wall_cluster',
    layer: ORGANIC_LAYERS.BACK,
    x: C(172) + 8,
    y: C(7) + 4,
    height: 142,
    anchorX: 0.95,
    anchorY: 0.4,
    parallaxX: 1,
    parallaxY: 1,
    opacity: 0.92
  },
  {
    type: 'membrane_pleated_drape',
    layer: ORGANIC_LAYERS.BACK,
    x: C(175.8),
    y: 58,
    width: 124,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.82
  },
  {
    type: 'tentacle_branched',
    layer: ORGANIC_LAYERS.MID,
    x: C(175.4),
    y: 61,
    height: 82,
    flipY: true
  },
  {
    type: 'hook_fleshy',
    layer: ORGANIC_LAYERS.MID,
    x: C(180.2),
    y: 61,
    height: 70
  },
  {
    type: 'muscle_fiber_branched',
    layer: ORGANIC_LAYERS.BACK,
    x: C(184.6),
    y: 56,
    height: 210,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.86
  },
  {
    type: 'tentacle_spiral',
    layer: ORGANIC_LAYERS.MID,
    x: C(186.6),
    y: 61,
    height: 98,
    flipX: true
  },

  // =========================================================================
  // ACCENTS PREMIER PLAN PROCHE CAMÉRA (parallaxe avant ~1.07, haut de scène)
  // =========================================================================
  {
    type: 'filament_strand',
    layer: ORGANIC_LAYERS.FRONT,
    x: C(10.5),
    y: 42,
    height: 112,
    opacity: 0.72
  },
  {
    type: 'hook_outgrowth_nodule',
    layer: ORGANIC_LAYERS.FRONT,
    x: C(44.2),
    y: 46,
    height: 62,
    flipY: true,
    opacity: 0.68
  },
  {
    type: 'filament_cluster',
    layer: ORGANIC_LAYERS.FRONT,
    x: C(74.8),
    y: 42,
    height: 116,
    opacity: 0.72
  },
  {
    type: 'tentacle_curved',
    layer: ORGANIC_LAYERS.FRONT,
    x: C(109.5),
    y: 44,
    height: 84,
    opacity: 0.68
  },
  {
    type: 'filament_strand',
    layer: ORGANIC_LAYERS.FRONT,
    x: C(155.2),
    y: 42,
    height: 108,
    flipX: true,
    opacity: 0.7
  },
  {
    type: 'hook_fleshy',
    layer: ORGANIC_LAYERS.FRONT,
    x: C(179.4),
    y: 46,
    height: 64,
    flipX: true,
    opacity: 0.66
  }
];
