import { DEF_KEYS, DEF_PAD, NAMES } from '../../utils/constants.js';

export const keys = new Set();

export const labels = /^fr/i.test(navigator.language || '')
  ? { KeyA: 'Q', KeyQ: 'A', KeyW: 'Z', KeyZ: 'W', Semicolon: 'M' }
  : {};

export const copyBinds = (k, p) => ({
  keys: Object.fromEntries(Object.entries(k).map(([a, v]) => [a, [...v]])),
  pad: { ...p }
});

export function initLayoutMap() {
  try {
    if (navigator.keyboard && navigator.keyboard.getLayoutMap) {
      navigator.keyboard.getLayoutMap().then(m => {
        m.forEach((v, k) => {
          if (/^Key|Semicolon/.test(k)) labels[k] = v.toUpperCase();
        });
      }, () => {});
    }
  } catch (e) {}
}

export const keyName = c => (
  !c ? '—' : NAMES[c] || labels[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Pavé ')
);

export function learnKey(e) {
  if (e.key && e.key.length === 1 && e.key !== ' ' && /^(Key|Semicolon|Comma|Period|Quote)/.test(e.code)) {
    labels[e.code] = e.key.toUpperCase();
  }
}

export function getInitialBinds(cfg) {
  return copyBinds(Object.assign({}, DEF_KEYS, cfg.keys), cfg.pad || DEF_PAD);
}

export function assignKeyBind(binds, a, i, value) {
  let lost = null;
  const list = [binds.keys[a][0], binds.keys[a][1]];
  if (value) {
    for (const k in binds.keys) {
      if (binds.keys[k].includes(value)) {
        binds.keys[k] = binds.keys[k].filter(c => c !== value);
        if (k !== a) lost = k;
      }
    }
  }
  if (value) {
    for (const n of [0, 1]) {
      if (list[n] === value) list[n] = undefined;
    }
  }
  list[i] = value;
  binds.keys[a] = list.filter(Boolean);
  return lost;
}
