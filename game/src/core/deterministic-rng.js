// Deterministic Mulberry32 PRNG for reproducible Alpine simulation seeds.
export function normalizeSeed(seed) {
  const n = Number.isFinite(+seed) ? Math.floor(+seed) : 1;
  return (n >>> 0) || 1;
}

export function createRng(seed = 1) {
  let s = normalizeSeed(seed);
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (a, b) => a + (b - a) * next(),
    int: (a, b) => Math.floor(a + (b - a + 1) * next()),
    pick: (xs) => xs[Math.floor(next() * xs.length)],
  };
}
