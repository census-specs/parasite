import { persistSave } from '../../services/SaveManager.js';
import { getMissionById, MISSION_STATUS, MISSIONS } from '../data/MissionsData.js';

export function ensureMissionSave(save) {
  if (!save || typeof save !== 'object') {
    return {
      run: null,
      done: {},
      missions: {
        completed: {},
        briefingsSeen: {},
        selectedId: 'm01_training'
      }
    };
  }
  if (!save.done || typeof save.done !== 'object') save.done = {};
  if (!save.missions || typeof save.missions !== 'object') {
    save.missions = {
      completed: {},
      briefingsSeen: {},
      selectedId: 'm01_training'
    };
  }
  if (!save.missions.completed || typeof save.missions.completed !== 'object') {
    save.missions.completed = {};
  }
  if (!save.missions.briefingsSeen || typeof save.missions.briefingsSeen !== 'object') {
    save.missions.briefingsSeen = {};
  }
  if (!save.missions.selectedId || !getMissionById(save.missions.selectedId)) {
    save.missions.selectedId = 'm01_training';
  }

  // Migration ascendante : préserve intégralement les anciennes sauvegardes de « La Bouche »
  const legacyBoucheDone = !!save.done.bouche;
  const legacyBoucheRun = !!(save.run && (!save.run.level || save.run.level === 'bouche'));
  if (legacyBoucheDone && !save.missions.completed.m02_bouche) {
    save.missions.completed.m02_bouche = {
      time: save.done.bouche.time || 0,
      got: save.done.bouche.got || 0,
      total: save.done.bouche.total || 0,
      deaths: save.done.bouche.stars && save.done.bouche.stars[2] ? 0 : null,
      legacy: true
    };
  }
  if ((legacyBoucheDone || legacyBoucheRun) && !save.missions.legacyBoucheUnlocked) {
    save.missions.legacyBoucheUnlocked = true;
  }

  return save;
}

export function isMissionCompleted(save, missionId) {
  ensureMissionSave(save);
  return !!save.missions.completed[missionId];
}

export function isMissionUnlocked(save, missionId) {
  ensureMissionSave(save);
  const m = getMissionById(missionId);
  if (!m) return false;
  if (m.id === 'm02_bouche' && save.missions.legacyBoucheUnlocked) return true;
  if (!m.requires || m.requires.length === 0) return true;
  return m.requires.every(reqId => !!save.missions.completed[reqId]);
}

export function getMissionStatus(save, missionId) {
  ensureMissionSave(save);
  const m = getMissionById(missionId);
  if (!m) return MISSION_STATUS.LOCKED;
  if (isMissionCompleted(save, missionId)) return MISSION_STATUS.COMPLETED;
  if (!isMissionUnlocked(save, missionId)) return MISSION_STATUS.LOCKED;
  if (save.run && m.levelId && (save.run.missionId === missionId || (!save.run.missionId && save.run.level === m.levelId))) {
    return MISSION_STATUS.IN_PROGRESS;
  }
  return MISSION_STATUS.AVAILABLE;
}

export function getMissionsWithStatus(save) {
  ensureMissionSave(save);
  return MISSIONS.map(m => {
    const status = getMissionStatus(save, m.id);
    const unlocked = isMissionUnlocked(save, m.id);
    const completed = save.missions.completed[m.id] || null;
    return {
      ...m,
      status,
      unlocked,
      completed,
      canLaunch: unlocked && m.playable
    };
  });
}

export function canStartMission(save, missionId) {
  ensureMissionSave(save);
  const m = getMissionById(missionId);
  if (!m || !m.playable) return false;
  return isMissionUnlocked(save, missionId);
}

export function setSelectedMission(save, missionId, shouldPersist = true) {
  ensureMissionSave(save);
  if (!getMissionById(missionId)) return save.missions.selectedId;
  save.missions.selectedId = missionId;
  if (shouldPersist) persistSave(save);
  return missionId;
}

export function isBriefingSeen(save, briefingId) {
  ensureMissionSave(save);
  return !!(briefingId && save.missions.briefingsSeen[briefingId]);
}

export function markBriefingSeen(save, briefingId, shouldPersist = true) {
  ensureMissionSave(save);
  if (!briefingId) return;
  save.missions.briefingsSeen[briefingId] = true;
  if (shouldPersist) persistSave(save);
}

export function completeMission(save, missionId, stats = {}, shouldPersist = true) {
  ensureMissionSave(save);
  const m = getMissionById(missionId);
  if (!m) return null;

  const old = save.missions.completed[missionId];
  const record = {
    time: old && old.time > 0 && stats.time > 0 ? Math.min(old.time, stats.time) : (stats.time || (old ? old.time : 0)),
    got: Math.max(stats.got || 0, old ? old.got || 0 : 0),
    total: stats.total || (old ? old.total || 0 : 0),
    deaths: old && old.deaths === 0 ? 0 : (typeof stats.deaths === 'number' ? Math.min(stats.deaths, old && typeof old.deaths === 'number' ? old.deaths : stats.deaths) : (old ? old.deaths : null)),
    objectivesDone: Math.max(stats.objectivesDone || 0, old ? old.objectivesDone || 0 : 0),
    objectivesTotal: stats.objectivesTotal || (old ? old.objectivesTotal || 0 : 0)
  };
  save.missions.completed[missionId] = record;

  if (save.run && (save.run.missionId === missionId || (!save.run.missionId && m.levelId === save.run.level))) {
    save.run = null;
  }

  if (shouldPersist) persistSave(save);
  return record;
}
