// Tiny deterministic randomness. Same seed in, same raccoon out, on every device forever.

/** Hash any string to a 32-bit unsigned int (FNV-1a with a final avalanche). */
export function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** mulberry32: small, fast, good enough for cartoon raccoons. Returns () => [0,1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A friendlier wrapper around a seeded generator. */
export function makeRng(seed) {
  const next = mulberry32(typeof seed === 'number' ? seed : hashString(String(seed)));
  const rng = {
    next,
    float: (min = 0, max = 1) => min + (max - min) * next(),
    int: (min, max) => Math.floor(min + (max - min + 1) * next()), // inclusive
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    /** Pick from [{w, ...}] by weight w. */
    weighted: (arr) => {
      const total = arr.reduce((s, x) => s + x.w, 0);
      let r = next() * total;
      for (const x of arr) { r -= x.w; if (r < 0) return x; }
      return arr[arr.length - 1];
    },
    /** Exponential wait with the given mean (Poisson arrivals). */
    exp: (mean) => -Math.log(1 - next()) * mean,
    /** Standard normal via Box-Muller. */
    normal: () => {
      const u = 1 - next(), v = next();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
    shuffle: (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
  return rng;
}
