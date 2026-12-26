import { persistSave } from '../../services/SaveManager.js';
import { ORGANS } from '../world/LevelData.js';
import { completeMission } from './MissionSystem.js';

export const isDoneId = (save, id) => !!save.done[id];
export const isOpenId = (save, i) => i === 0 || isDoneId(save, ORGANS[i - 1].id);
export const isPlayable = o => o.id === 'bouche';

export function currentOrganIndex(save) {
  let i = 0;
  while (i < ORGANS.length - 1 && isDoneId(save, ORGANS[i].id)) i++;
  return i;
}

export function finishRun(save, S) {
  const stars = [true, S.got >= Math.ceil(S.total * 0.8), S.deaths === 0];
  const old = save.done.bouche;
  save.done.bouche = {
    stars: stars.map((s, i) => s || !!(old && old.stars[i])),
    got: Math.max(S.got, old ? old.got : 0),
    total: S.total,
    time: old ? Math.min(old.time, S.frames) : S.frames
  };
  completeMission(
    save,
    'm02_bouche',
    {
      time: S.frames,
      got: S.got,
      total: S.total,
      deaths: S.deaths,
      objectivesDone: 3,
      objectivesTotal: 3
    },
    false
  );
  save.run = null;
  persistSave(save);
  return stars;
}
