import { useCallback } from 'react';

export function useGameSettings(engine, cfg) {
  const toggleSound = useCallback(() => engine.toggleSound(), [engine]);
  const toggleShake = useCallback(() => engine.applyCfg({ shake: !cfg.shake }), [engine, cfg.shake]);
  const toggleLeft = useCallback(() => engine.applyCfg({ left: !cfg.left }), [engine, cfg.left]);
  const setSize = useCallback(size => engine.applyCfg({ size }), [engine]);

  return {
    cfg,
    toggleSound,
    toggleShake,
    toggleLeft,
    setSize
  };
}
