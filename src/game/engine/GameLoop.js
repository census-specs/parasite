export function createGameLoop(onTick) {
  let rafId = null;
  let last = 0;
  let acc = 0;
  let tick = 0;
  let running = false;

  function step(ts) {
    if (!running) return;
    rafId = requestAnimationFrame(step);
    const dt = Math.min(0.1, (ts - last) / 1000 || 0);
    last = ts;
    tick++;
    acc = onTick(dt, acc, tick);
  }

  return {
    start() {
      if (running) return;
      running = true;
      last = 0;
      acc = 0;
      rafId = requestAnimationFrame(step);
    },
    stop() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    getTick() {
      return tick;
    }
  };
}
