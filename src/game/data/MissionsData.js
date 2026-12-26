export const MISSION_STATUS = Object.freeze({
  LOCKED: 'locked',
  AVAILABLE: 'available',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed'
});

export const CHAPTER_TITLE = "CHAPITRE I — L'OPÉRATION ORGANISME";

export const MISSIONS = Object.freeze([
  {
    id: 'm01_training',
    code: '01',
    title: "Simulation d'entraînement",
    shortTitle: 'Entraînement',
    sector: 'Module A · Installation artificielle',
    difficulty: 'Facile à moyenne',
    targetDuration: '10–15 min',
    bossName: "L'EXÉCUTEUR",
    levelId: 'training',
    playable: true,
    requires: [],
    briefingIntro: null,
    briefingOutro: null,
    description:
      "Simulation militaire complète : maîtrise des déplacements, sauts, absorption, tir, capacités et combat contre L'EXÉCUTEUR.",
    objectives: [
      'Déplacement, saut et absorption',
      'Tir, arme bonus et rupture de membrane',
      'Adhérence, rebond et passage étroit',
      "Survivre au parcours combiné final",
      "Vaincre L'EXÉCUTEUR et atteindre la sortie"
    ],
    threat: 'Faible à moyenne (boss artificiel)',
    reward: 'Déploiement réel · Mission 02'
  },
  {
    id: 'm02_bouche',
    code: '02',
    title: 'Première infiltration',
    shortTitle: 'La Bouche',
    sector: 'Secteur buccal · Entrée hôte',
    difficulty: 'Moyenne',
    targetDuration: '25–35 min',
    bossName: 'LE MACROPHAGE',
    levelId: 'bouche',
    playable: true,
    requires: ['m01_training'],
    briefingIntro: null,
    briefingOutro: null,
    description:
      "Pénètre dans l'organisme vivant : anticorps et microbes locaux t'attaquent tous les deux. Traverse les six zones jusqu'au Macrophage.",
    objectives: [
      'Explorer la cavité buccale (zones A à F)',
      'Traverser les conduits biologiques',
      'Survivre aux microbes et défenses immunitaires',
      'Neutraliser Le Macrophage et atteindre la gorge'
    ],
    threat: 'Moyenne (double hostilité)',
    reward: 'Point d’infiltration sécurisé · Mission 03'
  },
  {
    id: 'm03_oesophage',
    code: '03',
    title: 'Territoire contaminé',
    shortTitle: 'Territoire contaminé',
    sector: 'Conduit digestif · Colonies microbiennes',
    difficulty: 'Difficile',
    targetDuration: '30–40 min',
    bossName: 'LE COLOSSE MICROBIEN',
    levelId: 'contamine',
    playable: true,
    requires: ['m02_bouche'],
    briefingIntro: null,
    briefingOutro: null,
    description:
      "Trois foyers de contamination alimentent des colonies agressives. Détruis-les, explore les cavités toxiques et terrasse Le Colosse Microbien.",
    objectives: [
      'Neutraliser les 3 foyers de contamination',
      'Affronter les microbes rapides, résistants et toxiques',
      'Atteindre le centre de reproduction',
      'Vaincre Le Colosse Microbien'
    ],
    threat: 'Difficile (colonies coordonnées)',
    reward: 'Traces génétiques détectées · Mission 04'
  },
  {
    id: 'm04_immunite',
    code: '04',
    title: 'Riposte immunitaire',
    shortTitle: 'Riposte immunitaire',
    sector: 'Barrière lymphatique · Zone fortifiée',
    difficulty: 'Très difficile',
    targetDuration: '35–45 min',
    bossName: 'LE COMMANDANT IMMUNITAIRE',
    levelId: 'immunite',
    playable: true,
    requires: ['m03_oesophage'],
    briefingIntro: null,
    briefingOutro: null,
    description:
      "L'organisme déclenche sa riposte. Détruis trois centres de coordination défendus par tireurs, soutiens et marqueurs avant d'affronter le Commandant.",
    objectives: [
      'Détruire les 3 centres de coordination',
      'Neutraliser les unités de soutien et marqueurs',
      'Traverser le bastion défensif vertical',
      'Vaincre Le Commandant Immunitaire'
    ],
    threat: 'Très difficile (riposte coordonnée)',
    reward: 'Signature inconnue relevée · Mission 05'
  },
  {
    id: 'm05_noyau',
    code: '05',
    title: "L'Anomalie",
    shortTitle: "L'Anomalie",
    sector: 'Secteur altéré · Archive interdite',
    difficulty: 'Très difficile',
    targetDuration: '40–50 min',
    bossName: "LE GARDIEN DE L'ANOMALIE",
    levelId: 'anomalie',
    playable: true,
    requires: ['m04_immunite'],
    briefingIntro: null,
    briefingOutro: null,
    description:
      "Tissus altérés, mutants troublants et fragments de ton propre génome. Atteins le cœur de l'anomalie et démasque le Projet PARASITE.",
    objectives: [
      'Collecter les 5 fragments de données génétiques',
      'Traverser les cavités altérées et passages mouvants',
      'Combattre les microbes mutés',
      "Vaincre Le Gardien de l'Anomalie et lire l'archive"
    ],
    threat: 'Critique (anomalie biologique)',
    reward: 'Archive finale du Chapitre I'
  }
]);

export function getMissionById(id) {
  return MISSIONS.find(m => m.id === id) || null;
}

export function getMissionByLevelId(levelId) {
  return MISSIONS.find(m => m.levelId === levelId) || null;
}

export function getNextMission(missionId) {
  const idx = MISSIONS.findIndex(m => m.id === missionId);
  if (idx < 0 || idx + 1 >= MISSIONS.length) return null;
  return MISSIONS[idx + 1];
}
