import { GMAX, HP_MAX, TS } from '../../utils/constants.js';
import { BONUS_SPAWNS } from '../world/LevelData.js';

export function makeBonus() {
  return BONUS_SPAWNS.map(a => ({
    w: a[0],
    x: a[1] * TS + 8,
    y: a[2] * TS + 8,
    got: false,
    home: true,
    cool: 0
  }));
}

export function takeNutrient(S, n) {
  n.got = true;
  if (S.hp < HP_MAX) S.hp++;
  else S.sl.gauge = GMAX;
  S.ev('gulp', n.kind === 'vit' ? 3 : 4);
  S.ev('heal', n.x, n.y);
}
