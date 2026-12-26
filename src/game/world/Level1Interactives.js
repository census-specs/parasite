import { TS } from '../../utils/constants.js';
import {
  createInteractiveElement,
  INTERACTIVE_FAMILIES,
  INTERACTIVE_LAYERS
} from '../systems/InteractiveSystem.js';

const C = tx => tx * TS;

export function buildLevel1Interactives() {
  const specs = [
    // =========================================================================
    // A. MEMBRANES FRAGILES (bloquent un passage jusqu'à destruction)
    // =========================================================================
    {
      id: 'mem_gum_curtain',
      kind: INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE,
      layer: INTERACTIVE_LAYERS.MID,
      tileX: 24,
      tileY1: 4,
      tileY2: 16,
      x: C(24) + 8,
      y: C((4 + 17) * 0.5),
      w: TS,
      h: (17 - 4) * TS,
      maxHp: 3,
      acceptedWeapons: ['plasma', 'aiguille', 'braise', 'eventail', 'traqueur']
    },
    {
      id: 'mem_tongue_reinforced',
      kind: INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE,
      layer: INTERACTIVE_LAYERS.MID,
      tileX: 76,
      tileY1: 4,
      tileY2: 15,
      x: C(76) + 8,
      y: C((4 + 16) * 0.5),
      w: TS,
      h: (16 - 4) * TS,
      maxHp: 6,
      acceptedWeapons: ['aiguille', 'braise']
    },
    {
      id: 'mem_molar_alcove',
      kind: INTERACTIVE_FAMILIES.FRAGILE_MEMBRANE,
      layer: INTERACTIVE_LAYERS.MID,
      tileX: 121,
      tileY1: 4,
      tileY2: 8,
      x: C(121) + 8,
      y: C((4 + 9) * 0.5),
      w: TS,
      h: (9 - 4) * TS,
      maxHp: 3,
      acceptedWeapons: ['plasma', 'aiguille', 'braise', 'eventail', 'traqueur']
    },

    // =========================================================================
    // B. POCHES BIOLOGIQUES ABSORBABLES (et poches non absorbables)
    // =========================================================================
    {
      id: 'pouch_z1_cyan',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      layer: INTERACTIVE_LAYERS.MID,
      x: C(22) - 8,
      y: C(19) + 4,
      w: 22,
      h: 42,
      substance: 'energie',
      absorbable: true
    },
    {
      id: 'pouch_z2_armored',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      layer: INTERACTIVE_LAYERS.MID,
      x: C(39),
      y: C(19) + 12,
      w: 24,
      h: 44,
      substance: 'inert',
      absorbable: false
    },
    {
      id: 'pouch_z3_amber',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      layer: INTERACTIVE_LAYERS.MID,
      x: C(72) - 8,
      y: C(18) + 6,
      w: 22,
      h: 42,
      substance: 'vitalite',
      absorbable: true
    },
    {
      id: 'pouch_z4_armored_upper',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      layer: INTERACTIVE_LAYERS.MID,
      x: C(89.5),
      y: C(6) + 18,
      w: 24,
      h: 44,
      substance: 'inert',
      absorbable: false
    },
    {
      id: 'pouch_z5_cyan_ceiling',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      layer: INTERACTIVE_LAYERS.MID,
      x: C(143) + 8,
      y: C(4) + 16,
      w: 22,
      h: 40,
      substance: 'energie',
      absorbable: true
    },

    // =========================================================================
    // C. TISSUS RÉACTIFS (contraction, gonflement, ouverture de repli)
    // =========================================================================
    {
      id: 'react_z1_contract',
      kind: INTERACTIVE_FAMILIES.REACTIVE_TISSUE,
      layer: INTERACTIVE_LAYERS.MID,
      reactionMode: 'contract',
      x: C(5.5),
      y: C(22) - 7,
      w: 40,
      h: 18
    },
    {
      id: 'react_z1_part_pocket',
      kind: INTERACTIVE_FAMILIES.REACTIVE_TISSUE,
      layer: INTERACTIVE_LAYERS.MID,
      reactionMode: 'part',
      x: C(28) + 8,
      y: C(23) + 4,
      w: 32,
      h: 52,
      triggerRadiusX: 40
    },
    {
      id: 'react_z3_swell',
      kind: INTERACTIVE_FAMILIES.REACTIVE_TISSUE,
      layer: INTERACTIVE_LAYERS.MID,
      reactionMode: 'swell',
      x: C(84.2),
      y: C(22) - 12,
      w: 38,
      h: 26
    },
    {
      id: 'react_z4_part_molar',
      kind: INTERACTIVE_FAMILIES.REACTIVE_TISSUE,
      layer: INTERACTIVE_LAYERS.MID,
      reactionMode: 'part',
      x: C(97) + 4,
      y: C(21),
      w: 28,
      h: 42,
      triggerRadiusX: 44
    },

    // =========================================================================
    // D. ORGANES PULSANTS (profondeur vivante & réaction douce de proximité)
    // =========================================================================
    {
      id: 'organ_z2_vascular',
      kind: INTERACTIVE_FAMILIES.PULSING_ORGAN,
      layer: INTERACTIVE_LAYERS.BACK,
      organKind: 'vascular',
      x: C(44.5),
      y: C(14.5),
      w: 54,
      h: 74,
      pulsePhase: 0.4,
      pulseSpeed: 0.032,
      pulseStrength: 0.13,
      opacity: 0.92,
      triggerRadiusX: 110
    },
    {
      id: 'organ_z3_muscular',
      kind: INTERACTIVE_FAMILIES.PULSING_ORGAN,
      layer: INTERACTIVE_LAYERS.BACK,
      organKind: 'muscular',
      x: C(67),
      y: C(11.5),
      w: 56,
      h: 88,
      pulsePhase: 1.9,
      pulseSpeed: 0.026,
      pulseStrength: 0.14,
      opacity: 0.9,
      triggerRadiusX: 110
    },
    {
      id: 'organ_z5_glandular',
      kind: INTERACTIVE_FAMILIES.PULSING_ORGAN,
      layer: INTERACTIVE_LAYERS.BACK,
      organKind: 'glandular',
      x: C(148),
      y: C(13),
      w: 58,
      h: 84,
      pulsePhase: 3.1,
      pulseSpeed: 0.029,
      pulseStrength: 0.13,
      opacity: 0.9,
      triggerRadiusX: 110
    },
    {
      id: 'organ_z6_vascular',
      kind: INTERACTIVE_FAMILIES.PULSING_ORGAN,
      layer: INTERACTIVE_LAYERS.BACK,
      organKind: 'vascular',
      x: C(176),
      y: C(11.5),
      w: 54,
      h: 76,
      pulsePhase: 4.5,
      pulseSpeed: 0.036,
      pulseStrength: 0.14,
      flipX: true,
      opacity: 0.9,
      triggerRadiusX: 110
    },

    // =========================================================================
    // E. DÉCOUVERTES & CACHETTES (ajoutés en fin de liste pour compatibilité sauvegarde)
    // =========================================================================
    {
      id: 'react_z3_part_sublingual',
      kind: INTERACTIVE_FAMILIES.REACTIVE_TISSUE,
      layer: INTERACTIVE_LAYERS.MID,
      reactionMode: 'part',
      x: C(71) + 8,
      y: C(23) + 4,
      w: 30,
      h: 48,
      triggerRadiusX: 40
    },
    {
      id: 'pouch_z3_sublingual',
      kind: INTERACTIVE_FAMILIES.ABSORBABLE_POUCH,
      layer: INTERACTIVE_LAYERS.MID,
      x: C(76) + 8,
      y: C(24) + 12,
      w: 20,
      h: 34,
      substance: 'energie',
      absorbable: true
    },
    {
      id: 'react_z4_crown_balcony',
      kind: INTERACTIVE_FAMILIES.REACTIVE_TISSUE,
      layer: INTERACTIVE_LAYERS.MID,
      reactionMode: 'swell',
      x: C(119) + 8,
      y: C(9) - 10,
      w: 32,
      h: 20
    }
  ];

  return specs.map(createInteractiveElement);
}
