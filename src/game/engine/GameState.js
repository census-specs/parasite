import { COLS, HP_MAX, LIVES, TS } from '../../utils/constants.js';
import { makeBonus } from '../entities/Bonuses.js';
import { newSlime } from '../entities/Slime.js';
import { buildLevel } from '../world/LevelBuilder.js';
import { buildMission3Level } from '../world/Mission3Builder.js';
import { buildMission4Level } from '../world/Mission4Builder.js';
import { buildMission5Level } from '../world/Mission5Builder.js';
import { buildTrainingLevel } from '../world/TrainingLevelBuilder.js';

function resolveMissionSpec(missionId) {
  if (missionId === 'm01_training' || missionId === 'training') {
    return { missionId: 'm01_training', levelId: 'training', build: buildTrainingLevel };
  }
  if (missionId === 'm03_oesophage' || missionId === 'contamine') {
    return { missionId: 'm03_oesophage', levelId: 'contamine', build: buildMission3Level };
  }
  if (missionId === 'm04_immunite' || missionId === 'immunite') {
    return { missionId: 'm04_immunite', levelId: 'immunite', build: buildMission4Level };
  }
  if (missionId === 'm05_noyau' || missionId === 'anomalie') {
    return { missionId: 'm05_noyau', levelId: 'anomalie', build: buildMission5Level };
  }
  return { missionId: 'm02_bouche', levelId: 'bouche', build: buildLevel };
}

export function newGame(missionId = 'm02_bouche') {
  const spec = resolveMissionSpec(missionId);
  const lvl = spec.build();
  const isTraining = spec.missionId === 'm01_training';
  const isBouche = spec.missionId === 'm02_bouche';

  const S = {
    sl: newSlime(4 * TS, 22 * TS),
    ...lvl,
    missionId: spec.missionId,
    levelId: spec.levelId,
    isTraining,
    levelCols: lvl.levelCols || COLS,
    objTotal: lvl.objTotal || 0,
    objDestroyed: lvl.objDestroyed || 0,
    fragments: lvl.fragments || [],
    fragGot: lvl.fragGot || 0,
    zones: lvl.zones || [],
    bossDefeated: !!lvl.bossDefeated,
    got: 0,
    kills: 0,
    total: lvl.crumbs.length,
    cp: { x: 4 * TS, y: 22 * TS },
    dead: 0,
    deaths: 0,
    frames: 0,
    won: false,
    over: false,
    hp: HP_MAX,
    lives: LIVES,
    gas: [],
    shots: [],
    near: null,
    wpn: 'plasma',
    ammo: 0,
    slots: [null, null, null],
    active: -1,
    bul: [],
    bonus: isBouche ? makeBonus() : (lvl.bonus || []),
    missionRadio: lvl.missionRadio || (isBouche ? {
      seen: { start: false },
      text: '',
      speaker: 'slime',
      timer: 0,
      tip: ''
    } : null),
    events: []
  };
  S.ev = (t, a, b, c) => S.events.push({ t, a, b, c });
  return S;
}
