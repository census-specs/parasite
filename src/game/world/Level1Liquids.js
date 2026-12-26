import { TS } from '../../utils/constants.js';
import { LIQUID_LAYERS } from '../rendering/BiologicalLiquidLibrary.js';

const C = tx => tx * TS;

/**
 * Répartition naturelle et contrastée des liquides biologiques décoratifs du Niveau 1 :
 * - Zones plutôt sèches (ex: incisives/molaire)
 * - Zones modérément humides (ex: poche gingivale, palais, nerf)
 * - Zones riches en fluides (ex: abords du lac de salive, arrière-langue, amygdales/gorge)
 * Strictement décoratif : aucune collision, aucun dégât, aucun masquage des éléments jouables.
 */
export const LEVEL1_LIQUIDS = [
  // =========================================================================
  // 1. LÈVRES & DENTS DE DEVANT (2..19) — ZONE PLUTÔT SÈCHE (accents discrets)
  // =========================================================================
  {
    type: 'flow_mucosal_fork',
    layer: LIQUID_LAYERS.MID,
    x: C(2) + 1,
    y: C(7),
    height: 54,
    opacity: 0.85
  },
  {
    type: 'pouch_cyan_sac',
    layer: LIQUID_LAYERS.MID,
    x: C(1) + 2,
    y: C(17),
    height: 30,
    opacity: 0.88
  },
  {
    type: 'mucus_streak',
    layer: LIQUID_LAYERS.MID,
    x: C(20.4),
    y: C(22) + 3,
    width: 46,
    opacity: 0.86
  },

  // =========================================================================
  // 1b. GENCIVE & POCHE GINGIVALE (21..33) — ZONE HUMIDE
  // =========================================================================
  {
    type: 'flow_saliva_thick',
    layer: LIQUID_LAYERS.MID,
    x: C(22) + 3,
    y: C(17) + 2,
    height: 58,
    opacity: 0.88
  },
  {
    type: 'pouch_cyan_sac',
    layer: LIQUID_LAYERS.BACK,
    x: C(24) + 2,
    y: C(19) + 6,
    height: 34,
    parallaxX: 1,
    parallaxY: 1,
    opacity: 0.9
  },
  {
    type: 'drop_saliva_heavy',
    layer: LIQUID_LAYERS.MID,
    x: C(25.2),
    y: 62,
    height: 32
  },
  {
    type: 'mucus_puddle_bubble',
    layer: LIQUID_LAYERS.MID,
    x: C(29.8),
    y: C(25) + 13,
    width: 38,
    opacity: 0.9
  },
  {
    type: 'drop_mucosal_double',
    layer: LIQUID_LAYERS.MID,
    x: C(30.8),
    y: 62,
    height: 28
  },

  // =========================================================================
  // 2. LAC DE SALIVE & VOIE HAUTE (35..57) — ZONE TRÈS RICHE EN FLUIDES
  // =========================================================================
  {
    type: 'basin_saliva_hollow',
    layer: LIQUID_LAYERS.BACK,
    x: C(36.8),
    y: C(22) + 5,
    width: 54,
    parallaxX: 0.98,
    parallaxY: 1,
    opacity: 0.92
  },
  {
    type: 'flow_saliva_thick',
    layer: LIQUID_LAYERS.BACK,
    x: C(39.4),
    y: 61,
    height: 82,
    parallaxX: 0.94,
    parallaxY: 0.98,
    opacity: 0.86
  },
  {
    type: 'pouch_cyan_sac',
    layer: LIQUID_LAYERS.BACK,
    x: C(43.5),
    y: C(10.5),
    height: 40,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.82
  },
  {
    type: 'drop_saliva_heavy',
    layer: LIQUID_LAYERS.MID,
    x: C(44.2),
    y: 61,
    height: 36
  },
  {
    type: 'drop_mucosal_double',
    layer: LIQUID_LAYERS.MID,
    x: C(52.4),
    y: 61,
    height: 32
  },
  {
    type: 'flow_saliva_thick',
    layer: LIQUID_LAYERS.BACK,
    x: C(54.2),
    y: 61,
    height: 76,
    flipX: true,
    parallaxX: 0.94,
    parallaxY: 0.98,
    opacity: 0.84
  },
  {
    type: 'pouch_violet_cyst',
    layer: LIQUID_LAYERS.BACK,
    x: C(55.4),
    y: C(16),
    height: 44,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.82
  },
  {
    type: 'mucus_streak',
    layer: LIQUID_LAYERS.MID,
    x: C(54.8),
    y: C(22) + 3,
    width: 48,
    flipX: true,
    opacity: 0.88
  },
  {
    type: 'basin_teal_trough',
    layer: LIQUID_LAYERS.BACK,
    x: C(57.2),
    y: C(22) + 6,
    width: 46,
    parallaxX: 0.98,
    parallaxY: 1,
    opacity: 0.9
  },

  // =========================================================================
  // 3. LA LANGUE (58..92) — AVANT SEC, ARRIÈRE HUMIDE À RICHE
  // =========================================================================
  {
    type: 'drop_mucosal_double',
    layer: LIQUID_LAYERS.MID,
    x: C(63.2),
    y: 62,
    height: 26,
    opacity: 0.82
  },
  {
    type: 'mucus_puddle_bubble',
    layer: LIQUID_LAYERS.BACK,
    x: C(70.5),
    y: C(22) + 4,
    width: 40,
    parallaxX: 1,
    parallaxY: 1,
    opacity: 0.88
  },
  {
    type: 'pouch_amber_blister',
    layer: LIQUID_LAYERS.MID,
    x: C(74.2),
    y: C(19),
    height: 36,
    opacity: 0.84
  },
  {
    type: 'flow_mucosal_fork',
    layer: LIQUID_LAYERS.MID,
    x: C(76.4),
    y: C(16) + 5,
    height: 76,
    opacity: 0.88
  },
  {
    type: 'mucus_crescent',
    layer: LIQUID_LAYERS.MID,
    x: C(84.2),
    y: C(22) + 3,
    width: 34,
    opacity: 0.88
  },
  {
    type: 'basin_violet_pool',
    layer: LIQUID_LAYERS.BACK,
    x: C(86.5),
    y: C(22) + 6,
    width: 46,
    parallaxX: 0.97,
    parallaxY: 1,
    opacity: 0.9
  },
  {
    type: 'drop_acid_slender',
    layer: LIQUID_LAYERS.MID,
    x: C(89.5),
    y: C(6) - 2,
    height: 30
  },

  // =========================================================================
  // 4. LES DENTS & NERF (93..128) — MOLAIRE SÈCHE, CARIE/NERF HUMIDE
  // =========================================================================
  {
    type: 'pouch_cyan_sac',
    layer: LIQUID_LAYERS.BACK,
    x: C(95.2),
    y: C(9),
    height: 34,
    parallaxX: 0.92,
    parallaxY: 0.96,
    opacity: 0.78
  },
  {
    type: 'flow_amber_drip',
    layer: LIQUID_LAYERS.MID,
    x: C(96.8),
    y: 62,
    height: 46,
    opacity: 0.85
  },
  {
    type: 'drop_acid_slender',
    layer: LIQUID_LAYERS.MID,
    x: C(109.2),
    y: 62,
    height: 32
  },
  {
    type: 'mucus_crescent',
    layer: LIQUID_LAYERS.MID,
    x: C(119.5),
    y: C(22) + 3,
    width: 32,
    flipX: true,
    opacity: 0.86
  },
  {
    type: 'pouch_amber_blister',
    layer: LIQUID_LAYERS.MID,
    x: C(122.8),
    y: C(26) + 10,
    height: 30,
    opacity: 0.86
  },
  {
    type: 'flow_amber_drip',
    layer: LIQUID_LAYERS.MID,
    x: C(127.8),
    y: 62,
    height: 52,
    flipX: true,
    opacity: 0.86
  },

  // =========================================================================
  // 5. LE PALAIS & VAISSEAUX (129..167) — ZONE HUMIDE MUQUEUSE
  // =========================================================================
  {
    type: 'flow_mucosal_fork',
    layer: LIQUID_LAYERS.MID,
    x: C(136) + 8,
    y: C(10),
    height: 68,
    flipX: true,
    opacity: 0.88
  },
  {
    type: 'pouch_violet_cyst',
    layer: LIQUID_LAYERS.BACK,
    x: C(142.2),
    y: C(11),
    height: 44,
    parallaxX: 0.91,
    parallaxY: 0.96,
    opacity: 0.8
  },
  {
    type: 'drop_mucosal_double',
    layer: LIQUID_LAYERS.MID,
    x: C(147.8),
    y: 62,
    height: 32
  },
  {
    type: 'pouch_cyan_sac',
    layer: LIQUID_LAYERS.BACK,
    x: C(152.5),
    y: C(13),
    height: 38,
    parallaxX: 0.91,
    parallaxY: 0.96,
    opacity: 0.8
  },
  {
    type: 'mucus_streak',
    layer: LIQUID_LAYERS.MID,
    x: C(156.8),
    y: C(22) + 3,
    width: 44,
    opacity: 0.88
  },
  {
    type: 'drop_saliva_heavy',
    layer: LIQUID_LAYERS.MID,
    x: C(161.8),
    y: 62,
    height: 34
  },

  // =========================================================================
  // 6. LES AMYGDALES & LA GORGE (168..187) — ZONE RICHE EN SÉCRÉTIONS
  // =========================================================================
  {
    type: 'basin_violet_pool',
    layer: LIQUID_LAYERS.BACK,
    x: C(170.5),
    y: C(22) + 6,
    width: 48,
    parallaxX: 0.98,
    parallaxY: 1,
    opacity: 0.9
  },
  {
    type: 'pouch_violet_cyst',
    layer: LIQUID_LAYERS.MID,
    x: C(172.8),
    y: C(7),
    height: 34,
    opacity: 0.9
  },
  {
    type: 'flow_saliva_thick',
    layer: LIQUID_LAYERS.MID,
    x: C(173.8),
    y: C(9) + 2,
    height: 54,
    opacity: 0.88
  },
  {
    type: 'mucus_puddle_bubble',
    layer: LIQUID_LAYERS.MID,
    x: C(175.8),
    y: C(22) + 3,
    width: 42,
    opacity: 0.9
  },
  {
    type: 'drop_acid_slender',
    layer: LIQUID_LAYERS.MID,
    x: C(179.4),
    y: 62,
    height: 30
  },
  {
    type: 'pouch_amber_blister',
    layer: LIQUID_LAYERS.MID,
    x: C(182.8),
    y: C(7),
    height: 32,
    opacity: 0.9
  },
  {
    type: 'basin_saliva_hollow',
    layer: LIQUID_LAYERS.BACK,
    x: C(184.2),
    y: C(22) + 6,
    width: 52,
    flipX: true,
    parallaxX: 0.98,
    parallaxY: 1,
    opacity: 0.9
  },
  {
    type: 'flow_amber_drip',
    layer: LIQUID_LAYERS.MID,
    x: C(186.2),
    y: 62,
    height: 58,
    opacity: 0.88
  },

  // =========================================================================
  // ACCENTS PREMIER PLAN HAUT DE SCÈNE (loin de Slime, parallaxe avant)
  // =========================================================================
  {
    type: 'drop_saliva_heavy',
    layer: LIQUID_LAYERS.FRONT,
    x: C(42.5),
    y: 40,
    height: 34,
    opacity: 0.66
  },
  {
    type: 'drop_mucosal_double',
    layer: LIQUID_LAYERS.FRONT,
    x: C(83.8),
    y: 40,
    height: 30,
    opacity: 0.64
  },
  {
    type: 'drop_acid_slender',
    layer: LIQUID_LAYERS.FRONT,
    x: C(176.2),
    y: 40,
    height: 32,
    opacity: 0.65
  }
];
