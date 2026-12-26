import { useCallback, useMemo } from 'react';
import { currentOrganIndex, isDoneId, isOpenId, isPlayable } from '../game/systems/ProgressionSystem.js';

export function useGameProgress(engine, save) {
  const currentIndex = useMemo(() => currentOrganIndex(save), [save]);
  const hasRun = !!save.run;
  const runSummary = useMemo(() => {
    if (!save.run) return '';
    const r = save.run;
    const labels = {
      training: 'Entraînement',
      bouche: 'La Bouche',
      contamine: 'Territoire contaminé',
      immunite: 'Riposte immunitaire',
      anomalie: "L'Anomalie"
    };
    const label = labels[r.level] || 'La Bouche';
    return `${label} · ${r.lives} vie${r.lives > 1 ? 's' : ''} · ${r.got.length} miettes`;
  }, [save.run]);

  const checkDone = useCallback(id => isDoneId(save, id), [save]);
  const checkOpen = useCallback(i => isOpenId(save, i), [save]);
  const wipe = useCallback(() => engine.wipeProgress(), [engine]);

  return {
    save,
    hasRun,
    runSummary,
    currentIndex,
    checkDone,
    checkOpen,
    isPlayable,
    wipe
  };
}
