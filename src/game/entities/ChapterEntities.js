import { TS } from '../../utils/constants.js';
import { isSupportTile } from '../world/SurfaceClassification.js';
import { tileAt } from '../world/Tiles.js';
import { boxHits } from '../world/WorldUtils.js';

export const CHAPTER_KINDS = new Set([
  'runner',
  'brut',
  'spitter_tox',
  'flyer',
  'spawner',
  'sniper',
  'medic',
  'marker',
  'mutant',
  'node_obj',
  'boss_exec',
  'boss_colosse',
  'boss_commandant',
  'boss_gardien'
]);

export const BOSS_KINDS = new Set([
  'boss_exec',
  'boss_colosse',
  'boss_commandant',
  'boss_gardien'
]);

export const isChapterKind = kind => CHAPTER_KINDS.has(kind);
export const isBossKind = kind => BOSS_KINDS.has(kind);

export const CHAPTER_HP = Object.freeze({
  runner: 2,
  brut: 7,
  spitter_tox: 3,
  flyer: 3,
  spawner: 8,
  sniper: 3,
  medic: 4,
  marker: 3,
  mutant: 5,
  node_obj: 10,
  boss_exec: 26,
  boss_colosse: 42,
  boss_commandant: 48,
  boss_gardien: 56
});

export function makeChapterEnemy(kind, tx, row, extra = {}) {
  const isBoss = isBossKind(kind);
  const w = kind === 'boss_colosse' ? 46
    : kind === 'boss_gardien' ? 44
    : kind === 'boss_commandant' ? 38
    : kind === 'boss_exec' ? 34
    : kind === 'node_obj' ? 26
    : kind === 'spawner' ? 24
    : kind === 'brut' ? 22
    : 15;
  const h = kind === 'boss_colosse' ? 42
    : kind === 'boss_gardien' ? 44
    : kind === 'boss_commandant' ? 38
    : kind === 'boss_exec' ? 38
    : kind === 'node_obj' ? 28
    : kind === 'spawner' ? 22
    : kind === 'brut' ? 20
    : 14;
  const maxHp = extra.hp || CHAPTER_HP[kind] || 4;
  return {
    kind,
    x: tx * TS + 8,
    y: row * TS,
    x0: tx * TS + 8,
    y0: row * TS,
    x1: (extra.tx1 !== undefined ? extra.tx1 : tx - 4) * TS + 8,
    x2: (extra.tx2 !== undefined ? extra.tx2 : tx + 4) * TS + 8,
    w,
    h,
    dir: -1,
    alive: true,
    t: (tx * 29) % 90,
    st: 0,
    phase: 1,
    attackIdx: 0,
    state: 0,
    vx: 0,
    vy: 0,
    ground: true,
    hp: maxHp,
    max: maxHp,
    flash: 0,
    ting: 0,
    stun: 0,
    telegraph: 0,
    weakOpen: isBoss ? false : true,
    activated: false,
    defeatTimer: 0,
    aimAngle: 0,
    ...extra
  };
}

export function chapterHitbox(e) {
  return { x: e.x, y: e.y - e.h / 2, hw: e.w / 2, hh: e.h / 2 };
}

function clampArena(e, nx) {
  return Math.max(e.x1, Math.min(e.x2, nx));
}

function activeMinionCount(S, tag) {
  let n = 0;
  for (const o of S.enemies) if (o.alive && o.summonTag === tag) n++;
  return n;
}

function spawnMinion(S, kind, x, y, x1, x2, tag, maxCount = 2) {
  if (activeMinionCount(S, tag) >= maxCount) return false;
  const m = makeChapterEnemy(kind, 0, 0, {
    x,
    y,
    x0: x,
    y0: y,
    x1,
    x2,
    hp: kind === 'runner' ? 2 : kind === 'mutant' ? 3 : 2,
    summonTag: tag
  });
  S.enemies.push(m);
  S.ev('spawnMinion', x, y - 8, kind);
  return true;
}

function fireAimed(S, ox, oy, tx, ty, spd, kind = 'spit', spread = 0, count = 1) {
  const base = Math.atan2(ty - oy, tx - ox);
  for (let i = 0; i < count; i++) {
    const a = base + (i - (count - 1) / 2) * spread;
    S.shots.push({
      kind,
      x: ox,
      y: oy,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      age: 0
    });
  }
}

export function updateChapterZones(S) {
  if (!S.zones || S.zones.length === 0) return;
  const sl = S.sl;
  for (let i = S.zones.length - 1; i >= 0; i--) {
    const z = S.zones[i];
    z.age++;
    if (z.age === z.warn) {
      z.active = true;
      S.ev('hazardWarn', z.x, z.y, 'pouch');
    }
    if (z.active && S.dead === 0 && !sl.ride && Math.abs(sl.x - z.x) < z.r && Math.abs(sl.y - sl.h / 2 - z.y) < z.r) {
      // Zone de confinement immunitaire : ralentit brièvement et inflige un choc léger si on y reste
      sl.slow = Math.max(sl.slow, 45);
      if (z.age % 38 === 0) S.ev('zonePulse', z.x, z.y, z.r);
    }
    if (z.age >= z.life) S.zones.splice(i, 1);
  }
}

function updateRunner(S, e, sl, live) {
  const dx = sl.x - e.x;
  const dy = sl.y - e.y;
  e.st++;
  if (e.state === 0) {
    e.x += e.dir * 0.85;
    if (e.x <= e.x1) e.dir = 1;
    else if (e.x >= e.x2) e.dir = -1;
    if (live && Math.abs(dx) < 135 && Math.abs(dy) < 42) {
      e.dir = dx < 0 ? -1 : 1;
      e.state = 1;
      e.st = 0;
      e.telegraph = 24;
    }
  } else if (e.state === 1) {
    if (e.telegraph > 0) e.telegraph--;
    if (e.st >= 24) {
      e.state = 2;
      e.st = 0;
    }
  } else if (e.state === 2) {
    const nx = e.x + e.dir * 3.1;
    const ahead = tileAt(Math.floor((nx + e.dir * 10) / TS), Math.floor((e.y + 2) / TS));
    if (isSupportTile(ahead) && !boxHits(nx, e.y, e.w, e.h)) e.x = clampArena(e, nx);
    else { e.state = 3; e.st = 0; }
    if (e.st > 26 || e.x === e.x1 || e.x === e.x2) { e.state = 3; e.st = 0; }
  } else if (e.st > 48) {
    e.state = 0;
    e.st = 0;
  }
}

function updateBrut(S, e, sl, live) {
  const dx = sl.x - e.x;
  e.st++;
  if (e.state === 0) {
    e.dir = live && Math.abs(dx) < 150 ? (dx < 0 ? -1 : 1) : e.dir;
    const nx = e.x + e.dir * 0.42;
    if (!boxHits(nx, e.y, e.w, e.h)) e.x = clampArena(e, nx);
    if (e.x <= e.x1) e.dir = 1;
    else if (e.x >= e.x2) e.dir = -1;
    if (live && Math.abs(dx) < 88 && Math.abs(sl.y - e.y) < 42 && e.st > 90) {
      e.state = 1;
      e.st = 0;
      e.telegraph = 36;
    }
  } else if (e.state === 1) {
    if (e.telegraph > 0) e.telegraph--;
    if (e.st >= 36) {
      e.state = 2;
      e.st = 0;
      S.ev('slam', e.x, e.y);
      S.shots.push({ kind: 'toxShot', x: e.x - 10, y: e.y - 6, vx: -1.8, vy: -1.4, age: 0 });
      S.shots.push({ kind: 'toxShot', x: e.x + 10, y: e.y - 6, vx: 1.8, vy: -1.4, age: 0 });
    }
  } else if (e.st > 75) {
    e.state = 0;
    e.st = 0;
  }
}

function updateSpitterTox(S, e, sl, live) {
  const dx = sl.x - e.x;
  e.dir = dx < 0 ? -1 : 1;
  if (!live || Math.abs(dx) > 195 || Math.abs(sl.y - e.y) > 120) {
    e.st = 0;
    e.telegraph = 0;
    return;
  }
  e.st++;
  e.telegraph = e.st > 85 ? 110 - e.st : 0;
  if (e.st >= 110) {
    e.st = 0;
    e.telegraph = 0;
    const vx = Math.max(-3.1, Math.min(3.1, dx / 44));
    S.shots.push({ kind: 'toxShot', x: e.x + e.dir * 6, y: e.y - 10, vx, vy: -2.8, age: 0 });
    S.ev('shoot');
  }
}

function updateFlyer(S, e, sl, live) {
  const dx = sl.x - e.x;
  const dy = (sl.y - 12) - e.y;
  const d = Math.hypot(dx, dy);
  e.dir = dx < 0 ? -1 : 1;
  if (e.state === 0) {
    e.x = e.x0 + Math.sin(e.t * 0.032) * 32;
    e.y = e.y0 + Math.sin(e.t * 0.065) * 11;
    if (live && d < 130 && ++e.st > 65) {
      e.state = 1;
      e.st = 0;
      e.telegraph = 22;
      e.aimAngle = Math.atan2(dy, dx);
    }
  } else if (e.state === 1) {
    if (e.telegraph > 0) e.telegraph--;
    if (e.st >= 22) {
      e.vx = Math.cos(e.aimAngle) * 2.5;
      e.vy = Math.sin(e.aimAngle) * 2.5;
      e.state = 2;
      e.st = 0;
    }
  } else if (e.state === 2) {
    e.x += e.vx;
    e.y += e.vy;
    if (++e.st > 30) { e.state = 3; e.st = 0; }
  } else {
    e.x += (e.x0 - e.x) * 0.05;
    e.y += (e.y0 - e.y) * 0.05;
    if (++e.st > 48) { e.state = 0; e.st = 0; }
  }
}

function updateSpawner(S, e, sl, live) {
  if (!live || Math.abs(sl.x - e.x) > 220) return;
  if (++e.st >= 210) {
    e.st = 0;
    spawnMinion(S, 'runner', e.x + (sl.x < e.x ? -16 : 16), e.y, e.x - 100, e.x + 100, `sp_${e.x0}`, 2);
  }
}

function updateSniper(S, e, sl, live) {
  const ox = e.x;
  const oy = e.y - 9;
  const dx = sl.x - ox;
  const dy = (sl.y - 9) - oy;
  const d = Math.hypot(dx, dy);
  e.dir = dx < 0 ? -1 : 1;
  e.aimAngle = Math.atan2(dy, dx);
  if (!live || d > 250) { e.st = 0; e.telegraph = 0; return; }
  e.st++;
  if (e.st > 65 && e.st < 115) e.telegraph = 115 - e.st;
  else e.telegraph = 0;
  if (e.st >= 115) {
    e.st = 0;
    fireAimed(S, ox, oy, sl.x, sl.y - 9, sl.marked > 0 ? 3.5 : 2.9, 'ab', 0, 1);
    S.ev('shoot');
  }
}

function updateMedic(S, e) {
  e.y = e.y0 + Math.sin(e.t * 0.045) * 9;
  e.x = e.x0 + Math.sin(e.t * 0.02) * 20;
  if (++e.st >= 150) {
    e.st = 0;
    e.telegraph = 28;
    let healed = false;
    for (const o of S.enemies) {
      if (o !== e && o.alive && o.kind !== 'node_obj' && o.hp < o.max && Math.hypot(o.x - e.x, o.y - e.y) < 115) {
        o.hp = Math.min(o.max, o.hp + 1);
        healed = true;
      }
    }
    if (healed) S.ev('medicHeal', e.x, e.y - 8);
  } else if (e.telegraph > 0) {
    e.telegraph--;
  }
}

function updateMarker(S, e, sl, live) {
  const ox = e.x;
  const oy = e.y - 10;
  const dx = sl.x - ox;
  const dy = (sl.y - 9) - oy;
  e.dir = dx < 0 ? -1 : 1;
  e.aimAngle = Math.atan2(dy, dx);
  if (!live || Math.hypot(dx, dy) > 220) { e.st = 0; e.telegraph = 0; return; }
  e.st++;
  e.telegraph = e.st > 90 ? 130 - e.st : 0;
  if (e.st >= 130) {
    e.st = 0;
    fireAimed(S, ox, oy, sl.x, sl.y - 9, 2.5, 'markShot', 0, 1);
    S.ev('alert', ox, oy);
  }
}

function updateMutant(S, e, sl, live) {
  const dx = sl.x - e.x;
  e.dir = dx < 0 ? -1 : 1;
  if (e.ground) {
    if (live && Math.abs(dx) < 170 && ++e.st >= 68) {
      e.st = 0;
      e.vy = -5.6;
      e.vx = e.dir * Math.min(2.3, Math.abs(dx) / 28);
      e.ground = false;
      S.ev('hop', e.x, e.y);
      if (Math.abs(dx) < 130) fireAimed(S, e.x, e.y - 8, sl.x, sl.y - 8, 1.9, 'bossOrb', 0, 1);
    }
  } else {
    e.vy = Math.min(7, e.vy + 0.34);
    if (!boxHits(e.x + e.vx, e.y, e.w, e.h)) e.x = clampArena(e, e.x + e.vx);
    const sg = Math.sign(e.vy);
    for (let n = Math.abs(e.vy); n > 0; n--) {
      const prevY = e.y;
      const ny = prevY + sg * Math.min(1, n);
      if (boxHits(e.x, ny, e.w, e.h, sg > 0 ? { oneWay: true, prevY } : undefined)) {
        if (sg > 0) { e.ground = true; e.vx = 0; }
        e.vy = 0;
        break;
      }
      e.y = ny;
    }
  }
}

function checkBossActivation(S, e, sl, range = 250) {
  if (!e.activated && S.dead === 0 && Math.abs(sl.x - e.x) < range && Math.abs(sl.y - e.y) < 170) {
    e.activated = true;
    e.st = 0;
    e.state = 0;
    S.ev('bossIntro', e.kind, e.x, e.y - e.h / 2);
  }
  return e.activated;
}

function checkBossPhase(S, e) {
  const q = e.hp / e.max;
  const next = q <= 0.33 ? 3 : q <= 0.66 ? 2 : 1;
  if (next > e.phase) {
    e.phase = next;
    e.telegraph = 36;
    e.weakOpen = true;
    S.ev('bossPhase', e.kind, next, e.x);
  }
}

// --- BOSS 1 : L'EXÉCUTEUR (Mission 01) ---
function updateBossExec(S, e, sl, live) {
  if (!checkBossActivation(S, e, sl, 230)) return;
  checkBossPhase(S, e);
  const dx = sl.x - e.x;
  e.dir = dx < 0 ? -1 : 1;
  e.st++;

  if (e.state === 0) {
    e.weakOpen = true;
    e.x = clampArena(e, e.x + Math.sin(e.t * 0.04) * 0.8);
    const wait = e.phase === 1 ? 72 : e.phase === 2 ? 52 : 38;
    if (e.st >= wait) {
      e.state = 1;
      e.st = 0;
      e.attackIdx = (e.attackIdx + 1) % (e.phase === 1 ? 2 : 3);
      e.telegraph = e.phase === 3 ? 28 : 34;
    }
  } else if (e.state === 1) {
    if (e.telegraph > 0) e.telegraph--;
    if (e.st >= (e.phase === 3 ? 28 : 34)) {
      e.state = 2;
      e.st = 0;
      if (e.attackIdx === 1 && live) {
        const count = e.phase === 1 ? 1 : e.phase === 2 ? 2 : 3;
        fireAimed(S, e.x + e.dir * 16, e.y - 20, sl.x, sl.y - 9, 2.2 + e.phase * 0.25, 'bossOrb', 0.22, count);
        S.ev('shoot');
      } else if (e.attackIdx === 2) {
        S.ev('slam', e.x, e.y);
        S.shots.push({ kind: 'toxShot', x: e.x - 16, y: e.y - 6, vx: -2.4, vy: -1.1, age: 0 });
        S.shots.push({ kind: 'toxShot', x: e.x + 16, y: e.y - 6, vx: 2.4, vy: -1.1, age: 0 });
      }
    }
  } else if (e.state === 2) {
    if (e.attackIdx === 0) {
      const spd = e.phase === 1 ? 2.5 : e.phase === 2 ? 3.2 : 3.7;
      e.x = clampArena(e, e.x + e.dir * spd);
      if (e.st > 36 || e.x === e.x1 || e.x === e.x2) { e.state = 0; e.st = 0; }
    } else if (e.st > 24) {
      e.state = 0;
      e.st = 0;
    }
  }
}

// --- BOSS 3 : LE COLOSSE MICROBIEN (Mission 03) ---
function updateBossColosse(S, e, sl, live) {
  if (!checkBossActivation(S, e, sl, 240)) return;
  checkBossPhase(S, e);
  const dx = sl.x - e.x;
  e.dir = dx < 0 ? -1 : 1;
  e.st++;

  if (e.state === 0) {
    // Phase 1 alterne armure / lobe ouvert ; Phase 3 toujours instable et vulnérable
    e.weakOpen = e.phase === 3 || (e.st > 16);
    const wait = e.phase === 1 ? 82 : e.phase === 2 ? 58 : 42;
    if (e.st >= wait) {
      e.state = 1;
      e.st = 0;
      e.attackIdx = (e.attackIdx + 1) % 3;
      e.telegraph = 32;
    }
  } else if (e.state === 1) {
    if (e.telegraph > 0) e.telegraph--;
    if (e.st >= 32) {
      e.state = 2;
      e.st = 0;
      if (e.attackIdx === 0 && live) {
        const count = e.phase === 1 ? 2 : 3;
        fireAimed(S, e.x, e.y - 26, sl.x, sl.y - 10, 2.3, 'toxShot', 0.28, count);
        S.gas.push({ x: e.x + e.dir * 26, y: e.y - 12, r: 9, age: 0 });
        S.ev('shoot');
      } else if (e.attackIdx === 1 && e.phase >= 2) {
        spawnMinion(S, 'runner', e.x + e.dir * 26, e.y, e.x1, e.x2, 'colosse', 2);
      } else {
        S.ev('rumble');
      }
    }
  } else if (e.state === 2) {
    if (e.attackIdx === 2) {
      const spd = e.phase === 3 ? 3.1 : 2.3;
      e.x = clampArena(e, e.x + e.dir * spd);
      if (e.st === 30) S.ev('slam', e.x, e.y);
      if (e.st > 40 || e.x === e.x1 || e.x === e.x2) { e.state = 0; e.st = 0; }
    } else if (e.st > 28) {
      e.state = 0;
      e.st = 0;
    }
  }
}

// --- BOSS 4 : LE COMMANDANT IMMUNITAIRE (Mission 04) ---
function updateBossCommandant(S, e, sl, live) {
  if (!checkBossActivation(S, e, sl, 260)) return;
  checkBossPhase(S, e);
  const dx = sl.x - e.x;
  e.dir = dx < 0 ? -1 : 1;
  e.st++;
  e.weakOpen = true;

  // Déplacement aérien élégant sur les étages de l'arène
  const hoverY = e.y0 - 26 + Math.sin(e.t * (e.phase >= 2 ? 0.065 : 0.04)) * 22;
  e.y += (hoverY - e.y) * 0.08;
  const targetX = clampArena(e, e.x0 + Math.sin(e.t * (e.phase === 3 ? 0.036 : 0.022)) * 84);
  e.x += (targetX - e.x) * 0.07;

  if (e.state === 0) {
    const wait = e.phase === 1 ? 82 : e.phase === 2 ? 56 : 42;
    if (e.st >= wait) {
      e.state = 1;
      e.st = 0;
      e.attackIdx = (e.attackIdx + 1) % 4;
      e.telegraph = 30;
    }
  } else if (e.state === 1) {
    if (e.telegraph > 0) e.telegraph--;
    if (e.st >= 30) {
      e.state = 0;
      e.st = 0;
      if (e.attackIdx === 0 && live) {
        fireAimed(S, e.x, e.y - 18, sl.x, sl.y - 9, 2.7, 'markShot', 0, 1);
        S.ev('alert', e.x, e.y - 24);
      } else if (e.attackIdx === 1 && live) {
        fireAimed(S, e.x, e.y - 18, sl.x, sl.y - 9, sl.marked > 0 ? 3.2 : 2.5, 'ab', 0.24, e.phase === 3 ? 4 : 3);
        S.ev('shoot');
      } else if (e.attackIdx === 2 && live) {
        if (!S.zones) S.zones = [];
        if (S.zones.length < 2) {
          S.zones.push({ x: sl.x, y: sl.y - 12, r: 30, h: 32, age: 0, warn: 40, life: 150, active: false });
        }
      } else if (e.attackIdx === 3) {
        spawnMinion(S, 'runner', e.x - 24, e.y0, e.x1, e.x2, 'cmd', 2);
      }
    }
  }
}

// --- BOSS 5 : LE GARDIEN DE L'ANOMALIE (Mission 05) ---
function updateBossGardien(S, e, sl, live) {
  if (!checkBossActivation(S, e, sl, 260)) return;
  checkBossPhase(S, e);
  const dx = sl.x - e.x;
  e.dir = dx < 0 ? -1 : 1;
  e.st++;

  const hoverY = e.y0 - 20 + Math.sin(e.t * 0.05) * (e.phase === 3 ? 28 : 16);
  e.y += (hoverY - e.y) * 0.08;
  const cx = clampArena(e, e.x0 + Math.sin(e.t * (e.phase === 3 ? 0.04 : 0.025)) * 78);
  e.x += (cx - e.x) * 0.06;

  if (e.state === 0) {
    // Plaques boucliers ouvertes la majorité du temps pour garder un combat vif et équitable
    e.weakOpen = e.phase === 3 || e.st > 22;
    const wait = e.phase === 1 ? 76 : e.phase === 2 ? 52 : 38;
    if (e.st >= wait) {
      e.state = 1;
      e.st = 0;
      e.attackIdx = (e.attackIdx + 1) % 3;
      e.telegraph = 28;
    }
  } else if (e.state === 1) {
    if (e.telegraph > 0) e.telegraph--;
    if (e.st >= 28) {
      e.state = 0;
      e.st = 0;
      if (e.attackIdx === 0 && live) {
        const n = e.phase === 1 ? 3 : e.phase === 2 ? 5 : 6;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + e.t * 0.08;
          S.shots.push({
            kind: 'bossOrb',
            x: e.x,
            y: e.y - 20,
            vx: Math.cos(a) * (2.0 + e.phase * 0.3),
            vy: Math.sin(a) * (2.0 + e.phase * 0.3),
            age: 0
          });
        }
        S.ev('shoot');
      } else if (e.attackIdx === 1 && live) {
        fireAimed(S, e.x, e.y - 20, sl.x, sl.y - 9, 2.9, 'bossOrb', 0.2, 3);
        if (e.phase >= 2) {
          spawnMinion(S, 'mutant', e.x + e.dir * 32, e.y0, e.x1, e.x2, 'gardien', 1);
        }
      } else if (e.attackIdx === 2) {
        S.ev('slam', e.x, e.y0);
        S.shots.push({ kind: 'toxShot', x: e.x - 14, y: e.y - 12, vx: -2.6, vy: -1.6, age: 0 });
        S.shots.push({ kind: 'toxShot', x: e.x + 14, y: e.y - 12, vx: 2.6, vy: -1.6, age: 0 });
      }
    }
  }
}

export function updateChapterEnemy(S, e) {
  const sl = S.sl;
  const live = S.dead === 0 && !sl.ride && !sl.held;
  if (e.kind === 'node_obj') return;
  if (e.kind === 'runner') return updateRunner(S, e, sl, live);
  if (e.kind === 'brut') return updateBrut(S, e, sl, live);
  if (e.kind === 'spitter_tox') return updateSpitterTox(S, e, sl, live);
  if (e.kind === 'flyer') return updateFlyer(S, e, sl, live);
  if (e.kind === 'spawner') return updateSpawner(S, e, sl, live);
  if (e.kind === 'sniper') return updateSniper(S, e, sl, live);
  if (e.kind === 'medic') return updateMedic(S, e);
  if (e.kind === 'marker') return updateMarker(S, e, sl, live);
  if (e.kind === 'mutant') return updateMutant(S, e, sl, live);
  if (e.kind === 'boss_exec') return updateBossExec(S, e, sl, live);
  if (e.kind === 'boss_colosse') return updateBossColosse(S, e, sl, live);
  if (e.kind === 'boss_commandant') return updateBossCommandant(S, e, sl, live);
  if (e.kind === 'boss_gardien') return updateBossGardien(S, e, sl, live);
}
