// seedrandom.mjs - import FIRST in a tool: Math.random becomes a seeded stream (mulberry32 of the
// run's seed, the fifth argument), so the same run twice is the same run. Tools only.
const seed = (+process.argv[6] || 1) * 2654435761 >>> 0;
let state = seed;
Math.random = () => {
  state = (state + 0x6d2b79f5) >>> 0;
  let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
};
