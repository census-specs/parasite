import { hurt } from './CombatSystem.js';

export const HAZARD_FAMILIES = Object.freeze({
  FLESHY_SPINES: 'fleshy_spines',
  MUSCULAR_CONTRACTION: 'muscular_contraction',
  FLUID_JET: 'fluid_jet',
  PRESSURE_POUCH: 'pressure_pouch',
  DIGESTIVE_ZONE: 'digestive_zone'
});

export const HAZARD_LAYERS = Object.freeze({
  MID: 'mid'
});

function boxesOverlap(a, b) {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

function slimeBox(sl) {
  return {
    x1: sl.x - sl.w * 0.5,
    x2: sl.x + sl.w * 0.5,
    y1: sl.y - sl.h,
    y2: sl.y
  };
}

export function createHazard(spec) {
  const base = {
    id: spec.id,
    kind: spec.kind,
    layer: spec.layer || HAZARD_LAYERS.MID,
    x: spec.x,
    y: spec.y,
    w: spec.w || 28,
    h: spec.h || 28,
    isHazard: true,
    solidForCharacters: 'none',
    blocksProjectiles: false,
    blocksEnemyShots: false,
    opacity: spec.opacity !== undefined ? spec.opacity : 1,
    phaseOffset: spec.phaseOffset || 0,
    cause: spec.cause || 'danger biologique'
  };

  if (spec.kind === HAZARD_FAMILIES.FLESHY_SPINES) {
    return {
      ...base,
      mount: spec.mount || 'floor',
      variant: spec.variant || 'cluster',
      pulseSpeed: spec.pulseSpeed || 0.055,
      pulsePhase: spec.pulsePhase || 0,
      pulseAmp: spec.pulseAmp || 0.08,
      pulseVal: 0,
      cause: spec.cause || 'épine charnue'
    };
  }

  if (spec.kind === HAZARD_FAMILIES.MUSCULAR_CONTRACTION) {
    return {
      ...base,
      orientation: spec.orientation || 'vertical',
      relaxedDur: spec.relaxedDur || 90,
      telegraphDur: spec.telegraphDur || 48,
      closedDur: spec.closedDur || 52,
      releaseDur: spec.releaseDur || 30,
      phase: 'relaxed',
      phaseTimer: 0,
      cycleTick: spec.phaseOffset || 0,
      closure: 0,
      warningPulse: 0,
      cause: spec.cause || 'contraction musculaire'
    };
  }

  if (spec.kind === HAZARD_FAMILIES.FLUID_JET) {
    return {
      ...base,
      dir: spec.dir || 'down',
      jetKind: spec.jetKind || 'acid',
      range: spec.range || 96,
      thickness: spec.thickness || 14,
      idleDur: spec.idleDur || 88,
      telegraphDur: spec.telegraphDur || 42,
      activeDur: spec.activeDur || 54,
      cooldownDur: spec.cooldownDur || 20,
      pushForce: spec.pushForce || 2.4,
      phase: 'idle',
      phaseTimer: 0,
      cycleTick: spec.phaseOffset || 0,
      streamRatio: 0,
      warningPulse: 0,
      pushCooldown: 0,
      cause: spec.cause || 'jet biologique'
    };
  }

  if (spec.kind === HAZARD_FAMILIES.PRESSURE_POUCH) {
    return {
      ...base,
      mount: spec.mount || 'floor',
      fillDur: spec.fillDur || 96,
      warnDur: spec.warnDur || 46,
      burstDur: spec.burstDur || 18,
      recoverDur: spec.recoverDur || 64,
      blastRadius: spec.blastRadius || 40,
      phase: 'filling',
      phaseTimer: 0,
      cycleTick: spec.phaseOffset || 0,
      swell: 0.2,
      warningPulse: 0,
      burstProgress: 0,
      cause: spec.cause || 'poche sous pression'
    };
  }

  if (spec.kind === HAZARD_FAMILIES.DIGESTIVE_ZONE) {
    return {
      ...base,
      mount: spec.mount || 'floor',
      variant: spec.variant || 'a',
      bubblePhase: spec.bubblePhase || 0,
      cause: spec.cause || 'zone digestive'
    };
  }

  return base;
}

export function getHazardHitbox(h) {
  if (h.kind === HAZARD_FAMILIES.FLESHY_SPINES) {
    const hw = h.w * 0.36;
    const hh = h.h * 0.72;
    if (h.mount === 'ceiling') {
      return { x1: h.x - hw, x2: h.x + hw, y1: h.y, y2: h.y + hh };
    }
    if (h.mount === 'wall_left') {
      return { x1: h.x, x2: h.x + hh, y1: h.y - hw, y2: h.y + hw };
    }
    if (h.mount === 'wall_right') {
      return { x1: h.x - hh, x2: h.x, y1: h.y - hw, y2: h.y + hw };
    }
    return { x1: h.x - hw, x2: h.x + hw, y1: h.y - hh, y2: h.y };
  }

  if (h.kind === HAZARD_FAMILIES.MUSCULAR_CONTRACTION) {
    const halfSpan = h.orientation === 'horizontal' ? h.w * 0.5 : h.h * 0.5;
    const halfThick = Math.max(4, (h.orientation === 'horizontal' ? h.h : h.w) * 0.42 * h.closure);
    if (h.orientation === 'horizontal') {
      return { x1: h.x - halfSpan, x2: h.x + halfSpan, y1: h.y - halfThick, y2: h.y + halfThick };
    }
    return { x1: h.x - halfThick, x2: h.x + halfThick, y1: h.y - halfSpan, y2: h.y + halfSpan };
  }

  if (h.kind === HAZARD_FAMILIES.FLUID_JET) {
    if (h.streamRatio <= 0.08) return null;
    const len = h.range * h.streamRatio;
    const ht = h.thickness * 0.45;
    if (h.dir === 'up') return { x1: h.x - ht, x2: h.x + ht, y1: h.y - len, y2: h.y };
    if (h.dir === 'down') return { x1: h.x - ht, x2: h.x + ht, y1: h.y, y2: h.y + len };
    if (h.dir === 'left') return { x1: h.x - len, x2: h.x, y1: h.y - ht, y2: h.y + ht };
    return { x1: h.x, x2: h.x + len, y1: h.y - ht, y2: h.y + ht };
  }

  if (h.kind === HAZARD_FAMILIES.DIGESTIVE_ZONE) {
    const hw = h.w * 0.46;
    if (h.mount === 'ceiling') {
      return { x1: h.x - hw, x2: h.x + hw, y1: h.y - 1, y2: h.y + h.h };
    }
    return { x1: h.x - hw, x2: h.x + hw, y1: h.y - h.h, y2: h.y + 1 };
  }

  return null;
}

function advanceCycle(h, stages) {
  const total = stages.reduce((acc, s) => acc + s[1], 0);
  const tick = ((h.cycleTick % total) + total) % total;
  let acc = 0;
  for (const [name, dur] of stages) {
    if (tick < acc + dur) {
      return { phase: name, t: tick - acc, dur };
    }
    acc += dur;
  }
  return { phase: stages[0][0], t: 0, dur: stages[0][1] };
}

export function resetHazards(S) {
  const list = S && S.hazards;
  if (!list) return;
  for (const h of list) {
    h.cycleTick = h.phaseOffset || 0;
    h.phaseTimer = 0;
    if (h.kind === HAZARD_FAMILIES.MUSCULAR_CONTRACTION) {
      h.phase = 'relaxed';
      h.closure = 0;
      h.warningPulse = 0;
    } else if (h.kind === HAZARD_FAMILIES.FLUID_JET) {
      h.phase = 'idle';
      h.streamRatio = 0;
      h.warningPulse = 0;
      h.pushCooldown = 0;
    } else if (h.kind === HAZARD_FAMILIES.PRESSURE_POUCH) {
      h.phase = 'filling';
      h.swell = 0.2;
      h.warningPulse = 0;
      h.burstProgress = 0;
    }
  }
}

export function updateHazards(S) {
  const list = S && S.hazards;
  if (!list || list.length === 0) return;

  const sl = S.sl;
  const canHarm = S.dead === 0 && !S.won && !S.over && !sl.ride && !sl.held;
  const sb = slimeBox(sl);
  const slCx = sl.x;
  const slCy = sl.y - sl.h * 0.5;

  for (let i = 0; i < list.length; i++) {
    const h = list[i];

    if (h.kind === HAZARD_FAMILIES.FLESHY_SPINES) {
      h.pulseVal = Math.sin(S.frames * h.pulseSpeed + h.pulsePhase);
      if (canHarm) {
        const hb = getHazardHitbox(h);
        if (hb && boxesOverlap(sb, hb)) {
          hurt(S, h.cause, h.x);
        }
      }
      continue;
    }

    if (h.kind === HAZARD_FAMILIES.MUSCULAR_CONTRACTION) {
      h.cycleTick++;
      const st = advanceCycle(h, [
        ['relaxed', h.relaxedDur],
        ['telegraph', h.telegraphDur],
        ['contracted', h.closedDur],
        ['releasing', h.releaseDur]
      ]);
      const prevPhase = h.phase;
      h.phase = st.phase;
      h.phaseTimer = st.t;

      if (st.phase === 'relaxed') {
        h.closure = Math.max(0, h.closure - 0.12);
        h.warningPulse = 0;
      } else if (st.phase === 'telegraph') {
        const u = st.t / st.dur;
        h.closure = 0.08 + u * 0.16;
        h.warningPulse = 0.5 + 0.5 * Math.sin(st.t * 0.48);
        if (prevPhase !== 'telegraph' && Math.abs(slCx - h.x) < 190) {
          S.ev('hazardWarn', h.x, h.y, 'contraction');
        }
      } else if (st.phase === 'contracted') {
        h.closure = Math.min(1, h.closure + 0.22);
        h.warningPulse = 0;
        if (prevPhase !== 'contracted' && Math.abs(slCx - h.x) < 200) {
          S.ev('hazardClamp', h.x, h.y);
        }
        if (canHarm) {
          const hb = getHazardHitbox(h);
          if (hb && boxesOverlap(sb, hb)) {
            if (st.t <= 10) {
              hurt(S, h.cause, h.x);
            }
            if (h.orientation === 'horizontal') {
              const pushUp = slCy <= h.y;
              sl.y = pushUp ? hb.y1 - 0.5 : hb.y2 + sl.h + 0.5;
              sl.vy = pushUp ? Math.min(sl.vy, -1.6) : Math.max(sl.vy, 1.6);
            } else {
              const pushLeft = slCx <= h.x;
              sl.x = pushLeft ? hb.x1 - sl.w * 0.5 - 0.8 : hb.x2 + sl.w * 0.5 + 0.8;
              sl.vx = pushLeft ? Math.min(sl.vx, -1.4) : Math.max(sl.vx, 1.4);
            }
          }
        }
      } else {
        const u = st.t / st.dur;
        h.closure = Math.max(0, 1 - u);
        h.warningPulse = 0;
      }
      continue;
    }

    if (h.kind === HAZARD_FAMILIES.FLUID_JET) {
      if (h.pushCooldown > 0) h.pushCooldown--;
      h.cycleTick++;
      const st = advanceCycle(h, [
        ['idle', h.idleDur],
        ['telegraph', h.telegraphDur],
        ['active', h.activeDur],
        ['cooldown', h.cooldownDur]
      ]);
      const prevPhase = h.phase;
      h.phase = st.phase;
      h.phaseTimer = st.t;

      if (st.phase === 'idle') {
        h.streamRatio = 0;
        h.warningPulse = 0;
      } else if (st.phase === 'telegraph') {
        h.streamRatio = 0;
        h.warningPulse = 0.5 + 0.5 * Math.sin(st.t * 0.55);
        if (prevPhase !== 'telegraph' && Math.abs(slCx - h.x) < 190) {
          S.ev('hazardWarn', h.x, h.y, h.jetKind);
        }
      } else if (st.phase === 'active') {
        h.warningPulse = 0;
        h.streamRatio = Math.min(1, (st.t + 1) / 8);
        if (st.t % 6 === 0 && Math.abs(slCx - h.x) < 220) {
          S.ev('hazardJet', h.x, h.y, h);
        }
        if (canHarm) {
          const hb = getHazardHitbox(h);
          if (hb && boxesOverlap(sb, hb)) {
            if (h.jetKind === 'acid') {
              hurt(S, h.cause, h.x);
            } else {
              const dx = h.dir === 'right' ? 1 : h.dir === 'left' ? -1 : 0;
              const dy = h.dir === 'down' ? 1 : h.dir === 'up' ? -1 : 0;
              if (dx !== 0) sl.vx = Math.max(-5, Math.min(5, sl.vx + dx * h.pushForce * 0.45));
              if (dy !== 0) {
                sl.vy = Math.max(-6.5, Math.min(5.5, sl.vy + dy * h.pushForce * 0.52));
                if (dy < 0) sl.onGround = false;
              }
              sl.stick = null;
              if (h.pushCooldown === 0) {
                h.pushCooldown = 14;
                S.ev('hazardPush', slCx, slCy);
              }
            }
          }
        }
      } else {
        const u = st.t / st.dur;
        h.streamRatio = Math.max(0, 1 - u);
        h.warningPulse = 0;
      }
      continue;
    }

    if (h.kind === HAZARD_FAMILIES.PRESSURE_POUCH) {
      h.cycleTick++;
      const st = advanceCycle(h, [
        ['filling', h.fillDur],
        ['warning', h.warnDur],
        ['bursting', h.burstDur],
        ['recovering', h.recoverDur]
      ]);
      const prevPhase = h.phase;
      h.phase = st.phase;
      h.phaseTimer = st.t;

      if (st.phase === 'filling') {
        const u = st.t / st.dur;
        h.swell = 0.2 + u * 0.56;
        h.warningPulse = 0;
        h.burstProgress = 0;
      } else if (st.phase === 'warning') {
        const u = st.t / st.dur;
        h.swell = 0.76 + u * 0.28;
        h.warningPulse = 0.5 + 0.5 * Math.sin(st.t * 0.65);
        h.burstProgress = 0;
        if (prevPhase !== 'warning' && Math.abs(slCx - h.x) < 190) {
          S.ev('hazardWarn', h.x, h.y, 'pouch');
        }
      } else if (st.phase === 'bursting') {
        h.swell = 0.15;
        h.warningPulse = 0;
        h.burstProgress = Math.min(1, (st.t + 1) / st.dur);
        if (prevPhase !== 'bursting' && Math.abs(slCx - h.x) < 220) {
          S.ev('hazardBurst', h.x, h.y, h.blastRadius);
        }
        if (canHarm && st.t <= 8) {
          const dist = Math.hypot(slCx - h.x, slCy - h.y);
          if (dist < h.blastRadius) {
            hurt(S, h.cause, h.x);
          }
        }
      } else {
        const u = st.t / st.dur;
        h.swell = 0.1 + u * 0.1;
        h.warningPulse = 0;
        h.burstProgress = 0;
      }
      continue;
    }

    if (h.kind === HAZARD_FAMILIES.DIGESTIVE_ZONE) {
      if (canHarm) {
        const hb = getHazardHitbox(h);
        if (hb && boxesOverlap(sb, hb)) {
          hurt(S, h.cause, h.x);
        }
      }
    }
  }
}
