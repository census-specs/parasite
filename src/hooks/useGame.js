import { useEffect, useRef, useState } from 'react';
import { createGameEngine } from '../game/engine/GameEngine.js';

export function useGame() {
  const engineRef = useRef(null);
  if (!engineRef.current) {
    engineRef.current = createGameEngine(nextUi => {
      if (setUiRef.current) setUiRef.current(nextUi);
    });
  }

  const [ui, setUi] = useState(() => engineRef.current.getSnapshot());
  const setUiRef = useRef(setUi);
  setUiRef.current = setUi;

  const appRef = useRef(null);
  const saRef = useRef(null);
  const canvasRef = useRef(null);
  const readerRef = useRef(null);
  const bulleRef = useRef(null);
  const touchRefs = useRef({
    joy: null,
    joyBase: null,
    knob: null,
    bA: null,
    bJ: null,
    bF: null,
    bD: null,
    aimDot: null
  });
  const heroRef = useRef(null);
  const gunRefs = useRef({});
  const slotRefs = useRef([null, null, null]);

  useEffect(() => {
    const engine = engineRef.current;
    engine.mount({
      app: appRef.current,
      sa: saRef.current,
      canvas: canvasRef.current,
      reader: readerRef.current,
      bulle: bulleRef.current,
      slotCanvases: slotRefs.current,
      hero: heroRef.current,
      gunCanvases: gunRefs.current,
      touch: touchRefs.current
    });
    return () => {
      engine.destroy();
    };
  }, []);

  return {
    ui,
    engine: engineRef.current,
    refs: {
      appRef,
      saRef,
      canvasRef,
      readerRef,
      bulleRef,
      touchRefs,
      heroRef,
      gunRefs,
      slotRefs
    }
  };
}
