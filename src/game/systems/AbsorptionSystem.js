import { GMAX, HP_MAX } from '../../utils/constants.js';
import { takeNutrient } from '../entities/Bonuses.js';
import { lineClear, mouthOf } from '../world/WorldUtils.js';
import { INTERACTIVE_FAMILIES } from './InteractiveSystem.js';
import { takeBonus } from './WeaponSystem.js';

export function absorbPull(S, sl) {
  const m = mouthOf(sl);
  const inRange = (x, y) => {
    const dx = x - m.x;
    const dy = y - m.y;
    const d = Math.hypot(dx, dy);
    return (d < 72 && dx * sl.face > -10) || d < 40;
  };
  for (const c of S.crumbs) {
    if (!c.got && !c.pull && inRange(c.x, c.y) && lineClear(m.x, m.y, c.x, c.y)) {
      c.pull = 1;
      c.pv = 0.4;
      S.ev('pulled', c.x, c.y);
    }
  }
  for (const n of S.nutrients) {
    if (!n.got && !n.pull && inRange(n.x, n.y) && lineClear(m.x, m.y, n.x, n.y)) {
      n.pull = 1;
      n.pv = 0.4;
      S.ev('pulled', n.x, n.y);
    }
  }
  for (const b of S.bonus) {
    if (!b.got && inRange(b.x, b.y) && lineClear(m.x, m.y, b.x, b.y)) takeBonus(S, b);
  }
  for (const e of S.enemies) {
    if (e.alive && !e.pull && inRange(e.x, e.y - 6)) {
      if (e.kind === 'drip') continue;
      if (e.hp > 1 && !['wbc', 'neutro', 'macro', 'lympho'].includes(e.kind)) continue;
      if (e.kind === 'wbc' || e.kind === 'neutro' || e.kind === 'macro' || e.kind === 'lympho') {
        if (!(e.rt > 0)) { e.rt = 50; S.ev('resist', e.x, e.y); }
        continue;
      }
      if (lineClear(m.x, m.y, e.x, e.y - 6)) {
        e.pull = 1;
        e.pv = 0.3;
        e.sc = 1;
        S.ev('pulled', e.x, e.y - 6);
      }
    }
  }
  if (S.interactives) {
    for (const it of S.interactives) {
      if (it.kind !== INTERACTIVE_FAMILIES.ABSORBABLE_POUCH || it.absorbed || it.pull) continue;
      if (!inRange(it.x, it.y)) continue;
      if (!it.absorbable) {
        if (!(it.rt > 0)) {
          it.rt = 50;
          S.ev('resist', it.x, it.y);
        }
        continue;
      }
      if (lineClear(m.x, m.y, it.x, it.y)) {
        it.pull = 1;
        it.pv = 0.35;
        it.sc = 1;
        S.ev('pulled', it.x, it.y);
      }
    }
  }
}

export function absorbMove(S, sl) {
  const m = mouthOf(sl);
  for (const e of S.enemies) if (e.rt > 0) e.rt--;
  for (const c of S.crumbs) {
    if (c.pull && !c.got) {
      const dx = m.x - c.x;
      const dy = m.y - c.y;
      const d = Math.hypot(dx, dy);
      c.pv = Math.min(4.2, c.pv + 0.22);
      if (d < 6) {
        c.got = true;
        S.got++;
        sl.gauge = Math.min(GMAX, sl.gauge + 12);
        S.ev('crumb', c.x, c.y);
        S.ev('gulp', 1);
      } else {
        c.x += dx / d * Math.min(d, c.pv);
        c.y += dy / d * Math.min(d, c.pv);
      }
    }
  }
  for (const n of S.nutrients) {
    if (n.pull && !n.got) {
      const dx = m.x - n.x;
      const dy = m.y - n.y;
      const d = Math.hypot(dx, dy);
      n.pv = Math.min(4.2, n.pv + 0.22);
      if (d < 6) takeNutrient(S, n);
      else {
        n.x += dx / d * Math.min(d, n.pv);
        n.y += dy / d * Math.min(d, n.pv);
      }
    }
  }
  for (const e of S.enemies) {
    if (e.alive && e.pull) {
      const ex = e.x;
      const ey = e.y - 6;
      const dx = m.x - ex;
      const dy = m.y - ey;
      const d = Math.hypot(dx, dy);
      e.pv = Math.min(3.4, e.pv + 0.16);
      e.t++;
      e.sc = Math.max(0.3, Math.min(1, d / 40));
      if (d < 7) {
        e.alive = false;
        sl.gauge = GMAX;
        S.ev('gulp', 2, e.x);
      } else {
        e.x += dx / d * Math.min(d, e.pv);
        e.y += dy / d * Math.min(d, e.pv);
      }
    }
  }
  if (S.interactives) {
    for (const it of S.interactives) {
      if (it.kind !== INTERACTIVE_FAMILIES.ABSORBABLE_POUCH || it.absorbed || !it.pull) continue;
      const dx = m.x - it.x;
      const dy = m.y - it.y;
      const d = Math.hypot(dx, dy);
      it.pv = Math.min(3.8, it.pv + 0.18);
      it.sc = Math.max(0.28, Math.min(1, d / 36));
      if (d < 7) {
        it.absorbed = true;
        it.pull = 0;
        it.absorbAnim = 1;
        if (it.substance === 'vitalite') {
          if (S.hp < HP_MAX) S.hp++;
          else sl.gauge = GMAX;
          S.ev('heal', it.x, it.y);
          S.ev('gulp', 3);
        } else {
          sl.gauge = Math.min(GMAX, sl.gauge + 45);
          S.ev('gulp', 1);
        }
        S.ev('pouchAbsorb', it.x, it.y, it.substance);
      } else {
        it.x += dx / d * Math.min(d, it.pv);
        it.y += dy / d * Math.min(d, it.pv);
      }
    }
  }
}
