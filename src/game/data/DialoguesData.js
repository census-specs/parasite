export const GENERAL_EXPRESSIONS = Object.freeze([
  'serious',
  'annoyed',
  'satisfied',
  'suspicious'
]);

export const SLIME_EXPRESSIONS = Object.freeze([
  'insolent',
  'surprised',
  'worried',
  'sarcastic',
  'happy'
]);

export const SPEAKER_NAMES = Object.freeze({
  general: 'Général',
  slime: 'Slime',
  system: 'ARCHIVE'
});

/**
 * Dialogues radio courts et non bloquants déclenchés en jeu pendant les 5 missions
 * du Chapitre I — L'Opération Organisme.
 * Aucun briefing obligatoire n'est déclenché avant les niveaux.
 */
export const TRAINING_RADIO = Object.freeze({
  start: { speaker: 'general', text: "C'est parti, recrue. Avance et montre-moi que tu tiens encore debout." },
  jumped: { speaker: 'general', text: "Propre. Tes réflexes n'ont pas trop moisi." },
  absorbed: { speaker: 'general', text: "Bien absorbé. Tout ce qui pulse peut finir dans ton estomac." },
  killed: { speaker: 'general', text: "Cible effacée. Tu vises déjà mieux que la dernière recrue." },
  membraneBroken: { speaker: 'general', text: "Membrane percée. Garde toujours une arme spéciale sous la main." },
  stickOrBounce: { speaker: 'general', text: "Adhérence et rebond validés. Le décor est ton allié." },
  squeezed: { speaker: 'general', text: "Passage bas franchi. Une vraie anguille verte." },
  gauntlet: { speaker: 'slime', text: "Un parcours d'obstacles ? Je sens que le Général aime me voir souffrir." },
  bossIntro: { speaker: 'general', text: "Épreuve finale : L'EXÉCUTEUR. Observe ses charges et vise le noyau ouvert." },
  bossPhase2: { speaker: 'slime', text: "Hé ! Il accélère ! C'était pas dans la brochure d'entraînement !" },
  bossPhase3: { speaker: 'general', text: "Phase trois. Tirs rapides et onde de choc : bouge ou finis en compote." },
  bossDefeated: { speaker: 'general', text: "Test validé. …Attends. Une anomalie brève sur ton relevé génétique. Oublie ça." },
  nearExit: { speaker: 'general', text: "Portail d'extraction actif. Entre pour valider le Module A." },
  hurt: { speaker: 'general', text: "Aïe. C'est une simulation, recrue, pas un concours de bleus." }
});

export const CHAPTER_RADIO = Object.freeze({
  m01_training: TRAINING_RADIO,

  m02_bouche: {
    start: { speaker: 'slime', text: "Première vraie mission… et ça sent déjà la menthe et la bagarre." },
    zoneB: { speaker: 'general', text: "Zone B. Emprunte les conduits : ils mènent aux zones hautes." },
    zoneC: { speaker: 'slime', text: "Minute ! Les bactéries locales m'attaquent aussi ? Personne n'est dans mon camp ?" },
    zoneD: { speaker: 'general', text: "Tu n'es pas envoyé dans cet organisme pour te faire des amis, Slime." },
    zoneE: { speaker: 'general', text: "Grosse défense immunitaire devant. Garde des munitions pour les clapets." },
    bossIntro: { speaker: 'slime', text: "Oh le joli gros globule… J'espère qu'il digère lentement." },
    bossDefeated: { speaker: 'general', text: "Macrophage neutralisé. Tu progresses. Secteur suivant débloqué." }
  },

  m03_oesophage: {
    start: { speaker: 'slime', text: "Charmante ambiance. Ambre douteux et odeur de vieille chaussette." },
    obj1: { speaker: 'general', text: "Premier foyer détruit. Encore deux avant le centre de reproduction." },
    obj2: { speaker: 'slime', text: "Deux sur trois ! Franchement, on pourrait me payer en sucre." },
    obj3: { speaker: 'general', text: "Tous les foyers sont hors service. La porte du Colosse est ouverte." },
    secret: { speaker: 'slime', text: "Ooh, une cachette. Qui a laissé des armes traîner ici ?" },
    bossIntro: { speaker: 'general', text: "Le Colosse Microbien. Vise ses lobes exposés quand son armure s'ouvre." },
    bossPhase2: { speaker: 'slime', text: "Super, maintenant il saute ET il crache du vert. J'adore mon métier." },
    bossPhase3: { speaker: 'general', text: "Il devient instable ! Ses kystes sont à nu : finis-le vite." },
    bossDefeated: { speaker: 'general', text: "Ces traces génétiques… Détruis ces données immédiatement. Ne cherche pas à comprendre." }
  },

  m04_immunite: {
    start: { speaker: 'general', text: "Alerte maximale. L'organisme lance sa riposte coordonnée." },
    markerWarn: { speaker: 'slime', text: "Un sniper essaie de me coller une cible dessus ! Aucun respect." },
    obj1: { speaker: 'general', text: "Premier centre de coordination coupé. Reste mobile." },
    obj2: { speaker: 'slime', text: "Deux centres hors service. Leur chef doit commencer à transpirer." },
    obj3: { speaker: 'general', text: "Troisième centre neutralisé. Le Commandant t'attend dans l'arène." },
    bossIntro: { speaker: 'general', text: "Le Commandant Immunitaire. Utilise les étages pour esquiver son marquage." },
    bossPhase2: { speaker: 'slime', text: "Il passe en mode furieux ! C'est bon, j'ai compris le message !" },
    bossDefeated: { speaker: 'slime', text: "Attends… ma signature génétique n'est pas naturelle. Quelqu'un l'a modifiée exprès." }
  },

  m05_noyau: {
    start: { speaker: 'slime', text: "Cette zone… pourquoi j'ai l'impression d'y être déjà venu ?" },
    mutantSeen: { speaker: 'slime', text: "C'est moi ou ce truc vient de m'appeler par mon numéro ?" },
    frag1: { speaker: 'slime', text: "Fragment 1 récupéré. Ces données ressemblent étrangement à mon code." },
    frag3: { speaker: 'general', text: "…Concentre-toi sur l'objectif, Slime. N'ouvre pas les archives partielles." },
    frag5: { speaker: 'slime', text: "Cinq fragments complets. Le cœur est juste devant… je vais savoir." },
    bossIntro: { speaker: 'general', text: "Le Gardien de l'Anomalie. Dernière barrière. Reste vif, soldat." },
    bossPhase2: { speaker: 'slime', text: "Il mute devant moi ! Bon, au moins il n'a pas mon charisme." },
    bossPhase3: { speaker: 'general', text: "Le noyau se fissure ! Tout ou rien, Slime !" },
    bossDefeated: { speaker: 'system', text: "PROJET : PARASITE — SUJET EXPÉRIMENTAL ACTIVÉ." },
    archiveEnd: { speaker: 'slime', text: "« Sujet expérimental »… Général ? On va avoir une très longue discussion." }
  }
});

// Conservés pour compatibilité descendante sans être imposés avant les missions.
export const BRIEFINGS = Object.freeze({});

export function getBriefingById() {
  return null;
}

export function getRadioLine(missionId, key) {
  const bank = CHAPTER_RADIO[missionId];
  return bank && bank[key] ? bank[key] : null;
}
