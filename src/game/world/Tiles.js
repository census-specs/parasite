import { COLS, ROWS } from '../../utils/constants.js';
import { isFullSolidTile, isSupportTile } from './SurfaceClassification.js';

let grid = [];
let pools = [];

export function getGrid() {
  return grid;
}

export function setGrid(nextGrid) {
  grid = nextGrid;
}

export function setTile(tx, ty, value) {
  if (ty >= 0 && ty < ROWS && tx >= 0 && tx < COLS) {
    grid[ty][tx] = value;
  }
}

export function tileAt(tx, ty) {
  if (tx < 0 || tx >= COLS || ty >= ROWS) return 'g';
  if (ty < 0) return 'p';
  return grid[ty][tx];
}

export const isS = (tx, ty) => {
  const c = tileAt(tx, ty);
  return isSupportTile(c) && c !== 'D' && c !== 'M';
};

export const isFullS = (tx, ty) => {
  const c = tileAt(tx, ty);
  return isFullSolidTile(c) && c !== 'D' && c !== 'M';
};

export function findPools() {
  pools = [];
  for (let y = 0; y < ROWS; y++) {
    let x = 0;
    while (x < COLS) {
      if (tileAt(x, y) === '~') {
        let x2 = x;
        while (tileAt(x2 + 1, y) === '~') x2++;
        const p = pools.find(q => q.x1 === x && q.x2 === x2 && q.y2 === y - 1);
        if (p) p.y2 = y;
        else pools.push({ x1: x, x2, y1: y, y2: y });
        x = x2 + 1;
      } else x++;
    }
  }
  return pools;
}

export function getPools() {
  return pools;
}
