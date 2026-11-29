// Lullock — random.js: one small seeded generator, so a screenshot seed always
// deals the same night: the same stars, the same mote drift, the same soft hues
// in the same places.

/** A mulberry32 generator: tiny, deterministic, and plenty for a quiet sky. */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Read the seed from the page's query (?seed=7), or deal a fresh night. */
export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = Number(params.get('seed'));
  if (Number.isFinite(raw) && raw > 0) return Math.floor(raw);
  return Math.floor(Math.random() * 2147483647) + 1;
}

/** Pick a value in [min, max) from a generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** Wrap an angle to (-PI, PI], so the shortest turn is always the one taken. */
export function wrapAngle(angle) {
  let wrapped = angle % (Math.PI * 2);
  if (wrapped > Math.PI) wrapped -= Math.PI * 2;
  if (wrapped <= -Math.PI) wrapped += Math.PI * 2;
  return wrapped;
}
