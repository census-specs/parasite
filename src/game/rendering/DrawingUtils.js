export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

export const mod = (a, n) => ((a % n) + n) % n;

export const hash = (x, y, k) => {
  let h = (x * 374761393 + y * 668265263 + (k || 0) * 2147483647) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
};

export const sgn = v => (v < 0 ? -1 : 1);
export const spow = (v, e) => sgn(v) * Math.pow(Math.abs(v), e);

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function spr(o, k, target, K, D) {
  o[k + 'v'] += (target - o[k]) * K;
  o[k + 'v'] *= (1 - D);
  o[k] += o[k + 'v'];
}

export function mixHex(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
