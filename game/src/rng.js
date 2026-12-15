/**
 * Deterministic seeded PRNG (Mulberry32) for reproducible level setups and shot states.
 */
export function createRng(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic Fisher-Yates shuffle returning a new array.
 */
export function shuffleWithRng(items, rng) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Pick `count` deterministic items from `items` while preserving a stable readable order.
 */
export function pickSubsetWithRng(items, count, rng) {
  if (count >= items.length) {
    return items.slice();
  }
  const indexed = items.map((item, idx) => ({ item, idx }));
  const chosen = shuffleWithRng(indexed, rng).slice(0, count);
  chosen.sort((a, b) => a.idx - b.idx);
  return chosen.map((entry) => entry.item);
}
