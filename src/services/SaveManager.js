import { CFG_KEY, SAVE_KEY } from '../utils/constants.js';

export const store = {
  get(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem(k) || 'null');
      return v || d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      // repli en mémoire si bloquée
    }
  }
};

export function loadSave() {
  let save = store.get(SAVE_KEY, { run: null, done: {} });
  if (!save.done) save = { run: null, done: {} };
  return save;
}

export function persistSave(save) {
  store.set(SAVE_KEY, save);
}

export function loadConfig() {
  return Object.assign({ sound: true, shake: true, left: false, size: 1 }, store.get(CFG_KEY, {}));
}

export function persistConfig(cfg) {
  store.set(CFG_KEY, cfg);
}
