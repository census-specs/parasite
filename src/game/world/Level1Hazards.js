import { TS } from '../../utils/constants.js';
import { createHazard, HAZARD_FAMILIES, HAZARD_LAYERS } from '../systems/HazardSystem.js';

const C = tx => tx * TS;

/**
 * Dangers biologiques progressifs du Niveau 1 :
 * - Zone 1 : Épines charnues
 * - Zone 2 : Contractions musculaires
 * - Zone 3 : Jets de fluides (répulsif + acide)
 * - Zone 4 & 5 : Combinaisons lisibles (max 2 dangers)
 * - Zone 6 : Passage d'observation et de timing
 * Aucun danger en sortie de point de contrôle ni sur une zone inévitable.
 */
export function buildLevel1Hazards() {
  const specs = [
    // =========================================================================
    // ZONE 1 : LÈVRES & GENCIVES (2..33) — INTRODUCTION DES ÉPINES CHARNUES
    // =========================================================================
    {
      id: 'spine_z1_floor',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      layer: HAZARD_LAYERS.MID,
      mount: 'floor',
      variant: 'cluster',
      x: C(16.0),
      y: C(22),
      w: 24,
      h: 22,
      pulsePhase: 0.2
    },
    {
      id: 'spine_z1_ceiling',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      layer: HAZARD_LAYERS.MID,
      mount: 'ceiling',
      variant: 'twin',
      x: C(29.0),
      y: C(4),
      w: 24,
      h: 24,
      pulsePhase: 1.5
    },

    // =========================================================================
    // ZONE 2 : LAC DE SALIVE & VOIE HAUTE (35..57) — CONTRACTIONS MUSCULAIRES
    // =========================================================================
    {
      id: 'contract_z2_arch',
      kind: HAZARD_FAMILIES.MUSCULAR_CONTRACTION,
      layer: HAZARD_LAYERS.MID,
      orientation: 'vertical',
      x: C(45.8),
      y: C(12),
      w: 26,
      h: 118,
      relaxedDur: 95,
      telegraphDur: 48,
      closedDur: 48,
      releaseDur: 30,
      phaseOffset: 0
    },
    {
      id: 'contract_z2_upper',
      kind: HAZARD_FAMILIES.MUSCULAR_CONTRACTION,
      layer: HAZARD_LAYERS.MID,
      orientation: 'vertical',
      x: C(53.2),
      y: C(8),
      w: 28,
      h: 124,
      relaxedDur: 92,
      telegraphDur: 48,
      closedDur: 50,
      releaseDur: 30,
      phaseOffset: 45
    },

    // =========================================================================
    // ZONE 3 : LA LANGUE (56..92) — PRÉSENTATION DES JETS DE FLUIDES
    // =========================================================================
    {
      id: 'jet_z3_mucus',
      kind: HAZARD_FAMILIES.FLUID_JET,
      layer: HAZARD_LAYERS.MID,
      dir: 'up',
      jetKind: 'mucus',
      x: C(66.5),
      y: C(22),
      w: 26,
      h: 28,
      range: 88,
      thickness: 14,
      idleDur: 78,
      telegraphDur: 40,
      activeDur: 56,
      cooldownDur: 20,
      pushForce: 2.6,
      phaseOffset: 10
    },
    {
      id: 'jet_z3_acid',
      kind: HAZARD_FAMILIES.FLUID_JET,
      layer: HAZARD_LAYERS.MID,
      dir: 'down',
      jetKind: 'acid',
      x: C(80.5),
      y: C(4),
      w: 24,
      h: 26,
      range: 112,
      thickness: 14,
      idleDur: 92,
      telegraphDur: 44,
      activeDur: 50,
      cooldownDur: 20,
      phaseOffset: 55
    },

    // =========================================================================
    // ZONE 4 : LES DENTS (93..128) — COMBINAISONS (MAX 2 DANGERS)
    // =========================================================================
    {
      id: 'spine_z4_crown',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      layer: HAZARD_LAYERS.MID,
      mount: 'ceiling',
      variant: 'tall',
      x: C(99.0),
      y: C(9),
      w: 18,
      h: 22,
      pulsePhase: 2.4
    },
    {
      id: 'pouch_z4_molar',
      kind: HAZARD_FAMILIES.PRESSURE_POUCH,
      layer: HAZARD_LAYERS.MID,
      mount: 'wall_left',
      x: C(104.7),
      y: C(17.5),
      w: 28,
      h: 30,
      fillDur: 96,
      warnDur: 48,
      burstDur: 18,
      recoverDur: 64,
      blastRadius: 38,
      phaseOffset: 20
    },
    {
      id: 'digestive_z4_floor',
      kind: HAZARD_FAMILIES.DIGESTIVE_ZONE,
      layer: HAZARD_LAYERS.MID,
      mount: 'floor',
      variant: 'a',
      x: C(111.0),
      y: C(22),
      w: 24,
      h: 10,
      bubblePhase: 0.7
    },

    // =========================================================================
    // ZONE 5 : LE PALAIS (129..167) — COMBINAISONS (MAX 2 DANGERS)
    // =========================================================================
    {
      id: 'pouch_z5_wall',
      kind: HAZARD_FAMILIES.PRESSURE_POUCH,
      layer: HAZARD_LAYERS.MID,
      mount: 'wall_right',
      x: C(133.5),
      y: C(14),
      w: 28,
      h: 30,
      fillDur: 100,
      warnDur: 48,
      burstDur: 18,
      recoverDur: 68,
      blastRadius: 38,
      phaseOffset: 40
    },
    {
      id: 'spine_z5_ceiling',
      kind: HAZARD_FAMILIES.FLESHY_SPINES,
      layer: HAZARD_LAYERS.MID,
      mount: 'ceiling',
      variant: 'twin',
      x: C(154.0),
      y: C(4),
      w: 22,
      h: 22,
      pulsePhase: 3.3
    },
    {
      id: 'jet_z5_mucus',
      kind: HAZARD_FAMILIES.FLUID_JET,
      layer: HAZARD_LAYERS.MID,
      dir: 'down',
      jetKind: 'mucus',
      x: C(163.5),
      y: C(4),
      w: 24,
      h: 26,
      range: 132,
      thickness: 14,
      idleDur: 84,
      telegraphDur: 42,
      activeDur: 52,
      cooldownDur: 20,
      pushForce: 2.3,
      phaseOffset: 25
    },

    // =========================================================================
    // ZONE 6 : AMYGDALES & GORGE (168..184) — OBSERVATION & TIMING
    // =========================================================================
    {
      id: 'contract_z6_gate',
      kind: HAZARD_FAMILIES.MUSCULAR_CONTRACTION,
      layer: HAZARD_LAYERS.MID,
      orientation: 'vertical',
      x: C(173.8),
      y: C(15.5),
      w: 28,
      h: 190,
      relaxedDur: 88,
      telegraphDur: 48,
      closedDur: 50,
      releaseDur: 30,
      phaseOffset: 15
    },
    {
      id: 'digestive_z6_floor',
      kind: HAZARD_FAMILIES.DIGESTIVE_ZONE,
      layer: HAZARD_LAYERS.MID,
      mount: 'floor',
      variant: 'b',
      x: C(179.2),
      y: C(22),
      w: 34,
      h: 11,
      bubblePhase: 2.1
    },
    {
      id: 'jet_z6_acid',
      kind: HAZARD_FAMILIES.FLUID_JET,
      layer: HAZARD_LAYERS.MID,
      dir: 'down',
      jetKind: 'acid',
      x: C(180.8),
      y: C(4),
      w: 24,
      h: 26,
      range: 132,
      thickness: 14,
      idleDur: 96,
      telegraphDur: 44,
      activeDur: 48,
      cooldownDur: 22,
      phaseOffset: 75
    }
  ];

  return specs.map(createHazard);
}
