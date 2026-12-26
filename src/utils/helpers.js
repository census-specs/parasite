export const fmt = f => {
  const s = Math.floor(f / 60);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

export const idx = (a, f) => a.reduce((o, v, i) => (f(v) ? o.concat(i) : o), []);

export const starList = a => [0, 1, 2].map(i => !!(a && a[i]));
